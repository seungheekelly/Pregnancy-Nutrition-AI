import { mergeExtractions } from '@/src/features/onboarding/merge-extractions';
import { scanPayloadFromStoredUri, urisToScanPayloads } from '@/src/features/onboarding/image-utils';
import { EMPTY_EXTRACTION } from '@/src/lib/ai/extraction-types';
import type { MergedExtraction } from '@/src/lib/ai/extraction-types';
import { normalizeMedicalExtraction, isExtractionEmpty } from '@/src/lib/ai/parse-medical-schema';
import { getConvexClient, isConvexConfigured, isConvexGeminiConfigured } from '@/src/lib/convex/client';

export interface ScanProgress {
  phase: 'reading';
  current: number;
  total: number;
}

export interface ScanResult {
  extraction: MergedExtraction['data'];
  fieldMeta: MergedExtraction['fieldMeta'];
  /** True when Gemini returned structured fields */
  readable: boolean;
  timedOut?: boolean;
}

export interface ScanOptions {
  onProgress?: (progress: ScanProgress) => void;
  signal?: AbortSignal;
}

export async function isDocumentScanningAvailable(): Promise<boolean> {
  if (!isConvexConfigured()) return false;
  return isConvexGeminiConfigured();
}

/** Scan medical document photos via Gemini on Convex (one image per request). */
export async function scanMedicalDocuments(
  imageUris: string[],
  options?: ScanOptions
): Promise<ScanResult> {
  if (imageUris.length === 0) {
    return {
      extraction: { ...EMPTY_EXTRACTION },
      fieldMeta: {},
      readable: false,
    };
  }

  if (!isConvexConfigured()) {
    throw new Error('SCAN_SERVICE_UNAVAILABLE');
  }

  if (!(await isConvexGeminiConfigured())) {
    throw new Error('SCAN_SERVICE_UNAVAILABLE');
  }

  const client = getConvexClient();
  if (!client) {
    throw new Error('SCAN_SERVICE_UNAVAILABLE');
  }

  const payloads = [];
  for (const uri of imageUris) {
    if (options?.signal?.aborted) throw new DOMException('Scan cancelled', 'AbortError');
    const stored = scanPayloadFromStoredUri(uri);
    if (stored) {
      payloads.push(stored);
      continue;
    }
    const compressed = await urisToScanPayloads([uri], options?.signal);
    payloads.push(...compressed);
  }

  const { api } = await import('@/convex/_generated/api');
  const extractions = [];

  for (let i = 0; i < payloads.length; i += 1) {
    if (options?.signal?.aborted) throw new DOMException('Scan cancelled', 'AbortError');

    options?.onProgress?.({
      phase: 'reading',
      current: i + 1,
      total: payloads.length,
    });

    const payload = payloads[i];
    const raw = await client.action(api.documentScan.parseMedicalDocuments, {
      base64Images: [payload.base64],
      mimeTypes: [payload.mimeType],
    });
    extractions.push(normalizeMedicalExtraction(raw));
  }

  const merged = mergeExtractions(extractions);

  return {
    extraction: merged.data,
    fieldMeta: merged.fieldMeta,
    readable: !isExtractionEmpty(merged.data),
  };
}
