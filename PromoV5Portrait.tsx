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
  warn: "#f97316",
} as const;

const SNAPPY = { damping: 15, stiffness: 200 } as const;
const BOUNCY = { damping: 9, stiffness: 140 } as const;
const T = 15;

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

const WordTile: React.FC<{
  word: string;
  color?: string;
  size?: number;
  fontSize?: number;
}> = ({ word, color, size = 180, fontSize = 26 }) => (
  <div
    style={{
      width: size,
      height: size,
      backgroundColor: color ?? "#EFEFEA",
      borderRadius: 10,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: color ? "#1a1a1a" : C.ink,
      fontFamily,
      fontWeight: 800,
      fontSize,
      letterSpacing: 1.2,
      boxShadow: "0 3px 10px rgba(0,0,0,0.06)",
    }}
  >
    {word}
  </div>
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

// -----------------------------------------------------------------------------
// SCENE 1 — HOOK (120f / 4s)
// "You're solving NYT Connections." + 4 word tiles + 4 category color bars
// -----------------------------------------------------------------------------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = ["MINT", "CAP", "BUST", "DUD"];
  const bars = [C.yellow, C.green, C.blue, C.purple];

  const headStyle = fadeUp(frame, 4, 14, 18);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 42,
          position: "relative",
          zIndex: 1,
        }}
      >
        <h1
          style={{
            fontFamily,
            fontWeight: 900,
            fontSize: 82,
            color: C.ink,
            margin: 0,
            letterSpacing: -1,
            textAlign: "center",
            lineHeight: 1.05,
            maxWidth: 980,
            ...headStyle,
          }}
        >
          You&apos;re solving <span style={{ color: C.brand }}>NYT Connections.</span>
        </h1>

        {/* Word tiles — 2x2 grid for portrait */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 22,
          }}
        >
          {words.map((w, i) => {
            const delay = 26 + i * 8;
            const progress = spring({
              frame: frame - delay,
              fps,
              config: BOUNCY,
            });
            const y = interpolate(progress, [0, 1], [30, 0]);
            const op = interpolate(progress, [0, 0.5], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={i}
                style={{
                  transform: `translateY(${y}px) scale(${progress})`,
                  opacity: op,
                }}
              >
                <WordTile word={w} size={220} fontSize={34} />
              </div>
            );
          })}
        </div>

        {/* Color bars — 2x2 grid to mirror the tiles */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          {bars.map((color, i) => {
            const delay = 70 + i * 6;
            const progress = spring({
              frame: frame - delay,
              fps,
              config: SNAPPY,
            });
            const scale = interpolate(progress, [0, 1], [0, 1]);
            const op = interpolate(progress, [0, 0.5], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={i}
                style={{
                  width: 220,
                  height: 16,
                  backgroundColor: color,
                  borderRadius: 8,
                  transform: `scaleX(${scale})`,
                  opacity: op,
                  transformOrigin: "left center",
                }}
              />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 2 — FRUSTRATION (150f / 5s)
// "Wait... what does CAP even mean?" + 4 dictionary windows scatter around
// -----------------------------------------------------------------------------
const sourceCards = [
  {
    icon: "📖",
    name: "Dictionary API",
    color: "#1a73e8",
    word: "MINT",
    snippet: "a plant yielding aromatic oils; a place where coins are made...",
  },
  {
    icon: "🔤",
    name: "Datamuse",
    color: "#3b82f6",
    word: "BUST",
    snippet: "related: break, statue, arrest, chest...",
  },
  {
    icon: "🌐",
    name: "Wikipedia",
    color: "#444",
    word: "DUD",
    snippet: "Dud (disambiguation) — an ineffective item or failure...",
  },
  {
    icon: "🏙️",
    name: "Urban Dictionary",
    color: "#f97316",
    word: "CAP",
    snippet: "slang: to lie or exaggerate — 'no cap'",
  },
];

const SourceWindow: React.FC<{
  icon: string;
  name: string;
  color: string;
  word: string;
  snippet: string;
  x: number;
  y: number;
  rotate: number;
  frame: number;
  delay: number;
}> = ({ icon, name, color, word, snippet, x, y, rotate, frame, delay }) => {
  const progress = spring({
    frame: frame - delay,
    fps: 30,
    config: BOUNCY,
  });
  const scale = interpolate(progress, [0, 1], [0.5, 1]);
  const op = interpolate(progress, [0, 0.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Slight jitter for chaotic feel
  const jitter = Math.sin(frame * 0.15 + delay) * 2;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y + jitter}px)) rotate(${rotate}deg) scale(${scale})`,
        opacity: op,
        width: 500,
        backgroundColor: C.bgCard,
        borderRadius: 14,
        boxShadow: "0 12px 40px rgba(0,0,0,0.18), 0 0 0 1px #e0e0dc",
        overflow: "hidden",
      }}
    >
      {/* Title bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "14px 18px",
          borderBottom: "1px solid #eee",
          backgroundColor: "#fafafa",
        }}
      >
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#ff5f57" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#febc2e" }} />
        <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#28c840" }} />
        <span
          style={{
            marginLeft: 14,
            fontFamily,
            fontSize: 22,
            fontWeight: 700,
            color: color,
          }}
        >
          {icon} {name}
        </span>
      </div>
      {/* Body */}
      <div style={{ padding: "22px 26px" }}>
        <div
          style={{
            fontFamily,
            fontSize: 32,
            fontWeight: 800,
            color: C.ink,
            marginBottom: 12,
            letterSpacing: 0.5,
          }}
        >
          {word}
        </div>
        <div
          style={{
            fontFamily,
            fontSize: 24,
            color: C.inkSoft,
            lineHeight: 1.45,
          }}
        >
          {snippet}
        </div>
      </div>
    </div>
  );
};

const Frustration: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const positions = [
    { x: -180, y: -540, rotate: -6, delay: 4 },
    { x: 180, y: -360, rotate: 5, delay: 14 },
    { x: -180, y: 360, rotate: 4, delay: 24 },
    { x: 180, y: 540, rotate: -5, delay: 34 },
  ];

  // Center "What does CAP mean?" question
  const qScale = spring({ frame: frame - 60, fps, config: BOUNCY });
  const qOp = interpolate(frame, [60, 78], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subStyle = fadeUp(frame, 95, 16, 14);

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <DotGrid opacity={0.2} />

      {/* Scattered dictionary windows */}
      {positions.map((p, i) => (
        <SourceWindow
          key={i}
          {...sourceCards[i]}
          x={p.x}
          y={p.y}
          rotate={p.rotate}
          frame={frame}
          delay={p.delay}
        />
      ))}

      {/* Center question */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            transform: `scale(${qScale})`,
            opacity: qOp,
            textAlign: "center",
            backgroundColor: C.ink,
            color: "#fff",
            padding: "22px 40px",
            borderRadius: 16,
            boxShadow: "0 16px 48px rgba(0,0,0,0.3)",
          }}
        >
          <p
            style={{
              fontFamily,
              fontSize: 58,
              fontWeight: 900,
              margin: 0,
              letterSpacing: -0.5,
              lineHeight: 1.1,
            }}
          >
            A word or two you don&apos;t know.
          </p>
        </div>
        <p
          style={{
            fontFamily,
            fontSize: 34,
            fontWeight: 500,
            color: C.inkMuted,
            marginTop: 30,
            ...subStyle,
          }}
        >
          Every day. Another dictionary dive.
        </p>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 3 — SOLUTION (120f / 4s)
// Logo + "Connections Helper" + "All the definitions. One place."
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
          transform: "translateY(-120px)",
        }}
      >
        {/* Icon + burst locked together so burst center = icon center */}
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
            fontSize: 46,
            color: C.inkSoft,
            fontWeight: 600,
            margin: 0,
            textAlign: "center",
            lineHeight: 1.3,
            ...subStyle,
          }}
        >
          All the definitions. <span style={{ color: C.brand }}>One place.</span>
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 4 — FEATURE: UNIFIED DEFINITIONS (180f / 6s)
// Animated word card — shows "CAP" with definition + 4 source chips aggregating in
// -----------------------------------------------------------------------------
const UnifiedDefs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const labelStyle = fadeUp(frame, 4, 14, 18);

  const cardScale = spring({ frame: frame - 18, fps, config: SNAPPY });
  const cardOp = interpolate(frame, [18, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Definition text appears after card
  const defOp = interpolate(frame, [38, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const defY = interpolate(frame, [38, 56], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Fallback chain — Dictionary fails? Try Datamuse. Fails? Wikipedia. Urban.
  // First source to return wins. In this example Dictionary wins for CAP.
  const chips = [
    { icon: "📖", label: "Dictionary API", color: "#1a73e8", delay: 72 },
    { icon: "🔤", label: "Datamuse", color: "#3b82f6", delay: 88 },
    { icon: "🌐", label: "Wikipedia", color: "#444", delay: 104 },
    { icon: "🏙️", label: "Urban Dictionary", color: "#f97316", delay: 120 },
  ];
  const winnerIdx = 0; // Dictionary API wins for CAP
  // Check/confirm lights up a beat after all chips arrive
  const checkFrame = chips[chips.length - 1].delay + 18;

  // Tagline appears after chips + check
  const tagStyle = fadeUp(frame, checkFrame + 10, 16, 14);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid opacity={0.2} />

      {/* Top label */}
      <div
        style={{
          position: "absolute",
          top: 70,
          ...labelStyle,
        }}
      >
        <div
          style={{
            backgroundColor: C.ink,
            color: "#fff",
            borderRadius: 999,
            padding: "18px 32px",
            fontFamily,
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: 0.4,
          }}
        >
          Definitions from multiple sources.
        </div>
      </div>

      {/* Center word card */}
      <div
        style={{
          width: 940,
          backgroundColor: C.bgCard,
          borderRadius: 18,
          border: `1px solid ${C.border}`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.12)",
          padding: "42px 52px",
          transform: `scale(${cardScale})`,
          opacity: cardOp,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 22,
          }}
        >
          <div
            style={{
              fontFamily,
              fontSize: 84,
              fontWeight: 900,
              color: C.ink,
              letterSpacing: 2,
            }}
          >
            CAP
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 26,
              fontWeight: 600,
              color: C.inkMuted,
              backgroundColor: "#f3f3f0",
              padding: "10px 22px",
              borderRadius: 10,
            }}
          >
            noun · verb · slang
          </div>
        </div>

        <p
          style={{
            fontFamily,
            fontSize: 38,
            color: C.inkSoft,
            lineHeight: 1.45,
            margin: 0,
            opacity: defOp,
            transform: `translateY(${defY}px)`,
          }}
        >
          A close-fitting hat, either brimless or peaked. To limit or set an upper bound. Slang: to lie or exaggerate.
        </p>

        {/* Fallback chain: vertical waterfall for portrait */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            gap: 8,
            marginTop: 36,
          }}
        >
          {chips.map((c, i) => {
            const progress = spring({
              frame: frame - c.delay,
              fps,
              config: BOUNCY,
            });
            const chipScale = interpolate(progress, [0, 1], [0.7, 1]);
            const chipOp = interpolate(progress, [0, 0.5], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const isWinner = i === winnerIdx;
            const checkOp = interpolate(
              frame,
              [checkFrame, checkFrame + 12],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            const arrowOp = interpolate(
              frame,
              [c.delay + 10, c.delay + 22],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );

            const loserFade = isWinner
              ? 1
              : interpolate(frame, [checkFrame, checkFrame + 14], [1, 0.4], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });

            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "18px 28px",
                    backgroundColor: isWinner ? `${C.brand}14` : "#f7f7f2",
                    border: `2px solid ${isWinner ? C.brand : c.color + "33"}`,
                    borderRadius: 999,
                    transform: `scale(${chipScale})`,
                    opacity: chipOp * loserFade,
                    transformOrigin: "center",
                  }}
                >
                  <span style={{ fontSize: 34 }}>{c.icon}</span>
                  <span
                    style={{
                      fontFamily,
                      fontSize: 32,
                      fontWeight: 700,
                      color: isWinner ? C.brandDark : c.color,
                      flex: 1,
                    }}
                  >
                    {c.label}
                  </span>
                  {isWinner && (
                    <span
                      style={{
                        fontFamily,
                        fontSize: 28,
                        fontWeight: 900,
                        color: C.brand,
                        opacity: checkOp,
                      }}
                    >
                      ✓ source
                    </span>
                  )}
                </div>
                {i < chips.length - 1 && (
                  <span
                    style={{
                      fontSize: 56,
                      fontWeight: 700,
                      color: C.inkSoft,
                      opacity: arrowOp,
                      textAlign: "center",
                      lineHeight: 0.9,
                      marginLeft: 24,
                    }}
                  >
                    ↓
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Bottom tagline */}
      <div
        style={{
          position: "absolute",
          bottom: 80,
          ...tagStyle,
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
          Four sources tried for you.{" "}
          <span style={{ color: C.brand, fontWeight: 800 }}>Zero tab-hopping.</span>
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 5 — FEATURE: HINTS (150f / 5s)
// "Still stuck? Category hints." — animate hint cards revealing in sequence
// -----------------------------------------------------------------------------
const HintsFeature: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const labelStyle = fadeUp(frame, 4, 14, 18);

  // Realistic NYT-Connections-style category names (difficulty: yellow → purple)
  const hints = [
    { label: "FOOTWEAR", color: C.yellow, delay: 26 },
    { label: "TO EXAGGERATE", color: C.green, delay: 42 },
    { label: "SMALL ___", color: C.blue, delay: 58 },
    { label: "HIDDEN BODY PARTS", color: C.purple, delay: 74 },
  ];

  // Colors reveal ONE AT A TIME, clearly staggered — was shaky when simultaneous
  const colorStart = 110;
  const colorStep = 12; // frames between each color reveal (was 22)
  const colorDur = 8; // faster color fill (was 14)

  // Tagline appears earlier so it's readable before the scene transitions out
  const tagStyle = fadeUp(frame, 130, 16, 14);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid opacity={0.2} />

      <div
        style={{
          position: "absolute",
          top: 70,
          ...labelStyle,
        }}
      >
        <div
          style={{
            backgroundColor: C.ink,
            color: "#fff",
            borderRadius: 999,
            padding: "18px 32px",
            fontFamily,
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: 0.4,
          }}
        >
          Still stuck? Unlock hints.
        </div>
      </div>

      {/* 2x2 grid of hint cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 22,
          width: 960,
        }}
      >
        {hints.map((h, i) => {
          const nameProgress = spring({
            frame: frame - h.delay,
            fps,
            config: BOUNCY,
          });
          const nameOp = interpolate(nameProgress, [0, 0.5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const cardScale = interpolate(nameProgress, [0, 1], [0.85, 1]);

          const colorAt = colorStart + i * colorStep;
          const colorT = interpolate(
            frame,
            [colorAt, colorAt + colorDur],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const filled = colorT > 0.5;
          const bgColor = filled ? h.color : C.bgCard;
          const borderColor = filled ? h.color : C.border;
          const popScale = 1 + Math.max(0, (0.5 - Math.abs(colorT - 0.5)) * 0.08);

          return (
            <div
              key={i}
              style={{
                backgroundColor: bgColor,
                borderRadius: 16,
                border: `2px solid ${borderColor}`,
                padding: "56px 20px",
                textAlign: "center",
                boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
                minHeight: 200,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${cardScale * popScale})`,
              }}
            >
              <span
                style={{
                  fontFamily,
                  fontSize: 36,
                  fontWeight: 800,
                  color: "#1a1a1a",
                  opacity: nameOp,
                  letterSpacing: 0.5,
                }}
              >
                {nameProgress > 0.4 ? h.label : "?"}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", bottom: 80, ...tagStyle }}>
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
          Category names first.{" "}
          <span style={{ color: C.brand, fontWeight: 800 }}>Colors when you ask.</span>
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 6 — FEATURE: PREVIOUS DATES (120f / 4s)
// Animated date picker + #puzzle-id counter cycling
// -----------------------------------------------------------------------------
const DateNav: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const labelStyle = fadeUp(frame, 4, 14, 18);

  const cardScale = spring({ frame: frame - 16, fps, config: SNAPPY });
  const cardOp = interpolate(frame, [16, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dates shown in the demo — start on today (Today button inactive), first
  // left click takes us to yesterday where Today button lights up.
  const dates = [
    { date: "20 Apr 2026", id: 1123 },
    { date: "19 Apr 2026", id: 1122 },
    { date: "18 Apr 2026", id: 1121 },
    { date: "17 Apr 2026", id: 1120 },
  ];

  // Hold initial date briefly, then click through faster.
  // 3 clicks, each triggers a date change 2f into the pulse.
  // Pulse is a short pop at each click frame.
  const clickFrames = [30, 54, 78];

  // Which date are we on right now?
  let dateIdx = 0;
  for (let i = 0; i < clickFrames.length; i++) {
    if (frame >= clickFrames[i] + 2) dateIdx = i + 1;
  }
  const cur = dates[dateIdx];

  // Pulse on left chevron only around each click frame (10f window)
  const pulseIntensity = clickFrames.reduce((acc, cf) => {
    const d = frame - cf;
    if (d >= 0 && d < 10) return Math.max(acc, interpolate(d, [0, 10], [1, 0]));
    return acc;
  }, 0);

  const tagStyle = fadeUp(frame, 96, 16, 14);

  // Line-drawn calendar icon (lucide-style)
  const CalendarIcon: React.FC<{ size?: number; color?: string }> = ({
    size = 26,
    color = C.inkSoft,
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
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid opacity={0.22} />

      <div style={{ position: "absolute", top: 70, ...labelStyle }}>
        <div
          style={{
            backgroundColor: C.ink,
            color: "#fff",
            borderRadius: 999,
            padding: "18px 32px",
            fontFamily,
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: 0.4,
          }}
        >
          Missed a day? Just go back.
        </div>
      </div>

      {/* Date navigation card — stacked vertically for portrait */}
      <div
        style={{
          width: 900,
          backgroundColor: C.bgCard,
          borderRadius: 16,
          border: `1px solid ${C.border}`,
          padding: "44px 40px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 34,
          boxShadow: "0 20px 50px rgba(0,0,0,0.1)",
          transform: `scale(${cardScale})`,
          opacity: cardOp,
        }}
      >
        {/* Top: date + id, centered */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
          }}
        >
          <div
            style={{
              padding: "22px 32px",
              border: `1.5px solid ${C.border}`,
              borderRadius: 14,
              fontFamily,
              fontSize: 46,
              fontWeight: 700,
              color: C.ink,
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <CalendarIcon size={40} color={C.inkSoft} />
            {cur.date}
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 38,
              fontWeight: 700,
              color: C.inkMuted,
            }}
          >
            #{cur.id}
          </div>
        </div>

        {/* Bottom: nav row [‹]  [Today]  [›] */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 16,
              border: `2px solid ${C.border}`,
              backgroundColor: pulseIntensity > 0.3 ? `${C.brand}22` : C.bgCard,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 48,
              fontWeight: 800,
              color: C.ink,
              transform: `scale(${1 - pulseIntensity * 0.08})`,
            }}
          >
            ‹
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "26px 34px",
              borderRadius: 14,
              backgroundColor: dateIdx > 0 ? C.ink : C.bgCard,
              border: `1.5px solid ${dateIdx > 0 ? C.ink : C.border}`,
              color: dateIdx > 0 ? "#fff" : C.inkMuted,
              fontFamily,
              fontSize: 34,
              fontWeight: 700,
              opacity: dateIdx > 0 ? 1 : 0.5,
            }}
          >
            <CalendarIcon size={30} color={dateIdx > 0 ? "#fff" : C.inkMuted} />
            Today
          </div>

          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 16,
              border: `2px solid ${C.border}`,
              backgroundColor: C.bgCard,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 48,
              fontWeight: 800,
              color: C.inkMuted,
              opacity: 0.4,
            }}
          >
            ›
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 80, ...tagStyle }}>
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
          <span style={{ color: C.brand, fontWeight: 800 }}>Every puzzle</span>{" "}
          since June 2023. Right there.
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 7 — CTA (120f / 4s)
// Clean URL + tagline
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

  const pulse = interpolate(
    frame,
    [56, 76, 96],
    [0, 1, 0],
    { extrapolateRight: "clamp" },
  );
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
// Scenes (with T=15 overlap):
//   1. Hook        — 120f (s1 = 0)
//   2. Frustration — 150f (s2 = 105)
//   3. Solution    — 120f (s3 = 240)
//   4. UnifiedDefs — 180f (s4 = 345)
//   5. Hints       — 150f (s5 = 510)
//   6. DateNav     — 120f (s6 = 645)
//   7. CTA         — 120f (s7 = 750)
//   = 960f raw, minus 6 × 15 overlap = 870f (29s)
// -----------------------------------------------------------------------------
export const PromoV5Portrait: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  // V3 — longer scenes so text has time to land (each scene +30–45f vs V2)
  const d1 = 150; // Hook        (was 120)
  const d2 = 195; // Frustration (was 150) — most text-heavy
  const d3 = 150; // Solution    (was 120)
  const d4 = 225; // UnifiedDefs (was 180) — dense card + chips
  const d5 = 195; // Hints       (was 150) — 4 labels to read
  const d6 = 150; // DateNav     (was 120)
  const d7 = 150; // CTA         (was 120)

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

      {/* ========= SFX =========
          V5.1: all volumes bumped ~20% (music + SFX preserve their relative balance). */}
      {/* Scene 1 — Hook: word pops + bar slides */}
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s1 + 26} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s1 + 34} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s1 + 42} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s1 + 50} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 70} volume={0.072} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 76} volume={0.072} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 82} volume={0.072} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 88} volume={0.072} duration={20} />

      {/* Scene 2 — Frustration: 4 window pop-ins + impact */}
      <SFX src="audio/sfx/appear/pro-appear-open.mp3" at={s2 + 4} volume={0.132} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-open.mp3" at={s2 + 14} volume={0.132} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-open.mp3" at={s2 + 24} volume={0.132} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-open.mp3" at={s2 + 34} volume={0.132} duration={30} />
      <SFX src="audio/sfx/impact/pro-impact-bass-short.mp3" at={s2 + 60} volume={0.168} duration={40} />

      {/* Scene 3 — Solution reveal: punchy impact + sparkle for the starburst */}
      <SFX src="audio/sfx/impact/pro-impact-blow.mp3" at={s3} volume={0.12} duration={50} />
      <SFX src="audio/sfx/appear/pro-appear-sparkle.mp3" at={s3 + 14} volume={0.096} duration={60} />

      {/* Scene 4 — UnifiedDefs: depth reveal for the card + fallback chain clicks (no winner chime — silence for the tagline) */}
      <SFX src="audio/generated/showcase-v3-depth.mp3" at={s4 + 14} volume={0.168} duration={60} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s4 + 72} volume={0.108} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s4 + 88} volume={0.108} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s4 + 104} volume={0.108} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s4 + 120} volume={0.108} duration={30} />

      {/* Scene 5 — Hints: label reveals + sequential color pops */}
      <SFX src="audio/sfx/appear/pro-appear-hint.mp3" at={s5 + 26} volume={0.132} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-hint.mp3" at={s5 + 42} volume={0.132} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-hint.mp3" at={s5 + 58} volume={0.132} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-hint.mp3" at={s5 + 74} volume={0.132} duration={40} />
      {/* Color pops — one per card, matches colorStart=110 + colorStep=12 */}
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s5 + 110} volume={0.108} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s5 + 122} volume={0.108} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s5 + 134} volume={0.108} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s5 + 146} volume={0.108} duration={20} />

      {/* Scene 6 — DateNav: 3 chevron clicks aligned with visible pulses */}
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s6 + 30} volume={0.12} duration={18} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s6 + 54} volume={0.12} duration={18} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s6 + 78} volume={0.12} duration={18} />

      {/* Scene 7 — CTA: airplane ding lands the URL */}
      <SFX src="audio/sfx/chime/chime-airplane-ding.mp3" at={s7 + 40} volume={0.144} duration={60} />

      {/* ========= SCENES ========= */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={d1}>
          <Hook />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d2}>
          <Frustration />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d3}>
          <SolutionReveal />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d4}>
          <UnifiedDefs />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d5}>
          <HintsFeature />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={d6}>
          <DateNav />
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
