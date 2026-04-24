# Retrospective — ConnectionsPromoV5Portrait

**Date:** 2026-04-21 17:52
**Render:** `out/connections-helper/promo-v5-portrait--2026-04-21-1752.mp4`
**Status:** ✓ validated by user ("this was pretty nice")

## Spec
- Dimensions: 1080×1920 (portrait, 9:16)
- Duration: 1125 frames @ 30fps (37.5s)
- Target platform: LinkedIn mobile

## Scenes

| # | Name         | Frames | What happens |
|---|--------------|--------|--------------|
| 1 | Hook         | 150f   | "You're solving NYT Connections." + 2×2 word tiles + 4 category color bars |
| 2 | Frustration  | 195f   | 4 source-window cards (Merriam, Dictionary.com, Wiktionary, Reddit) + center "Definitions scattered everywhere" tagline |
| 3 | Solution     | 150f   | Puzzle icon centered in 12-ray starburst + "Connections Helper" brand reveal |
| 4 | UnifiedDefs  | 225f   | CAP definition card + 4 source chips (Dictionary API wins) + "Four sources tried for you. Zero tab-hopping." |
| 5 | Hints        | 195f   | 4 category-hint cards (one per color, teaser text per) |
| 6 | DateNav      | 150f   | Date card + ‹ chevron clicks through 4 dates (fast cadence), Today button activates |
| 7 | CTA          | 150f   | Puzzle icon + "Your puzzle-solving sidekick." + `connections-helper.ronanconnolly.dev` URL |

Scene transitions: `T = 15` frames overlap between each pair, using `fade`/`wipe`/`slide` from `@remotion/transitions`.

## Music

- `audio/music/kevin-macleod-deliberate-thought.mp3` — full track across the whole composition with gentle fade-in/out.

## SFX (by scene)

| Scene | File | Timing | Volume |
|-------|------|--------|--------|
| 1 Hook | `sfx/appear/pro-appear-pop.mp3` ×4 | s1 + 26/34/42/50 | 0.1 |
| 1 Hook | `sfx/appear/pro-appear-click.mp3` ×4 | s1 + 70/76/82/88 | 0.06 |
| 2 Frustration | `sfx/appear/pro-appear-open.mp3` ×4 | s2 + 4/14/24/34 | 0.11 |
| 3 Solution | `sfx/impact/pro-impact-blow.mp3` | s3 | 0.1 |
| 3 Solution | `sfx/appear/pro-appear-sparkle.mp3` | s3 + 14 | 0.08 |
| 4 UnifiedDefs | `generated/showcase-v3-depth.mp3` | s4 + 14 | 0.14 |
| 4 UnifiedDefs | `sfx/appear/pro-appear-click.mp3` ×4 | s4 + 72/88/104/120 | 0.09 |
| 4 UnifiedDefs | *(silence over winner reveal + tagline — chime deliberately removed)* | | |
| 6 DateNav | `sfx/appear/pro-appear-click.mp3` ×3 | s6 + 30/54/78 | 0.1 |
| 7 CTA | `sfx/chime/chime-airplane-ding.mp3` | s7 + 40 | 0.12 |

## Copy

Key on-screen text (only items that were iterated during this session are listed):

