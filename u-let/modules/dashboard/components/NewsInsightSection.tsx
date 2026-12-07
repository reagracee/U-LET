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

const FALLBACK_PREVIEWS: NewsArticleItem[] = [
  {
    id: "dash-1",
    kodeArtikel: "dash-1",
    sectionType: "DASHBOARD_PREVIEW",
    categoryKey: "FINANCIAL_INSIGHT",
    categoryLabel: "U-LET INSIGHT · FEATURED",
    contentType: "Money management",
    readTimeMinutes: 4,
    readTimeLabel: "4 menit baca",
    title:
      "Saldo tersebar di banyak aplikasi? Kenali cara melihat likuiditas secara utuh.",
    summary:
      "Agregasi saldo dari dompet utama dan berbagai e-wallet membantu memetakan kemampuan bayar sebelum bertransaksi.",
    fullBody: "",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae lorem at neque posuere facilisis. Suspendisse potenti.",
    ],
    showInDashboard: true,
    sortOrder: 1,
    authorName: "Admin U-LET",
    authorInitials: "AU",
    authorOrg: "Tim Editorial U-LET",
    publishedAt: "2026-12-05T00:00:00.000Z",
  },
  {
    id: "dash-2",
    kodeArtikel: "dash-2",
    sectionType: "DASHBOARD_PREVIEW",
    categoryKey: "SMART_HABIT",
    categoryLabel: "SMART HABIT",
    contentType: "Financial wellness",
    readTimeMinutes: 3,
    readTimeLabel: "3 menit",
    title: "Merancang anggaran bulanan yang realistis",
    summary:
      "Pisahkan pos kebutuhan wajib, hiburan, dan tabungan agar alokasi pengeluaran bulanan lebih mudah dikendalikan.",
    fullBody: "",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas a mi at odio tincidunt ultricies.",
    ],
    showInDashboard: true,
    sortOrder: 2,
    authorName: "Developer U-LET",
    authorInitials: "DU",
    authorOrg: "Tim Editorial U-LET",
    publishedAt: "2026-12-05T00:00:00.000Z",
  },
  {
    id: "dash-3",
    kodeArtikel: "dash-3",
    sectionType: "DASHBOARD_PREVIEW",
    categoryKey: "FINANCIAL_BASICS",
    categoryLabel: "CASHLESS LIFE",
    contentType: "Payment tips",
    readTimeMinutes: 2,
    readTimeLabel: "2 menit",
    title: "Kenali promo sebelum memilih sumber pembayaran",
    summary:
      "Bandingkan potensi cashback, potongan biaya admin, dan saldo tersedia di tiap sumber dana sebelum konfirmasi bayar.",
    fullBody: "",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis non lectus ac nisi fermentum consequat.",
    ],
    showInDashboard: true,
    sortOrder: 3,
    authorName: "Staff U-LET",
    authorInitials: "SU",
    authorOrg: "Tim Editorial U-LET",
    publishedAt: "2026-12-05T00:00:00.000Z",
  },
];

export const NewsInsightSection: React.FC<NewsInsightSectionProps> = ({
  onViewAll,
}) => {
  const [previews, setPreviews] =
    useState<NewsArticleItem[]>(FALLBACK_PREVIEWS);
  const [activeArticle, setActiveArticle] = useState<NewsArticleItem | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [readLogId, setReadLogId] = useState<string | null>(null);
  const [lastClicked, setLastClicked] = useState<NewsArticleItem | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/news")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success && json.data?.dashboardPreview?.length) {
          setPreviews(json.data.dashboardPreview.slice(0, 3));
        }
      })
      .catch(() => {});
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
    <section className="my-6">
      {/* Header (WF 5 & US-22: Pratinjau News & Insight pada Dashboard) */}
      <div className="flex items-center justify-between mb-3.5">
        <div>
          <h2 className="text-base font-bold text-[#022f3a] font-display">
            News &amp; Insight
          </h2>
          <p className="text-xs text-[#71858a]">
            Wawasan finansial dan kabar pilihan untukmu.
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-bold text-[#009339] hover:underline cursor-pointer"
        >
          Lihat Semua Artikel →
        </button>
      </div>

      {/* News Grid (Top 1 Featured di atas, Top 2 & 3 sejajar di bawah) */}
      <div className="space-y-3">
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
            className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-[#0a5a54] to-[#0b7770] text-white shadow-md group hover:shadow-lg transition-all cursor-pointer"
          >
            <div className="absolute right-0 top-0 w-52 h-52 rounded-full border border-white/15 pointer-events-none -mr-10 -mt-10" />
            <div className="relative z-10 max-w-xl">
              <span className="inline-block text-[9px] font-black tracking-widest uppercase text-[#b7ee9b] bg-white/10 px-2 py-0.5 rounded-md mb-2">
                {topOne.categoryLabel}
              </span>
              <h3 className="text-lg sm:text-xl font-bold font-display leading-tight mb-2 group-hover:text-[#cbf6b2] transition-colors">
                {topOne.title}
              </h3>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <small className="text-xs text-[#cae2d8]">
                  {topOne.contentType} · {topOne.readTimeLabel}
                </small>
                <span className="text-xs font-bold text-[#cbf6b2] group-hover:underline">
                  Baca artikel →
                </span>
              </div>
            </div>
          </article>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
              className="p-4 sm:p-5 rounded-2xl bg-white border border-[#e1eae1] shadow-xs hover:border-[#b9dcb0] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3"
            >
              <div>
                <span
                  className={`inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md mb-2 ${
                    idx === 0
                      ? "text-[#1e783a] bg-[#e1f6d8]"
                      : "text-[#286674] bg-[#e1eff0]"
                  }`}
                >
                  {item.categoryLabel}
                </span>
                <h4 className="text-sm font-bold text-[#022f3a] font-display leading-snug mb-1.5">
                  {item.title}
                </h4>
              </div>
              <div className="flex items-center justify-between gap-2">
                <small className="text-[10px] text-[#869698]">
                  {item.contentType} · {item.readTimeLabel}
                </small>
                <span className="text-[11px] font-bold text-[#009339]">
                  Baca artikel →
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Modal Detail Artikel (konteks Dashboard terjaga tanpa redirect) */}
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
