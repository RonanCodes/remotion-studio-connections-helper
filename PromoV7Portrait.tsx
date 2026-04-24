import React, { useEffect, useState } from "react";
import { loadFont as loadFranklin } from "@remotion/google-fonts/LibreFranklin";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
  staticFile,
  Sequence,
  delayRender,
  continueRender,
  Img,
} from "remotion";
import { Audio } from "@remotion/media";
import {
  TransitionSeries,
  linearTiming,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";

const { fontFamily: franklin } = loadFranklin("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

// -----------------------------------------------------------------------------
// NYT design tokens (from connections-helper/src/lib/themes/css/nyt.css)
// -----------------------------------------------------------------------------
const NYT = {
  bg: "#ffffff",
  ink: "#121212",
  tile: "#efefe6",
  muted: "#5a5a5a",
  subtle: "#787878",
  border: "#d9d9d9",
  selected: "#5a5a5a",
  yellow: "#f9df6d",
  green: "#a0c35a",
  blue: "#b0c4ef",
  purple: "#ba81c5",
  splashPurple: "#b5a3e3",
} as const;

const SNAPPY = { damping: 15, stiffness: 200 } as const;
const BOUNCY = { damping: 9, stiffness: 140 } as const;

const karnak = "'nyt-karnakcondensed', 'Rockwell', 'Arial Black', serif";

const BRAND_GREEN = "#22c55e";
const BRAND_GREEN_DARK = "#16a34a";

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

const useKarnakFont = () => {
  const [handle] = useState(() => delayRender("Load Karnak Condensed"));
  useEffect(() => {
    const font = new FontFace(
      "nyt-karnakcondensed",
      `url(${staticFile("fonts/karnakcondensed-normal-700.woff2")}) format('woff2')`,
      { weight: "700", style: "normal", display: "block" },
    );
    font
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        continueRender(handle);
      })
      .catch((err) => {
        console.warn("Karnak load failed:", err);
        continueRender(handle);
      });
  }, [handle]);
};

// Puzzle icon — clean Lucide "Puzzle" path used by the real app
const PuzzleIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 72,
  color = BRAND_GREEN,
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
    <path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" />
  </svg>
);

// Board words — matches the reference image: states + non-state words
const BOARD_WORDS = [
  "CRUSH", "UTAH", "RUSH", "HAWK",
  "MONTANA", "MUG", "ARIZONA", "GENESIS",
  "SQUIRT", "STARK", "YES", "COLORADO",
  "KANSAS", "SPRITE", "NEVADA", "SOPRANO",
];
const MUG_INDEX = 5; // second row, second col

// -----------------------------------------------------------------------------
// SCENE 0 — HELPER INTRO (90f / 3s)
// Our app's branding + hook question. Mirrors the CTA at the end.
// -----------------------------------------------------------------------------
const HelperIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconScale = spring({ frame, fps, config: BOUNCY });
  const iconRotate = interpolate(frame, [0, 30], [-10, 0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const titleStyle = fadeUp(frame, 10, 16, 22);
  const hookStyle = fadeUp(frame, 32, 16, 22);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: NYT.bg,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: franklin,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 44,
        }}
      >
        <div
          style={{
            transform: `scale(${iconScale}) rotate(${iconRotate}deg)`,
          }}
        >
          <PuzzleIcon size={150} color={BRAND_GREEN} />
        </div>

        <h1
          style={{
            fontFamily: karnak,
            fontSize: 120,
            fontWeight: 700,
            color: NYT.ink,
            margin: 0,
            letterSpacing: -2,
            textAlign: "center",
            lineHeight: 1,
            ...titleStyle,
          }}
        >
          Connections Helper
        </h1>

        <h2
          style={{
            fontFamily: franklin,
            fontSize: 72,
            fontWeight: 600,
            color: NYT.ink,
            margin: "56px 0 0",
            letterSpacing: -1,
            textAlign: "center",
            ...hookStyle,
          }}
        >
          Ever need help?
        </h2>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE A — NYT SPLASH (120f / 4s)
