import { create } from 'zustand';
import type { BioDigitalTwinInput } from '@/src/features/bio-twin/types';
import type { FieldMeta, MergedExtraction } from '@/src/lib/ai/extraction-types';
import type {
  ActivityLevel,
  ConfirmableItem,
  LabResult,
  Prescription,
  PregnancyType,
  Trimester,
} from '@/src/types';

interface ExtractionFieldMeta {
  dueDate?: FieldMeta;
  lmp?: FieldMeta;
  weight?: FieldMeta;
  height?: FieldMeta;
  pregnancyType?: FieldMeta;
  weekOfPregnancy?: FieldMeta;
  trimester?: FieldMeta;
  prescriptions?: FieldMeta;
  medicalConditions?: FieldMeta;
  allergies?: FieldMeta;
  labValues?: FieldMeta;
}

interface OnboardingDraft {
  email: string;
  displayName: string;
  dateOfBirth: string;
  trimester: Trimester;
  weekOfPregnancy: number;
  dueDate?: string;
  lmp?: string;
  weight?: string;
  height?: string;
  pregnancyType?: PregnancyType;
  prescriptions: Prescription[];
  medicalConditions: ConfirmableItem[];
  allergies: ConfirmableItem[];
  bloodWork: LabResult[];
  dietaryRestrictions: string[];
  activityLevel?: ActivityLevel;
  regionCuisine?: string;
  allergiesNoneConfirmed: boolean;
  conditionsNoneConfirmed: boolean;
  medicationsNoneConfirmed: boolean;
  scannedImages: string[];
  documentsScanned: boolean;
  extractionMeta: ExtractionFieldMeta;
}

const defaultDraft: OnboardingDraft = {
  email: '',
  displayName: '',
  dateOfBirth: '',
  trimester: 1,
  weekOfPregnancy: 8,
  prescriptions: [],
  medicalConditions: [],
  allergies: [],
  bloodWork: [],
  dietaryRestrictions: [],
  scannedImages: [],
  documentsScanned: false,
  extractionMeta: {},
  allergiesNoneConfirmed: false,
  conditionsNoneConfirmed: false,
  medicationsNoneConfirmed: false,
};

