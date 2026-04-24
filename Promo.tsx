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
// Design tokens — NYT Connections palette + app brand green
// -----------------------------------------------------------------------------
const C = {
  bg: "#F7F7F5",
  bgCard: "#FFFFFF",
  ink: "#121212",
  inkSoft: "#3a3a3a",
  inkMuted: "#6b6b6b",
  border: "#E5E5E0",
  // NYT Connections category colors
  yellow: "#f9df6d",
  green: "#a0c35a",
  blue: "#b0c4ef",
  purple: "#ba81c5",
  // App brand green (puzzle icon)
  brand: "#22c55e",
  brandDark: "#16a34a",
} as const;

const SNAPPY = { damping: 15, stiffness: 200 } as const;
const BOUNCY = { damping: 9, stiffness: 140 } as const;

const T = 15; // transition frames

// -----------------------------------------------------------------------------
// Reusable helpers
// -----------------------------------------------------------------------------
const fadeUp = (
  frame: number,
  from: number,
  dur = 15,
  y = 20,
): { opacity: number; transform: string } => {
  const op = interpolate(frame, [from, from + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(frame, [from, from + dur], [y, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return { opacity: op, transform: `translateY(${ty}px)` };
};

// Subtle grid of dots background for texture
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

// NYT-style category tile
const CategoryTile: React.FC<{
  label: string;
  color: string;
  width?: number;
  height?: number;
  fontSize?: number;
}> = ({ label, color, width = 420, height = 100, fontSize = 28 }) => (
  <div
    style={{
      width,
      height,
      backgroundColor: color,
      borderRadius: 8,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#1a1a1a",
      fontFamily,
      fontWeight: 800,
      fontSize,
      letterSpacing: 1.5,
      textAlign: "center",
      padding: "0 18px",
      boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
    }}
  >
    {label}
  </div>
);

// NYT-style square word tile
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

// Puzzle icon (inline SVG, stroke color configurable)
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
// SCENE 1 — HOOK (120 frames / 4s)
// NYT Connections row of color bars + headline
// -----------------------------------------------------------------------------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rows = [
    { color: C.yellow, delay: 8 },
    { color: C.green, delay: 16 },
    { color: C.blue, delay: 24 },
    { color: C.purple, delay: 32 },
  ];

  const headlineScale = spring({ frame: frame - 50, fps, config: BOUNCY });
  const headlineOp = interpolate(frame, [50, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subStyle = fadeUp(frame, 78, 14, 14);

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
          gap: 40,
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* 4 bars sliding in from left */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            alignItems: "center",
          }}
        >
          {rows.map((r, i) => {
            const progress = spring({
              frame: frame - r.delay,
              fps,
              config: SNAPPY,
            });
            const x = interpolate(progress, [0, 1], [-400, 0]);
            const op = interpolate(progress, [0, 0.4], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={i}
                style={{
                  transform: `translateX(${x}px)`,
                  opacity: op,
                }}
              >
                <CategoryTile label=" " color={r.color} width={580} height={74} />
              </div>
            );
          })}
        </div>

        <h1
          style={{
            fontFamily,
            fontWeight: 900,
            fontSize: 84,
            color: C.ink,
            margin: 0,
            letterSpacing: -1,
            transform: `scale(${headlineScale})`,
            opacity: headlineOp,
            textAlign: "center",
          }}
        >
          NYT Connections.
        </h1>

        <p
          style={{
            fontFamily,
            fontSize: 36,
            color: C.inkSoft,
            fontWeight: 500,
            margin: 0,
            ...subStyle,
          }}
        >
          Four groups of four. Every day.
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 2 — THE PROBLEM (120 frames / 4s)
// Four tricky words appearing, then "What does __ even mean?"
// -----------------------------------------------------------------------------
const Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = [
    { w: "SASSY", delay: 4 },
    { w: "DUD", delay: 14 },
    { w: "CAP", delay: 24 },
    { w: "MINT", delay: 34 },
  ];

  const questionOp = interpolate(frame, [60, 78], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const questionScale = spring({ frame: frame - 60, fps, config: BOUNCY });

  const subStyle = fadeUp(frame, 90, 16, 14);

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
          gap: 56,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div style={{ display: "flex", gap: 22 }}>
          {words.map((item, i) => {
            const progress = spring({
              frame: frame - item.delay,
              fps,
              config: BOUNCY,
            });
            const y = interpolate(progress, [0, 1], [40, 0]);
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
                <WordTile word={item.w} size={200} fontSize={32} />
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
            transform: `scale(${questionScale})`,
            opacity: questionOp,
          }}
        >
          <p
            style={{
              fontFamily,
              fontSize: 54,
              fontWeight: 800,
              color: C.ink,
              margin: 0,
              letterSpacing: -0.5,
            }}
          >
            What does it <span style={{ color: C.brand }}>mean</span>?
          </p>
          <p
            style={{
              fontFamily,
              fontSize: 26,
              color: C.inkMuted,
              fontWeight: 500,
              margin: 0,
              ...subStyle,
            }}
          >
            Look it up — but don&apos;t spoil the puzzle.
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 3 — SOLUTION REVEAL (120 frames / 4s)
// Big logo + "Connections Helper"
// -----------------------------------------------------------------------------
const SolutionReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconScale = spring({ frame, fps, config: BOUNCY });
  const iconRotate = interpolate(frame, [0, 40], [-25, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const headOp = interpolate(frame, [24, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const headY = interpolate(frame, [24, 42], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const subStyle = fadeUp(frame, 52, 16, 14);

  // Confetti-like radial lines behind icon
  const burstScale = spring({ frame: frame - 6, fps, config: { damping: 12 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid opacity={0.25} />

      {/* Radial burst behind logo */}
      <svg
        width={800}
        height={800}
        style={{
          position: "absolute",
          left: "50%",
          top: "42%",
          transform: `translate(-50%, -50%) scale(${burstScale})`,
          opacity: 0.25,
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
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 28,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            transform: `scale(${iconScale}) rotate(${iconRotate}deg)`,
          }}
        >
          <PuzzleIcon size={160} color={C.brand} />
        </div>

        <h1
          style={{
            fontFamily,
            fontSize: 92,
            fontWeight: 900,
            color: C.ink,
            margin: 0,
            letterSpacing: -1.5,
            opacity: headOp,
            transform: `translateY(${headY}px)`,
          }}
        >
          Connections Helper
        </h1>

        <p
          style={{
            fontFamily,
            fontSize: 32,
            color: C.inkMuted,
            fontWeight: 500,
            margin: 0,
            ...subStyle,
          }}
        >
          Your puzzle-solving sidekick.
        </p>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 4 — APP DEMO (150 frames / 5s)
// app-main screenshot with Ken Burns + floating callout bubbles
// -----------------------------------------------------------------------------
const AppDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const total = 150;

  const imgOp = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, total], [1.02, 1.1], {
    extrapolateRight: "clamp",
  });

  const labelStyle = fadeUp(frame, 22, 16, 18);
  const calloutStyle = fadeUp(frame, 70, 16, 16);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid opacity={0.2} />

      {/* Label pill — top */}
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 60,
          zIndex: 2,
          ...labelStyle,
        }}
      >
        <div
          style={{
            backgroundColor: C.ink,
            color: "#fff",
            borderRadius: 999,
            padding: "12px 22px",
            fontFamily,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 0.4,
          }}
        >
          Definitions, inline.
        </div>
      </div>

      {/* Screenshot framed card */}
      <div
        style={{
          position: "relative",
          width: 1440,
          height: 900,
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px #e0e0dc",
          transform: `scale(${scale})`,
          opacity: imgOp,
        }}
      >
        <Img
          src={staticFile("assets/connections-helper/app-main.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top center",
          }}
        />
      </div>

      {/* Callout arrows + notes */}
      <div
        style={{
          position: "absolute",
          right: 80,
          top: 400,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          zIndex: 2,
          ...calloutStyle,
        }}
      >
        <div
          style={{
            backgroundColor: C.brand,
            color: "#fff",
            borderRadius: 12,
            padding: "14px 22px",
            fontFamily,
            fontSize: 22,
            fontWeight: 700,
            boxShadow: "0 8px 24px rgba(34,197,94,0.28)",
          }}
        >
          No spoilers.
        </div>
        <div
          style={{
            backgroundColor: C.bgCard,
            color: C.ink,
            borderRadius: 12,
            padding: "14px 22px",
            fontFamily,
            fontSize: 20,
            fontWeight: 600,
            border: `1px solid ${C.border}`,
            boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
          }}
        >
          4 dictionary sources.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 5 — HINTS FEATURE (150 frames / 5s)
// Show app-hints-revealed screenshot with overlay highlighting category reveal
// -----------------------------------------------------------------------------
const HintsFeature: React.FC = () => {
  const frame = useCurrentFrame();
  const total = 150;

  const imgOp = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, total], [1.02, 1.08], {
    extrapolateRight: "clamp",
  });

  const labelStyle = fadeUp(frame, 22, 16, 18);
  const chipStyle = fadeUp(frame, 80, 16, 14);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <DotGrid opacity={0.2} />

      {/* Label pill — top */}
      <div
        style={{
          position: "absolute",
          top: 60,
          left: 60,
          zIndex: 2,
          ...labelStyle,
        }}
      >
        <div
          style={{
            backgroundColor: C.ink,
            color: "#fff",
            borderRadius: 999,
            padding: "12px 22px",
            fontFamily,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 0.4,
          }}
        >
          Stuck? Unlock hints.
        </div>
      </div>

      {/* Screenshot frame */}
      <div
        style={{
          position: "relative",
          width: 1440,
          height: 900,
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px #e0e0dc",
          transform: `scale(${scale})`,
          opacity: imgOp,
        }}
      >
        <Img
          src={staticFile("assets/connections-helper/app-hints-revealed.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top center",
          }}
        />
      </div>

      {/* Right-side category chips */}
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 360,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          zIndex: 2,
          ...chipStyle,
        }}
      >
        {[
          { l: "Category hints", c: C.yellow },
          { l: "Color reveal", c: C.green },
          { l: "One at a time", c: C.blue },
          { l: "Stays locked daily", c: C.purple },
        ].map((it, i) => (
          <div
            key={i}
            style={{
              backgroundColor: it.c,
              color: "#1a1a1a",
              borderRadius: 10,
              padding: "10px 18px",
              fontFamily,
              fontSize: 19,
              fontWeight: 700,
              boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
              minWidth: 230,
              textAlign: "center",
            }}
          >
            {it.l}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 6 — STACK (120 frames / 4s)
// Tech badges + edge deployment vibe
// -----------------------------------------------------------------------------
const Stack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headStyle = fadeUp(frame, 4, 16, 18);
  const subStyle = fadeUp(frame, 22, 14, 14);

  const chips = [
    { l: "TanStack Start", color: C.blue },
    { l: "Cloudflare Workers", color: "#F38020" },
    { l: "D1 · Drizzle ORM", color: C.green },
    { l: "React 19 · Vite", color: C.purple },
  ];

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
          gap: 50,
          position: "relative",
          zIndex: 1,
        }}
      >
        <h2
          style={{
            fontFamily,
            fontSize: 72,
            fontWeight: 900,
            color: C.ink,
            margin: 0,
            letterSpacing: -1,
            ...headStyle,
          }}
        >
          Runs on <span style={{ color: C.brand }}>the edge</span>.
        </h2>
        <p
          style={{
            fontFamily,
            fontSize: 26,
            color: C.inkMuted,
            fontWeight: 500,
            margin: 0,
            ...subStyle,
          }}
        >
          Modern stack. Instant loads. Self-hostable.
        </p>

        {/* Chip row */}
        <div
          style={{
            display: "flex",
            gap: 20,
            marginTop: 20,
            flexWrap: "wrap",
            justifyContent: "center",
            maxWidth: 1400,
          }}
        >
          {chips.map((c, i) => {
            const delay = 44 + i * 8;
            const progress = spring({
              frame: frame - delay,
              fps,
              config: SNAPPY,
            });
            const scaleIn = interpolate(progress, [0, 1], [0.8, 1]);
            const opIn = interpolate(progress, [0, 0.5], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={i}
                style={{
                  backgroundColor: c.color,
                  color: "#1a1a1a",
                  borderRadius: 999,
                  padding: "18px 32px",
                  fontFamily,
                  fontSize: 28,
                  fontWeight: 800,
                  letterSpacing: 0.3,
                  boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
                  transform: `scale(${scaleIn})`,
                  opacity: opIn,
                }}
              >
                {c.l}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE 7 — CTA (180 frames / 6s)
// Open source + GitHub link + live URL
// -----------------------------------------------------------------------------
const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconScale = spring({ frame, fps, config: BOUNCY });
  const iconRotate = interpolate(frame, [0, 30], [-15, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const headStyle = {
    opacity: interpolate(frame, [14, 32], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    transform: `translateY(${interpolate(frame, [14, 32], [20, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    })}px)`,
  };
  const subStyle = fadeUp(frame, 38, 14, 14);
  const urlStyle = fadeUp(frame, 58, 16, 18);
  const liveStyle = fadeUp(frame, 82, 14, 14);

  // Pulse effect on github URL
  const pulse = interpolate(
    frame,
    [70, 95, 120, 145],
    [0, 1, 0, 1],
    { extrapolateRight: "clamp" },
  );
  const glow = interpolate(pulse, [0, 1], [0, 24]);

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
          gap: 32,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            transform: `scale(${iconScale}) rotate(${iconRotate}deg)`,
          }}
        >
          <PuzzleIcon size={120} color={C.brand} />
        </div>

        <h1
          style={{
            fontFamily,
            fontSize: 82,
            fontWeight: 900,
            color: C.ink,
            margin: 0,
            letterSpacing: -1.2,
            textAlign: "center",
            ...headStyle,
          }}
        >
          Open source. <span style={{ color: C.brand }}>Self-hostable.</span>
        </h1>

        <p
          style={{
            fontFamily,
            fontSize: 28,
            color: C.inkMuted,
            fontWeight: 500,
            margin: 0,
            ...subStyle,
          }}
        >
          MIT. Clone it. Deploy it. Make it yours.
        </p>

        {/* GitHub URL plaque */}
        <div
          style={{
            backgroundColor: C.ink,
            color: "#fff",
            borderRadius: 14,
            padding: "20px 36px",
            display: "flex",
            alignItems: "center",
            gap: 18,
            boxShadow: `0 10px 30px rgba(0,0,0,0.2), 0 0 ${glow}px ${C.brand}88`,
            marginTop: 8,
            ...urlStyle,
          }}
        >
          {/* GitHub mark */}
          <svg width={42} height={42} viewBox="0 0 24 24" fill="#fff">
            <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.93c.58.1.79-.25.79-.55v-2.02c-3.2.7-3.88-1.37-3.88-1.37-.52-1.34-1.28-1.7-1.28-1.7-1.04-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.72-1.54-2.55-.3-5.23-1.28-5.23-5.7 0-1.26.45-2.28 1.19-3.08-.12-.3-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.8 1.19 1.82 1.19 3.08 0 4.44-2.69 5.39-5.25 5.68.41.35.77 1.05.77 2.12v3.14c0 .3.21.65.8.54A11.5 11.5 0 0 0 23.5 12c0-6.35-5.15-11.5-11.5-11.5z" />
          </svg>
          <span
            style={{
              fontFamily: "'SF Mono', 'Fira Code', monospace",
              fontSize: 30,
              fontWeight: 600,
              letterSpacing: 0.3,
            }}
          >
            github.com/RonanCodes/connections-helper
          </span>
        </div>

        <p
          style={{
            fontFamily,
            fontSize: 24,
            color: C.inkSoft,
            fontWeight: 600,
            margin: 0,
            marginTop: 8,
            ...liveStyle,
          }}
        >
          Live →{" "}
          <span style={{ color: C.brand }}>
            connections-helper.ronanconnolly.dev
          </span>
        </p>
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
// Scene timings (each includes full animation time):
//   1. Hook         —  120f (4.0s)
//   2. Problem      —  120f (4.0s)
//   3. SolutionReveal — 120f (4.0s)
//   4. AppDemo      —  150f (5.0s)
//   5. Hints        —  150f (5.0s)
//   6. Stack        —  120f (4.0s)
//   7. CTA          —  180f (6.0s)
//     = 960f raw, minus 6 × 15 (T) = 90f overlap = 870 frames (29s)
// -----------------------------------------------------------------------------
export const Promo: React.FC = () => {
  const { durationInFrames } = useVideoConfig();

  // Accumulated scene start frames for SFX cueing (accounting for transitions)
  // Each transition overlaps T=15 frames, shifting the next scene earlier.
  const s1 = 0;
  const s2 = s1 + 120 - T;       // 105
  const s3 = s2 + 120 - T;       // 210
  const s4 = s3 + 120 - T;       // 315
  const s5 = s4 + 150 - T;       // 450
  const s6 = s5 + 150 - T;       // 585
  const s7 = s6 + 120 - T;       // 690

  return (
    <AbsoluteFill>
      {/* ================= BACKGROUND MUSIC ================= */}
      <Audio
        src={staticFile("audio/music/kevin-macleod-deliberate-thought.mp3")}
        volume={(f) => {
          if (f < 60) return interpolate(f, [0, 60], [0, 0.22]);
          if (f > durationInFrames - 90)
            return interpolate(
              f,
              [durationInFrames - 90, durationInFrames],
              [0.22, 0],
              { extrapolateRight: "clamp" },
            );
          return 0.22;
        }}
      />

      {/* ================= SFX ================= */}
      {/* Scene 1 — hook color bars (4 clicks) */}
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 8} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 16} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 24} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s1 + 32} volume={0.12} duration={30} />
      {/* Hook headline thud */}
      <SFX src="audio/sfx/impact/pro-impact-bass-short.mp3" at={s1 + 50} volume={0.2} duration={40} />

      {/* Scene 2 — word pops */}
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s2 + 4} volume={0.18} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s2 + 14} volume={0.18} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s2 + 24} volume={0.18} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s2 + 34} volume={0.18} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-hint.mp3" at={s2 + 60} volume={0.22} duration={50} />

      {/* Scene 3 — solution chime */}
      <SFX src="audio/sfx/appear/pro-appear-sparkle.mp3" at={s3} volume={0.22} duration={60} />
      <SFX src="audio/disliked/chime-success.mp3" at={s3 + 10} volume={0.18} duration={60} />

      {/* Scene 4 — label pill */}
      <SFX src="audio/sfx/appear/pro-appear-open.mp3" at={s4 + 22} volume={0.16} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s4 + 70} volume={0.14} duration={30} />

      {/* Scene 5 — hint chips (staggered) */}
      <SFX src="audio/sfx/appear/pro-appear-open.mp3" at={s5 + 22} volume={0.16} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s5 + 80} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s5 + 90} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s5 + 100} volume={0.12} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={s5 + 110} volume={0.12} duration={30} />

      {/* Scene 6 — stack chips */}
      <SFX src="audio/sfx/appear/pro-appear-chime.mp3" at={s6 + 4} volume={0.18} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-select.mp3" at={s6 + 44} volume={0.14} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-select.mp3" at={s6 + 52} volume={0.14} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-select.mp3" at={s6 + 60} volume={0.14} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-select.mp3" at={s6 + 68} volume={0.14} duration={30} />

      {/* Scene 7 — CTA reveal + github URL ding */}
      <SFX src="audio/sfx/impact/pro-impact-intro.mp3" at={s7} volume={0.2} duration={60} />
      <SFX src="audio/sfx/chime/chime-airplane-ding.mp3" at={s7 + 58} volume={0.14} duration={50} />

      {/* ================= VISUAL SCENES ================= */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={120}>
          <Hook />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={120}>
          <Problem />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={120}>
          <SolutionReveal />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={150}>
          <AppDemo />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={150}>
          <HintsFeature />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={120}>
          <Stack />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={180}>
          <CTA />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