- **Scene 4 label:** "Definitions from multiple sources." *(was: "Smart fallback — first hit wins." — user didn't want race/first-hit framing)*
- **Scene 4 winner chip:** "✓ source" *(was: "✓ first hit")*
- **Scene 4 tagline:** "Four sources tried for you. **Zero tab-hopping.**"
- **Scene 7 headline:** "Your **puzzle-solving sidekick**."
- **Scene 7 URL:** `connections-helper.ronanconnolly.dev`

## User-validated decisions

- **Puzzle icon centered in burst rays** — restructured DOM to nest both inside a `position:relative` wrapper so they share the same center (prior absolute-positioned + flex-column layout drifted).
- **Font sizes bumped across all 7 scenes** so text reads on LinkedIn mobile viewing. Rough deltas: headlines 46→58/80→92, body 26→34/30→38, chips 24→32, chevrons 80→96px box.
- **UnifiedDefs arrows** at `fontSize: 56`, `fontWeight: 700`, color `C.inkSoft` — old fontSize 32 was illegible on mobile.
- **DateNav click cadence tightened** from `[60, 90, 120]` to `[30, 54, 78]`; tagline moved from frame 150 → 96 so it actually appears before the scene ends.
- **Scene 4 winner moment is silent** — chime over the winner check + tagline felt overdone; space works better.
- **Copy:** drop "first hit" framing entirely — state "data from multiple sources" instead.
- **Timestamped renders** (`npm run render -- ...`) so successive renders don't overwrite.

## Liked sounds (reinforced this round)

Cross-referenced with `~/.claude/projects/<...>/memory/audio-preferences.md` — this round reinforced:

- `audio/sfx/appear/pro-appear-click.mp3` — small UI click (used in Hook, UnifiedDefs, DateNav)
- `audio/sfx/impact/pro-impact-blow.mp3` — title/impact reveal (Solution)
- `audio/sfx/impact/pro-impact-bass-short.mp3` — short bass emphasis (available, not used this round)
- `audio/sfx/chime/chime-airplane-ding.mp3` — chime/ding (CTA)
- `audio/sfx/chime/chime-elevator-ding.mp3` — chime/ding (alt, available)
- `audio/generated/showcase-v3-depth.mp3` — ambient/depth reveal (UnifiedDefs card)
- `audio/generated/showcase-v3-flip.mp3` — card flip (available, not used this round)

## Disliked sounds (rejected this round)

Moved to `public/audio/disliked/`:

- `chime-success.mp3` — generic success ding
- `pro-notify-success.mp3` — generic success software tone

Pattern: user consistently rejects "success ding" family on CTAs/winners. Reach for punchy impact, clean chime, or silence instead.

## Process lessons

- **Validate stills before rendering the MP4.** A stale MP4 rendered before an edit landed wasted a feedback cycle. New default: render a still for each edited scene, check visually, *then* render the full composition.
- **Co-locate SVG + icon via a shared `position:relative` wrapper** when both need to share center. Absolute positioning + flex-column drift.
- **Iterate render filenames.** Never overwrite — timestamp wrapper (`scripts/render.mjs`) is now canonical.
- **Audio organization matters.** A flat `public/audio/` with 150+ files was slow to audition. Grouped into `music/ sfx/{appear,impact,node,notify,transition,typing,chime,whoosh,kenney-raw}/ kenney/ generated/ disliked/` + portal asset browser with inline players + keyboard nav.
- **When user rejects a sound, move it to `disliked/`** and swap in a preferred one from `memory/audio-preferences.md` — don't guess a neighbor in the same family.

## Deferred / next steps

- **Shared primitives extraction:** V5 landscape + V5Portrait share logic but duplicate it. Extract scenes/effects into `src/projects/connections-helper/shared/` and make landscape/portrait thin variants that rearrange and output differently. User confirmed direction; interrupted by higher-priority iterations.
- **Landscape V5 update:** portrait-only was the focus this round; the landscape variant has the old copy ("first hit wins") and the disliked SFX. Port the changes when landscape is next up.
- **Portal asset browser polish:** add filter per folder, maybe a "favorites" marker sourced from `memory/audio-preferences.md`.

## Related artifacts

- Skill added this session: `.claude/skills/project-retrospective/` (this file is its first output)
- Audio reorg: `public/audio/SFX-CATALOG.md` updated with path prefixes
- Memory: `~/.claude/projects/<...>/memory/audio-preferences.md` lists liked/disliked SFX
- Portal: `portal/index.html` + `scripts/generate-portal.mjs` (auto-discovery + inline audio/video players + keyboard nav)
