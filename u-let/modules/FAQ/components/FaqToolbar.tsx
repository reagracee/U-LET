"use client";

import React, { useRef, useEffect } from "react";
import { FaqCategoryItem } from "../types";

interface FaqToolbarProps {
  categories: FaqCategoryItem[];
  selectedCategory: string; // "all" or slug
  onSelectCategory: (categorySlug: string) => void;
  filterMenuOpen: boolean;
  setFilterMenuOpen: (open: boolean) => void;
  filteredCount: number;
}

export const FaqToolbar: React.FC<FaqToolbarProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  filterMenuOpen,
  setFilterMenuOpen,
  filteredCount,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Close floating menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setFilterMenuOpen(false);
      }
    };
    if (filterMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [filterMenuOpen, setFilterMenuOpen]);

  const totalAllQuestions = categories.reduce(
    (acc, cat) => acc + (cat.question_count || 0),
    0
  );

  return (
    <div className="mb-5">
      {/* Heading section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
        <div>
          <span className="text-[10px] tracking-[0.16em] uppercase font-extrabold text-[#009339] block mb-1">
            BROWSE TOPICS
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#022f3a] font-display">
            Pertanyaan yang sering diajukan
          </h2>
          <p className="text-xs text-[#71858a] mt-0.5">
            Pilih pertanyaan untuk melihat jawabannya.
          </p>
        </div>
      </div>

      {/* Filter Row & Count Badge */}
      <div className="flex items-center justify-between gap-3 relative pb-3.5 border-b border-[#022f3a]/10">
        <div className="relative z-20" ref={menuRef}>
          <button
            type="button"
            aria-label="Filter kategori FAQ"
            aria-expanded={filterMenuOpen}
            aria-haspopup="true"
            onClick={() => setFilterMenuOpen(!filterMenuOpen)}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all shadow-xs ${
              filterMenuOpen || selectedCategory !== "all"
                ? "bg-[#f1f9ed] border-[#7ed957] text-[#009339] shadow-md"
                : "bg-white border-[#d8e5da] text-[#416b59] hover:bg-[#f1f9ed] hover:border-[#a9d49b]"
            }`}
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 5h16l-6.2 7.1v5.1l-3.6 1.8v-6.9L4 5z" />
            </svg>
            {selectedCategory !== "all" && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#009339] border border-white" />
            )}
          </button>

          {/* Floating Dropdown Menu */}
          {filterMenuOpen && (
            <div
              role="menu"
              aria-label="Pilihan kategori FAQ"
              className="absolute top-full left-0 mt-2 w-64 p-2 rounded-2xl bg-white border border-[#dce8df] shadow-[0_15px_34px_rgba(2,47,58,0.16)] z-30 animate-fadeIn"
            >
              <div className="text-[9px] uppercase tracking-wider font-extrabold text-[#71858a] px-2 py-1 mb-1">
                Kategori FAQ
              </div>

              {/* All Option */}
              <button
                type="button"
                role="menuitemradio"
                aria-checked={selectedCategory === "all"}
                onClick={() => {
                  onSelectCategory("all");
                  setFilterMenuOpen(false);
                }}
                className={`w-full min-h-[40px] px-3 py-2 rounded-xl flex items-center justify-between text-left text-xs font-semibold transition-all mb-1 ${
                  selectedCategory === "all"
                    ? "bg-[#edf7e9] text-[#176d36] font-bold"
                    : "text-[#365b59] hover:bg-[#f4f9f1]"
                }`}
              >
                <span>Semua kategori</span>
                <span
                  className={`min-w-[24px] px-1.5 py-0.5 rounded-full text-[9px] font-extrabold text-center ${
                    selectedCategory === "all"
                      ? "bg-[#d8efcd] text-[#1e783a]"
                      : "bg-[#eef3ee] text-[#6b8278]"
                  }`}
                >
                  {totalAllQuestions}
                </span>
              </button>

              {/* Each Category */}
              {categories.map((cat) => {
                const isActive = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    onClick={() => {
                      onSelectCategory(cat.slug);
                      setFilterMenuOpen(false);
                    }}
                    className={`w-full min-h-[40px] px-3 py-2 rounded-xl flex items-center justify-between text-left text-xs font-semibold transition-all mb-1 ${
                      isActive
                        ? "bg-[#edf7e9] text-[#176d36] font-bold"
                        : "text-[#365b59] hover:bg-[#f4f9f1]"
                    }`}
                  >
                    <span className="truncate pr-2">{cat.category_name}</span>
                    <span
                      className={`min-w-[24px] px-1.5 py-0.5 rounded-full text-[9px] font-extrabold text-center shrink-0 ${
                        isActive
                          ? "bg-[#d8efcd] text-[#1e783a]"
                          : "bg-[#eef3ee] text-[#6b8278]"
                      }`}
                    >
                      {cat.question_count || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Category Label & Count Badge */}
        <div className="flex items-center gap-2">
          {selectedCategory !== "all" && (
            <button
              type="button"
              onClick={() => onSelectCategory("all")}
              className="text-[10px] font-bold text-[#428696] hover:text-[#009339] underline transition-colors mr-1"
            >
              Reset filter
            </button>
          )}
          <span
            aria-live="polite"
            className="inline-flex items-center justify-center py-1.5 px-3 rounded-full bg-[#d6f4c8] text-[#176d36] border border-[#b5e6a2] text-[10px] font-extrabold tracking-wider whitespace-nowrap shadow-xs"
          >
            {filteredCount} PERTANYAAN
          </span>
        </div>
      </div>
    </div>
  );
};
