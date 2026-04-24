import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  Img,
  staticFile,
  Sequence,
} from "remotion";
import { Audio } from "@remotion/media";
import {
  TransitionSeries,
  linearTiming,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";

const { fontFamily } = loadFont();

// -----------------------------------------------------------------------------
// Design tokens
// -----------------------------------------------------------------------------
const C = {
  bg: "#F7F7F5",
  bgCard: "#FFFFFF",
  ink: "#121212",
  inkSoft: "#3a3a3a",
  inkMuted: "#6b6b6b",
  border: "#E5E5E0",
  yellow: "#f9df6d",
  green: "#a0c35a",
  blue: "#b0c4ef",
  purple: "#ba81c5",
  brand: "#22c55e",
  brandDark: "#16a34a",
  // NYT Connections palette
  nytTile: "#EFEFE6",
  nytInk: "#121212",
  nytMuted: "#6b6b6b",
} as const;

const SNAPPY = { damping: 15, stiffness: 200 } as const;
const BOUNCY = { damping: 9, stiffness: 140 } as const;
const T = 15;

// NYT serif-style heading. Falls back to system serif.
const serifStack =
  '"Cheltenham", "Libre Caslon Text", "Hoefler Text", Georgia, serif';

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------
const fadeUp = (
  frame: number,
  from: number,
  dur = 15,
  y = 20,
): { opacity: number; transform: string } => ({
  opacity: interpolate(frame, [from, from + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }),
  transform: `translateY(${interpolate(frame, [from, from + dur], [y, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  })}px)`,
});

const DotGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.35 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      backgroundImage:
        "radial-gradient(circle, #d4d4d0 1.2px, transparent 1.2px)",
      backgroundSize: "32px 32px",
      opacity,
    }}
  />
);

const PuzzleIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 72,
  color = C.brand,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z" />
  </svg>
);

// 16 NYT-Connections-style words. Scene 2 zooms on MINT (idx 0).
const BOARD_WORDS = [
  "MINT", "ARCH", "DUD", "HOLE",
  "FRESH", "BUST", "CHEEK", "ELBOW",
  "PAD", "STRETCH", "PUMP", "FLAT",
  "BOOT", "FLIP", "COIN", "KILN",
];