// Recreates the purple Connections splash: big Karnak wordmark, subtitle,
// black pill Play button that auto-presses.
// -----------------------------------------------------------------------------
const NYTSplash: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Wordmark spring
  const titleScale = spring({ frame, fps, config: BOUNCY });
  const titleOp = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const subStyle = fadeUp(frame, 22, 16, 18);
  const playStyle = fadeUp(frame, 40, 16, 16);

  // Play button auto-press near end
  const pressAt = 60;
  const press = interpolate(frame, [pressAt, pressAt + 6, pressAt + 14], [0, 1, 0.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const playScale = 1 - press * 0.06;
  const playBg = press > 0.3 ? "#000000" : NYT.ink;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: NYT.splashPurple,
        alignItems: "center",
        paddingTop: 600,
        fontFamily: franklin,
      }}
    >
      {/* Official NYT Connections icon (from games-assets v2) */}
      <div
        style={{
          position: "absolute",
          top: 340,
          left: "50%",
          transform: "translateX(-50%)",
          width: 240,
          height: 240,
          opacity: titleOp,
        }}
      >
        <Img
          src={staticFile("assets/nyt-connections.svg")}
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      <h1
        style={{
          fontFamily: karnak,
          fontWeight: 700,
          fontSize: 210,
          color: NYT.ink,
          margin: 0,
          letterSpacing: -2,
          lineHeight: 0.95,
          transform: `scale(${titleScale})`,
          opacity: titleOp,
        }}
      >
        Connections
      </h1>

      <p
        style={{
          ...subStyle,
          fontFamily: franklin,
          fontSize: 52,
          fontWeight: 500,
          color: NYT.ink,
          margin: "36px 60px 0",
          lineHeight: 1.25,
          textAlign: "center",
          letterSpacing: -0.5,
        }}
      >
        Group words that share a common thread.
      </p>

      {/* Play button */}
      <div
        style={{
          ...playStyle,
          marginTop: 140,
          transform: `${playStyle.transform} scale(${playScale})`,
        }}
      >
        <div
          style={{
            backgroundColor: playBg,
            color: "#f8f8f8",
            borderRadius: 999,
            padding: "32px 110px",
            fontFamily: franklin,
            fontSize: 48,
            fontWeight: 600,
            letterSpacing: 0.2,
            boxShadow: press > 0.3 ? "0 0 0 12px rgba(0,0,0,0.12)" : "none",
          }}
        >
          Play
        </div>
      </div>

    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE B — NYT MOBILE BOARD + ZOOM (240f / 8s)
