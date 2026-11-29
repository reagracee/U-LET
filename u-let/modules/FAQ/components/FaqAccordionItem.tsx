"use client";

import React from "react";
import { FaqQuestionItem } from "../types";

interface FaqAccordionItemProps {
  question: FaqQuestionItem;
  isOpen: boolean;
  onToggle: () => void;
}

export const FaqAccordionItem: React.FC<FaqAccordionItemProps> = ({
  question,
  isOpen,
  onToggle,
}) => {
  const categoryTag = question.feature?.feature_name
    ? question.feature.feature_name.toUpperCase()
    : question.category?.category_name.toUpperCase() || "FAQ";

  // Simple Markdown paragraph and list renderer for safe display
  const renderAnswerContent = (content: string) => {
    const blocks = content.split("\n\n");
    return blocks.map((block, idx) => {
      // Check if numbered list
      if (/^\d+\.\s/.test(block.trim())) {
        const items = block.split("\n").filter((line) => line.trim().length > 0);
        return (
          <ol key={idx} className="list-decimal pl-5 space-y-1 mb-2.5">
            {items.map((item, itemIdx) => {
              const text = item.replace(/^\d+\.\s*/, "");
              return (
                <li key={itemIdx}>
                  {renderFormattedInline(text)}
                </li>
              );
            })}
          </ol>
        );
      }

      // Check if bullet list
      if (/^[-*]\s/.test(block.trim())) {
        const items = block.split("\n").filter((line) => line.trim().length > 0);
        return (
          <ul key={idx} className="list-disc pl-5 space-y-1 mb-2.5">
            {items.map((item, itemIdx) => {
              const text = item.replace(/^[-*]\s*/, "");
              return (
                <li key={itemIdx}>
                  {renderFormattedInline(text)}
                </li>
              );
            })}
          </ul>
        );
      }

      // Normal paragraph
      return (
        <p key={idx} className="mb-2.5 last:mb-0">
          {renderFormattedInline(block)}
        </p>
      );
    });
  };

  // Helper for bold text (**text**)
  const renderFormattedInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-bold text-[#022f3a]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <article
      className={`overflow-hidden bg-white/95 border rounded-2xl transition-all ${
        isOpen
          ? "border-[#a8d29e] shadow-[0_8px_22px_rgba(2,47,58,0.06)] ring-1 ring-[#7ed957]/30"
          : "border-[#e0e9e1] hover:border-[#c5dcc3] shadow-[0_4px_13px_rgba(2,47,58,0.025)]"
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="w-full min-h-[58px] py-3 px-4 sm:px-5 flex items-center gap-3 sm:gap-4 text-left transition-colors cursor-pointer group"
      >
        {/* Question Text */}
        <span className="flex-1 min-w-0 font-sans text-sm sm:text-base font-semibold text-[#022f3a] leading-snug group-hover:text-[#009339] transition-colors">
          {question.question_text}
        </span>

        {/* Source Tag */}
        <span className="shrink-0 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider px-2 py-1 rounded-lg bg-[#edf7e9] text-[#2b7d42] border border-[#d2edd0] hidden xs:inline-flex items-center">
          {categoryTag}
        </span>

        {/* Chevron */}
        <span
          className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 ${
            isOpen
              ? "rotate-180 bg-[#eaf6e5] text-[#267c43]"
              : "bg-[#f5f8f4] text-[#67857c] group-hover:bg-[#eaf6e5] group-hover:text-[#267c43]"
          }`}
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {/* Answer Area */}
      {isOpen && (
        <div className="px-4 sm:px-6 pb-4 pt-1 animate-fadeIn">
          <div className="h-px bg-gradient-to-r from-[#cfe6c8] via-[#dce8de]/50 to-transparent mb-3" />
          <div className="font-sans text-xs sm:text-sm text-[#5f7771] leading-relaxed max-w-4xl">
            {question.answer?.answer_content
              ? renderAnswerContent(question.answer.answer_content)
              : "Jawaban belum tersedia."}
          </div>
        </div>
      )}
    </article>
  );
};
