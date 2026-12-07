"use client";

import React from "react";
import { GameCode } from "../types";

const GAME_GRADIENTS: Record<GameCode, string> = {
  mlbb: "linear-gradient(140deg, #104d8d, #1c88bd 55%, #60c5d9)",
  pubgm: "linear-gradient(140deg, #533d23, #bd7b2f 55%, #e3c17a)",
  freefire: "linear-gradient(140deg, #6f1b19, #db4627 58%, #f59a3c)",
  genshin: "linear-gradient(140deg, #344b8b, #597bc4 56%, #92c9dc)",
  roblox: "linear-gradient(140deg, #3b454e, #74838b 55%, #d2d8d5)",
  valorant: "linear-gradient(140deg, #5e172a, #c52e4e 55%, #ed7a81)",
};

interface GameArtThumbProps {
  code: GameCode;
  monogram: string;
  tag?: string;
  variant?: "card" | "thumb";
}

export const GameArtThumb: React.FC<GameArtThumbProps> = ({
  code,
  monogram,
  tag,
  variant = "card",
}) => {
  const gradient = GAME_GRADIENTS[code] || GAME_GRADIENTS.mlbb;
  const isThumb = variant === "thumb";

  return (
    <div
      style={{ background: gradient }}
      className={`relative overflow-hidden flex items-end text-white isolate select-none ${
        isThumb
          ? "h-[60px] w-[68px] shrink-0 rounded-[11px] p-2"
          : "h-[104px] w-full p-3"
      }`}
    >
      {/* Ring dekoratif sesuai MU 17 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-16 w-40 h-40 rounded-full border border-white/35"
        style={{
          boxShadow:
            "0 0 0 17px rgba(255,255,255,0.08), 0 0 0 35px rgba(255,255,255,0.05)",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(0deg, rgba(0,0,0,0.36), transparent 70%)",
        }}
      />

      {tag && !isThumb && (
        <span className="absolute top-2.5 left-2.5 z-10 text-[9px] font-extrabold tracking-[0.1em] uppercase text-white/95 bg-black/20 backdrop-blur-[2px] px-2 py-0.5 rounded-full">
          {tag}
        </span>
      )}

      <span
        className={`relative z-10 font-heading font-black tracking-[-0.06em] leading-none drop-shadow-[0_3px_10px_rgba(0,0,0,0.24)] ${
          isThumb ? "text-[22px]" : "text-[30px]"
        }`}
      >
        {monogram}
      </span>
    </div>
  );
};