// Pixel-matches the reference mobile board, then for the final 45f the camera
// zooms into the MUG tile so it fills the frame.
// -----------------------------------------------------------------------------
const NYTBoard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Responsive vertical layout — compressed for 4:5 (height<1500), full for 9:16.
  const isShort = height < 1500;
  const headerTopY = isShort ? 110 : 220;
  const headerOffsetY = isShort ? 260 : 440;
  const mistakesGapY = isShort ? 42 : 60;
  const buttonsGapY = isShort ? 118 : 160;

  // Tile metrics (match Image 1 proportions)
  const tileW = 226;
  const tileH = 170;
  const gap = 14;
  const gridW = 4 * tileW + 3 * gap;

  // Grid center inside viewport (used for zoom target)
  const gridLeft = (width - gridW) / 2;
  const gridTop = headerOffsetY;

  // MUG tile (row 1, col 1) center
  const mugCol = MUG_INDEX % 4;
  const mugRow = Math.floor(MUG_INDEX / 4);
  const mugCenterX = gridLeft + mugCol * (tileW + gap) + tileW / 2;
  const mugCenterY = gridTop + mugRow * (tileH + gap) + tileH / 2;

  // Zoom — starts at frame 170, completes in 40f, then holds for ~30f before jump
  const zoomStart = 170;
  const zoomProg = interpolate(frame, [zoomStart, zoomStart + 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const zoomScale = interpolate(zoomProg, [0, 1], [1, 4.0]);
  // Translate so MUG stays centered as we scale
  const targetX = width / 2 - mugCenterX;
  const targetY = height / 2 - mugCenterY;
  const zoomTx = interpolate(zoomProg, [0, 1], [0, targetX]);
  const zoomTy = interpolate(zoomProg, [0, 1], [0, targetY]);

  // Header style
  const headStyle = fadeUp(frame, 2, 14, 14);

  // MUG self-selects at frame 130
  const selectAt = 130;
  const selectPulse = interpolate(
    frame,
    [selectAt, selectAt + 10, selectAt + 26],
    [0, 1, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: NYT.bg,
        fontFamily: franklin,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${zoomTx}px, ${zoomTy}px) scale(${zoomScale})`,
          transformOrigin: `${mugCenterX}px ${mugCenterY}px`,
        }}
      >
        {/* Header */}
        <div
          style={{
            ...headStyle,
            position: "absolute",
            top: headerTopY,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: franklin,
            fontSize: 56,
            fontWeight: 500,
            color: NYT.ink,
            letterSpacing: -0.5,
          }}
        >
          Create four groups of four!
        </div>

        {/* Grid */}
        <div
          style={{
            position: "absolute",
            top: gridTop,
            left: gridLeft,
            display: "grid",
            gridTemplateColumns: `repeat(4, ${tileW}px)`,
            gap,
          }}
        >
          {BOARD_WORDS.map((w, i) => {
            const row = Math.floor(i / 4);
            const col = i % 4;
            const delay = 32 + row * 10 + col * 6;
            const prog = spring({ frame: frame - delay, fps, config: BOUNCY });
            const s = interpolate(prog, [0, 1], [0.65, 1]);
            const op = interpolate(prog, [0, 0.5], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            const isTarget = i === MUG_INDEX;
            const bg = isTarget
              ? `rgb(${90 - selectPulse * 35}, ${90 - selectPulse * 35}, ${90 - selectPulse * 35})`
              : NYT.tile;
            const textColor = isTarget && selectPulse > 0.15 ? "#fff" : NYT.ink;
            const targetLift = isTarget ? 1 + selectPulse * 0.03 : 1;

            // Determine font size for long words
            const wLen = w.length;
            const wordFontSize = wLen >= 7 ? 38 : wLen >= 6 ? 44 : 52;

            return (
              <div
                key={i}
                style={{
                  height: tileH,
                  backgroundColor: isTarget && selectPulse < 0.15 ? NYT.tile : bg,
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: franklin,
                  fontSize: wordFontSize,
                  fontWeight: 800,
                  color: textColor,
                  letterSpacing: 0.3,
                  transform: `scale(${s * targetLift})`,
                  opacity: op,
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
            position: "absolute",
            top: gridTop + 4 * tileH + 3 * gap + mistakesGapY,
            left: 0,
            right: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            fontFamily: franklin,
            fontSize: 36,
            fontWeight: 500,
            color: NYT.ink,
            ...headStyle,
          }}
        >
          <span>Mistakes remaining:</span>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                backgroundColor: "#4d4d48",
              }}
            />
          ))}
        </div>

        {/* Action buttons */}
        <div
          style={{
            position: "absolute",
            top: gridTop + 4 * tileH + 3 * gap + buttonsGapY,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 18,
            ...headStyle,
          }}
        >
          {[
            { label: "Shuffle", disabled: false },
            { label: "Deselect All", disabled: false },
            { label: "Submit", disabled: true },
          ].map((b, i) => (
            <div
              key={i}
              style={{
                padding: "24px 42px",
                borderRadius: 999,
                border: `2px solid ${b.disabled ? "#c8c8c2" : NYT.ink}`,
                fontFamily: franklin,
                fontSize: 34,
                fontWeight: 600,
                color: b.disabled ? "#b0b0a8" : NYT.ink,
                backgroundColor: "transparent",
              }}
            >
              {b.label}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// Source icon buttons — real favicons inside square buttons, matching the app.
// The active source gets bg-foreground (black) styling; the rest use an outline.
// -----------------------------------------------------------------------------
type SourceKey = "mw" | "w" | "ud";
const FAVICON: Record<SourceKey, string> = {
  mw: "favicons/merriam-webster.png",
  w: "favicons/wiktionary.png",
  ud: "favicons/urbandictionary.png",
};

const SourceButton: React.FC<{ src: SourceKey; active?: boolean; size?: number }> = ({
  src,
  active = false,
  size = 74,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 10,
      backgroundColor: active ? NYT.ink : "#fff",
      border: active ? `2px solid ${NYT.ink}` : `1.5px solid ${NYT.border}`,
      boxShadow: active ? "0 4px 10px rgba(0,0,0,0.12)" : "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      transform: active ? "scale(1.08)" : "scale(1)",
    }}
  >
    <Img
      src={staticFile(FAVICON[src])}
      style={{
        width: size - 28,
        height: size - 28,
        objectFit: "contain",
      }}
    />
  </div>
);

// External-link icon — matches real app's ExternalLink button
const ExternalLinkIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 40,
  color = NYT.ink,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const SourceRow: React.FC<{ active: SourceKey; includeExternal?: boolean; opacity?: number }> = ({
  active,
  includeExternal = true,
  opacity = 1,
}) => (
  <div style={{ display: "flex", gap: 10, alignItems: "center", opacity }}>
    <SourceButton src="mw" active={active === "mw"} />
    <SourceButton src="w" active={active === "w"} />
    <SourceButton src="ud" active={active === "ud"} />
    {includeExternal && (
      <div
        style={{
          marginLeft: 6,
          width: 54,
          height: 74,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ExternalLinkIcon />
      </div>
    )}
  </div>
);

// -----------------------------------------------------------------------------
// SCENE C — OUR APP (CONNECTIONS HELPER) (270f / 9s)
// Pixel-matches the real mobile view: Karnak wordmark, cream date nav card,
// Unlock Hints row, cream word cards with source-icon squares.
// -----------------------------------------------------------------------------
const HelperApp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Phased entrance
  const headerStyle = fadeUp(frame, 0, 14, 18);
  const dateStyle = fadeUp(frame, 14, 14, 20);
  const actionsStyle = fadeUp(frame, 28, 14, 16);

  // MUG card — fades in after header/date/actions have landed
  const mugCardScale = interpolate(frame, [40, 64], [1.06, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const mugCardOp = interpolate(frame, [40, 58], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Following cards — even 25f cadence after MUG
  const card2Style = fadeUp(frame, 65, 10, 24);
  const card3Style = fadeUp(frame, 90, 10, 24);

  // Source icons pop on MUG (compressed so they settle before HELICOPTER)
  const srcPopDelays = [52, 58, 62, 66];

  const moreBtnPop = spring({ frame: frame - 70, fps, config: BOUNCY });

  // UD click interaction — user taps UD icon, active source swaps, definition crossfades.
  const udClickAt = 118;
  const udActive = frame >= udClickAt + 6;

  const udTapScale = interpolate(
    frame,
    [udClickAt, udClickAt + 6, udClickAt + 14],
    [1, 1.18, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const tapRingOp = interpolate(
    frame,
    [udClickAt, udClickAt + 4, udClickAt + 22],
    [0, 0.7, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const tapRingScale = interpolate(
    frame,
    [udClickAt, udClickAt + 22],
    [0.85, 1.9],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const mwDefOp = interpolate(frame, [udClickAt, udClickAt + 10], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const udDefOp = interpolate(frame, [udClickAt + 10, udClickAt + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: NYT.bg,
        fontFamily: franklin,
      }}
    >
      {/* ───────── Header ───────── */}
      <div
        style={{
          ...headerStyle,
          padding: "80px 48px 0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <PuzzleIcon size={72} color={BRAND_GREEN} />
          <span
            style={{
              fontFamily: karnak,
              fontSize: 72,
              fontWeight: 700,
              color: NYT.ink,
              letterSpacing: -1,
              lineHeight: 1,
            }}
          >
            Connections Helper
          </span>
        </div>
        <div
          style={{
            fontFamily: franklin,
            fontSize: 34,
            fontWeight: 500,
            color: NYT.ink,
            marginTop: 18,
            marginLeft: 4,
          }}
        >
          Your puzzle-solving sidekick
        </div>
      </div>

      {/* ───────── Date nav card ───────── */}
      <div
        style={{
          ...dateStyle,
          margin: "40px 48px 0",
          padding: "24px 20px",
          borderRadius: 14,
          backgroundColor: NYT.tile,
          border: `1px solid ${NYT.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        {/* Prev chevron */}
        <div style={{ width: 72, height: 72, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke={NYT.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          {/* Date pill */}
          <div
            style={{
              borderRadius: 999,
              backgroundColor: "#fff",
              border: `2px solid ${NYT.ink}`,
              padding: "16px 30px",
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontFamily: franklin,
              fontSize: 34,
              fontWeight: 700,
              color: NYT.ink,
            }}
          >
            <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={NYT.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>24 Apr 2026</span>
          </div>
          {/* Today button */}
          <div
            style={{
              borderRadius: 999,
              backgroundColor: "transparent",
              border: `1.5px solid ${NYT.muted}`,
              padding: "8px 24px",
              fontFamily: franklin,
              fontSize: 24,
              fontWeight: 500,
              color: NYT.muted,
            }}
          >
            Today
          </div>
        </div>

        {/* Next chevron — disabled because "today" is selected */}
        <div style={{ width: 72, height: 72, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, opacity: 0.3 }}>
          <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke={NYT.subtle} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>

      {/* ───────── Actions row ───────── */}
      <div
        style={{
          ...actionsStyle,
          margin: "24px 48px 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            padding: "14px 26px",
            borderRadius: 999,
            border: `2px solid ${NYT.ink}`,
            backgroundColor: "#fff",
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: franklin,
            fontSize: 28,
            fontWeight: 700,
            color: NYT.ink,
          }}
        >
          <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={NYT.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Unlock Hints
        </div>
        <div style={{ display: "flex", gap: 26, alignItems: "center", color: NYT.ink }}>
          {/* Gamepad2 (Lucide) */}
          <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <line x1="6" x2="10" y1="11" y2="11" />
            <line x1="8" x2="8" y1="9" y2="13" />
            <line x1="15" x2="15.01" y1="12" y2="12" />
            <line x1="18" x2="18.01" y1="10" y2="10" />
            <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" />
          </svg>
          {/* Newspaper */}
          <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
            <path d="M18 14h-8" /><path d="M15 18h-5" /><path d="M10 6h8v4h-8V6Z" />
          </svg>
          {/* Settings */}
          <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          {/* Share */}
          <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
        </div>
      </div>

      {/* ───────── MUG hero card ───────── */}
      <div
        style={{
          margin: "28px 48px 0",
          padding: "36px 36px 32px",
          borderRadius: 14,
          backgroundColor: NYT.tile,
          border: `1px solid ${NYT.border}`,
          opacity: mugCardOp,
          transform: `scale(${mugCardScale})`,
          transformOrigin: "center top",
          position: "relative",
        }}
      >
        {/* Top row: title + source squares */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: franklin,
                fontSize: 64,
                fontWeight: 900,
                color: NYT.ink,
                letterSpacing: 1.5,
                lineHeight: 1,
              }}
            >
              MUG
            </span>
            <span
              style={{
                fontFamily: franklin,
                fontSize: 26,
                fontWeight: 500,
                color: NYT.ink,
                marginTop: 10,
              }}
            >
              noun
            </span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {(["mw", "w", "ud"] as SourceKey[]).map((src, i) => {
              const p = spring({ frame: frame - srcPopDelays[i], fps, config: BOUNCY });
              const s = interpolate(p, [0, 1], [0.5, 1]);
              const op = interpolate(p, [0, 0.4], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const isUD = src === "ud";
              const tapS = isUD ? udTapScale : 1;
              const isActive = src === (udActive ? "ud" : "mw");
              return (
                <div
                  key={src}
                  style={{
                    transform: `scale(${s * tapS})`,
                    opacity: op,
                    position: "relative",
                  }}
                >
                  <SourceButton src={src} active={isActive} />
                  {isUD && (
                    <div
                      style={{
                        position: "absolute",
                        inset: -6,
                        borderRadius: 14,
                        border: `4px solid ${BRAND_GREEN}`,
                        opacity: tapRingOp,
                        transform: `scale(${tapRingScale})`,
                        pointerEvents: "none",
                      }}
                    />
                  )}
                </div>
              );
            })}
            <div
              style={{
                marginLeft: 6,
                width: 54,
                height: 74,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: interpolate(frame, [srcPopDelays[3], srcPopDelays[3] + 16], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              <ExternalLinkIcon />
            </div>
          </div>
        </div>

        {/* Definition — MW (default) cross-fades to UD on tap */}
        <div
          style={{
            marginTop: 28,
            position: "relative",
            minHeight: 104,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: franklin,
              fontSize: 36,
              fontWeight: 500,
              color: NYT.ink,
              lineHeight: 1.35,
              opacity: mwDefOp,
            }}
          >
            A cylindrical drinking cup.
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              fontFamily: franklin,
              fontSize: 34,
              fontWeight: 500,
              color: NYT.ink,
              lineHeight: 1.35,
              opacity: udDefOp,
            }}
          >
            British slang for a fool, or someone who'll do anything you ask.
          </div>
        </div>

        {/* "14 more definitions" pill */}
        <div
          style={{
            marginTop: 32,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${moreBtnPop})`,
            transformOrigin: "center",
          }}
        >
          <div
            style={{
              borderRadius: 999,
              border: `2px solid ${NYT.ink}`,
              backgroundColor: "#fff",
              padding: "18px 40px",
              fontFamily: franklin,
              fontSize: 30,
              fontWeight: 700,
              color: NYT.ink,
            }}
          >
            {udActive ? "3" : "13"} more definitions
          </div>
        </div>
      </div>

      {/* ───────── Second card (HELICOPTER) — peek ───────── */}
      <div
        style={{
          ...card2Style,
          margin: "20px 48px 0",
          padding: "30px 36px",
          borderRadius: 14,
          backgroundColor: NYT.tile,
          border: `1px solid ${NYT.border}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: franklin,
                fontSize: 48,
                fontWeight: 900,
                color: NYT.ink,
                letterSpacing: 1.2,
                lineHeight: 1,
              }}
            >
              HELICOPTER
            </span>
            <span
              style={{
                fontFamily: franklin,
                fontSize: 22,
                fontWeight: 500,
                color: NYT.ink,
                marginTop: 8,
              }}
            >
              noun
            </span>
          </div>
          <SourceRow active="mw" opacity={1} />
        </div>
      </div>

      {/* ───────── Third card (TAXI) — peek ───────── */}
      <div
        style={{
          ...card3Style,
          margin: "20px 48px 0",
          padding: "30px 36px",
          borderRadius: 14,
          backgroundColor: NYT.tile,
          border: `1px solid ${NYT.border}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: franklin,
                fontSize: 48,
                fontWeight: 900,
                color: NYT.ink,
                letterSpacing: 1.2,
                lineHeight: 1,
              }}
            >
              TAXI
            </span>
            <span
              style={{
                fontFamily: franklin,
                fontSize: 22,
                fontWeight: 500,
                color: NYT.ink,
                marginTop: 8,
              }}
            >
              noun
            </span>
          </div>
          <SourceRow active="mw" opacity={1} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -----------------------------------------------------------------------------
// SCENE D — CTA (120f / 4s)
// -----------------------------------------------------------------------------
const CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iconScale = spring({ frame, fps, config: BOUNCY });
  const iconRotate = interpolate(frame, [0, 30], [-10, 0], {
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
        backgroundColor: NYT.bg,
        alignItems: "center",
        justifyContent: "center",
        fontFamily: franklin,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 36,
        }}
      >
        <div
          style={{
            transform: `scale(${iconScale}) rotate(${iconRotate}deg)`,
          }}
        >
          <PuzzleIcon size={120} color={BRAND_GREEN} />
        </div>

        <h1
          style={{
            fontFamily: karnak,
            fontSize: 110,
            fontWeight: 700,
            color: NYT.ink,
            margin: 0,
            letterSpacing: -1.5,
            textAlign: "center",
            lineHeight: 1.05,
            maxWidth: 960,
            ...headStyle,
          }}
        >
          Your puzzle-solving sidekick.
        </h1>

        <div
          style={{
            backgroundColor: NYT.ink,
            color: "#fff",
            borderRadius: 16,
            padding: "28px 42px",
            boxShadow: `0 10px 30px rgba(0,0,0,0.2), 0 0 ${glow}px ${BRAND_GREEN}88`,
            ...urlStyle,
          }}
        >
          <span
            style={{
              fontFamily: "'SF Mono', 'Fira Code', monospace",
              fontSize: 38,
              fontWeight: 600,
              letterSpacing: 0.3,
            }}
          >
            connectionshelper.app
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
// 5 scenes — our brand intro first, then NYT splash / board / helper / CTA:
//   0 Helper intro — 90f
//   T_0A = 15 (fade)            → sA = 75
//   A Splash       — 120f
//   T_AB = 15 (fade)            → sB = 180
//   B Board        — 240f
//   T_BC = 20 (slide-from-bot)  → sC = 400
//   C Helper       — 210f (includes UD click interaction)
//   T_CD = 15 (slide)           → sD = 605
//   D CTA          — 120f
// Total: 750f raw, minus (15+15+20+15) = 685f (~22.8s)
// -----------------------------------------------------------------------------
const T = 15;
const T_BC = 20;
const d0 = 90;
const dA = 90;
const dB = 240;
const dC = 210;
const dD = 120;

export const PromoV7Portrait: React.FC = () => {
  useKarnakFont();
  const { durationInFrames } = useVideoConfig();

  const s0 = 0;
  const sA = s0 + d0 - T;
  const sB = sA + dA - T;
  const sC = sB + dB - T_BC;
  const sD = sC + dC - T;

  return (
    <AbsoluteFill>
      {/* Music */}
      <Audio
        src={staticFile("audio/music/kevin-macleod-deliberate-thought.mp3")}
        volume={(f) => {
          if (f < 60) return interpolate(f, [0, 60], [0, 0.36]);
          if (f > durationInFrames - 80)
            return interpolate(
              f,
              [durationInFrames - 80, durationInFrames],
              [0.36, 0],
              { extrapolateRight: "clamp" },
            );
          return 0.36;
        }}
      />

      {/* SFX — Scene 0: helper intro */}
      <SFX src="audio/sfx/appear/pro-appear-sparkle.mp3" at={s0} volume={0.12} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={s0 + 32} volume={0.1} duration={20} />

      {/* SFX — Scene A: splash */}
      <SFX src="audio/sfx/impact/pro-impact-blow.mp3" at={sA} volume={0.12} duration={50} />
      <SFX src="audio/sfx/appear/pro-appear-sparkle.mp3" at={sA + 14} volume={0.1} duration={40} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={sA + 62} volume={0.18} duration={20} />

      {/* SFX — Scene B: tile pops + MUG select + zoom whoosh */}
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sB + 32} volume={0.2} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sB + 42} volume={0.2} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sB + 52} volume={0.2} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sB + 62} volume={0.2} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sB + 72} volume={0.2} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sB + 80} volume={0.2} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={sB + 130} volume={0.14} duration={20} />
      <SFX src="audio/generated/showcase-v3-depth.mp3" at={sB + 170} volume={0.2} duration={60} />
      <SFX src="audio/sfx/impact/pro-impact-bass-short.mp3" at={sB + 230} volume={0.16} duration={20} />

      {/* SFX — Scene C: app-arrival thud + 3 card pops (MUG, HELICOPTER, TAXI) + UD tap */}
      <SFX src="audio/sfx/impact/pro-impact-bass-short.mp3" at={sC} volume={0.14} duration={30} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sC + 40} volume={0.3} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sC + 65} volume={0.28} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-pop.mp3" at={sC + 90} volume={0.28} duration={20} />
      <SFX src="audio/sfx/appear/pro-appear-click.mp3" at={sC + 118} volume={0.22} duration={20} />

      {/* SFX — Scene D: CTA (chime + bass layer for weight) */}
      <SFX src="audio/sfx/notify/pro-notify-correct.mp3" at={sD + 40} volume={0.38} duration={70} />
      <SFX src="audio/sfx/impact/pro-impact-bass-short.mp3" at={sD + 40} volume={0.14} duration={30} />

      {/* Scenes */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={d0}>
          <HelperIntro />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={dA}>
          <NYTSplash />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={dB}>
          <NYTBoard />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: T_BC })}
        />

        <TransitionSeries.Sequence durationInFrames={dC}>
          <HelperApp />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: T })}
        />

        <TransitionSeries.Sequence durationInFrames={dD}>
          <CTA />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
