export type {
  ExtractedLabValue,
  ExtractedPrescription,
  FieldConfidence,
  FieldMeta,
  MedicalDocumentExtraction,
  MergedExtraction,
  PregnancyType,
} from '@/src/lib/ai/extraction-types';
export { EMPTY_EXTRACTION } from '@/src/lib/ai/extraction-types';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  isRedFlag?: boolean;
  imageUri?: string;
}

export interface AIService {
  chat(messages: ChatMessage[]): Promise<ChatMessage>;
  analyzePhoto(base64: string): Promise<{ items: string[]; confidence: number }>;
  transcribeVoice(text: string): Promise<{ items: string[]; symptom?: string; tone?: string }>;
  translateLabImage(base64: string): Promise<{ results: Array<{ name: string; value: string; explanation: string }> }>;
  parseMedicalDocuments(
    base64Images: string[],
    signal?: AbortSignal
  ): Promise<import('@/src/lib/ai/extraction-types').MedicalDocumentExtraction>;
}
