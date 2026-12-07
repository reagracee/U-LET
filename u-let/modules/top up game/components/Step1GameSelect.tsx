"use client";

import React from "react";
import { ChevronRight, Gamepad2, Search } from "lucide-react";
import { GameCatalogItem, GamePromoBannerItem } from "../types";
import { GameArtThumb } from "./GameArtThumb";

interface Step1GameSelectProps {
  games: GameCatalogItem[];
  banner?: GamePromoBannerItem | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectGame: (game: GameCatalogItem) => void;
}

export const Step1GameSelect: React.FC<Step1GameSelectProps> = ({
  games,
  banner,
  searchQuery,
  onSearchChange,
  onSelectGame,
}) => {
  const normalized = searchQuery.trim().toLowerCase();
  const filteredGames = normalized
    ? games.filter(
        (g) =>
          g.name.toLowerCase().includes(normalized) ||
          g.genre.toLowerCase().includes(normalized)
      )
    : games;

  return (
    <div className="space-y-6">
      {/* Hero Banner Promo Game Zone (WF 17 & MU 17) */}
      <section
        aria-label="Banner U-LET Game Zone"
        className="relative isolate overflow-hidden rounded-2xl p-5 sm:p-6 text-white shadow-[0_12px_28px_rgba(2,47,58,0.14)]"
        style={{
          background:
            "linear-gradient(135deg, #022f3a 0%, #074c51 54%, #009339 100%)",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 right-8 w-72 h-72 rounded-full border border-white/15"
          style={{
            boxShadow:
              "0 0 0 28px rgba(126,217,87,0.08), 0 0 0 56px rgba(255,255,255,0.04)",
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-md">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#7ed957]/20 border border-[#7ed957]/40 text-[#b4f297] text-[10px] font-extrabold tracking-[0.12em] uppercase">
              {banner?.tag || "U-LET GAME ZONE"}
            </span>
            <h2 className="text-xl sm:text-2xl font-heading font-extrabold leading-tight tracking-tight text-white">
              {banner?.title || "Game favorit, top up lebih praktis."}
            </h2>
            <p className="text-xs text-[#d6ede2] leading-relaxed">
              {banner?.subtitle ||
                "Pilih game dan temukan produk top up yang sesuai dengan akunmu."}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full bg-white/12 text-white text-[10px] font-extrabold tracking-[0.1em] uppercase">
                PLAY
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#7ed957]/25 text-[#d7fbca] text-[10px] font-extrabold tracking-[0.1em] uppercase">
                LEVEL UP
              </span>
            </div>
          </div>

          <div className="hidden sm:flex w-20 h-20 rounded-2xl bg-white/10 border border-white/20 items-center justify-center shrink-0 backdrop-blur-[2px]">
            <Gamepad2 className="w-10 h-10 text-[#9df179]" strokeWidth={1.7} />
          </div>
        </div>
      </section>

      {/* Katalog Pilihan Game */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[17px] font-heading font-extrabold text-[#022f3a] tracking-tight">
            Pilih Game
          </h3>
          <span className="px-2.5 py-1.5 rounded-full bg-[#eef4ef] text-[#5c786e] text-[10px] font-bold tracking-[0.06em] uppercase">
            {games.length} GAME
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#7c948b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={2}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari game..."
            aria-label="Cari game"
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#dce8df] bg-white text-xs text-[#183f44] placeholder:text-[#9aaba4] outline-none transition focus:border-[#83c875] focus:ring-3 focus:ring-[#7ed957]/15"
          />
        </div>

        {/* Grid Game: 3 kolom desktop, 2 kolom tablet & mobile */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
          {filteredGames.length === 0 ? (
            <div className="col-span-full py-8 px-4 rounded-2xl border border-dashed border-[#d4e1d8] bg-[#fafdfa] text-center text-xs text-[#6e857c]">
              Game tidak ditemukan. Coba kata kunci lain.
            </div>
          ) : (
            filteredGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame(game)}
                className="group w-full min-w-0 rounded-2xl border border-[#dfe9e2] bg-white overflow-hidden text-left shadow-[0_4px_12px_rgba(2,47,58,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a9d69d] hover:shadow-[0_12px_22px_rgba(2,47,58,0.1)] active:scale-[0.985]"
              >
                <GameArtThumb
                  code={game.code}
                  monogram={game.monogram}
                  tag={game.badgeLabel}
                  variant="card"
                />
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <strong className="block text-xs font-heading font-extrabold text-[#123d43] leading-snug truncate">
                      {game.name}
                    </strong>
                    <small className="block text-[10px] text-[#7c9088] mt-0.5 truncate">
                      {game.genre}
                    </small>
                  </div>
                  <span className="w-6 h-6 rounded-lg bg-[#f0f8ec] text-[#39834b] flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:bg-[#e1f3da]">
                    <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
