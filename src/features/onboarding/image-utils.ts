import { Platform } from 'react-native';
import type { ImagePickerAsset } from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';

import {
  normalizeWebImageBlob,
  normalizeWebImageBlobAfterDecodeFailure,
} from '@/src/lib/image/web-decode';

/** Convex Node actions accept up to ~5 MiB per request. */
const MAX_UPLOAD_BASE64_CHARS = 3_800_000;
/** Browser `<img>` / RN Web preview chokes on multi-MB data URIs — keep previews small. */
export const MAX_PREVIEW_BASE64_CHARS = 450_000;
/** Stored on meal logs for calendar / card thumbnails. */
export const MEAL_LOG_THUMBNAIL_MAX_CHARS = 180_000;
const MEAL_THUMBNAIL_DIR = 'meal-thumbnails';
const COMPRESS_TIMEOUT_MS = 45_000;

function isStoredMealThumbnailFile(uri: string): boolean {
  return uri.includes(`/${MEAL_THUMBNAIL_DIR}/`);
}

async function ensureMealThumbnailDir(): Promise<string> {
  const base = FileSystem.documentDirectory;
  if (!base) {
    throw new Error('Could not access app storage for meal photos');
  }

  const dir = `${base}${MEAL_THUMBNAIL_DIR}`;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
  return dir;
}

const COMPRESS_STEPS = [
  { maxPx: 2048, quality: 0.82 },
  { maxPx: 1600, quality: 0.74 },
  { maxPx: 1400, quality: 0.66 },
  { maxPx: 1200, quality: 0.58 },
  { maxPx: 1000, quality: 0.5 },
  { maxPx: 800, quality: 0.42 },
] as const;

export interface ScanImagePayload {
  base64: string;
  mimeType: string;
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise
      .then((v) => {
        clearTimeout(timer);
        resolve(v);
      })
      .catch((e) => {
        clearTimeout(timer);
        reject(e);
      });
  });
}

function parseDataUri(uri: string): { mimeType: string; base64: string } | null {
  const match = uri.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

function isNativeFileUri(uri: string): boolean {
  return (
    uri.startsWith('file:') ||
    uri.startsWith('content:') ||
    uri.startsWith('ph://') ||
    uri.startsWith('assets-library:')
  );
}

async function compressNativeFileUri(
  fileUri: string,
  maxPx: number,
  quality: number
): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(
    fileUri,
    [{ resize: { width: maxPx } }],
    { compress: quality, format: ImageManipulator.SaveFormat.JPEG, base64: true }
  );

  if (!result.base64) {
    throw new Error('Could not compress photo for scanning');
  }

  return `data:image/jpeg;base64,${result.base64}`;
}

async function compressNativeDataUri(
  dataUri: string,
  maxPx: number,
  quality: number
): Promise<string> {
  const parsed = parseDataUri(dataUri);
  if (!parsed) throw new Error('Could not read photo data');

  const tempPath = `${FileSystem.cacheDirectory ?? ''}scan-${Date.now()}.jpg`;
  await FileSystem.writeAsStringAsync(tempPath, parsed.base64, { encoding: 'base64' });

  try {
    return await compressNativeFileUri(tempPath, maxPx, quality);
  } finally {
    void FileSystem.deleteAsync(tempPath, { idempotent: true });
  }
}

function drawToJpegDataUri(
  source: CanvasImageSource,
  width: number,
  height: number,
  quality: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not prepare photo for scanning');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

function scaledDimensions(width: number, height: number, maxPx: number) {
  const longest = Math.max(width, height);
  if (longest <= maxPx) return { width, height };
  const scale = maxPx / longest;
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

async function compressWebBitmap(
  bitmap: ImageBitmap,
  maxPx: number,
  quality: number
): Promise<string> {
  const { width, height } = scaledDimensions(bitmap.width, bitmap.height, maxPx);
  try {
    return drawToJpegDataUri(bitmap, width, height, quality);
  } finally {
    bitmap.close();
  }
}

async function compressWebViaObjectUrl(
  blob: Blob,
  maxPx: number,
  quality: number
): Promise<string> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    return await withTimeout(
      new Promise<string>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          try {
            const { width, height } = scaledDimensions(img.naturalWidth, img.naturalHeight, maxPx);
            resolve(drawToJpegDataUri(img, width, height, quality));
          } catch (error) {
            reject(error);
          }
        };
        img.onerror = () => reject(new Error('Could not load photo for scanning.'));
        img.src = objectUrl;
      }),
      COMPRESS_TIMEOUT_MS,
      'Photo took too long to prepare.'
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function compressDecodedWebBlob(
  blob: Blob,
  maxPx: number,
  quality: number
): Promise<string> {
  try {
    const bitmap = await createImageBitmap(blob);
    return await compressWebBitmap(bitmap, maxPx, quality);
  } catch {
    return compressWebViaObjectUrl(blob, maxPx, quality);
  }
}

