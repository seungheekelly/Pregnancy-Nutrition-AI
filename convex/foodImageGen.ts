'use node';

import { v } from 'convex/values';

import { internal } from './_generated/api';
import { action } from './_generated/server';
import {
  GEMINI_API_BASE,
  GEMINI_IMAGE_MODEL_PREFERENCE,
} from './lib/gemini';

type GeneratedImage = {
  bytes: Uint8Array;
  mimeType: string;
};

type ImageErrorFlags = {
  modelNotFound?: boolean;
  quotaExceeded?: boolean;
};

/** Thumbnail-sized output — cheaper and enough for dashboard 1:1 tiles. */
const IMAGE_SIZE = '512';

function isModelNotFound(status: number, body: string): boolean {
  return status === 404 || (status === 400 && /not found|invalid model/i.test(body));
}

function isQuotaExceeded(status: number, body: string): boolean {
  return status === 429 || /quota|rate.?limit|resource.?exhausted/i.test(body);
}

function taggedError(message: string, flags: ImageErrorFlags): Error {
  return Object.assign(new Error(message), flags);
}

function hasQuotaExceeded(error: unknown): boolean {
  return (
    Boolean((error as ImageErrorFlags | undefined)?.quotaExceeded) ||
    (error instanceof Error && /IMAGE_QUOTA_EXCEEDED|429|quota/i.test(error.message))
  );
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function imageFromBlock(value: unknown): GeneratedImage | null {
  const block = asRecord(value);
  if (!block) return null;

  const inline = asRecord(block.inlineData) ?? asRecord(block.inline_data);
  const data =
    (typeof block.data === 'string' && block.data) ||
    (typeof inline?.data === 'string' && inline.data) ||
    '';
  if (!data) return null;

  const mimeType =
    (typeof block.mime_type === 'string' && block.mime_type) ||
    (typeof block.mimeType === 'string' && block.mimeType) ||
    (typeof inline?.mime_type === 'string' && inline.mime_type) ||
    (typeof inline?.mimeType === 'string' && inline.mimeType) ||
    'image/png';

  return {
    bytes: decodeBase64(data),
    mimeType,
  };
}

function decodeBase64(data: string): Uint8Array {
  const binary = globalThis.atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function findImageInContent(content: unknown): GeneratedImage | null {
  if (Array.isArray(content)) {
    for (let index = content.length - 1; index >= 0; index -= 1) {
      const found = findImageInContent(content[index]);
      if (found) return found;
    }
    return null;
  }

  const block = asRecord(content);
  if (!block) return null;

  if (block.type === 'image' || inlineLooksLikeImage(block)) {
    const image = imageFromBlock(block);
    if (image) return image;
  }

  return (
    findImageInContent(block.content) ??
    findImageInContent(block.parts) ??
    findImageInContent(block.summary) ??
    findImageInContent(block.outputs) ??
    findImageInContent(block.output)
  );
}

function inlineLooksLikeImage(block: Record<string, unknown>): boolean {
  return Boolean(asRecord(block.inlineData) ?? asRecord(block.inline_data));
}

function extractInteractionImage(payload: unknown): GeneratedImage | null {
  const root = asRecord(payload);
  if (!root) return null;

  const fromConvenience = imageFromBlock(root.output_image) ?? imageFromBlock(root.outputImage);
  if (fromConvenience) return fromConvenience;

  if (Array.isArray(root.steps)) {
    for (let index = root.steps.length - 1; index >= 0; index -= 1) {
      const found = findImageInContent(root.steps[index]);
      if (found) return found;
    }
  }

  return findImageInContent(root.outputs) ?? findImageInContent(root.output);
}

function extractGenerateContentImage(payload: unknown): GeneratedImage | null {
  const root = asRecord(payload);
  const candidates = root?.candidates;
  if (!Array.isArray(candidates)) return null;
  for (const candidate of candidates) {
    const found = findImageInContent(asRecord(candidate)?.content);
    if (found) return found;
  }
  return null;
}

function resolveImageModels(): string[] {
  const envModel = process.env.GEMINI_IMAGE_MODEL?.trim();
  const models = envModel
    ? [envModel, ...GEMINI_IMAGE_MODEL_PREFERENCE]
    : [...GEMINI_IMAGE_MODEL_PREFERENCE];
  return [...new Set(models)];
}

async function generateViaInteractions(apiKey: string, model: string, prompt: string): Promise<GeneratedImage> {
  const response = await fetch(`${GEMINI_API_BASE}/interactions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      model,
      store: false,
      input: [{ type: 'text', text: prompt }],
      response_format: {
        type: 'image',
        mime_type: 'image/jpeg',
        aspect_ratio: '1:1',
        image_size: IMAGE_SIZE,
      },
    }),
  });

  const errorBody = await response.text();
  if (!response.ok) {
    throw taggedError(`Gemini image request failed (${response.status}): ${errorBody.slice(0, 280)}`, {
      modelNotFound: isModelNotFound(response.status, errorBody),
      quotaExceeded: isQuotaExceeded(response.status, errorBody),
    });
  }

  const payload = JSON.parse(errorBody) as unknown;
  const image = extractInteractionImage(payload);
  if (!image) {
    throw new Error('Gemini returned no image for this suggestion.');
  }
  return image;
}

async function generateViaContent(apiKey: string, model: string, prompt: string): Promise<GeneratedImage> {
  const response = await fetch(
    `${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
          imageConfig: {
            aspectRatio: '1:1',
            imageSize: IMAGE_SIZE,
          },
        },
      }),
    }
  );

  const errorBody = await response.text();
  if (!response.ok) {
    throw taggedError(`Gemini image request failed (${response.status}): ${errorBody.slice(0, 280)}`, {
      modelNotFound: isModelNotFound(response.status, errorBody),
      quotaExceeded: isQuotaExceeded(response.status, errorBody),
    });
  }

  const payload = JSON.parse(errorBody) as unknown;
  const image = extractGenerateContentImage(payload);
  if (!image) {
    throw new Error('Gemini returned no image for this suggestion.');
  }
  return image;
}

