'use node';

import { v } from 'convex/values';

import {
  GEMINI_API_BASE,
  GEMINI_MODEL_PREFERENCE,
  MEDICAL_PARSE_SYSTEM_PROMPT,
} from './lib/gemini';
import { action } from './_generated/server';

function extractResponseText(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const candidates = (payload as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> })
    .candidates;
  const parts = candidates?.[0]?.content?.parts;
  if (!parts?.length) return undefined;
  return parts.map((part) => part.text ?? '').join('').trim() || undefined;
}

function isModelNotFound(status: number, body: string): boolean {
  return status === 404 || (status === 400 && /not found|invalid model/i.test(body));
}

async function listAvailableModels(apiKey: string): Promise<string[]> {
  const response = await fetch(`${GEMINI_API_BASE}/models`, {
    headers: { 'x-goog-api-key': apiKey },
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Gemini rejected this key (${response.status}): ${detail.slice(0, 200)}`);
  }

  const payload = (await response.json()) as {
    models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
  };

  return (payload.models ?? [])
    .filter((model) => model.supportedGenerationMethods?.includes('generateContent'))
    .map((model) => (model.name ?? '').replace(/^models\//, ''))
    .filter((name) => name.length > 0);
}

async function resolveModel(apiKey: string): Promise<string> {
  const envModel = process.env.GEMINI_VISION_MODEL?.trim();
  if (envModel) return envModel;

  const available = new Set(await listAvailableModels(apiKey));
  for (const preferred of GEMINI_MODEL_PREFERENCE) {
    if (available.has(preferred)) return preferred;
  }

  const flashModel = [...available].find((name) => name.includes('flash'));
  if (flashModel) return flashModel;

  throw new Error('No compatible Gemini vision model found for this API key.');
}

async function generateWithModel(
  apiKey: string,
  model: string,
  base64Images: string[],
  mimeTypes: string[]
): Promise<unknown> {
  const imageParts = base64Images.map((base64, index) => ({
    inlineData: {
      mimeType: mimeTypes[index] ?? 'image/jpeg',
      data: base64,
    },
  }));

  const response = await fetch(
    `${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: MEDICAL_PARSE_SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: 'Extract only what is clearly readable from these medical document photo(s). Return JSON only. Do not invent data.',
              },
              ...imageParts,
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 8192,
        },
      }),
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    const error = new Error(`Gemini request failed (${response.status}): ${errorBody.slice(0, 280)}`);
    if (isModelNotFound(response.status, errorBody)) {
      (error as Error & { modelNotFound?: boolean }).modelNotFound = true;
    }
    throw error;
  }

  const payload = await response.json();
  const content = extractResponseText(payload);
  if (!content) {
    throw new Error('Gemini returned an empty response');
  }

  try {
    return JSON.parse(content);
  } catch {
    throw new Error('Gemini returned invalid JSON');
  }
}

const MAX_IMAGE_ARG_CHARS = 4_000_000;

/** Parse medical document images with Gemini (API key stored in Convex env). */
export const parseMedicalDocuments = action({
  args: {
    base64Images: v.array(v.string()),
    mimeTypes: v.optional(v.array(v.string())),
  },
  handler: async (_ctx, { base64Images, mimeTypes }) => {
    if (base64Images.length === 0) {
      return {};
    }

    if (base64Images.length > 1) {
      throw new Error('Send one photo per scan request.');
    }

    const totalChars = base64Images.reduce((sum, image) => sum + image.length, 0);
    if (totalChars > MAX_IMAGE_ARG_CHARS) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error('SCAN_SERVICE_UNAVAILABLE');
    }

    const resolvedMimeTypes = base64Images.map((_, index) => mimeTypes?.[index] ?? 'image/jpeg');
    const primaryModel = await resolveModel(apiKey);
    const models = [primaryModel, ...GEMINI_MODEL_PREFERENCE.filter((m) => m !== primaryModel)];
    let lastError: Error | undefined;

    for (const model of models) {
      try {
        return await generateWithModel(apiKey, model, base64Images, resolvedMimeTypes);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Gemini request failed');
        const modelNotFound = (error as Error & { modelNotFound?: boolean }).modelNotFound;
        if (modelNotFound) continue;
        throw lastError;
      }
    }

    throw lastError ?? new Error('No compatible Gemini model available for document scanning.');
  },
});