// -----------------------------------------------------------------------------
// SCENE 1 — NYT CONNECTIONS BOARD (mobile) (180f / 6s)
// Faithful mobile mock of NYT Connections. 4×4 grid fills in,
// then MINT self-selects (darkens) — no cursor.
// -----------------------------------------------------------------------------
const NYTBoard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headStyle = fadeUp(frame, 4, 14, 18);
  const hintStyle = fadeUp(frame, 20, 14, 14);

  // MINT self-selects after grid fills in
  const selectAt = 120;
  const selectPulse = interpolate(
    frame,
    [selectAt, selectAt + 10, selectAt + 30],
    [0, 1, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const tileW = 240;
  const tileH = 186;
  const gap = 14;
  const gridW = 4 * tileW + 3 * gap; // 1002

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        alignItems: "center",
      }}
    >
      {/* Tiny NYT masthead */}
      <div
        style={{
          marginTop: 80,
          fontFamily: serifStack,
          fontSize: 26,
          fontWeight: 700,
          color: C.nytMuted,
          letterSpacing: 0.5,
          ...headStyle,
        }}
      >
        The New York Times
      </div>

      {/* Main title */}
      <div
        style={{
          marginTop: 36,
          fontFamily: serifStack,
          fontSize: 86,
          fontWeight: 700,
          color: C.nytInk,
          letterSpacing: -1,
          lineHeight: 1,
          ...headStyle,
        }}
      >
        Connections
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily,
          fontSize: 26,
          fontWeight: 500,
          color: C.nytMuted,
          letterSpacing: 0.3,
          ...headStyle,
        }}
      >
        Puzzle #1122 · April 19, 2026
      </div>

      {/* Instruction */}
      <div
        style={{
          marginTop: 40,
          fontFamily,
          fontSize: 30,
          fontWeight: 500,
          color: C.nytInk,
          textAlign: "center",
          ...hintStyle,
        }}
      >
        Create <strong>four groups of four!</strong>
      </div>

      {/* 4×4 grid */}
      <div
        style={{
          marginTop: 44,
          display: "grid",
          gridTemplateColumns: `repeat(4, ${tileW}px)`,
          gap,
          width: gridW,
        }}
      >
        {BOARD_WORDS.map((w, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          const delay = 32 + row * 14 + col * 6;
          const prog = spring({
            frame: frame - delay,
            fps,
            config: BOUNCY,
          });
          const s = interpolate(prog, [0, 1], [0.6, 1]);
          const op = interpolate(prog, [0, 0.5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const isTarget = i === 0;
          // NYT's selected-tile look: dark charcoal fill, white text
          const bg = isTarget
            ? `rgb(${90 - selectPulse * 30}, ${90 - selectPulse * 30}, ${90 - selectPulse * 30})`
            : C.nytTile;
          const textColor = isTarget && selectPulse > 0.1 ? "#fff" : C.nytInk;
          const targetScale = isTarget ? 1 + selectPulse * 0.03 : 1;

          return (
            <div
              key={i}
              style={{
                height: tileH,
                backgroundColor: isTarget && selectPulse < 0.1 ? C.nytTile : bg,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily,
                fontSize: 36,
                fontWeight: 800,
                color: textColor,
                letterSpacing: 0.5,
                transform: `scale(${s * targetScale})`,
                opacity: op,
                boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
              }}
            >
              {w}
            </div>
          );
        })}
      </div>

      {/* Mistakes remaining */}
      <div
        style={{
          marginTop: 48,
          display: "flex",
          alignItems: "center",
          gap: 14,
          ...hintStyle,
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: 24,
            color: C.nytMuted,
          }}
        >
          Mistakes remaining:
        </span>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              width: 22,
              height: 22,
              borderRadius: "50%",
              backgroundColor: "#333",
            }}
          />
        ))}
      </div>

      {/* Action buttons — Shuffle / Deselect all / Submit */}
      <div
        style={{
          marginTop: 32,
          display: "flex",
          gap: 14,
          ...hintStyle,
        }}
      >
        {["Shuffle", "Deselect all", "Submit"].map((b, i) => (
          <div
            key={i}
            style={{
              padding: "20px 36px",
              borderRadius: 999,
              border: "2px solid #222",
              fontFamily,
              fontSize: 28,
              fontWeight: 700,
              color: "#222",
              backgroundColor: "#fff",
            }}
          >
            {b}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 2 — ZOOM + STUCK (120f / 4s)
// Single large MINT tile rushes in, question appears, thought clouds orbit.
// -----------------------------------------------------------------------------
const ZoomStuck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // MINT tile: scales up from 1 → 1.15 with a shake, mimicking a zoom-in.
  const tileScale = interpolate(frame, [0, 30], [0.6, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const tileShake = frame > 40 ? Math.sin((frame - 40) * 0.4) * 3 : 0;

  const qScale = spring({ frame: frame - 42, fps, config: BOUNCY });
  const qOp = interpolate(frame, [42, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Orbiting thought clouds — each at its own angle around the tile
  const thoughts = [
    { t: "a plant?", angle: -150, r: 520, delay: 64 },
    { t: "fresh breath?", angle: -30, r: 520, delay: 76 },
    { t: "a coin factory?", angle: 150, r: 520, delay: 88 },
    { t: "new + shiny?", angle: 30, r: 520, delay: 100 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Soft radial vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 38%, #f0f0ea 0%, #ffffff 55%)",
        }}
      />

      {/* Big MINT tile centered */}
      <div
        style={{
          position: "absolute",
          top: 420,
          width: 620,
          height: 360,
          backgroundColor: "rgba(90,90,90,0.25)",
          border: "5px solid #5a5a5a",
          borderRadius: 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily,
          fontSize: 140,
          fontWeight: 900,
          color: C.nytInk,
          letterSpacing: 4,
          boxShadow: "0 30px 80px rgba(0,0,0,0.18)",
          transform: `scale(${tileScale}) translate(${tileShake}px, 0)`,
        }}
      >
        MINT
      </div>

      {/* Question bubble below the tile */}
      <div
        style={{
          position: "absolute",
          top: 880,
          transform: `scale(${qScale})`,
          opacity: qOp,
          backgroundColor: C.ink,
          color: "#fff",
          padding: "26px 44px",
          borderRadius: 18,
          boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
        }}
      >
        <p
          style={{
            fontFamily,
            fontSize: 58,
            fontWeight: 900,
            margin: 0,
            letterSpacing: -0.5,
          }}
        >
          What does MINT mean?
        </p>
      </div>

      {/* Orbiting thoughts */}
      {thoughts.map((th, i) => {
        const op = interpolate(frame, [th.delay, th.delay + 14], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        // Pop out from center, settle at angle
        const t = interpolate(frame, [th.delay, th.delay + 20], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const rad = (th.angle * Math.PI) / 180;
        const dx = Math.cos(rad) * th.r * t;
        const dy = Math.sin(rad) * th.r * t;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 1100,
              left: "50%",
              transform: `translate(calc(-50% + ${dx}px), ${dy}px)`,
              opacity: op,
              fontFamily,
              fontSize: 36,
              fontWeight: 600,
              color: C.inkMuted,
              backgroundColor: "#fff",
              border: `2px solid ${C.border}`,
              borderRadius: 999,
              padding: "14px 28px",
              fontStyle: "italic",
              boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
              whiteSpace: "nowrap",
            }}
          >
            {th.t}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 3 — SOLUTION REVEAL (105f / 3.5s)
// Puzzle icon + brand name + tagline
// -----------------------------------------------------------------------------
const SolutionReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconScale = spring({ frame, fps, config: BOUNCY });
  const iconRotate = interpolate(frame, [0, 40], [-20, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const headStyle = fadeUp(frame, 20, 16, 20);
  const subStyle = fadeUp(frame, 48, 16, 14);

  const burstScale = spring({ frame: frame - 4, fps, config: { damping: 12 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid opacity={0.25} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 36,
          zIndex: 1,
          transform: "translateY(-100px)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 150,
            height: 150,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width={800}
            height={800}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: `translate(-50%, -50%) scale(${burstScale})`,
              opacity: 0.28,
              overflow: "visible",
            }}
          >
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 400 + Math.cos(angle) * 120;
              const y1 = 400 + Math.sin(angle) * 120;
              const x2 = 400 + Math.cos(angle) * 320;
              const y2 = 400 + Math.sin(angle) * 320;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={C.brand}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
          <div
            style={{
              transform: `scale(${iconScale}) rotate(${iconRotate}deg)`,
              position: "relative",
              zIndex: 1,
            }}
          >
            <PuzzleIcon size={150} color={C.brand} />
          </div>
        </div>

        <h1
          style={{
            fontFamily,
            fontSize: 96,
            fontWeight: 900,
            color: C.ink,
            margin: 0,
            letterSpacing: -1.5,
            textAlign: "center",
            lineHeight: 1.05,
            ...headStyle,
          }}
        >
          Connections Helper
        </h1>

        <p
          style={{
            fontFamily,
            fontSize: 42,
            color: C.inkSoft,
            fontWeight: 600,
            margin: 0,
            textAlign: "center",
            lineHeight: 1.3,
            ...subStyle,
          }}
        >
          Stuck on a word? <span style={{ color: C.brand }}>We&apos;ve got you.</span>
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// AppHeader — shared mobile app bar used in scenes 4, 5, 6
// -----------------------------------------------------------------------------
const AppHeader: React.FC<{
  animate: { opacity: number; transform: string };
  subtitle?: string;
}> = ({ animate, subtitle = "Puzzle #1122 · April 19, 2026" }) => (
  <div
    style={{
      ...animate,
      padding: "72px 54px 32px",
      display: "flex",
      alignItems: "center",
      gap: 20,
      borderBottom: `1px solid ${C.border}`,
      backgroundColor: C.bgCard,
    }}
  >
    <PuzzleIcon size={60} color={C.brand} />
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span
        style={{
          fontFamily,
          fontSize: 42,
          fontWeight: 900,
          color: C.ink,
          letterSpacing: -0.5,
        }}
      >
        Connections Helper
      </span>
      <span
        style={{
          fontFamily,
          fontSize: 24,
          fontWeight: 500,
          color: C.inkMuted,
          marginTop: 4,
        }}
      >
        {subtitle}
      </span>
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// SCENE 4 — WORD CARD / DEFINITIONS (195f / 6.5s) — mobile app view
// No browser chrome. Full-viewport mobile Connections Helper showing MINT
// definition card with aggregated source chips.
// -----------------------------------------------------------------------------
const WordCardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerStyle = fadeUp(frame, 2, 14, 16);
  const inputStyle = fadeUp(frame, 16, 14, 18);

  // Card springs in — "zoom into our app" feel
  const cardScale = spring({ frame: frame - 28, fps, config: SNAPPY });
  const cardOp = interpolate(frame, [28, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const posStyle = fadeUp(frame, 50, 14, 12);
  const defStyle = fadeUp(frame, 58, 18, 16);
  const secondDefStyle = fadeUp(frame, 80, 16, 14);

  const countScale = spring({ frame: frame - 96, fps, config: BOUNCY });

  const chipDelays = [112, 122, 132, 142];

  const tagStyle = fadeUp(frame, 162, 16, 14);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bgCard }}>
      <DotGrid opacity={0.12} />

      <AppHeader animate={headerStyle} />

      {/* Search input mock with active word */}
      <div
        style={{
          ...inputStyle,
          margin: "40px 54px 0",
          padding: "30px 34px",
          borderRadius: 22,
          border: `2px solid ${C.border}`,
          backgroundColor: "#fafafa",
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <svg
          width={38}
          height={38}
          viewBox="0 0 24 24"
          fill="none"
          stroke={C.inkMuted}
          strokeWidth={2.5}
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.5" y2="16.5" />
        </svg>
        <span
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 800,
            color: C.ink,
            letterSpacing: 1,
          }}
        >
          MINT
        </span>
      </div>

      {/* Word card */}
      <div
        style={{
          margin: "36px 54px 0",
          padding: "44px 40px",
          borderRadius: 26,
          backgroundColor: "#fff",
          border: `2px solid ${C.border}`,
          boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
          transform: `scale(${cardScale})`,
          opacity: cardOp,
          transformOrigin: "center top",
        }}
      >
        <div
          style={{
            ...posStyle,
            fontFamily,
            fontSize: 24,
            fontWeight: 700,
            color: C.brand,
            textTransform: "uppercase",
            letterSpacing: 2.5,
            marginBottom: 14,
          }}
        >
          noun · plant
        </div>
        <div
          style={{
            ...defStyle,
            fontFamily,
            fontSize: 38,
            fontWeight: 500,
            color: C.ink,
            lineHeight: 1.3,
          }}
        >
          An aromatic plant of the genus <em>Mentha</em>, used to flavor food.
        </div>

        {/* Secondary definition */}
        <div
          style={{
            ...secondDefStyle,
            marginTop: 26,
            padding: "22px 26px",
            backgroundColor: "#f5f5f1",
            borderRadius: 16,
            display: "flex",
            gap: 16,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 22,
              fontWeight: 700,
              color: C.brand,
              textTransform: "uppercase",
              letterSpacing: 2,
              flexShrink: 0,
              paddingTop: 4,
            }}
          >
            verb
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 28,
              fontWeight: 500,
              color: C.inkSoft,
              lineHeight: 1.3,
            }}
          >
            To produce coins by stamping metal — a factory is a <strong>mint</strong>.
          </div>
        </div>

        {/* Count badge */}
        <div
          style={{
            marginTop: 32,
            display: "flex",
            alignItems: "center",
            gap: 14,
            transform: `scale(${countScale})`,
            transformOrigin: "left center",
          }}
        >
          <div
            style={{
              backgroundColor: C.brand,
              color: "#fff",
              borderRadius: 999,
              padding: "14px 26px",
              fontFamily,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 0.3,
            }}
          >
            20 definitions
          </div>
          <span
            style={{
              fontFamily,
              fontSize: 24,
              fontWeight: 600,
              color: C.inkMuted,
            }}
          >
            across 4 sources
          </span>
        </div>
      </div>

      {/* Source chips */}
      <div
        style={{
          margin: "36px 54px 0",
          display: "flex",
          gap: 14,
          flexWrap: "wrap",
        }}
      >
        {[
          { name: "Dictionary", color: "#1a73e8" },
          { name: "Datamuse", color: "#7c3aed" },
          { name: "Wikipedia", color: "#444" },
          { name: "Urban", color: "#f97316" },
        ].map((c, i) => {
          const prog = spring({
            frame: frame - chipDelays[i],
            fps,
            config: BOUNCY,
          });
          const s = interpolate(prog, [0, 1], [0.6, 1]);
          const op = interpolate(prog, [0, 0.5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                padding: "18px 28px",
                borderRadius: 999,
                backgroundColor: "#fff",
                border: `2px solid ${c.color}55`,
                fontFamily,
                fontSize: 26,
                fontWeight: 700,
                color: c.color,
                transform: `scale(${s})`,
                opacity: op,
                boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span style={{ color: C.brand }}>✓</span>
              {c.name}
            </div>
          );
        })}
      </div>

      {/* Tagline */}
      <div
        style={{
          ...tagStyle,
          position: "absolute",
          bottom: 140,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          padding: "0 54px",
        }}
      >
        <p
          style={{
            fontFamily,
            fontSize: 38,
            fontWeight: 600,
            color: C.inkSoft,
            margin: 0,
            textAlign: "center",
          }}
        >
          Four sources aggregated.{" "}
          <span style={{ color: C.brand, fontWeight: 800 }}>Zero tab-hopping.</span>
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 5 — HINTS (165f / 5.5s) — mobile app view
// No browser chrome. 4 hint cards (one per category color) that self-reveal
// from "?" to category names — no cursor.
// -----------------------------------------------------------------------------
const HintsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerStyle = fadeUp(frame, 2, 14, 16);
  const titleStyle = fadeUp(frame, 14, 14, 14);

  const cards = [
    {
      color: C.yellow,
      dark: "#A17F0A",
      label: "Things That Are Small",
      revealAt: 58,
    },
    {
      color: C.green,
      dark: "#5E7F2C",
      label: "Forms of Currency",
      revealAt: 82,
    },
    {
      color: C.blue,
      dark: "#3F67B8",
      label: "Brand New · Fresh",
      revealAt: 106,
    },
    {
      color: C.purple,
      dark: "#6E3D7F",
      label: "Parts of the Body",
      revealAt: 130,
    },
  ];

  const tagStyle = fadeUp(frame, 150, 16, 14);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bgCard }}>
      <DotGrid opacity={0.12} />

      <AppHeader animate={headerStyle} />

      {/* Hints title */}
      <div
        style={{
          ...titleStyle,
          margin: "52px 54px 0",
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <svg
          width={56}
          height={56}
          viewBox="0 0 24 24"
          fill="none"
          stroke={C.ink}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18h6m-3 3v-3m-5-6a5 5 0 1 1 10 0c0 3-2 3-2 6H9c0-3-2-3-2-6z" />
        </svg>
        <span
          style={{
            fontFamily,
            fontSize: 56,
            fontWeight: 900,
            color: C.ink,
            letterSpacing: -0.8,
          }}
        >
          Hints
        </span>
      </div>

      {/* Hint cards */}
      <div
        style={{
          margin: "40px 54px 0",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {cards.map((c, i) => {
          const enterDelay = 22 + i * 10;
          const prog = spring({
            frame: frame - enterDelay,
            fps,
            config: SNAPPY,
          });
          const s = interpolate(prog, [0, 1], [0.92, 1]);
          const op = interpolate(prog, [0, 0.5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const revealProg = spring({
            frame: frame - c.revealAt,
            fps,
            config: BOUNCY,
          });
          const revealOp = interpolate(
            frame,
            [c.revealAt, c.revealAt + 14],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const qOp = interpolate(
            frame,
            [c.revealAt - 4, c.revealAt + 4],
            [1, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );

          return (
            <div
              key={i}
              style={{
                padding: "28px 32px",
                borderRadius: 24,
                backgroundColor: c.color,
                display: "flex",
                alignItems: "center",
                gap: 24,
                minHeight: 108,
                transform: `scale(${s})`,
                opacity: op,
                boxShadow: "0 10px 28px rgba(0,0,0,0.08)",
              }}
            >
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 18,
                  backgroundColor: c.dark,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  position: "relative",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    fontFamily,
                    fontSize: 46,
                    fontWeight: 900,
                    color: "#fff",
                    opacity: qOp,
                  }}
                >
                  ?
                </span>
                <svg
                  width={40}
                  height={40}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    position: "absolute",
                    opacity: revealOp,
                    transform: `scale(${revealProg})`,
                  }}
                >
                  <polyline points="4 12 10 18 20 6" />
                </svg>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  flex: 1,
                }}
              >
                <span
                  style={{
                    fontFamily,
                    fontSize: 20,
                    fontWeight: 800,
                    color: c.dark,
                    textTransform: "uppercase",
                    letterSpacing: 1.6,
                  }}
                >
                  Category {i + 1}
                </span>
                <div style={{ position: "relative", height: 44 }}>
                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      fontFamily,
                      fontSize: 32,
                      fontWeight: 800,
                      color: C.ink,
                      opacity: qOp,
                      letterSpacing: 3,
                    }}
                  >
                    ? ? ? ? ? ? ?
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      fontFamily,
                      fontSize: 32,
                      fontWeight: 800,
                      color: C.ink,
                      opacity: revealOp,
                    }}
                  >
                    {c.label}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tagline */}
      <div
        style={{
          ...tagStyle,
          position: "absolute",
          bottom: 110,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          padding: "0 54px",
        }}
      >
        <p
          style={{
            fontFamily,
            fontSize: 36,
            fontWeight: 600,
            color: C.inkSoft,
            margin: 0,
            textAlign: "center",
          }}
        >
          Category names.{" "}
          <span style={{ color: C.brand, fontWeight: 800 }}>
            Colors when you&apos;re ready.
          </span>
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 6 — DATE NAV (105f / 3.5s) — mobile app view
// No browser chrome. Full-viewport date picker with auto-pulsing chevron —
// no cursor.
// -----------------------------------------------------------------------------
const DateNavScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerStyle = fadeUp(frame, 2, 14, 16);
  const titleStyle = fadeUp(frame, 14, 14, 14);

  const clickFrames = [28, 54];
  const pulse = clickFrames.reduce((acc, cf) => {
    const d = frame - cf;
    if (d >= 0 && d < 14) return Math.max(acc, interpolate(d, [0, 14], [1, 0]));
    return acc;
  }, 0);

  const dates = ["Apr 19, 2026", "Apr 18, 2026", "Apr 17, 2026"];
  const puzzleNums = [1122, 1121, 1120];
  let dateIdx = 0;
  for (let i = 0; i < clickFrames.length; i++) {
    if (frame >= clickFrames[i] + 3) dateIdx = i + 1;
  }

  const cardScale = spring({ frame: frame - 20, fps, config: SNAPPY });
  const cardOp = interpolate(frame, [20, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tagStyle = fadeUp(frame, 82, 16, 14);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bgCard }}>
      <DotGrid opacity={0.12} />

      <AppHeader animate={headerStyle} subtitle="Pick any past puzzle" />

      {/* Title */}
      <div
        style={{
          ...titleStyle,
          margin: "52px 54px 0",
        }}
      >
        <span
          style={{
            fontFamily,
            fontSize: 56,
            fontWeight: 900,
            color: C.ink,
            letterSpacing: -0.8,
          }}
        >
          Puzzle history
        </span>
      </div>

      {/* Date card */}
      <div
        style={{
          margin: "48px 54px 0",
          padding: "56px 40px",
          borderRadius: 28,
          backgroundColor: "#fff",
          border: `2px solid ${C.border}`,
          boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 44,
          transform: `scale(${cardScale})`,
          opacity: cardOp,
          transformOrigin: "center top",
        }}
      >
        {/* Big date */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            style={{
              fontFamily,
              fontSize: 24,
              fontWeight: 700,
              color: C.inkMuted,
              textTransform: "uppercase",
              letterSpacing: 3,
            }}
          >
            Selected
          </span>
          <span
            style={{
              fontFamily,
              fontSize: 76,
              fontWeight: 900,
              color: C.ink,
              letterSpacing: -1.5,
            }}
          >
            {dates[dateIdx]}
          </span>
          <span
            style={{
              fontFamily,
              fontSize: 32,
              fontWeight: 700,
              color: C.brand,
            }}
          >
            #{puzzleNums[dateIdx]}
          </span>
        </div>

        {/* Controls row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          {/* Prev button */}
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 22,
              border: `3px solid ${pulse > 0.3 ? C.brand : C.border}`,
              backgroundColor: pulse > 0.3 ? `${C.brand}22` : C.bgCard,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily,
              fontSize: 68,
              fontWeight: 900,
              color: C.ink,
              transform: `scale(${1 - pulse * 0.08})`,
              boxShadow: pulse > 0.3 ? `0 0 0 ${pulse * 12}px ${C.brand}22` : "none",
            }}
          >
            ‹
          </div>
          {/* Today button */}
          <div
            style={{
              padding: "30px 40px",
              borderRadius: 22,
              backgroundColor: dateIdx > 0 ? C.ink : C.bgCard,
              border: `3px solid ${dateIdx > 0 ? C.ink : C.border}`,
              color: dateIdx > 0 ? "#fff" : C.inkMuted,
              fontFamily,
              fontSize: 34,
              fontWeight: 800,
              opacity: dateIdx > 0 ? 1 : 0.55,
            }}
          >
            Today
          </div>
          {/* Next button (disabled) */}
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 22,
              border: `3px solid ${C.border}`,
              backgroundColor: C.bgCard,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily,
              fontSize: 68,
              fontWeight: 900,
              color: C.inkMuted,
              opacity: 0.4,
            }}
          >
            ›
          </div>
        </div>

        <span
          style={{
            fontFamily,
            fontSize: 24,
            fontWeight: 500,
            color: C.inkMuted,
          }}
        >
          Every puzzle since June 2023
        </span>
      </div>

      {/* Tagline */}
      <div
        style={{
          ...tagStyle,
          position: "absolute",
          bottom: 140,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          padding: "0 54px",
        }}
      >
        <p
          style={{
            fontFamily,
            fontSize: 38,
            fontWeight: 600,
            color: C.inkSoft,
            margin: 0,
            textAlign: "center",
          }}
        >
          <span style={{ color: C.brand, fontWeight: 800 }}>
            Every past puzzle,
          </span>{" "}
          one tap away.
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 7 — CTA (120f / 4s)
// -----------------------------------------------------------------------------
const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconScale = spring({ frame, fps, config: BOUNCY });
  const iconRotate = interpolate(frame, [0, 30], [-12, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const headStyle = fadeUp(frame, 14, 16, 20);
  const urlStyle = fadeUp(frame, 40, 16, 18);

  const pulse = interpolate(frame, [56, 76, 96], [0, 1, 0], {
    extrapolateRight: "clamp",
  });
  const glow = interpolate(pulse, [0, 1], [0, 30]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid opacity={0.3} />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 34,
          zIndex: 1,
        }}
      >
        <div
          style={{
            transform: `scale(${iconScale}) rotate(${iconRotate}deg)`,
          }}
        >
          <PuzzleIcon size={110} color={C.brand} />
        </div>

        <h1
          style={{
            fontFamily,
            fontSize: 92,
            fontWeight: 900,
            color: C.ink,
            margin: 0,
            letterSpacing: -1,
            textAlign: "center",
            lineHeight: 1.1,
            maxWidth: 960,
            ...headStyle,
          }}
        >
          Your puzzle-solving <span style={{ color: C.brand }}>sidekick.</span>
        </h1>

        <div
          style={{
            backgroundColor: C.ink,
            color: "#fff",
            borderRadius: 16,
            padding: "26px 38px",
            boxShadow: `0 10px 30px rgba(0,0,0,0.2), 0 0 ${glow}px ${C.brand}88`,
            ...urlStyle,
          }}
        >
          <span
            style={{
              fontFamily: "'SF Mono', 'Fira Code', monospace",
              fontSize: 34,
              fontWeight: 600,
              letterSpacing: 0.3,
            }}
          >
            connections-helper.ronanconnolly.dev
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SFX helper
// -----------------------------------------------------------------------------
const SFX: React.FC<{
  src: string;
  at: number;
  volume?: number;
  duration?: number;
}> = ({ src, at, volume = 0.5, duration = 90 }) => (
  <Sequence from={at} durationInFrames={duration}>
    <Audio src={staticFile(src)} volume={volume} />
  </Sequence>
);

// -----------------------------------------------------------------------------
// COMPOSITION
//
// Scenes (T=15 overlap):
//   1. NYTBoard     — 180f (s1 = 0)
//   2. ZoomStuck    — 120f (s2 = 165)
//   3. Solution     — 105f (s3 = 270)
//   4. WordCard     — 195f (s4 = 360)
//   5. Hints        — 165f (s5 = 540)
//   6. DateNav      — 105f (s6 = 690)
//   7. CTA          — 120f (s7 = 780)
//   = 990f raw, minus 6×15 = 900f (30s)
// -----------------------------------------------------------------------------
export const PromoV6Portrait: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  const d1 = 180;
  const d2 = 120;
  const d3 = 105;
  const d4 = 195;
  const d5 = 165;
  const d6 = 105;
  const d7 = 120;

  const s1 = 0;
  const s2 = s1 + d1 - T;
  const s3 = s2 + d2 - T;
  const s4 = s3 + d3 - T;
  const s5 = s4 + d4 - T;
  const s6 = s5 + d5 - T;
  const s7 = s6 + d6 - T;

  return (
    <AbsoluteFill>
      {/* ========= MUSIC ========= */}
      <Audio
        src={staticFile("audio/music/kevin-macleod-deliberate-thought.mp3")}
        volume={(f) => {
          if (f < 60) return interpolate(f, [0, 60], [0, 0.36]);
          if (f > durationInFrames - 90)
            return interpolate(
              f,
              [durationInFrames - 90, durationInFrames],
              [0.36, 0],
              { extrapolateRight: "clamp" },
            );
          return 0.36;
        }}
      />

      {/* ========= SFX ========= */}
      {/* Scene 1 — NYT board: wave pops as tiles fill in, cursor click on MINT */}
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s1 + 32} volume={0.09} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s1 + 46} volume={0.09} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s1 + 60} volume={0.09} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s1 + 74} volume={0.09} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 134} volume={0.12} duration={20} />

      {/* Scene 2 — zoom + stuck: depth whoosh during zoom, question thud, thought pops */}
      <SFX src="audio/generated/showcase-v3-depth.mp3" at={s2} volume={0.14} duration={50} />
      <SFX src="audio/sfx/impact/pro-impact-bass-short.mp3" at={s2 + 52} volume={0.15} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s2 + 78} volume={0.08} duration={18} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s2 + 88} volume={0.08} duration={18} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s2 + 98} volume={0.08} duration={18} />

      {/* Scene 3 — solution reveal */}
      <SFX src="audio/sfx/impact/pro-impact-blow.mp3" at={s3} volume={0.14} duration={50} />
      <SFX src="audio/sfx/appear/pro-appear-sparkle.mp3" at={s3 + 14} volume={0.1} duration={60} />

      {/* Scene 4 — word card: depth reveal for app frame, click on highlight */}
      <SFX src="audio/generated/showcase-v3-depth.mp3" at={s4 + 18} volume={0.15} duration={60} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s4 + 130} volume={0.11} duration={25} />

      {/* Scene 5 — hints: frame in, cursor click, reveal flip */}
      <SFX src="audio/sfx/appear/pro-appear-open.mp3" at={s5 + 16} volume={0.11} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s5 + 78} volume={0.14} duration={25} />
      <SFX src="audio/generated/showcase-v3-flip.mp3" at={s5 + 100} volume={0.14} duration={60} />

      {/* Scene 6 — date nav: 2 chevron clicks */}
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s6 + 30} volume={0.12} duration={18} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s6 + 56} volume={0.12} duration={18} />

      {/* Scene 7 — CTA */}
      <SFX src="audio/sfx/chime/chime-airplane-ding.mp3" at={s7 + 40} volume={0.144} duration={60} />

      {/* ========= SCENES ========= */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={d1}>
          <NYTBoard />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d2}>
          <ZoomStuck />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d3}>
          <SolutionReveal />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d4}>
          <WordCardScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d5}>
          <HintsScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d6}>
          <DateNavScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d7}>
          <CTA />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
