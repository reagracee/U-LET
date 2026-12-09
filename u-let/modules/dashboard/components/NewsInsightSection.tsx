"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArticleDetailModal,
  NewsArticleItem,
} from "@/modules/news & insight";
import { readClientSession } from "@/lib/client-session";

interface NewsInsightSectionProps {
  onViewAll: () => void;
}

const DEFAULT_COVER_BY_IDX = [
  "linear-gradient(135deg, #0a5a54 0%, #0b7770 100%)",
  "linear-gradient(135deg, #1b4b43 0%, #266a58 100%)",
  "linear-gradient(135deg, #144552 0%, #1d6475 100%)",
];

export const NewsInsightSection: React.FC<NewsInsightSectionProps> = ({
  onViewAll,
}) => {
  const [previews, setPreviews] = useState<NewsArticleItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeArticle, setActiveArticle] = useState<NewsArticleItem | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [readLogId, setReadLogId] = useState<string | null>(null);
  const [lastClicked, setLastClicked] = useState<NewsArticleItem | null>(null);

  useEffect(() => {
    let active = true;
    const session = readClientSession();
    const query = session.userId
      ? `?userId=${encodeURIComponent(session.userId)}`
      : "";

    fetch(`/api/news${query}`)
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success && json.data?.dashboardPreview?.length) {
          setPreviews(json.data.dashboardPreview.slice(0, 3));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openArticleModal = useCallback(async (article: NewsArticleItem) => {
    setLastClicked(article);
    setModalError(null);
    setActiveArticle(article);
    setIsModalOpen(true);

    try {
      const res = await fetch(
        `/api/news?articleId=${encodeURIComponent(article.id)}`
      );
      const json = await res.json();
      if (!res.ok || !json.success || !json.article) {
        setModalError(json.error || "Artikel gagal dimuat.");
        return;
      }
      setActiveArticle(json.article);

      const session = readClientSession();
      const logRes = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "open_article",
          userId: session.userId || undefined,
          articleId: json.article.id,
          sumberAkses: "DASHBOARD_PREVIEW",
        }),
      });
      const logJson = await logRes.json();
      if (logJson.success && logJson.readLogId) {
        setReadLogId(logJson.readLogId);
      }
    } catch {
      setModalError("Koneksi bermasalah saat memuat artikel. Silakan coba lagi.");
    }
  }, []);

  const closeArticleModal = useCallback(() => {
    setIsModalOpen(false);
    const idToClose = readLogId;
    setReadLogId(null);
    if (idToClose) {
      const session = readClientSession();
      fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "close_article",
          userId: session.userId || undefined,
          readLogId: idToClose,
        }),
      }).catch(() => {});
    }
  }, [readLogId]);

  const topOne = previews[0];
  const secondaryCards = previews.slice(1, 3);

  return (
    <section className="mt-5 mb-6">
      {/* Header matching MU 5 .news-insight-head (centered heading + 'Lihat semua →' right) */}
      <div className="relative flex flex-col sm:items-center text-left sm:text-center mb-3.5">
        <div>
          <h2 className="text-lg font-extrabold text-[#022f3a] font-heading">
            News &amp; Insight
          </h2>
          <p className="text-[11px] text-[#7d9190] mt-0.5">
            Wawasan finansial dan kabar pilihan untukmu.
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="sm:absolute sm:right-0 sm:top-1 self-start text-[11px] font-extrabold text-[#009339] hover:underline cursor-pointer mt-1.5 sm:mt-0"
        >
          Lihat semua →
        </button>
      </div>

      {/* News Grid matching MU 5 .dash-news-grid (Feature full span top, 2 side-by-side below) */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div className="md:col-span-2 min-h-[174px] rounded-[16px] bg-[#dfeadd] animate-pulse" />
          <div className="min-h-[135px] rounded-[16px] bg-[#dfeadd] animate-pulse" />
          <div className="min-h-[135px] rounded-[16px] bg-[#dfeadd] animate-pulse" />
        </div>
      ) : previews.length === 0 ? (
        <div className="rounded-[16px] border border-dashed border-[#d5e3d8] bg-white/70 py-8 px-4 text-center text-xs text-[#698084]">
          Belum ada artikel yang tersedia saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {topOne && (
            <article
              role="button"
              tabIndex={0}
              onClick={() => void openArticleModal(topOne)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  void openArticleModal(topOne);
                }
              }}
              className="md:col-span-2 relative min-h-[174px] rounded-[16px] overflow-hidden bg-[#174b4d] text-white flex flex-col justify-end p-4 sm:p-5 shadow-[0_8px_20px_rgba(2,47,58,0.08)] group cursor-pointer"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
                style={{
                  backgroundImage: topOne.imageUrl
                    ? `url("${topOne.imageUrl}")`
                    : DEFAULT_COVER_BY_IDX[0],
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(1,30,35,0.06) 0%, rgba(1,30,35,0.86) 100%)",
                }}
              />
              <div className="relative z-10 max-w-[480px]">
                <span className="block text-[9px] tracking-[0.12em] font-black uppercase text-[#b5f28e] mb-1.5">
                  {topOne.categoryLabel}
                </span>
                <b className="block font-heading text-[15px] sm:text-[17px] font-extrabold leading-snug text-white group-hover:text-[#d9ffbf] transition-colors">
                  {topOne.title}
                </b>
                <small className="block text-[10px] text-[#d5e4df] mt-1.5">
                  {topOne.contentType} · {topOne.readTimeLabel}
                </small>
              </div>
            </article>
          )}

          {secondaryCards.map((item, idx) => (
            <article
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => void openArticleModal(item)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  void openArticleModal(item);
                }
              }}
              className="relative min-h-[135px] rounded-[16px] overflow-hidden bg-[#174b4d] text-white flex flex-col justify-end p-4 shadow-[0_8px_20px_rgba(2,47,58,0.08)] group cursor-pointer"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
                style={{
                  backgroundImage: item.imageUrl
                    ? `url("${item.imageUrl}")`
                    : DEFAULT_COVER_BY_IDX[(idx + 1) % DEFAULT_COVER_BY_IDX.length],
                }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(1,30,35,0.06) 0%, rgba(1,30,35,0.86) 100%)",
                }}
              />
              <div className="relative z-10">
                <span className="block text-[9px] tracking-[0.12em] font-black uppercase text-[#b5f28e] mb-1.5">
                  {item.categoryLabel}
                </span>
                <b className="block font-heading text-[13.5px] font-extrabold leading-snug text-white group-hover:text-[#d9ffbf] transition-colors">
                  {item.title}
                </b>
                <small className="block text-[10px] text-[#d5e4df] mt-1.5">
                  {item.contentType} · {item.readTimeLabel}
                </small>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal Detail Artikel */}
      <ArticleDetailModal
        isOpen={isModalOpen}
        article={activeArticle}
        errorMsg={modalError}
        onRetry={
          lastClicked ? () => void openArticleModal(lastClicked) : undefined
        }
        onClose={closeArticleModal}
      />
    </section>
  );
};

export default NewsInsightSection;
