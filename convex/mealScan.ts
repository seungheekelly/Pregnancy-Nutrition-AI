'use node';

import { v } from 'convex/values';

import {
  FOOD_LABEL_PARSE_SYSTEM_PROMPT,
  GEMINI_API_BASE,
  GEMINI_MODEL_PREFERENCE,
  MEAL_PARSE_SYSTEM_PROMPT,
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

type ScanMode = 'food' | 'label';

function promptForScanMode(scanMode: ScanMode): { system: string; user: string } {
  if (scanMode === 'label') {
    return {
      system: FOOD_LABEL_PARSE_SYSTEM_PROMPT,
      user: 'Read the Nutrition Facts label in this photo. Extract the product name, serving size, servings per container (if shown), and per-serving protein, total fat, and total carbohydrate in grams. Return the product as a single item — not individual ingredients. Assess pregnancy safety from the product type and ingredients list. Return JSON only.',
    };
  }

  return {
    system: MEAL_PARSE_SYSTEM_PROMPT,
    user: 'Identify the meal in this photo. List substantial foods/components separately in "items" with specific names when possible (e.g. sourdough toast, not toast). Omit salt, pepper, and other seasonings. Assess pregnancy safety from what you see, including doneness and preparation. Return JSON only, with estimated macros for the portion shown.',
  };
}

async function generateWithModel(
  apiKey: string,
  model: string,
  base64Image: string,
  mimeType: string,
  scanMode: ScanMode
): Promise<unknown> {
  const { system, user } = promptForScanMode(scanMode);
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
          parts: [{ text: system }],
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: user,
              },
              {
                inlineData: {
                  mimeType,
                  data: base64Image,
                },
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 2048,
          temperature: 0.2,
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

/** Identify meal foods and estimate macros from a photo (Gemini key in Convex env). */
export const analyzeMealPhoto = action({
  args: {
    base64Image: v.string(),
    mimeType: v.optional(v.string()),
    scanMode: v.optional(v.union(v.literal('food'), v.literal('label'))),
  },
  handler: async (_ctx, { base64Image, mimeType, scanMode }) => {
    if (!base64Image.trim()) {
      throw new Error('Missing meal photo');
    }

    if (base64Image.length > MAX_IMAGE_ARG_CHARS) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error('SCAN_SERVICE_UNAVAILABLE');
    }

    const resolvedMime = mimeType?.trim() || 'image/jpeg';
    const resolvedScanMode: ScanMode = scanMode === 'label' ? 'label' : 'food';
    const primaryModel = await resolveModel(apiKey);
    const models = [primaryModel, ...GEMINI_MODEL_PREFERENCE.filter((m) => m !== primaryModel)];
    let lastError: Error | undefined;

    for (const model of models) {
      try {
        return await generateWithModel(apiKey, model, base64Image, resolvedMime, resolvedScanMode);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Gemini request failed');
        const modelNotFound = (error as Error & { modelNotFound?: boolean }).modelNotFound;
        if (modelNotFound) continue;
        throw lastError;
      }
    }

    throw lastError ?? new Error('No compatible Gemini model available for meal scanning.');
  },
});
