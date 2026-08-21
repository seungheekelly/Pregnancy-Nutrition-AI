export interface LabelServingInfo {
  /** Servings in the whole package, when readable from the label. */
  servingsPerContainer: number | null;
  /** Serving size line from the label, e.g. "1 cup (245g)". */
  servingSizeDescription: string | null;
}

export function scaleMealScanMacros<T extends { proteinG: number; fatsG: number; carbsG: number }>(
  macros: T,
  servingCount: number
): T {
  const count = Math.max(1, servingCount);
  return {
    ...macros,
    proteinG: Math.round(macros.proteinG * count),
    fatsG: Math.round(macros.fatsG * count),
    carbsG: Math.round(macros.carbsG * count),
  };
}

export function parseLabelServingInfo(raw: unknown): LabelServingInfo {
  if (!raw || typeof raw !== 'object') {
    return { servingsPerContainer: null, servingSizeDescription: null };
  }

  const data = raw as Record<string, unknown>;
  const servingsRaw = data.servingsPerContainer;
  let servingsPerContainer: number | null = null;
  if (typeof servingsRaw === 'number' && Number.isFinite(servingsRaw) && servingsRaw > 0) {
    servingsPerContainer = Math.round(servingsRaw * 10) / 10;
  } else if (typeof servingsRaw === 'string' && servingsRaw.trim()) {
    const parsed = Number(servingsRaw);
    if (Number.isFinite(parsed) && parsed > 0) {
      servingsPerContainer = Math.round(parsed * 10) / 10;
    }
  }

  const servingSizeDescription =
    typeof data.servingSizeDescription === 'string' && data.servingSizeDescription.trim()
      ? data.servingSizeDescription.trim()
      : null;

  return { servingsPerContainer, servingSizeDescription };
}

/** Packaged label scans log the product name — not raw label ingredient fragments. */
export function normalizeLabelScanItems(title: string, items: string[]): string[] {
  const cleanTitle = title.trim();
  if (!cleanTitle || /^could not read label$/i.test(cleanTitle)) {
    return items.length > 0 ? [items[0]!] : [];
  }
  return [cleanTitle];
}

export function buildLabelLogInferredItems(title: string, servingCount: number): string[] {
  const cleanTitle = title.trim();
  if (!cleanTitle) return [];
  if (servingCount <= 1) return [cleanTitle];
  const label = servingCount === 1 ? 'serving' : 'servings';
  return [`${servingCount} ${label} ${cleanTitle}`];
}
