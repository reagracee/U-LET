"use client";

import React, { useState } from "react";
import { ArrowRight, FileSearch, Search, X } from "lucide-react";
import { NewsArticleItem } from "../types";

interface ArticleListSectionProps {
  searchQuery: string;
  displayedArticles: NewsArticleItem[];
  onSearchChange: (q: string) => void;
  onClearSearch: () => void;
  onOpenArticle: (article: NewsArticleItem) => void;
}

export const ArticleListSection: React.FC<ArticleListSectionProps> = ({
  searchQuery,
  displayedArticles,
  onSearchChange,
  onClearSearch,
  onOpenArticle,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const countFormatted = `${String(displayedArticles.length).padStart(2, "0")} ARTIKEL`;

  return (
    <div className="space-y-4">
      {/* Section 2: Full Width Search Bar (WF 22) */}
      <div className="pt-1 pb-2">
        <div className="w-full min-h-[52px] flex items-center gap-3 px-4 bg-white/95 border border-[#dce7dd] rounded-2xl shadow-[0_7px_22px_rgba(2,47,58,0.035)] transition focus-within:border-[#90c987] focus-within:ring-4 focus-within:ring-[#7ed957]/15">
          <Search
            className="w-5 h-5 text-[#6b8587] shrink-0"
            strokeWidth={1.9}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari berita atau artikel..."
            aria-label="Cari berita atau artikel"
            className="w-full min-w-0 bg-transparent border-0 outline-none text-sm text-[#022f3a] placeholder:text-[#9aa9a8]"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              aria-label="Bersihkan pencarian"
              onClick={onClearSearch}
              className="w-7 h-7 rounded-full bg-[#edf4ed] text-[#688080] grid place-items-center shrink-0 hover:bg-[#e1f5d9] hover:text-[#1e7141] transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Section 3: List Artikel (tanpa eyebrow/heading/deskripsi tambahan sesuai WF 22) */}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-[#e4f3de] text-[#267749] text-[10px] font-extrabold tracking-[0.08em] uppercase">
          {countFormatted}
        </span>
      </div>

      {displayedArticles.length === 0 ? (
        <div className="py-12 px-6 rounded-2xl border border-dashed border-[#c8d9cc] bg-white/70 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-[#e5f3df] text-[#31814c] grid place-items-center mx-auto">
            <FileSearch className="w-6 h-6" strokeWidth={1.8} />
          </div>
          <h3 className="text-base font-heading font-extrabold text-[#022f3a]">
            Belum ada artikel yang cocok
          </h3>
          <p className="text-xs text-[#6d8285] max-w-md mx-auto">
            Coba gunakan kata kunci lain atau periksa kembali ejaan
            pencarianmu.
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className="mt-2 px-4 py-2 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs font-extrabold hover:bg-[#8ce36b] transition"
          >
            Hapus pencarian
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {displayedArticles.map((article) => {
            const imgFailed =
              !article.imageUrl || Boolean(failedImages[article.id]);

            return (
              <article
                key={article.id}
                role="button"
                tabIndex={0}
                onClick={() => onOpenArticle(article)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpenArticle(article);
                  }
                }}
                className="group w-full grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)] min-h-[180px] rounded-[17px] border border-[#d7e5da] bg-white/95 overflow-hidden shadow-[0_8px_24px_rgba(2,47,58,0.045)] cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b7d6b9] hover:shadow-[0_15px_32px_rgba(2,47,58,0.085)] active:scale-[0.995]"
              >
                {/* Kiri: Foto Artikel */}
                <div className="relative min-h-[170px] md:min-h-full overflow-hidden bg-gradient-to-br from-[#d7ebcb] via-[#c0ddd0] to-[#80b9a4]">
                  {!imgFailed && article.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={article.imageUrl}
                      alt={article.imageAlt || article.title}
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [article.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.045]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/5"
                  />
                </div>

                {/* Kanan: Metadata + Judul + Ringkasan + Baca artikel */}
                <div className="p-5 sm:p-6 flex flex-col items-start justify-center min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2 text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#5c7c74]">
                    <span>{article.categoryLabel}</span>
                    <span className="w-1 h-1 rounded-full bg-[#8aa59a]" />
                    <span>{article.contentType}</span>
                    <span className="w-1 h-1 rounded-full bg-[#8aa59a]" />
                    <span>{article.readTimeLabel}</span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-heading font-extrabold text-[#022f3a] leading-snug tracking-tight mb-2">
                    {article.title}
                  </h3>

                  <p className="text-xs text-[#6e8285] leading-relaxed line-clamp-3 mb-3.5 max-w-3xl">
                    {article.summary}
                  </p>

                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16814b] group-hover:text-[#075f36] group-hover:gap-2.5 transition-all">
                    <span>Baca artikel</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