async function compressWebBlob(
  blob: Blob,
  maxPx: number,
  quality: number,
  mimeType?: string,
  fileName?: string | null
): Promise<string> {
  let decoded = await normalizeWebImageBlob(blob, mimeType, fileName);

  try {
    return await compressDecodedWebBlob(decoded, maxPx, quality);
  } catch (firstError) {
    const converted = await normalizeWebImageBlobAfterDecodeFailure(decoded);
    if (converted) {
      decoded = converted;
      return compressDecodedWebBlob(decoded, maxPx, quality);
    }

    const message = firstError instanceof Error ? firstError.message : String(firstError);
    if (/could not be decoded|could not decode|invalid image/i.test(message)) {
      throw new Error(
        'We could not read this photo. Try again with good lighting, or pick a different image.'
      );
    }
    throw firstError instanceof Error ? firstError : new Error('Could not read this photo.');
  }
}

async function fetchWebBlob(uri: string): Promise<Blob> {
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error(`Could not load photo (${response.status})`);
  }
  const blob = await response.blob();
  if (!blob.size) {
    throw new Error('Selected file is empty.');
  }
  return blob;
}

async function compressWebUri(
  uri: string,
  maxPx: number,
  quality: number,
  mimeType?: string,
  fileName?: string | null
): Promise<string> {
  if (uri.startsWith('data:')) {
    const blob = await fetch(uri).then((r) => r.blob());
    return compressWebBlob(blob, maxPx, quality, mimeType, fileName);
  }
  const blob = await fetchWebBlob(uri);
  return compressWebBlob(blob, maxPx, quality, mimeType ?? blob.type, fileName);
}

async function compressWebFile(
  file: File,
  maxPx: number,
  quality: number
): Promise<string> {
  return compressWebBlob(file, maxPx, quality, file.type, file.name);
}

async function compressUriStep(
  uri: string,
  maxPx: number,
  quality: number,
  mimeType?: string,
  fileName?: string | null
): Promise<string> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    if (isNativeFileUri(uri)) {
      return compressNativeFileUri(uri, maxPx, quality);
    }
    if (uri.startsWith('data:')) {
      return compressNativeDataUri(uri, maxPx, quality);
    }
    return compressNativeFileUri(uri, maxPx, quality);
  }

  return compressWebUri(uri, maxPx, quality, mimeType, fileName);
}

