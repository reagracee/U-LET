"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";
import { NotificationCenterBell } from "@/components/notifications/NotificationCenterBell";
import { getInitials, useClientSession } from "@/lib/client-session";
import { NewsArticleItem, NewsReadSource } from "../types";
import { TrendingCarousel } from "./TrendingCarousel";
import { ArticleListSection } from "./ArticleListSection";
import { ArticleDetailModal } from "./ArticleDetailModal";

export const NewsInsightContainer: React.FC = () => {
  const router = useRouter();
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const savedScrollTopRef = useRef<number>(0);

  const sessionUser = useClientSession();
  const sessionMounted = sessionUser !== null;
  const sessionUserId = sessionUser?.userId || "";

  const [trending, setTrending] = useState<NewsArticleItem[]>([]);
  const [featured, setFeatured] = useState<NewsArticleItem[]>([]);
  const [allArticles, setAllArticles] = useState<NewsArticleItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [activeArticle, setActiveArticle] = useState<NewsArticleItem | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [activeReadLogId, setActiveReadLogId] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<{
    article: NewsArticleItem;
    source: NewsReadSource;
  } | null>(null);

  const loadArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/news");
      const json = await res.json();
      if (json.success && json.data) {
        setTrending(json.data.trending || []);
        setFeatured(json.data.featured || []);
        setAllArticles(json.data.allArticles || []);
      }
    } catch (err) {
      console.error("Gagal memuat artikel News & Insight:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadArticles();
    }, 0);
    return () => clearTimeout(t);
  }, [loadArticles]);

  // Ketika pencarian kosong: tampilkan 3 Artikel Pilihan;
  // saat ada kata kunci: filter across seluruh artikel yang tersedia (WF 22).
  const displayedArticles = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      return featured;
    }
    const pool = allArticles.length > 0 ? allArticles : [...trending, ...featured];
    return pool.filter((item) => {
      const haystack = [
        item.title,
        item.summary,
        item.categoryLabel,
        item.contentType,
        item.fullBody,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(trimmed);
    });
  }, [searchQuery, featured, trending, allArticles]);

  const handleOpenArticle = useCallback(
    async (article: NewsArticleItem, source: NewsReadSource) => {
      if (mainScrollRef.current) {
        savedScrollTopRef.current = mainScrollRef.current.scrollTop;
      }
      setLastAttempt({ article, source });
      setModalError(null);
      setActiveArticle(article);
      setIsModalOpen(true);

      try {
        const res = await fetch(`/api/news?articleId=${encodeURIComponent(article.id)}`);
        const json = await res.json();
        if (!res.ok || !json.success || !json.article) {
          setModalError(json.error || "Gagal memuat detail artikel.");
          return;
        }
        setActiveArticle(json.article);

        const logRes = await fetch("/api/news", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "open_article",
            userId: sessionUserId || undefined,
            articleId: article.id,
            sumberAkses: source,
          }),
        });
        const logJson = await logRes.json();
        if (logJson.success && logJson.readLogId) {
          setActiveReadLogId(logJson.readLogId);
        }
      } catch {
        setModalError("Koneksi bermasalah saat memuat artikel. Silakan coba lagi.");
      }
    },
    [sessionUserId]
  );

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    const logId = activeReadLogId;
    setActiveReadLogId(null);

    if (logId) {
      fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "close_article",
          userId: sessionUserId || undefined,
          readLogId: logId,
        }),
      }).catch(() => {});
    }

    // Kembalikan posisi scroll area konten secara persis (BR-06)
    requestAnimationFrame(() => {
      if (mainScrollRef.current) {
        mainScrollRef.current.scrollTop = savedScrollTopRef.current;
      }
    });
  }, [activeReadLogId, sessionUserId]);

  const displayName = sessionMounted
    ? sessionUser?.nama || "Pengguna U-LET"
    : "Memuat...";
  const initials =
    sessionMounted && sessionUser?.nama ? getInitials(sessionUser.nama) : "U";

  return (
    <div
      className="h-dvh overflow-hidden text-[#022f3a] font-sans"
      style={{
        background:
          "radial-gradient(circle at 84% 8%, rgba(126,217,87,0.10), transparent 25%), linear-gradient(135deg, #edf3e9 0%, #f5f7f1 54%, #e9f0e8 100%)",
      }}
    >
      {/* Sidebar Stay / Non-Scroll */}
      <DashboardSidebar
        activeView="news"
        setActiveView={() => {}}
        onOpenVault={() => router.push("/akun-tertaut")}
      />

      {/* Workspace Column: Header Stay at Top + Scroll Content Area di bawahnya */}
      <div className="md:ml-[238px] h-dvh flex flex-col min-w-0 overflow-hidden">
        {/* Header Stay at Top / Non-Scroll (WF 22) */}
        <header className="shrink-0 h-20 px-4 sm:px-8 bg-[#f6f9f3]/95 backdrop-blur-md border-b border-[#022f3a]/10 flex items-center justify-between gap-3 z-30">
          {/* Kiri: Tombol Kembali ke Dashboard + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#dce8de] bg-white text-xs font-bold text-[#022f3a] hover:bg-[#eaf5e5] hover:border-[#b8d9ad] transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kembali ke Dashboard</span>
            </Link>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs truncate"
            >
              <span className="text-[#7e9195] font-medium">Workspace</span>
              <span className="text-[#9cb0b2]">/</span>
              <b className="text-[#022f3a] font-bold truncate">
                News &amp; Insight
              </b>
            </nav>
          </div>

          {/* Kanan: Notifikasi Terpusat + Profile Chip */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <NotificationCenterBell
              userId={sessionUserId || undefined}
              buttonClassName="relative w-10 h-10 rounded-xl bg-white border border-[#dce8de] text-[#42616a] hover:border-[#80c98d] hover:text-[#022f3a] grid place-items-center transition shadow-xs cursor-pointer"
            />

            <Link
              href="/profil"
              title="Buka Profil Saya & Pengaturan Akun"
              className="border border-[#dce8dc] bg-white/95 hover:bg-white hover:border-[#80c98d] rounded-2xl p-1.5 pr-3 flex items-center gap-2.5 transition shadow-xs"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#67c18d] to-[#c4eea9] text-[#1d583e] font-black text-xs grid place-items-center shrink-0 overflow-hidden">
                {sessionMounted && sessionUser?.urlFotoProfil ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sessionUser.urlFotoProfil}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>
              <div className="hidden sm:block min-w-0 text-left">
                <b className="block text-xs font-bold text-[#022f3a] truncate max-w-[150px]">
                  {displayName}
                </b>
                <small className="block text-[10px] text-[#7a8f91] mt-0.5">
                  {sessionMounted && sessionUser?.statusKyc ? (
                    <span className="text-[#009339] font-bold">
                      Akun terverifikasi
                    </span>
                  ) : (
                    <span className="text-[#b87f12] font-bold">
                      Akun belum terverifikasi
                    </span>
                  )}
                </small>
              </div>
            </Link>
          </div>
        </header>

        {/* Scrollable Content Area (satu-satunya area scroll halaman) */}
        <div
          ref={mainScrollRef}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-8 pb-24"
        >
          <div className="max-w-[1320px] mx-auto pt-6 space-y-6">
            {isLoading ? (
              <div className="min-h-[320px] flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 rounded-full border-3 border-[#d8ebd4] border-t-[#009339] animate-spin" />
                <span className="text-xs font-semibold text-[#557168]">
                  Memuat News &amp; Insight...
                </span>
              </div>
            ) : (
              <>
                {/* Section 1: Trending Now Full-Width Carousel */}
                <TrendingCarousel
                  articles={trending}
                  isModalOpen={isModalOpen}
                  onOpenArticle={(article) =>
                    void handleOpenArticle(article, "TRENDING_NOW_CAROUSEL")
                  }
                />

                {/* Section 2 & 3: Search Bar + List Artikel */}
                <ArticleListSection
                  searchQuery={searchQuery}
                  displayedArticles={displayedArticles}
                  onSearchChange={setSearchQuery}
                  onClearSearch={() => setSearchQuery("")}
                  onOpenArticle={(article) =>
                    void handleOpenArticle(article, "FEATURED_ARTICLE_LIST")
                  }
                />

                {/* Page Footer */}
                <footer className="mt-8 pt-4 border-t border-[#022f3a]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#7c9090] pb-4">
                  <span>U-LET Journal · Berita &amp; Literasi Finansial</span>
                  <span>Konten editorial informatif untuk pengguna U-LET</span>
                </footer>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal Detail Artikel */}
      <ArticleDetailModal
        isOpen={isModalOpen}
        article={activeArticle}
        errorMsg={modalError}
        onRetry={
          lastAttempt
            ? () =>
                void handleOpenArticle(
                  lastAttempt.article,
                  lastAttempt.source
                )
            : undefined
        }
        onClose={handleCloseModal}
      />
    </div>
  );
};
