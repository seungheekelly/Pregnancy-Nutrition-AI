# Design Principles

Calm design responses derived from the product research — encoded in components and copy constants.

## Psychology we're designing for

- **Threat-coded eating** — every food choice feels like a safety decision
- **Contradictory authority** — doctor vs. forum vs. family advice
- **Fluctuating capacity** — week 10 meal-planner vs. week 12 nausea
- **Guilt loops** — missing water/protein feels like failing the baby

## Calm design rules

### No red states, no streaks

- Use warm neutrals + soft sage/teal accents (`src/constants/design.ts`)
- `ProgressHint` uses directional language: "a bit more calcium would help" — never "400mg short"
- No streak counters, no "you're behind" messaging

### Progressive disclosure

- One primary action per screen
- `ProgressiveDisclosure` component — details on tap, never forced on load
- Home shows one primary suggestion; secondary options are available but not overwhelming

### Motion and copy that de-escalate

- `SoftAlert` slides in gently (Reanimated) — never pings or exclaims
- Notifications for hydration use `sound: false`
- Red-flag medical alerts are visible and urgent in tone, but still use soft slide-in — not alarm bells

### Trust before personalization

- Onboarding welcome screen explains on-device storage **before** any data collection
- Disclaimers on every explanation and chat response
- "Ask Nourish" — never "AI doctor"

## Adaptive home states

| State | UI behavior |
|-------|-------------|
| `normal` | Full suggestions + secondary recs |
| `low` | Iron/protein-focused gentle options |
| `nausea` | Bland, cold, ginger-friendly only |
| `good-enough` | Affirmations only — no new suggestions |

Dev mode on home screen allows previewing states (removed in production builds).

## Zero-tracking logging UX

Show before/after comparison on Log screen:
- **Typical app**: enter calories, protein, carbs, fat
- **Nourish**: snap photo or speak naturally — confirm or nudge

Logging supports retroactive entry — no pressure to log before eating.

## Partner mode

Read-only, simplified language focused on *how to help* — not monitoring or surveillance.

## Good-enough mode

Deliberate low-effort setting. Home switches to affirm-only copy. Strong calm-design signature.
