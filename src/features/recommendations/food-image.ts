import { useEffect, useState } from 'react';
import { useAction, useQuery } from 'convex/react';

import { suggestionMockups } from '@/src/assets/images';
import { api } from '@/convex/_generated/api';
import { getConvexClient } from '@/src/lib/convex/client';
import type { Recommendation } from '@/src/types';

/** Bump when the photography brief changes so cached photos regenerate. */
export const SUGGESTION_IMAGE_CACHE_VERSION = 'v1-topdown-white-table';

const PHOTOGRAPHY_BRIEF = `Photorealistic overhead food photograph, perfectly flat-lay, camera looking straight down. Square 1:1 crop.

Setting: a bright, clean, painted off-white wooden table with a subtle grain. Soft, diffused natural daylight and very gentle shadows. Airy, minimal, editorial food photography.

Composition: the food or drink is the only subject, slightly off-center is fine. Use a simple round ceramic bowl, plate, glass, or mug as needed. At most one slim wooden spoon if it belongs with the food. Leave clean white table around the subject.

Do not include: napkins, linen, paper, extra side dishes, mint sprigs unless they are part of the food, cutlery except the optional wooden spoon, text, logos, people, hands, or watermarks.`;

const inFlight = new Set<string>();
const failed = new Set<string>();
const localUrls = new Map<string, string>();

let generationQueue: Promise<void> = Promise.resolve();
let quotaPaused = false;

export function suggestionImageCacheKey(rec: Recommendation): string {
  return `suggestion:${rec.id}:${SUGGESTION_IMAGE_CACHE_VERSION}`;
}

export function getSuggestionMockup(recId: string) {
  if (recId in suggestionMockups) {
    return suggestionMockups[recId as keyof typeof suggestionMockups];
  }
  return null;
}

/** Bundled catalog photo for a dashboard suggestion — never wait on generated images. */
const PHOTO_ID_BY_NEED: Record<string, string> = {
  nausea: 'rec-3',
  hydration: 'rec-3',
  headache: 'rec-3',
  'braxton-hicks': 'rec-3',
  fatigue: 'rec-2',
  dizziness: 'rec-2',
  insomnia: 'rec-1',
  heartburn: 'rec-10',
  breathlessness: 'rec-10',
  'mood-swings': 'rec-6',
  constipation: 'rec-18',
  swelling: 'rec-17',
  cramping: 'rec-1',
  'back-pain': 'rec-14',
  'frequent-urination': 'rec-3',
  other: 'rec-1',
};

export function getCatalogFoodPhoto(rec: { id: string; contextNeed?: string }) {
  return (
    getSuggestionMockup(rec.id) ??
    (rec.contextNeed ? getSuggestionMockup(PHOTO_ID_BY_NEED[rec.contextNeed] ?? '') : null) ??
    getSuggestionMockup('rec-3')
  );
}

export function catalogFoodIdForNeed(need?: string | null) {
  if (need && PHOTO_ID_BY_NEED[need]) return PHOTO_ID_BY_NEED[need];
  return 'rec-3';
}

export function buildSuggestionImagePrompt(rec: Recommendation): string {
  const subject = rec.imageSubject?.trim() || rec.title;
  return `${PHOTOGRAPHY_BRIEF}

Photograph this exactly: ${subject}
Short context: ${rec.title}. ${rec.description}

Fill the square frame with the white table and this food or drink only.`;
}

function isQuotaError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /IMAGE_QUOTA_EXCEEDED|429|quota/i.test(message);
}

export function useSuggestionImage(rec: Recommendation | null): {
  url: string | null;
  loading: boolean;
} {
  const convexReady = Boolean(getConvexClient());
  const cacheKey = rec ? suggestionImageCacheKey(rec) : '';
  const cached = useQuery(
    api.foodImages.getByCacheKey,
    convexReady && rec ? { cacheKey } : 'skip'
  );
  const ensureImage = useAction(api.foodImageGen.ensureSuggestionImage);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!rec || !convexReady) return;
    if (getSuggestionMockup(rec.id)) {
      setGenerating(false);
      return;
    }
    if (cached?.url || localUrls.has(cacheKey)) {
      if (cached?.url) localUrls.set(cacheKey, cached.url);
      setGenerating(false);
      return;
    }
    if (cached === undefined || failed.has(cacheKey) || quotaPaused) {
      setGenerating(false);
      return;
    }

    if (inFlight.has(cacheKey)) {
      setGenerating(true);
      return;
    }

    inFlight.add(cacheKey);
    setGenerating(true);

    const run = generationQueue.then(async () => {
      if (quotaPaused || localUrls.has(cacheKey) || failed.has(cacheKey)) return;
      const result = await ensureImage({
        cacheKey,
        title: rec.title,
        prompt: buildSuggestionImagePrompt(rec),
      });
      if (result?.url) {
        localUrls.set(cacheKey, result.url);
        return;
      }
      if (result?.error === 'IMAGE_QUOTA_EXCEEDED') {
        quotaPaused = true;
        failed.add(cacheKey);
      }
    });

    generationQueue = run.then(
      () => undefined,
      () => undefined
    );

    void run
      .catch((error) => {
        if (isQuotaError(error)) {
          quotaPaused = true;
        } else {
          console.error('[suggestion-image] generate failed:', error);
        }
        failed.add(cacheKey);
      })
      .finally(() => {
        inFlight.delete(cacheKey);
        setGenerating(false);
      });
  }, [cacheKey, cached, convexReady, ensureImage, rec]);

  return {
    url: cached?.url ?? localUrls.get(cacheKey) ?? null,
    loading: Boolean(
      convexReady &&
        rec &&
        !cached?.url &&
        !localUrls.has(cacheKey) &&
        !failed.has(cacheKey) &&
        !quotaPaused &&
        !getSuggestionMockup(rec.id) &&
        generating
    ),
  };
}
