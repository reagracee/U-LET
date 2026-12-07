"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { NewsArticleItem } from "../types";

interface TrendingCarouselProps {
  articles: NewsArticleItem[];
  isModalOpen: boolean;
  onOpenArticle: (article: NewsArticleItem) => void;
}

export const TrendingCarousel: React.FC<TrendingCarouselProps> = ({
  articles,
  isModalOpen,
  onOpenArticle,
}) => {
  const count = articles.length;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  // Autoplay setiap 6 detik; berhenti bila modal terbuka, hover, fokus, tab hidden, atau reduced motion
  useEffect(() => {
    if (count <= 1 || isHovered || isFocused || isModalOpen) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6000);

    return () => clearInterval(interval);
  }, [count, isHovered, isFocused, isModalOpen]);

  // Navigasi keyboard panah kiri/kanan bila fokus tidak di input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen || count <= 1) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        goPrev();
      } else if (e.key === "ArrowRight") {
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen, count, goPrev, goNext]);

  if (count === 0) return null;

  return (
    <section
      aria-label="Trending Now Carousel"
      className="mb-8"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={() => setIsFocused(false)}
    >
      {/* Stage Carousel */}
      <div
        className="relative rounded-[22px] overflow-hidden isolate bg-[#063c43] shadow-[0_17px_38px_rgba(2,47,58,0.13)]"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const diff = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(diff) > 45) {
            if (diff < 0) goNext();
            else goPrev();
          }
        }}
      >
        {/* Overlay Title tetap di luar track slide (WF 22) */}
        <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-8 z-20 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#022f3a]/65 backdrop-blur-md border border-white/20 text-white text-xs sm:text-sm font-heading font-extrabold tracking-tight">
          <span className="w-2 h-2 rounded-full bg-[#7ed957]" />
          <span>Trending Now</span>
        </div>

        {/* Track */}
        <div className="overflow-hidden w-full">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          >
            {articles.map((article, idx) => {
              const isActive = idx === activeIndex;
              const imgFailed =
                !article.imageUrl || Boolean(failedImages[article.id]);

              return (
                <article
                  key={article.id}
                  role="button"
                  tabIndex={isActive ? 0 : -1}
                  aria-hidden={!isActive}
                  aria-label={`Baca berita: ${article.title}`}
                  onClick={() => isActive && onOpenArticle(article)}
                  onKeyDown={(e) => {
                    if (isActive && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onOpenArticle(article);
                    }
                  }}
                  className="relative flex-none w-full h-[330px] sm:h-[390px] lg:h-[420px] flex items-end text-white cursor-pointer select-none overflow-hidden bg-gradient-to-br from-[#052f39] via-[#07514f] to-[#0a7653]"
                >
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
                      className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ${
                        isActive ? "scale-[1.025]" : "scale-100"
                      }`}
                    />
                  )}

                  {/* Gradient Overlay Kiri & Bawah */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 z-[1]"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(2,30,35,0.90) 0%, rgba(2,39,43,0.75) 45%, rgba(2,47,58,0.22) 100%), linear-gradient(0deg, rgba(2,30,35,0.45), transparent 50%)",
                    }}
                  />

                  <div className="relative z-[2] w-full max-w-[720px] px-14 pb-8 pt-16 sm:px-16 sm:pb-10">
                    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] font-extrabold tracking-[0.12em] uppercase text-[#e7f6e8] mb-3.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7ed957]" />
                      {article.categoryLabel}
                    </span>

                    <h3 className="text-xl sm:text-3xl lg:text-[34px] font-heading font-extrabold leading-[1.16] tracking-tight text-white mb-2.5">
                      {article.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#e6f3eb]/85 leading-relaxed line-clamp-2 max-w-[560px] mb-4">
                      {article.summary}
                    </p>

                    <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs font-extrabold shadow-[0_8px_20px_rgba(126,217,87,0.22)]">
                      <span>Baca berita</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Chevron Kiri & Kanan (Kontrol terpisah, stopPropagation agar tidak buka modal) */}
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Slide trending sebelumnya"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/40 bg-[#032b30]/35 backdrop-blur-md text-white grid place-items-center transition hover:bg-[#7ed957]/90 hover:border-[#7ed957] hover:text-[#022f3a] active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Slide trending berikutnya"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-white/40 bg-[#032b30]/35 backdrop-blur-md text-white grid place-items-center transition hover:bg-[#7ed957]/90 hover:border-[#7ed957] hover:text-[#022f3a] active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Dot Pagination di bawah stage carousel */}
      {count > 1 && (
        <div className="flex justify-center items-center gap-2 pt-3.5">
          {articles.map((art, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={art.id}
                type="button"
                aria-label={`Tampilkan slide ${idx + 1}`}
                aria-pressed={active}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  active
                    ? "w-6 bg-[#009339]"
                    : "w-2 bg-[#c5d6ca] hover:bg-[#77bc67]"
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
