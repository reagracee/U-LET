"use client";

import React from "react";

interface FaqBreadcrumbProps {
  categoryName?: string;
  categorySlug?: string;
  featureName?: string;
  featureSlug?: string;
  onSelectRoot: () => void;
  onSelectCategory: () => void;
}

export const FaqBreadcrumb: React.FC<FaqBreadcrumbProps> = ({
  categoryName,
  featureName,
  onSelectRoot,
  onSelectCategory,
}) => {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#71858a] mb-5">
      <button
        type="button"
        onClick={onSelectRoot}
        className={`hover:text-[#009339] font-medium transition-colors ${
          !categoryName ? "font-bold text-[#022f3a]" : ""
        }`}
      >
        FAQ
      </button>

      {categoryName && (
        <>
          <span className="text-[#a0b0a8]">/</span>
          <button
            type="button"
            onClick={onSelectCategory}
            className={`hover:text-[#009339] font-medium transition-colors ${
              !featureName ? "font-bold text-[#022f3a]" : ""
            }`}
          >
            {categoryName}
          </button>
        </>
      )}

      {featureName && (
        <>
          <span className="text-[#a0b0a8]">/</span>
          <span className="font-bold text-[#022f3a] truncate max-w-[280px] sm:max-w-md">
            {featureName}
          </span>
        </>
      )}
    </nav>
  );
};
