# Architecture

## Overview

Nourish is a **local-first** Expo mobile app. Sensitive health data (prescriptions, blood work, dietary restrictions) is stored in **SQLite** on-device and accessed only through `src/lib/storage/` and `src/features/bio-twin/service.ts`. No network calls originate from bio-twin modules.

## Layers

```
┌─────────────────────────────────────────┐
│  app/ — expo-router screens             │
├─────────────────────────────────────────┤
│  src/components — UI design system      │
├─────────────────────────────────────────┤
│  src/features — domain modules          │
│    bio-twin, recommendations, logging,  │
│    assistant, hydration, cravings, etc. │
├─────────────────────────────────────────┤
│  src/lib — shared services              │
│    storage, ai, medical, phase-engine   │
└─────────────────────────────────────────┘
```

## Data flow

1. **Onboarding** collects trimester, prescriptions, blood work, restrictions → saved to SQLite via `bio-twin/service`
2. **Phase engine** reads profile capacity + trimester → determines home UI state
3. **Recommendations** filter mock catalog by symptom tags and week
4. **Logging** writes meal logs append-only to SQLite
5. **Assistant** sends messages to `AIService` interface (mock provider today)

## State management

- **Zustand** — `useBioTwinStore` (profile), `useOnboardingStore` (draft during onboarding)
- **SQLite** — persistent profile, prescriptions, labs, meal logs
- **SecureStore** — onboarding completion flag

## Navigation

- `app/index.tsx` — redirects to onboarding or tabs based on SecureStore + profile
- `(onboarding)` — 5-step trust flow
- `(tabs)` — Home, Log, Learn, Ask
- Stack screens — settings, grocery, chart, partner, export, explain, recipe, postpartum

## Extension points

| Interface | File | Replace with |
|-----------|------|--------------|
| AI chat/vision | `src/lib/ai/types.ts` | OpenAI, on-device model, etc. |
| Wearables | `src/features/wearables/service.ts` | Apple Health, Oura SDK |
| PDF export | `src/features/clinician-export/service.ts` | expo-print |
| Chart OCR | `mockAIProvider.translateLabImage` | Vision API |

## Security model

- Health profile data: SQLite only, no sync
- Onboarding flag: SecureStore
- AI calls (future): should send minimal, anonymized context — never raw prescriptions/labs unless user explicitly opts in with separate consent
