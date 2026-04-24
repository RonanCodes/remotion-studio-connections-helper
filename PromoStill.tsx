import { AbsoluteFill, staticFile, delayRender, continueRender } from "remotion";
import { useEffect, useState } from "react";
import { loadFont as loadFranklin } from "@remotion/google-fonts/LibreFranklin";

const { fontFamily: franklin } = loadFranklin();

const NYT = {
  bg: "#ffffff",
  ink: "#121212",
} as const;

const BRAND_GREEN = "#22c55e";
const karnak = "'nyt-karnakcondensed', 'Rockwell', 'Arial Black', serif";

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
      .catch(() => continueRender(handle));
  }, [handle]);
};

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

export const PromoStill: React.FC = () => {
  useKarnakFont();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: NYT.bg,
        fontFamily: franklin,
        alignItems: "center",
        justifyContent: "center",
        gap: 60,
      }}
    >
      <PuzzleIcon size={240} color={BRAND_GREEN} />

      <div
        style={{
          fontFamily: karnak,
          fontSize: 140,
          fontWeight: 700,
          color: NYT.ink,
          letterSpacing: -2,
          lineHeight: 1,
          textAlign: "center",
        }}
      >
        Connections Helper
      </div>

      <div
        style={{
          fontFamily: franklin,
          fontSize: 40,
          fontWeight: 500,
          color: "#5a5a5a",
          marginTop: -30,
        }}
      >
        Your puzzle-solving sidekick
      </div>

      <div
        style={{
          marginTop: 40,
          backgroundColor: NYT.ink,
          color: "#fff",
          padding: "26px 52px",
          borderRadius: 14,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          fontSize: 46,
          fontWeight: 600,
          letterSpacing: -0.5,
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}
      >
        <span style={{ color: BRAND_GREEN }}>→</span>
        connectionshelper.app
      </div>
    </AbsoluteFill>
  );
};
