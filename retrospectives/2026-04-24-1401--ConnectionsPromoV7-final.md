# Retrospective — ConnectionsPromoV7 (final, 9:16 + 4:5)

**Date:** 2026-04-24 14:01
**Renders:**
- 9:16: `out/connections-helper/!promo-v7-portrait-udcount--2026-04-24-1400.mp4`
- 4:5: `out/connections-helper/!promo-v7-4x5-udcount--2026-04-24-1401.mp4`
- Poster 9:16: `out/connections-helper/poster.png`
- Poster 4:5: `out/connections-helper/poster-4x5.png`

**Status:** ✓ validated by user. The 4:5 render and its poster were **posted to LinkedIn** on 2026-04-24.

## Spec
- Compositions: `ConnectionsPromoV7Portrait` (1080×1920), `ConnectionsPromoV7FourFive` (1080×1350), `ConnectionsHelperPoster` (1080×1920), `ConnectionsHelperPoster4x5` (1080×1350)
- Duration: 685 frames @ 30fps (~22.8s)
- Target platform: LinkedIn primary (4:5 mobile feed), 9:16 secondary for X / vertical shorts
- One component (`PromoV7Portrait.tsx`) powers both ratios via `useVideoConfig().height` branching

## Scenes (685f total)
1. **Scene 0 — HelperIntro** (90f): brand wordmark + "Ever need help?" hook
2. **Scene A — NYTSplash** (90f): purple NYT splash, Play auto-presses at frame 60
3. **Scene B — NYTBoard** (240f): 4×4 grid staggers in, MUG self-selects, zooms into helper
4. **Scene C — HelperApp** (210f): date nav, Unlock Hints, MUG card, **UD click interaction + count swap at sC+118**
5. **Scene D — CTA** (120f): sign-off chime + bass, puzzle icon, URL pill

Transitions: fade 15 → fade 15 → slide-from-bottom 20 → slide 15.

## Music
`audio/music/kevin-macleod-deliberate-thought.mp3` — full bed, volume 0.36, 60f fade-in, 80f fade-out.

## SFX (by scene)
- **Scene 0:** `pro-appear-sparkle` @ 0 (0.12), `pro-appear-pop` @ 32 (0.1)
- **Scene A:** `pro-impact-blow` @ sA (0.12), `pro-appear-sparkle` @ sA+14 (0.1), `pro-appear-click` @ sA+62 (0.18, *was* sA+90 — click was landing late)
- **Scene B:** `pro-appear-pop` ×6 at sB + [32, 42, 52, 62, 72, 80] (0.2), `pro-appear-click` @ sB+130, `showcase-v3-depth` @ sB+170, `pro-impact-bass-short` @ sB+230
- **Scene C:** `pro-impact-bass-short` @ sC (0.14), `pro-appear-pop` ×3 at sC + [40, 65, 90], `pro-appear-click` @ sC+118 (0.22, UD tap)
- **Scene D:** `pro-notify-correct` @ sD+40 (0.38) + `pro-impact-bass-short` @ sD+40 (0.14)

## Copy
- Hook: **"Ever need help?"**
- Splash subtitle: **"Group words that share a common thread."**
- Hero card (MW state): **MUG — "A cylindrical drinking cup."** / 13 more definitions
- Hero card (UD state after click): **MUG — "British slang for a fool, or someone who'll do anything you ask."** / 3 more definitions

## User-validated decisions (this round)
- **UD click feature-beat.** New interaction at sC+118: UD source icon pulses green, active source swaps MW→UD, definition cross-fades, "13 more definitions" → "3 more definitions". Demos the multi-source feature without narration.
- **Real definitions, not invented.** MW and UD text pulled live (first UD fetch was a meta-joke, re-fetched for substance).
- **Dynamic count pill.** Count reflects real app behaviour — 13 on MW, 3 on UD. Tiny detail, builds credibility.
- **Click-sound fix.** `pro-appear-click` moved from sA+90 → sA+62 to match the Play button press (was feeling detached).
- **4:5 variant via `useVideoConfig()` branching**, not a forked component. `isShort = height < 1500` toggles `headerTop` 220→110 and `gridOffset` 440→260 so Submit/Shuffle/Deselect stay visible at 1350h.
- **Poster at matching aspect ratio.** 1080×1920 for 9:16, 1080×1350 for 4:5. Thumbnail parity with video.
- **4:5 is the LinkedIn primary**, not 9:16. Research pass: LinkedIn displays 9:16 smaller in mobile feed; 4:5 fills it.

## Liked sounds (reinforced this round)
- `pro-notify-correct` + `pro-impact-bass-short` at 0.38/0.14 — **house CTA recipe**, promoted to `memory/audio-preferences.md`.
- `pro-appear-click` at 0.22 — right volume for a UI tap moment (vs 0.18 for the Play button which is further back).

## Disliked sounds (rejected this round)
- None this round. A/B auditioning was resolved in the prior retro (13:24).

## Process lessons
- **Responsive Remotion > forked components.** Height-branching with `useVideoConfig()` kept SFX timing, copy, and scene logic identical across ratios. Only vertical offsets differ.
- **Update `register.tsx` when scene durations change.** Rendered 40f of dead air on the first 685 pass because register was still at 645. Now a checklist item after any `dA/dB/dC/dD` edit.
- **First-fetch is not always best-fit.** UD top result landed as a meta-joke; re-fetch gave the substantive British-slang definition worth using.
- **Per-platform research pays for itself.** A 10-minute LinkedIn aspect-ratio pass produced a reusable table now baked into the `video-script` skill.

## Deferred / next steps
- Pacing defaults, CTA audio recipe, and the LinkedIn aspect-ratio table have been promoted into the `remotion-video` and `video-script` skills — next project starts calibrated.
- Session notes ingested to `[[side:session-notes-2026-04-24-connections-helper-promo-v7]]`.
- Marketing copy for the LinkedIn post lives in the sibling `marketing-studio` repo.
