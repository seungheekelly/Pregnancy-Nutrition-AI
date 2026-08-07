import type { AIService, MedicalDocumentExtraction } from '@/src/lib/ai/types';
import {
  MEDICAL_PARSE_SYSTEM_PROMPT,
  normalizeMedicalExtraction,
} from '@/src/lib/ai/parse-medical-schema';
import { mockAIProvider } from '@/src/lib/ai/mock-provider';
import { getGeminiVisionModel, getModelFallbackChain } from '@/src/lib/ai/gemini-config';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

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

async function generateWithModel(
  apiKey: string,
  model: string,
  base64Images: string[],
  signal?: AbortSignal
): Promise<MedicalDocumentExtraction> {
  const imageParts = base64Images.map((base64) => ({
    inlineData: {
      mimeType: 'image/jpeg',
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
      signal,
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

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Gemini returned invalid JSON');
  }

  return normalizeMedicalExtraction(parsed);
}

export function createGeminiProvider(apiKey: string): AIService {
  return {
    chat: (messages) => mockAIProvider.chat(messages),
    analyzePhoto: (base64) => mockAIProvider.analyzePhoto(base64),
    transcribeVoice: (text) => mockAIProvider.transcribeVoice(text),
    translateLabImage: (base64) => mockAIProvider.translateLabImage(base64),

    async parseMedicalDocuments(
      base64Images: string[],
      signal?: AbortSignal
    ): Promise<MedicalDocumentExtraction> {
      if (base64Images.length === 0) {
        return {
          prescriptions: [],
          medicalConditions: [],
          allergies: [],
          labValues: [],
          bloodWork: [],
          dietaryRestrictions: [],
        };
      }

      const primaryModel = await getGeminiVisionModel(apiKey);
      const models = getModelFallbackChain(primaryModel);
      let lastError: Error | undefined;

      for (const model of models) {
        try {
          return await generateWithModel(apiKey, model, base64Images, signal);
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') throw error;
          lastError = error instanceof Error ? error : new Error('Gemini request failed');
          const modelNotFound = (error as Error & { modelNotFound?: boolean }).modelNotFound;
          if (modelNotFound) continue;
          throw lastError;
        }
      }

      throw lastError ?? new Error('No compatible Gemini model available for document scanning.');
    },
  };
}