interface OnboardingState {
  draft: OnboardingDraft;
  setEmail: (email: string) => void;
  setDisplayName: (name: string) => void;
  setDateOfBirth: (dob: string) => void;
  setTrimester: (trimester: Trimester, week: number) => void;
  setDueDate: (date: string) => void;
  setLmp: (date: string) => void;
  setWeight: (weight: string) => void;
  setHeight: (height: string) => void;
  setPregnancyType: (type: PregnancyType) => void;
  setActivityLevel: (level: ActivityLevel) => void;
  setRegionCuisine: (value: string) => void;
  addPrescription: (rx: Omit<Prescription, 'id'>) => void;
  removePrescription: (id: string) => void;
  setPrescriptions: (rxs: Omit<Prescription, 'id'>[]) => void;
  confirmMedicationsNone: () => void;
  addMedicalCondition: (name: string, fromScan?: boolean) => void;
  removeMedicalCondition: (id: string) => void;
  confirmMedicalCondition: (id: string) => void;
  confirmConditionsNone: () => void;
  addAllergy: (name: string, fromScan?: boolean) => void;
  removeAllergy: (id: string) => void;
  confirmAllergy: (id: string) => void;
  confirmAllergiesNone: () => void;
  addLabResult: (lab: Omit<LabResult, 'id'>) => void;
  removeLabResult: (id: string) => void;
  setLabResults: (labs: Omit<LabResult, 'id'>[]) => void;
  setDietaryRestrictions: (restrictions: string[]) => void;
  toggleRestriction: (restriction: string) => void;
  addScannedImage: (uri: string) => void;
  removeScannedImage: (uri: string) => void;
  applyMergedExtraction: (merged: MergedExtraction) => void;
  toProfileInput: () => BioDigitalTwinInput;
  reset: () => void;
}

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function toConfirmableItems(names: string[], fromScan: boolean): ConfirmableItem[] {
  return names.map((name) => ({
    id: generateId(),
    name,
    confirmed: false,
    fromScan,
  }));
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  draft: defaultDraft,

  setEmail: (email) => set((s) => ({ draft: { ...s.draft, email } })),

  setDisplayName: (displayName) => set((s) => ({ draft: { ...s.draft, displayName } })),

  setDateOfBirth: (dateOfBirth) => set((s) => ({ draft: { ...s.draft, dateOfBirth } })),

  setTrimester: (trimester, week) =>
    set((s) => ({ draft: { ...s.draft, trimester, weekOfPregnancy: week } })),

  setDueDate: (date) => set((s) => ({ draft: { ...s.draft, dueDate: date } })),

  setLmp: (date) => set((s) => ({ draft: { ...s.draft, lmp: date } })),

  setWeight: (weight) => set((s) => ({ draft: { ...s.draft, weight } })),

  setHeight: (height) => set((s) => ({ draft: { ...s.draft, height } })),

  setPregnancyType: (pregnancyType) => set((s) => ({ draft: { ...s.draft, pregnancyType } })),

  setActivityLevel: (activityLevel) => set((s) => ({ draft: { ...s.draft, activityLevel } })),

  setRegionCuisine: (regionCuisine) => set((s) => ({ draft: { ...s.draft, regionCuisine } })),

  addPrescription: (rx) =>
    set((s) => ({
      draft: {
        ...s.draft,
        prescriptions: [...s.draft.prescriptions, { ...rx, id: generateId() }],
      },
    })),

  removePrescription: (id) =>
    set((s) => ({
      draft: { ...s.draft, prescriptions: s.draft.prescriptions.filter((p) => p.id !== id) },
    })),

  setPrescriptions: (rxs) =>
    set((s) => ({
      draft: {
        ...s.draft,
        medicationsNoneConfirmed: false,
        prescriptions: rxs.map((rx) => ({ ...rx, id: generateId() })),
      },
    })),

  confirmMedicationsNone: () =>
    set((s) => ({
      draft: { ...s.draft, medicationsNoneConfirmed: true, prescriptions: [] },
    })),

  addMedicalCondition: (name, fromScan = false) =>
    set((s) => {
      const trimmed = name.trim();
      if (!trimmed) return s;
      if (s.draft.medicalConditions.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) return s;
      return {
        draft: {
          ...s.draft,
          conditionsNoneConfirmed: false,
          medicalConditions: [
            ...s.draft.medicalConditions,
            { id: generateId(), name: trimmed, confirmed: !fromScan, fromScan },
          ],
        },
      };
    }),

  removeMedicalCondition: (id) =>
    set((s) => ({
      draft: { ...s.draft, medicalConditions: s.draft.medicalConditions.filter((c) => c.id !== id) },
    })),

  confirmMedicalCondition: (id) =>
    set((s) => ({
      draft: {
        ...s.draft,
        conditionsNoneConfirmed: false,
        medicalConditions: s.draft.medicalConditions.map((c) =>
          c.id === id ? { ...c, confirmed: true } : c
        ),
      },
    })),

  confirmConditionsNone: () =>
    set((s) => ({
      draft: { ...s.draft, conditionsNoneConfirmed: true, medicalConditions: [] },
    })),

  addAllergy: (name, fromScan = false) =>
    set((s) => {
      const trimmed = name.trim();
      if (!trimmed) return s;
      if (s.draft.allergies.some((a) => a.name.toLowerCase() === trimmed.toLowerCase())) return s;
      return {
        draft: {
          ...s.draft,
          allergiesNoneConfirmed: false,
          allergies: [
            ...s.draft.allergies,
            { id: generateId(), name: trimmed, confirmed: !fromScan, fromScan },
          ],
        },
      };
    }),

  removeAllergy: (id) =>
    set((s) => ({
      draft: { ...s.draft, allergies: s.draft.allergies.filter((a) => a.id !== id) },
    })),

  confirmAllergy: (id) =>
    set((s) => ({
      draft: {
        ...s.draft,
        allergiesNoneConfirmed: false,
        allergies: s.draft.allergies.map((a) => (a.id === id ? { ...a, confirmed: true } : a)),
      },
    })),

  confirmAllergiesNone: () =>
    set((s) => ({
      draft: { ...s.draft, allergiesNoneConfirmed: true, allergies: [] },
    })),

  addLabResult: (lab) =>
    set((s) => ({
      draft: {
        ...s.draft,
        bloodWork: [...s.draft.bloodWork, { ...lab, id: generateId() }],
      },
    })),

  removeLabResult: (id) =>
    set((s) => ({
      draft: { ...s.draft, bloodWork: s.draft.bloodWork.filter((l) => l.id !== id) },
    })),

  setLabResults: (labs) =>
    set((s) => ({
      draft: {
        ...s.draft,
        bloodWork: labs.map((lab) => ({ ...lab, id: generateId() })),
      },
    })),

  setDietaryRestrictions: (restrictions) =>
    set((s) => ({ draft: { ...s.draft, dietaryRestrictions: restrictions } })),

  toggleRestriction: (restriction) =>
    set((s) => {
      const current = s.draft.dietaryRestrictions;
      const next = current.includes(restriction)
        ? current.filter((r) => r !== restriction)
        : [...current, restriction];
      return { draft: { ...s.draft, dietaryRestrictions: next } };
    }),

  addScannedImage: (uri) =>
    set((s) => ({
      draft: { ...s.draft, scannedImages: [...s.draft.scannedImages, uri] },
    })),

  removeScannedImage: (uri) =>
    set((s) => ({
      draft: { ...s.draft, scannedImages: s.draft.scannedImages.filter((u) => u !== uri) },
    })),

  applyMergedExtraction: ({ data, fieldMeta }) =>
    set((s) => {
      const draft = { ...s.draft, documentsScanned: true, extractionMeta: { ...s.draft.extractionMeta, ...fieldMeta } };

      if (data.displayName?.trim()) draft.displayName = data.displayName.trim();
      if (data.dateOfBirth?.trim()) draft.dateOfBirth = data.dateOfBirth.trim();
      if (data.trimester) draft.trimester = data.trimester;
      if (data.weekOfPregnancy) draft.weekOfPregnancy = data.weekOfPregnancy;

      if (data.dueDate?.trim()) draft.dueDate = data.dueDate.trim();
      if (data.lmp?.trim()) draft.lmp = data.lmp.trim();
      if (data.weight?.trim()) draft.weight = data.weight.trim();
      if (data.height?.trim()) draft.height = data.height.trim();
      if (data.pregnancyType) draft.pregnancyType = data.pregnancyType;

      if (data.prescriptions.length > 0) {
        draft.prescriptions = data.prescriptions.map((rx) => ({ ...rx, id: generateId() }));
        draft.medicationsNoneConfirmed = false;
      }

      if (data.medicalConditions.length > 0) {
        draft.medicalConditions = data.medicalConditions.map((name) => ({
          id: generateId(),
          name,
          confirmed: true,
          fromScan: true,
        }));
        draft.conditionsNoneConfirmed = false;
      }

      if (data.allergies.length > 0) {
        draft.allergies = data.allergies.map((name) => ({
          id: generateId(),
          name,
          confirmed: true,
          fromScan: true,
        }));
        draft.allergiesNoneConfirmed = false;
      }

      if (data.labValues.length > 0) {
        draft.bloodWork = data.labValues.map((lab) => ({
          ...lab,
          id: generateId(),
        }));
      }

      return { draft };
    }),

  toProfileInput: () => {
    const { draft } = get();
    return {
      trimester: draft.trimester,
      weekOfPregnancy: draft.weekOfPregnancy,
      dueDate: draft.dueDate,
      phase: 'pregnancy' as const,
      prescriptions: draft.prescriptions,
      bloodWork: draft.bloodWork,
      dietaryRestrictions: draft.dietaryRestrictions,
      capacityLevel: 'normal' as const,
      settings: {
        hydrationReminderEnabled: false,
        goodEnoughModeEnabled: false,
        partnerModeEnabled: false,
        onboardingComplete: true,
        displayName: draft.displayName.trim() || undefined,
        dateOfBirth: draft.dateOfBirth.trim() || undefined,
      },
    };
  },

  reset: () => set({ draft: defaultDraft }),
}));
