# Retrospective — ConnectionsPromoV7Portrait

**Date:** 2026-04-24 13:24
**Render:** `out/connections-helper/!promo-v7-correct--2026-04-24-1322.mp4`
**Status:** ✓ validated by user

## Spec
- Dimensions: 1080×1920 (portrait)
- Duration: 645 frames @ 30fps (~21.5s)
- Target platform: LinkedIn / X / vertical short

## Scenes
1. **Scene 0 — Helper intro** (90f): "Connections Helper" wordmark + puzzle icon + "Ever need help?" hook. Mirrors the end CTA.
2. **Scene A — NYT splash** (90f): Purple Connections splash (Log In removed, content shifted down). Play button auto-press at frame 60.
3. **Scene B — Board** (240f): 4x4 tile grid staggers in, MUG selects, zoom/whoosh into helper app.
4. **Scene C — Helper app** (170f): MUG hero card with source icons (MW, W, UD), "13 more definitions", HELICOPTER + TAXI peek cards below.
5. **Scene D — CTA** (120f): Sign-off chime + bass layer.

Transitions: fade 15 → fade 15 → slide-from-bottom 20 → slide 15.

## Music
`audio/music/kevin-macleod-deliberate-thought.mp3` — full bed, volume 0.36, 60f fade-in, 80f fade-out.

## SFX (by scene)
- **Scene 0:** `pro-appear-sparkle` @ 0 (0.12), `pro-appear-pop` @ 32 (0.1)
- **Scene A:** `pro-impact-blow` @ sA (0.12), `pro-appear-sparkle` @ sA+14 (0.1), `pro-appear-click` @ sA+90 (0.18)
- **Scene B — tile pops:** `pro-appear-pop` ×6 at sB + [32, 42, 52, 62, 72, 80] (0.2 each), aligned with first and last tile-appear delays; then `pro-appear-click` @ sB+130 (MUG select), `showcase-v3-depth` @ sB+170 (zoom), `pro-impact-bass-short` @ sB+230
- **Scene C:** `pro-impact-bass-short` @ sC (0.14, app-arrival thud), `pro-appear-pop` ×3 at sC + [40, 65, 90] for MUG/HELI/TAXI cards
- **Scene D (CTA):** `pro-notify-correct` @ sD+40 (0.38, main chime) + `pro-impact-bass-short` @ sD+40 (0.14, weight layer)

## Copy
- Intro hook: **"Ever need help?"** (mirrors the CTA at the end, not "ever get stuck on connections")
- Splash subtitle: restored NYT original **"Group words that share a common thread."**
- CTA card hero: **MUG — A cylindrical cup with a handle, used for hot drinks. / 13 more definitions**

## User-validated decisions
- **Intro structure:** new brand-first Scene 0 (Connections Helper + "Ever need help?") before NYT splash, mirroring the CTA bookend.
- **NYT splash:** Log In block removed; icon + title shifted down via `paddingTop: 600`.
- **Play button press:** moved from frame 90 → 60 and Scene A trimmed 120f → 90f. Splash was lingering.
- **Scene B tile pops:** 6 pops not 4. First pop at sB+32 (not +22) so first sound lands with first tile (CRUSH, delay 32). Last pop at sB+80 lands exactly with last tile (SOPRANO, delay 80). Cadence accelerates through the grid.
- **Scene C cards:** even 25f cadence (+40, +65, +90), BOUNCY spring, each with a pop SFX. Card source icons kept at opacity 1 (fade to 0.75 on peek cards was distracting).
- **Scene D chime:** `pro-notify-correct` preferred over `chime-elevator-ding` in the A/B. Bass underlayer at 0.14 (dropped from 0.22 — too heavy).
- **No morph overlay** between Scene B and C — slide-from-bottom alone reads clearly enough as "different app".

## Liked sounds (reinforced this round)
- `pro-notify-correct` — **new first-pick for CTA sign-off chime** (won A/B vs elevator-ding, which was #2 seed). Worth promoting above `chime-airplane-ding` in preferences.
- `pro-impact-bass-short` — confirmed useful as a **weight/body layer under chimes**, not just standalone. Apply 0.12–0.14 when paired.
- `pro-appear-pop` — reinforced as the go-to for tile/card reveals. Stagger cadence matters more than filename variety.
- `showcase-v3-depth` — still strong for zoom/push transitions.

## Disliked sounds (rejected this round)
- `chime-airplane-ding` — "odd" for this CTA context (previously liked in generic use; context-sensitive).
- `pro-notify-hightech-confirm` — "sucks", too synthy.
- `pro-notify-elevator` (not the chime variant) — rejected during auditioning.

## Process lessons
- **Composition/register duration drift.** When tuning scene durations, `register.tsx` `durationInFrames` must be updated to match. First V7 render came out at 715f with 40f of trailing dead air because register was stale. **Fix:** every time `dA/dB/dC/dD` changes, re-check and update register in the same edit.
- **Audio auditioner paid for itself.** Building `tools/audio-auditioner` + skill mid-task (~15 min) turned the "present options, wait for pick" loop into seconds. Worth it on any project that needs >1 round of SFX selection.
- **First SFX must align with first visual.** Pop at sB+22 fired *before* first tile appeared at sB+32 — user noticed immediately. Always cross-check SFX anchor against the earliest interpolation/spring delay in the scene.
- **Layering chimes with bass adds "feel" but range is narrow.** 0.22 was too heavy, 0.14 was right. Start low and creep up.
- **User prefers A/B renders over description for final SFX picks.** Render both, let them judge. Don't try to defend one.

## Deferred / next steps
- Consider promoting `pro-notify-correct` + `pro-impact-bass-short` layering pattern in `memory/audio-preferences.md` as the canonical CTA sign-off recipe.
- Post-promo marketing copy / LinkedIn draft likely goes in the sibling marketing-studio repo (see memory).
