import type { AIService } from '@/src/lib/ai/types';
import { mockAIProvider } from '@/src/lib/ai/mock-provider';
import { createOpenAIProvider } from '@/src/lib/ai/openai-provider';
import { isDocumentScanningAvailable } from '@/src/features/onboarding/document-scanner';

export function getAIService(): AIService {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY?.trim();
  if (apiKey) {
    return createOpenAIProvider(apiKey);
  }
  return mockAIProvider;
}

export async function isRealDocumentScanningEnabled(): Promise<boolean> {
  return isDocumentScanningAvailable();
}

export async function getDocumentScanMode(): Promise<'cloud' | 'unavailable'> {
  return (await isDocumentScanningAvailable()) ? 'cloud' : 'unavailable';
}
