import type {
  AppSettings,
  BioDigitalTwin,
  CapacityLevel,
  LabResult,
  MealLog,
  Prescription,
  SymptomLog,
  Trimester,
} from '@/src/types';

export type BioDigitalTwinInput = Omit<
  BioDigitalTwin,
  'id' | 'createdAt' | 'updatedAt' | 'mealLogs' | 'symptoms'
> & {
  mealLogs?: MealLog[];
  symptoms?: SymptomLog[];
};

export type { AppSettings, BioDigitalTwin, CapacityLevel, LabResult, MealLog, Prescription, SymptomLog, Trimester };
