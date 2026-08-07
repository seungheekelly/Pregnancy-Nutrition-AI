# Nourish — Pregnancy Nutrition AI

An AI-forward, zero-tracking nutrition companion for pregnant women. Built with **Expo (React Native)**, **local-first storage**, and a **calm design system** that adapts to fluctuating capacity — not static goals.

## Quick start

```bash
npm install
npm start
```

Then press `i` for iOS Simulator or `a` for Android emulator.

## Product principles

- **On-device privacy** — prescriptions, blood work, and health data never leave the device
- **Zero tracking** — photo/voice logging, not manual macro entry
- **Calm design** — no red states, streaks, or deficit language
- **Grounded explanations** — every recommendation links to legitimate medical citations
- **AI as support** — chat is helpful, not the centerpiece; red-flag symptoms route to "call your provider"

## Project structure

```
app/                    # expo-router screens (onboarding, tabs, settings)
src/
  components/           # calm UI design system
  features/             # modular feature placeholders
  lib/                  # storage, AI interface, medical content, phase engine
  constants/            # design tokens and copy
docs/                   # architecture, design principles, medical disclaimers
```

## Main screens

| Screen | Route | Purpose |
|--------|-------|---------|
| Trust onboarding | `/(onboarding)/welcome` | Consent + local data explanation |
| Adaptive home | `/(tabs)/` | State-driven suggestions |
| Ambient logging | `/(tabs)/log` | Photo/voice/craving logging |
| Learn | `/(tabs)/learn` | Grounded explanations |
| Ask Nourish | `/(tabs)/ask` | AI chat with red-flag routing |
| Settings | `/settings` | Hydration, good-enough mode, partner view |

## Feature modules

All features have typed service interfaces and placeholder implementations:

- Bio-digital twin (SQLite + Zustand)
- Recommendations by trimester/symptom
- Hydration reminders (expo-notifications)
- Chart translator (mock OCR)
- Partner read-only view
- Clinician export (Share API)
- Craving translator
- Wearables/HRV (placeholder)
- Postpartum continuity (coming soon)

## Swapping in real AI

Replace `src/lib/ai/mock-provider.ts` with a real provider implementing the `AIService` interface in `src/lib/ai/types.ts`. UI modules won't need changes.

## Medical disclaimer

This app provides educational nutrition guidance only. It does not diagnose, prescribe, or replace care from an OB/GYN or midwife. See [docs/MEDICAL-DISCLAIMERS.md](docs/MEDICAL-DISCLAIMERS.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Design principles](docs/DESIGN-PRINCIPLES.md)
- [Medical disclaimers](docs/MEDICAL-DISCLAIMERS.md)
