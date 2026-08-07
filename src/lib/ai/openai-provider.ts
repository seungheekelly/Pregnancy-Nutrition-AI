import type { AIService, ChatMessage, MedicalDocumentExtraction } from '@/src/lib/ai/types';
import {
  MEDICAL_PARSE_SYSTEM_PROMPT,
  normalizeMedicalExtraction,
} from '@/src/lib/ai/parse-medical-schema';
import { mockAIProvider } from '@/src/lib/ai/mock-provider';

const VISION_MODEL = process.env.EXPO_PUBLIC_OPENAI_VISION_MODEL?.trim() || 'gpt-4o-mini';

export function createOpenAIProvider(apiKey: string): AIService {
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

      const imageContent = base64Images.map((base64) => ({
        type: 'image_url' as const,
        image_url: {
          url: `data:image/jpeg;base64,${base64}`,
          detail: 'high' as const,
        },
      }));

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal,
        body: JSON.stringify({
          model: VISION_MODEL,
          response_format: { type: 'json_object' },
          max_tokens: 2000,
          messages: [
            { role: 'system', content: MEDICAL_PARSE_SYSTEM_PROMPT },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Extract only what is clearly readable from these medical document photo(s). Return JSON only. Do not invent data.',
                },
                ...imageContent,
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`OpenAI request failed (${response.status}): ${errorBody.slice(0, 200)}`);
      }

      const payload = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };

      const content = payload.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('OpenAI returned an empty response');
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(content);
      } catch {
        throw new Error('OpenAI returned invalid JSON');
      }

      return normalizeMedicalExtraction(parsed);
    },
  };
}

/** @deprecated Use createOpenAIProvider — kept for type re-export convenience */
export type { ChatMessage };