async function compressWithSteps(
  sourceUri: string,
  maxChars: number,
  mimeType?: string,
  fileName?: string | null
): Promise<string> {
  let lastError: Error | undefined;

  for (const step of COMPRESS_STEPS) {
    try {
      const compressed = await withTimeout(
        compressUriStep(sourceUri, step.maxPx, step.quality, mimeType, fileName),
        COMPRESS_TIMEOUT_MS,
        'Photo took too long to prepare. Try again with a closer photo.'
      );
      const parsed = parseDataUri(compressed);
      if (!parsed?.base64) continue;

      if (parsed.base64.length <= maxChars) {
        return compressed;
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Could not compress photo');
    }
  }

  throw (
    lastError ??
    new Error('Photo is still too large after compression. Try one page at a time or a closer photo.')
  );
}

async function compressWebFileWithSteps(file: File, maxChars: number): Promise<string> {
  let lastError: Error | undefined;

  for (const step of COMPRESS_STEPS) {
    try {
      const compressed = await withTimeout(
        compressWebFile(file, step.maxPx, step.quality),
        COMPRESS_TIMEOUT_MS,
        'Photo took too long to prepare. Try again with a closer photo.'
      );
      const parsed = parseDataUri(compressed);
      if (!parsed?.base64) continue;

      if (parsed.base64.length <= maxChars) {
        return compressed;
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Could not compress photo');
    }
  }

  throw (
    lastError ??
    new Error('Photo is still too large after compression. Try one page at a time or a closer photo.')
  );
}

/** Shrink a photo until it fits upload limits. */
export async function compressUriForUpload(
  uri: string,
  maxChars = MAX_UPLOAD_BASE64_CHARS,
  mimeType?: string,
  fileName?: string | null
): Promise<string> {
  if (uri.startsWith('data:')) {
    const parsed = parseDataUri(uri);
    if (parsed && parsed.base64.length <= maxChars) {
      return uri;
    }
  }

  return compressWithSteps(uri, maxChars, mimeType, fileName);
}

/** Compress a photo into a persistent thumbnail for meal log cards. */
export async function persistMealLogThumbnail(uri: string): Promise<string> {
  if (isPersistentMealThumbnail(uri)) {
    return uri;
  }

  if (uri.startsWith('data:')) {
    const parsed = parseDataUri(uri);
    if (parsed && parsed.base64.length <= MEAL_LOG_THUMBNAIL_MAX_CHARS) {
      return storeMealThumbnail(parsed.base64);
    }
  }

  const compressed = await compressUriForUpload(uri, MEAL_LOG_THUMBNAIL_MAX_CHARS);
  const parsed = parseDataUri(compressed);
  if (!parsed?.base64) {
    throw new Error('Could not prepare meal thumbnail');
  }

  return storeMealThumbnail(parsed.base64);
}

export function scanPayloadToDataUri(payload: ScanImagePayload): string {
  const mime = payload.mimeType.startsWith('image/') ? payload.mimeType : 'image/jpeg';
  return `data:${mime};base64,${payload.base64}`;
}

/**
 * Save the scan JPEG to a compact data URI as soon as detection finishes.
 * Stored directly on the meal log so thumbnails survive reloads on every platform.
 */
export async function saveMealScanThumbnailFromPayload(payload: ScanImagePayload): Promise<string> {
  if (!payload.base64) {
    throw new Error('Could not save meal scan thumbnail');
  }

  if (Platform.OS !== 'web' && FileSystem.cacheDirectory) {
    const tempPath = `${FileSystem.cacheDirectory}scan-src-${Date.now()}.jpg`;
    await FileSystem.writeAsStringAsync(tempPath, payload.base64, { encoding: 'base64' });
    try {
      return await compressWithSteps(tempPath, MEAL_LOG_THUMBNAIL_MAX_CHARS);
    } finally {
      void FileSystem.deleteAsync(tempPath, { idempotent: true });
    }
  }

  return compressUriForUpload(scanPayloadToDataUri(payload), MEAL_LOG_THUMBNAIL_MAX_CHARS);
}

/** Build a durable thumbnail from the JPEG already prepared for meal scanning. */
export async function persistMealLogThumbnailFromScanPayload(payload: ScanImagePayload): Promise<string> {
  return saveMealScanThumbnailFromPayload(payload);
}

export function normalizeMealImageUri(uri: string | undefined | null): string | undefined {
  if (!uri) return undefined;
  const trimmed = uri.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('data:') || trimmed.startsWith('file:') || trimmed.startsWith('http') || trimmed.startsWith('content:')) {
    return trimmed;
  }
  if (Platform.OS !== 'web') {
    return trimmed.startsWith('/') ? `file://${trimmed}` : trimmed;
  }
  return trimmed;
}

/** Resolve a durable thumbnail URI for saving on a meal log. Never returns temp camera paths. */
export async function resolveMealLogThumbnail(
  imageUri: string,
  scanPayload?: ScanImagePayload | null,
  savedThumbnailUri?: string | null
): Promise<string | undefined> {
  if (isPersistentMealThumbnail(savedThumbnailUri)) {
    return normalizeMealImageUri(savedThumbnailUri);
  }

  if (isPersistentMealThumbnail(imageUri)) {
    return normalizeMealImageUri(imageUri);
  }

  if (scanPayload?.base64) {
    try {
      const saved = normalizeMealImageUri(await saveMealScanThumbnailFromPayload(scanPayload));
      if (saved) return saved;
    } catch {
      // Fall through.
    }
  }

  try {
    const saved = normalizeMealImageUri(await persistMealLogThumbnail(imageUri));
    if (isPersistentMealThumbnail(saved)) return saved;
  } catch {
    // No durable thumbnail available.
  }

  return undefined;
}

export function isPersistentMealThumbnail(uri: string | undefined | null): boolean {
  if (!uri) return false;
  if (isStoredMealThumbnailFile(uri)) return true;
  if (!uri.startsWith('data:')) return false;
  const parsed = parseDataUri(uri);
  return !!parsed && parsed.base64.length > 0 && parsed.base64.length <= MEAL_LOG_THUMBNAIL_MAX_CHARS;
}

/**
 * Persist a meal photo for the log card.
 * Native: writes a JPEG beside app data (reliable for expo-image).
 * Web: stores a compact data URI in SQLite / AsyncStorage.
 */
export async function persistMealLogImageForStorage(
  imageUri: string | undefined,
  mealId: string
): Promise<string | undefined> {
  if (!imageUri?.trim()) return undefined;

  if (Platform.OS === 'web') {
    try {
      if (isPersistentMealThumbnail(imageUri)) return imageUri;
      return await persistMealLogThumbnail(imageUri);
    } catch {
      return undefined;
    }
  }

  const normalized = normalizeMealImageUri(imageUri);
  if (!normalized) return undefined;

  if (isStoredMealThumbnailFile(normalized)) {
    const existing = await FileSystem.getInfoAsync(normalized);
    if (existing.exists) return normalized;
  }

  let dataUri = normalized;
  if (!isPersistentMealThumbnail(normalized)) {
    try {
      dataUri = await persistMealLogThumbnail(normalized);
    } catch {
      return undefined;
    }
  }

  const parsed = parseDataUri(dataUri);
  if (!parsed?.base64) return undefined;

  const dir = await ensureMealThumbnailDir();
  const fileUri = `${dir}/${mealId}.jpg`;
  await FileSystem.writeAsStringAsync(fileUri, parsed.base64, { encoding: 'base64' });

  const saved = await FileSystem.getInfoAsync(fileUri);
  if (!saved.exists || !saved.size) return undefined;

  return fileUri;
}

async function storeMealThumbnail(base64: string): Promise<string> {
  return `data:image/jpeg;base64,${base64}`;
}

/**
 * Normalize picker asset → compressed JPEG data URI for preview + scanning.
 * Native: ImageManipulator decodes HEIC/TIFF/etc. from the camera automatically.
 * Web: converts HEIC/HEIF via heic2any, then compresses to JPEG.
 */
export async function prepareAssetForScan(asset: ImagePickerAsset): Promise<string> {
  // Native phones — compress directly from camera/library file URI (handles HEIC, etc.)
  if (Platform.OS !== 'web' && asset.uri) {
    return compressUriForUpload(
      asset.uri,
      MAX_PREVIEW_BASE64_CHARS,
      asset.mimeType,
      asset.fileName
    );
  }

  if (Platform.OS === 'web' && asset.file) {
    return compressWebFileWithSteps(asset.file, MAX_PREVIEW_BASE64_CHARS);
  }

  if (asset.uri) {
    return compressUriForUpload(
      asset.uri,
      MAX_PREVIEW_BASE64_CHARS,
      asset.mimeType,
      asset.fileName
    );
  }

  if (asset.base64) {
    const mime = asset.mimeType ?? 'image/jpeg';
    return compressUriForUpload(
      `data:${mime};base64,${asset.base64}`,
      MAX_PREVIEW_BASE64_CHARS,
      asset.mimeType,
      asset.fileName
    );
  }

  throw new Error('Could not read the selected photo.');
}

/** Compress and encode photos for Convex + Gemini (one payload per image). */
export async function urisToScanPayloads(
  uris: string[],
  signal?: AbortSignal
): Promise<ScanImagePayload[]> {
  const payloads: ScanImagePayload[] = [];

  for (const uri of uris) {
    if (signal?.aborted) throw new DOMException('Scan cancelled', 'AbortError');

    const compressed = await compressUriForUpload(uri, MAX_UPLOAD_BASE64_CHARS);
    const parsed = parseDataUri(compressed);
    if (!parsed) {
      throw new Error('Failed to encode photo for scanning');
    }

    if (parsed.base64.length > MAX_UPLOAD_BASE64_CHARS) {
      throw new Error('Photo is too large. Try one page at a time or a closer photo.');
    }

    payloads.push({
      base64: parsed.base64,
      mimeType: parsed.mimeType.startsWith('image/') ? parsed.mimeType : 'image/jpeg',
    });
  }

  return payloads;
}

export async function uriToBase64(uri: string, signal?: AbortSignal): Promise<string> {
  if (signal?.aborted) throw new DOMException('Scan cancelled', 'AbortError');
  const payloads = await urisToScanPayloads([uri], signal);
  return payloads[0]?.base64 ?? '';
}

export async function urisToBase64(uris: string[], signal?: AbortSignal): Promise<string[]> {
  const payloads = await urisToScanPayloads(uris, signal);
  return payloads.map((p) => p.base64);
}

/** Reuse already-compressed preview JPEGs for scanning (avoids re-encoding). */
export function scanPayloadFromStoredUri(uri: string): ScanImagePayload | null {
  const parsed = parseDataUri(uri);
  if (!parsed?.base64) return null;
  if (!parsed.mimeType.startsWith('image/')) return null;
  if (parsed.base64.length > MAX_UPLOAD_BASE64_CHARS) return null;
  return {
    base64: parsed.base64,
    mimeType: parsed.mimeType.startsWith('image/') ? parsed.mimeType : 'image/jpeg',
  };
}
