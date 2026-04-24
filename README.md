# Connections Helper — Remotion Project

Remotion compositions for promo videos and posters for [connectionshelper.app](https://connectionshelper.app), a daily NYT Connections helper.

## Use

Clone into `src/projects/connections-helper/` of a [remotion-studio](https://github.com/RonanCodes/remotion-studio) workspace:

```bash
cd src/projects
git clone git@github.com:RonanCodes/remotion-studio-connections-helper.git connections-helper
```

`src/Root.tsx` in remotion-studio auto-discovers this project's `register.tsx`.

## Compositions

| ID | Ratio | Dimensions | Role |
|---|---|---|---|
| `ConnectionsPromoV7Portrait` | 9:16 | 1080×1920 | Promo, vertical (X, YouTube Shorts) |
| `ConnectionsPromoV7FourFive` | 4:5 | 1080×1350 | Promo, LinkedIn mobile primary |
| `ConnectionsHelperPoster` | 9:16 | 1080×1920 | Poster still for vertical |
| `ConnectionsHelperPoster4x5` | 4:5 | 1080×1350 | Poster still for LinkedIn |
| `ConnectionsPromoV1…V6` | various | various | Older versions, kept for history |

V7 is the current end-result. The 4:5 video + poster were posted to LinkedIn on 2026-04-24.

## Responsive via `useVideoConfig()`

`PromoV7Portrait.tsx` powers both 9:16 and 4:5 by branching on height:

```tsx
const { height } = useVideoConfig();
const isShort = height < 1500;
const headerTop = isShort ? 110 : 220;
const gridOffset = isShort ? 260 : 440;
```

One source of truth, two ratios. Don't fork the component.

## Retrospectives

`retrospectives/` captures one timestamped markdown per validated render — spec, scenes, SFX, copy, decisions, liked/disliked sounds, process lessons. The latest retro is the starting point for the next iteration or project.
