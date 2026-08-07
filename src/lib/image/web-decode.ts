/** Browser-only helpers to decode phone photo formats (HEIC/HEIF) before compression. */

function isHeicLike(mimeType?: string, fileName?: string | null): boolean {
  const mime = (mimeType ?? '').toLowerCase();
  const name = (fileName ?? '').toLowerCase();
  return (
    mime.includes('heic') ||
    mime.includes('heif') ||
    mime.includes('heic-sequence') ||
    name.endsWith('.heic') ||
    name.endsWith('.heif')
  );
}

/** HEIC files from iPhones often arrive with a generic MIME type in browsers. */
async function looksLikeHeicBlob(blob: Blob): Promise<boolean> {
  if (isHeicLike(blob.type)) return true;

  try {
    const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    // ISO BMFF: ....ftypheic / ftypheix / ftypmif1 / ftypmsf1
    if (header.length < 12) return false;
    const brand = String.fromCharCode(header[4], header[5], header[6], header[7]);
    if (brand !== 'ftyp') return false;
    const subtype = String.fromCharCode(header[8], header[9], header[10], header[11]);
    return ['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(subtype);
  } catch {
    return false;
  }
}

async function convertHeicBlob(blob: Blob): Promise<Blob> {
  const heic2any = (await import('heic2any')).default;
  const result = await heic2any({
    blob,
    toType: 'image/jpeg',
    quality: 0.92,
  });
  const converted = Array.isArray(result) ? result[0] : result;
  if (!(converted instanceof Blob)) {
    throw new Error('Could not convert photo format.');
  }
  return converted;
}

/**
 * Normalize any picked image blob to something browsers can draw (JPEG).
 * Converts HEIC/HEIF from iPhone and Mac; passes through JPEG/PNG/WebP as-is.
 */
export async function normalizeWebImageBlob(
  blob: Blob,
  mimeType?: string,
  fileName?: string | null
): Promise<Blob> {
  const heic =
    isHeicLike(mimeType ?? blob.type, fileName) || (await looksLikeHeicBlob(blob));

  if (heic) {
    return convertHeicBlob(blob);
  }

  return blob.type ? blob : new Blob([blob], { type: mimeType ?? 'application/octet-stream' });
}

/** When canvas decode fails, attempt HEIC conversion even if type metadata was missing. */
export async function normalizeWebImageBlobAfterDecodeFailure(blob: Blob): Promise<Blob | null> {
  try {
    if (await looksLikeHeicBlob(blob)) {
      return convertHeicBlob(blob);
    }
  } catch {
    return null;
  }
  return null;
}
