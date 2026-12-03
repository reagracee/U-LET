"use client";

import React, { useState, useEffect, useMemo } from "react";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";
import { FaqHeader } from "./FaqHeader";
import { FaqHero } from "./FaqHero";
import { FaqToolbar } from "./FaqToolbar";
import { FaqBreadcrumb } from "./FaqBreadcrumb";
import { FaqFeaturePills } from "./FaqFeaturePills";
import { FaqAccordionItem } from "./FaqAccordionItem";
import { FaqEmptyState } from "./FaqEmptyState";
import { FaqCategoryItem, FaqFeatureItem, FaqQuestionItem } from "../types";

export const FaqContainer: React.FC = () => {
  const [categories, setCategories] = useState<FaqCategoryItem[]>([]);
  const [features, setFeatures] = useState<FaqFeatureItem[]>([]);
  const [questions, setQuestions] = useState<FaqQuestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedFeature, setSelectedFeature] = useState("");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);

  // Open Accordion Question IDs
  const [openIds, setOpenIds] = useState<Set<number>>(new Set());

  // User state for header (netral saat loading sebelum client session terbaca)
  const [userName, setUserName] = useState("");
  const [isKycVerified, setIsKycVerified] = useState(false);

  // Load user from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("u_let_user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed.nama) setUserName(parsed.nama);
          if (parsed.status_kyc !== undefined) setIsKycVerified(parsed.status_kyc);
        } catch {
          // ignore error
        }
      }
    }
  }, []);

  // Fetch FAQ Data
  const fetchFaqData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/faq");
      const json = await res.json();
      if (json.success && json.data) {
        setCategories(json.data.categories || []);
        setFeatures(json.data.features || []);
        setQuestions(json.data.questions || []);
      } else {
        setError(json.error || "Gagal memuat data FAQ");
      }
    } catch (err) {
      console.error("Gagal mengambil FAQ:", err);
      setError("Terjadi kendala saat memuat data FAQ. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqData();
  }, []);

  // Filtered features according to selected category
  const currentCategoryObj = useMemo(() => {
    if (selectedCategory === "all") return null;
    return categories.find((c) => c.slug === selectedCategory) || null;
  }, [categories, selectedCategory]);

  const currentCategoryFeatures = useMemo(() => {
    if (!currentCategoryObj || !currentCategoryObj.has_feature_menu) return [];
    return features.filter((f) => f.categoryId === currentCategoryObj.id);
  }, [features, currentCategoryObj]);

  const currentFeatureObj = useMemo(() => {
    if (!selectedFeature) return null;
    return features.find((f) => f.slug === selectedFeature) || null;
  }, [features, selectedFeature]);

  // Reset feature when category changes
  const handleSelectCategory = (catSlug: string) => {
    setSelectedCategory(catSlug);
    setSelectedFeature("");
  };

  // Toggle single accordion item
  const handleToggleAccordion = (id: number) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Filtered Questions
  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return questions.filter((item) => {
      // Category filter
      if (selectedCategory !== "all" && item.category?.slug !== selectedCategory) {
        return false;
      }
      // Feature filter
      if (selectedFeature && item.feature?.slug !== selectedFeature) {
        return false;
      }
      // Search query filter
      if (q) {
        const textMatch = item.question_text.toLowerCase().includes(q);
        const keywordMatch = item.keywords?.toLowerCase().includes(q) || false;
        const answerMatch =
          item.answer?.answer_content.toLowerCase().includes(q) || false;
        if (!textMatch && !keywordMatch && !answerMatch) {
          return false;
        }
      }
      return true;
    });
  }, [questions, selectedCategory, selectedFeature, searchQuery]);

  // Group filtered questions by category for "all" or specific view
  const groupedQuestions = useMemo(() => {
    const groups: {
      category: FaqCategoryItem;
      questions: FaqQuestionItem[];
    }[] = [];

    // Filter relevant categories
    const targetCategories =
      selectedCategory === "all"
        ? categories
        : categories.filter((c) => c.slug === selectedCategory);

    for (const cat of targetCategories) {
      const items = filteredQuestions.filter(
        (q) => q.categoryId === cat.id
      );
      if (items.length > 0) {
        groups.push({
          category: cat,
          questions: items,
        });
      }
    }

    return groups;
  }, [categories, filteredQuestions, selectedCategory]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf3e9] via-[#f5f7f1] to-[#e9f0e8] text-[#022f3a] font-sans">
      {/* Sidebar (WF 24: Stay/Non-Scroll, FAQ Menu Active) */}
      <DashboardSidebar
        activeView="faq"
        setActiveView={(view) => {
          if (view === "dashboard") window.location.href = "/dashboard";
          else if (view === "akun-tertaut") window.location.href = "/akun-tertaut";
          else if (view === "faq") {
            // Already on FAQ
          } else {
            window.location.href = "/dashboard";
          }
        }}
        onOpenVault={() => {
          window.location.href = "/akun-tertaut";
        }}
      />

      {/* Main Area */}
      <div className="md:ml-[238px] min-h-screen flex flex-col">
        {/* Topbar Header (WF 24: Stay at Top/Non-Scroll) */}
        <FaqHeader
          userName={userName}
          isKycVerified={isKycVerified}
        />

        {/* Scrollable Content Container (WF 24: Type Scroll) */}
        <main className="flex-1 p-4 sm:p-7 max-w-6xl w-full mx-auto pb-24">
          {/* Breadcrumb Navigation (User Story 6.6) */}
          <FaqBreadcrumb
            categoryName={currentCategoryObj?.category_name}
            categorySlug={currentCategoryObj?.slug}
            featureName={currentFeatureObj?.feature_name}
            featureSlug={currentFeatureObj?.slug}
            onSelectRoot={() => {
              setSelectedCategory("all");
              setSelectedFeature("");
              setSearchQuery("");
            }}
            onSelectCategory={() => {
              setSelectedFeature("");
            }}
          />

          {/* Section 1: Hero FAQ / Help Center (WF 24: Section 1) */}
          <FaqHero
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onClearSearch={() => setSearchQuery("")}
          />

          {/* Section 2 & 3: Toolbar & Category Filter (WF 24: Section 2 & 3) */}
          <FaqToolbar
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            filterMenuOpen={filterMenuOpen}
            setFilterMenuOpen={setFilterMenuOpen}
            filteredCount={filteredQuestions.length}
          />

          {/* Feature Submenu Pills (User Story 6.3 - for categories with feature menu) */}
          {selectedCategory !== "all" && currentCategoryFeatures.length > 0 && (
            <FaqFeaturePills
              features={currentCategoryFeatures}
              selectedFeature={selectedFeature}
              onSelectFeature={setSelectedFeature}
            />
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <svg
                className="w-8 h-8 animate-spin text-[#009339]"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                />
              </svg>
              <span className="text-xs font-bold text-[#022f3a]">
                Memuat data Pusat Bantuan FAQ...
              </span>
            </div>
          ) : error ? (
            /* Error State (User Story 6.7) */
            <div className="py-12 px-6 text-center border border-red-200 rounded-2xl bg-white/70 max-w-md mx-auto my-6">
              <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                ✕
              </div>
              <strong className="block text-sm text-red-800 mb-1">
                Gagal Memuat FAQ
              </strong>
              <p className="text-xs text-red-600 mb-4">{error}</p>
              <button
                type="button"
                onClick={fetchFaqData}
                className="py-1.5 px-3 rounded-lg bg-[#009339] text-white text-xs font-bold shadow-xs hover:bg-[#007a30] transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          ) : filteredQuestions.length === 0 ? (
            /* Empty State (WF 24: Empty State & User Story 6.7) */
            <FaqEmptyState
              onReset={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setSelectedFeature("");
              }}
            />
          ) : (
            /* Section 4: Daftar FAQ Satu Kolom (WF 24: Section 4) */
            <div className="space-y-8">
              {groupedQuestions.map((group) => (
                <section
                  key={group.category.id}
                  className="bg-white/40 p-4 sm:p-5 rounded-3xl border border-[#dce8de]/60 shadow-xs"
                >
                  {/* Category Group Header */}
                  <div className="flex items-center gap-3 mb-4 pb-2.5 border-b border-[#022f3a]/8">
                    <div className="w-8 h-8 rounded-xl bg-[#e6f5df] text-[#258047] flex items-center justify-center shrink-0">
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="M9.5 9a2.5 2.5 0 0 1 4.5 1.5c-.7 1-2.2 1.4-2.2 3" />
                        <path d="M12 17h.01" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-[#19464a] leading-tight">
                        {group.category.category_name}
                      </h3>
                      {group.category.description && (
                        <p className="text-[11px] text-[#71858a] mt-0.5">
                          {group.category.description}
                        </p>
                      )}
                    </div>
                    <span className="ml-auto text-[10px] font-bold text-[#688277] bg-white/70 px-2 py-0.5 rounded-full border border-[#dce8de]">
                      {group.questions.length} Tanya Jawab
                    </span>
                  </div>

                  {/* Accordion Questions List */}
                  <div className="space-y-2.5">
                    {group.questions.map((question) => (
                      <FaqAccordionItem
                        key={question.id}
                        question={question}
                        isOpen={openIds.has(question.id)}
                        onToggle={() => handleToggleAccordion(question.id)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* Footer FAQ (WF 24: Footer) */}
          <footer className="mt-12 pt-4 border-t border-[#022f3a]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#71858a]">
            <div className="font-display font-extrabold tracking-wider text-[10px] text-[#41636a] uppercase">
              U-LET <span className="text-[#009339]">·</span> HELP CENTER
            </div>
            <div className="text-[10px]">
              Frequently Asked Questions (FAQ) Mandiri &amp; Terpadu
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
};
