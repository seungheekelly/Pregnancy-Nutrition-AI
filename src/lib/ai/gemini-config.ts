import { deleteSecureItem, getSecureItem, setSecureItem } from '@/src/lib/storage/secure';

const API_KEY_STORAGE_KEY = 'gemini_api_key';
const MODEL_STORAGE_KEY = 'gemini_vision_model';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

/** Preferred vision models — first match wins for this API key. */
const MODEL_PREFERENCE = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-3.6-flash',
  'gemini-2.5-flash-lite',
];

export function getGeminiApiKeyFromEnv(): string | undefined {
  return process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim() || undefined;
}

export async function getGeminiApiKey(): Promise<string | null> {
  const fromEnv = getGeminiApiKeyFromEnv();
  if (fromEnv) return fromEnv;
  return getSecureItem(API_KEY_STORAGE_KEY);
}

export async function isDocumentScanningConfigured(): Promise<boolean> {
  return Boolean(await getGeminiApiKey());
}

export async function getSavedGeminiModel(): Promise<string | null> {
  return getSecureItem(MODEL_STORAGE_KEY);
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

export async function resolveGeminiVisionModel(
  apiKey: string,
  options?: { forceRefresh?: boolean }
): Promise<string> {
  const envModel = process.env.EXPO_PUBLIC_GEMINI_VISION_MODEL?.trim();
  if (envModel) return envModel;

  if (!options?.forceRefresh) {
    const stored = await getSecureItem(MODEL_STORAGE_KEY);
    if (stored) return stored;
  }

  const available = new Set(await listAvailableModels(apiKey));

  for (const preferred of MODEL_PREFERENCE) {
    if (available.has(preferred)) {
      await setSecureItem(MODEL_STORAGE_KEY, preferred);
      return preferred;
    }
  }

  const flashModel = [...available].find((name) => name.includes('flash'));
  if (flashModel) {
    await setSecureItem(MODEL_STORAGE_KEY, flashModel);
    return flashModel;
  }

  throw new Error('Your Gemini key works, but no compatible document-reading model was found.');
}

/** Save key, verify with Google, and auto-pick a vision model. */
export async function connectGeminiApiKey(key: string): Promise<{ model: string }> {
  const trimmed = key.trim();
  if (!trimmed) {
    throw new Error('Paste your Gemini API key first.');
  }

  await setSecureItem(API_KEY_STORAGE_KEY, trimmed);
  const model = await resolveGeminiVisionModel(trimmed, { forceRefresh: true });
  return { model };
}

export async function setGeminiApiKey(key: string): Promise<void> {
  const trimmed = key.trim();
  if (!trimmed) {
    await clearGeminiApiKey();
    return;
  }
  await setSecureItem(API_KEY_STORAGE_KEY, trimmed);
}

export async function clearGeminiApiKey(): Promise<void> {
  await deleteSecureItem(API_KEY_STORAGE_KEY);
  await deleteSecureItem(MODEL_STORAGE_KEY);
}

export async function getGeminiVisionModel(apiKey: string): Promise<string> {
  return resolveGeminiVisionModel(apiKey);
}

export function getModelFallbackChain(primaryModel: string): string[] {
  const chain = [primaryModel, ...MODEL_PREFERENCE];
  return [...new Set(chain)];
}
