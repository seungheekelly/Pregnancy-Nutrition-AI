import type { ActivityLevel, BioDigitalTwin, PregnancyType, Trimester } from '@/src/types';

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

export interface PersonalizedIntakeTargets {
  caloriesKcal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
  fiberG: number;
  /** True when weight/height were enough to personalize calories/protein/fat. */
  personalized: boolean;
  bmiCategory: BmiCategory | null;
  weightGainRangeKg: [number, number] | null;
}

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

/** Flat pregnancy RDAs that do not scale with body size. */
export const FLAT_CARBS_G = 175;
export const FLAT_FIBER_G = 28;
export const FLAT_PROTEIN_FALLBACK_G = 71;

function parseNumber(raw: string | undefined): number | null {
  if (!raw?.trim()) return null;
  const match = raw.replace(/,/g, '').match(/([\d.]+)/);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isFinite(value) ? value : null;
}

/** Parse weight strings like "65 kg", "143 lb", "143". Defaults to kg if unit unclear and value < 140. */
export function parseWeightKg(raw: string | undefined): number | null {
  if (!raw?.trim()) return null;
  const lower = raw.toLowerCase();
  const value = parseNumber(raw);
  if (value == null || value <= 0) return null;
  if (/\b(lb|lbs|pound)/.test(lower)) return value * 0.453592;
  if (/\b(kg|kilo)/.test(lower)) return value;
  // Heuristic: values over 140 without a unit are more likely pounds
  if (value > 140) return value * 0.453592;
  return value;
}

/** Parse height like "165 cm", "5'4\"", "5 ft 4 in". */
export function parseHeightCm(raw: string | undefined): number | null {
  if (!raw?.trim()) return null;
  const lower = raw.toLowerCase().trim();
  const feetInch = lower.match(/(\d+)\s*(?:'|ft|feet)\s*(\d+)?/);
  if (feetInch) {
    const feet = Number(feetInch[1]);
    const inches = Number(feetInch[2] ?? 0);
    return (feet * 12 + inches) * 2.54;
  }
  const value = parseNumber(raw);
  if (value == null || value <= 0) return null;
  if (/\b(in|inch)/.test(lower)) return value * 2.54;
  if (/\bcm\b/.test(lower)) return value;
  // Bare numbers: treat as cm if plausible, else inches
  if (value < 90) return value * 2.54;
  return value;
}

export function ageFromDateOfBirth(dateOfBirth: string | undefined, now = new Date()): number | null {
  if (!dateOfBirth?.trim()) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  let age = now.getFullYear() - dob.getFullYear();
  const monthDiff = now.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) age -= 1;
  if (age < 14 || age > 60) return null;
  return age;
}

export function computeBmi(weightKg: number, heightCm: number): number {
  const meters = heightCm / 100;
  return weightKg / (meters * meters);
}

export function categorizeBmi(bmi: number): BmiCategory {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
}

function trimesterCalorieAddon(category: BmiCategory, trimester: Trimester): number {
  if (category === 'underweight') {
    if (trimester === 1) return 150;
    if (trimester === 2) return 200;
    return 300;
  }
  if (category === 'normal') {
    if (trimester === 1) return 0;
    if (trimester === 2) return 340;
    return 450;
  }
  // Overweight / obese — use lower clinical end
  if (trimester === 1) return 0;
  if (trimester === 2) return 200;
  return 300;
}

function multiplesAddon(pregnancyType: PregnancyType | undefined): number {
  return pregnancyType === 'multiples' ? 600 : 0;
}

function weightGainRange(category: BmiCategory, pregnancyType: PregnancyType | undefined): [number, number] {
  if (pregnancyType === 'multiples' && category === 'normal') return [16.8, 24.5];
  if (category === 'underweight') return [12.5, 18];
  if (category === 'normal') return [11.5, 16];
  if (category === 'overweight') return [7, 11.5];
  return [5, 9];
}

/**
 * Personalized pregnancy intake targets.
 * - Calories: Mifflin-St Jeor × activity + trimester/BMI (+ multiples)
 * - Protein: 1.0 g × current weight kg (fallback 71 g)
 * - Fat: ~30% of calorie target ÷ 9
 * - Carbs / fiber: flat RDAs
 */
export function getPersonalizedIntakeTargets(profile: BioDigitalTwin): PersonalizedIntakeTargets {
  const weightKg = parseWeightKg(profile.settings.weight);
  const heightCm = parseHeightCm(profile.settings.height);
  const age = ageFromDateOfBirth(profile.settings.dateOfBirth) ?? 30;
  const activity = profile.settings.activityLevel ?? 'light';
  const trimester = profile.trimester;
  const pregnancyType = profile.settings.pregnancyType;

  if (weightKg != null && heightCm != null) {
    const bmi = computeBmi(weightKg, heightCm);
    const category = categorizeBmi(bmi);
    const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    const tdee = bmr * ACTIVITY_FACTOR[activity];
    const calories = Math.round(
      tdee + trimesterCalorieAddon(category, trimester) + multiplesAddon(pregnancyType)
    );
    const proteinG = Math.round(Math.min(140, Math.max(55, weightKg * 1.0)));
    const fatG = Math.round((calories * 0.3) / 9);

    return {
      caloriesKcal: Math.max(1600, calories),
      proteinG,
      fatG: Math.max(45, fatG),
      carbsG: FLAT_CARBS_G,
      fiberG: FLAT_FIBER_G,
      personalized: true,
      bmiCategory: category,
      weightGainRangeKg: weightGainRange(category, pregnancyType),
    };
  }

  if (weightKg != null) {
    const proteinG = Math.round(Math.min(140, Math.max(55, weightKg * 1.0)));
    // Without height, use a gentle mid-range calorie assumption for fat %
    const calories = 2200 + (trimester === 3 ? 450 : trimester === 2 ? 340 : 0);
    return {
      caloriesKcal: calories,
      proteinG,
      fatG: Math.round((calories * 0.3) / 9),
      carbsG: FLAT_CARBS_G,
      fiberG: FLAT_FIBER_G,
      personalized: true,
      bmiCategory: null,
      weightGainRangeKg: null,
    };
  }

  return {
    caloriesKcal: 2200,
    proteinG: FLAT_PROTEIN_FALLBACK_G,
    fatG: Math.round((2200 * 0.3) / 9),
    carbsG: FLAT_CARBS_G,
    fiberG: FLAT_FIBER_G,
    personalized: false,
    bmiCategory: null,
    weightGainRangeKg: null,
  };
}