async function generateSuggestionPhoto(apiKey: string, prompt: string): Promise<GeneratedImage> {
  const models = resolveImageModels();
  let lastError: Error | undefined;

  for (const model of models) {
    try {
      return await generateViaInteractions(apiKey, model, prompt);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Gemini image request failed');
      if (hasQuotaExceeded(error)) {
        continue;
      }
    }

    try {
      return await generateViaContent(apiKey, model, prompt);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Gemini image request failed');
      if (hasQuotaExceeded(error)) {
        continue;
      }
    }
  }

  if (lastError && hasQuotaExceeded(lastError)) {
    throw taggedError('IMAGE_QUOTA_EXCEEDED', { quotaExceeded: true });
  }

  throw lastError ?? new Error('No compatible Gemini image model available.');
}

/** Generate a 1:1 suggestion photo with Nano Banana 2 and cache it in Convex storage. */
export const ensureSuggestionImage = action({
  args: {
    cacheKey: v.string(),
    title: v.string(),
    prompt: v.string(),
  },
  handler: async (ctx, { cacheKey, title, prompt }): Promise<{ url: string | null; error?: string }> => {
    if (!cacheKey.trim() || !prompt.trim()) {
      throw new Error('Missing suggestion image request');
    }

    const existing = await ctx.runQuery(internal.foodImages.getRowByCacheKey, { cacheKey });
    if (existing) {
      const url = await ctx.storage.getUrl(existing.storageId);
      if (url) return { url };
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error('SCAN_SERVICE_UNAVAILABLE');
    }

    let image: GeneratedImage;
    try {
      image = await generateSuggestionPhoto(apiKey, prompt);
    } catch (error) {
      if (hasQuotaExceeded(error)) {
        return { url: null, error: 'IMAGE_QUOTA_EXCEEDED' };
      }
      throw error;
    }

    const copy = new ArrayBuffer(image.bytes.byteLength);
    new Uint8Array(copy).set(image.bytes);
    const blob = new Blob([copy], { type: image.mimeType });
    const storageId = await ctx.storage.store(blob);
    await ctx.runMutation(internal.foodImages.save, {
      cacheKey,
      storageId,
      mimeType: image.mimeType,
      title,
    });

    const url = await ctx.storage.getUrl(storageId);
    if (!url) {
      throw new Error('Could not store the generated suggestion photo.');
    }
    return { url };
  },
});
