import type { Citation } from '@/src/types';

export const citations: Record<string, Citation> = {
  hydration_acog: {
    id: 'hydration_acog',
    source: 'ACOG / NIH PMC',
    title: 'Hydration during pregnancy',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11075850/',
    quote:
      'ACOG recommends 2.3 to 3 liters of total fluid per day during pregnancy (roughly 8–12 cups), increasing with trimester, activity, and heat.',
  },
  blood_volume: {
    id: 'blood_volume',
    source: 'ACOG',
    title: 'Increased blood volume in pregnancy',
    quote:
      'Blood volume increases by 40–50% to support placental circulation and fetal development.',
  },
  amniotic_fluid: {
    id: 'amniotic_fluid',
    source: 'ACOG',
    title: 'Amniotic fluid composition',
    quote: 'Amniotic fluid is composed almost entirely of water.',
  },
  ginger_nausea: {
    id: 'ginger_nausea',
    source: 'ACOG',
    title: 'Ginger for nausea',
    quote:
      'Ginger has some beneficial effect on nausea and is a reasonable non-pharmacologic option during pregnancy.',
  },
  b6_doxylamine: {
    id: 'b6_doxylamine',
    source: 'ACOG / Contemporary OB/GYN',
    title: 'Vitamin B6 and doxylamine',
    quote:
      'Vitamin B6 alone or combined with doxylamine is considered safe, effective, first-line pharmacotherapy for nausea.',
  },
  acupressure_mixed: {
    id: 'acupressure_mixed',
    source: 'Systematic review',
    title: 'P6 acupressure evidence',
    quote:
      'Evidence for P6 acupressure/acupuncture is mixed — some women find wrist stimulation helpful, but trials show no consistent significant difference vs. placebo.',
  },
};

export function getCitation(id: string): Citation | undefined {
  return citations[id];
}

export function getCitations(ids: string[]): Citation[] {
  return ids.map((id) => citations[id]).filter(Boolean) as Citation[];
}
