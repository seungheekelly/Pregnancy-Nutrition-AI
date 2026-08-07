# Medical Disclaimers

## Global disclaimer (shown in app)

> This information is educational and not a medical diagnosis. Always follow your OB/GYN or midwife for personal medical advice.

This appears on explanation screens, chat responses, chart translation, and partner view.

## Citation sources

Content is seeded from established guidelines:

| Topic | Source | Notes |
|-------|--------|-------|
| Hydration | ACOG / [PMC11075850](https://pmc.ncbi.nlm.nih.gov/articles/PMC11075850/) | 2.3–3L/day; blood volume +40–50% |
| Nausea — ginger | ACOG | Reasonable non-pharmacologic option |
| Nausea — B6/doxylamine | ACOG / Contemporary OB/GYN | First-line pharmacotherapy |
| Acupressure | Systematic review | Mixed evidence — framed as "some women find this helps" |

## AI assistant boundaries

The assistant (`Ask Nourish`):

- **Does**: answer "what does this mean" and "is this common" nutrition questions
- **Does not**: diagnose, prescribe, or override OB/GYN guidance
- **Red-flag routing**: bleeding, severe pain, decreased fetal movement, preeclampsia signs → immediate "contact your provider" CTA

Red-flag patterns are defined in `src/features/assistant/red-flag-router.ts`.

## Chart translator

Lab result explanations are **educational context**, not clinical interpretation. Users are directed to their provider for full panel interpretation.

## Clinician export

Summary is user-generated from on-device data. Not transmitted to any provider automatically. User controls sharing via system Share sheet.

## Product language

- Never use "AI doctor" in UI copy
- Use "companion", "Ask Nourish", or "nutrition guidance"
- Avoid presenting acupressure/wrist stimulation as clinically proven

## Regulatory note

This scaffold is not FDA-cleared or clinically validated software. Before production launch, consult regulatory counsel for health-adjacent app classification in target markets.
