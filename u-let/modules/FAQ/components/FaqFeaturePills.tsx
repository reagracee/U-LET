"use client";

import React from "react";
import { FaqFeatureItem } from "../types";

interface FaqFeaturePillsProps {
  features: FaqFeatureItem[];
  selectedFeature: string;
  onSelectFeature: (featureSlug: string) => void;
}

export const FaqFeaturePills: React.FC<FaqFeaturePillsProps> = ({
  features,
  selectedFeature,
  onSelectFeature,
}) => {
  if (features.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#71858a] mb-2 flex items-center gap-1.5">
        <span>PILIH SUBTOPIK FITUR:</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {/* All Features in Category button */}
        <button
          type="button"
          onClick={() => onSelectFeature("")}
          className={`py-1.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
            selectedFeature === ""
              ? "bg-[#022f3a] text-white border-[#022f3a] shadow-xs"
              : "bg-white text-[#526a6d] border-[#dce8de] hover:border-[#7ed957] hover:bg-[#f6fcf3]"
          }`}
        >
          Semua Subtopik
        </button>

        {features.map((feat) => {
          const isActive = selectedFeature === feat.slug;
          return (
            <button
              key={feat.id}
              type="button"
              onClick={() => onSelectFeature(feat.slug)}
              className={`py-1.5 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center gap-2 ${
                isActive
                  ? "bg-[#022f3a] text-white border-[#022f3a] shadow-xs"
                  : "bg-white text-[#526a6d] border-[#dce8de] hover:border-[#7ed957] hover:bg-[#f6fcf3]"
              }`}
            >
              <span>{feat.feature_name}</span>
              {feat.question_count !== undefined && (
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                    isActive ? "bg-white/20 text-white" : "bg-[#edf5ed] text-[#2b7d42]"
                  }`}
                >
                  {feat.question_count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
