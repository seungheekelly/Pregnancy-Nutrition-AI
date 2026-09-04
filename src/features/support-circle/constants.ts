import type {
  SupportCircleAccessLevel,
  SupportCircleFeatureAccess,
  SupportCircleFeatureId,
  SupportCircleRelationship,
} from '@/src/types';

export const SUPPORT_CIRCLE_RELATIONSHIPS: {
  id: SupportCircleRelationship;
  label: string;
}[] = [
  { id: 'partner', label: 'Partner' },
  { id: 'parent', label: 'Parent' },
  { id: 'sibling', label: 'Sibling' },
  { id: 'friend', label: 'Friend' },
  { id: 'other', label: 'Other' },
];

export const SUPPORT_CIRCLE_FEATURES: {
  id: SupportCircleFeatureId;
  label: string;
  description: string;
}[] = [
  {
    id: 'meals',
    label: 'Meals & nutrition',
    description: 'What she ate and nutrient highlights.',
  },
  {
    id: 'mealPlan',
    label: 'Meal plan',
    description: 'Meals planned for the day.',
  },
  {
    id: 'hydration',
    label: 'Hydration',
    description: 'Water reminders and intake.',
  },
  {
    id: 'symptoms',
    label: 'Symptoms',
    description: 'Logged symptoms for the day.',
  },
];

export const ACCESS_LEVELS: { id: SupportCircleAccessLevel; label: string }[] = [
  { id: 'hidden', label: 'Hidden' },
  { id: 'view', label: 'Can view' },
  { id: 'edit', label: 'Can edit' },
];

export const DEFAULT_FEATURE_ACCESS: SupportCircleFeatureAccess = {
  meals: 'view',
  mealPlan: 'view',
  hydration: 'view',
  symptoms: 'view',
};

/** Store listing URL when published. Until then, this opens the in-app download screen. */
export const APP_DOWNLOAD_URL_FALLBACK = 'https://mothered.app/get';
