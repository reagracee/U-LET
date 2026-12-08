"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { PdamProvinceOption } from "../types";
import { normalizeProvinceQuery } from "../utils/pdam-helpers";

interface Step1PdamProviderProps {
  provinces: PdamProvinceOption[];
  searchValue: string;
  onChangeSearch: (next: string) => void;
  onSelectProvince: (province: PdamProvinceOption) => void;
}

export const Step1PdamProvider: React.FC<Step1PdamProviderProps> = ({
  provinces,
  searchValue,
  onChangeSearch,
  onSelectProvince,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const filteredProvinces = useMemo(() => {
    const q = normalizeProvinceQuery(searchValue);
    if (!q) return [];
    return provinces.filter((item) => {
      const candidates = [item.provinceName, ...item.aliases];
      return candidates.some((c) => normalizeProvinceQuery(c).includes(q));
    });
  }, [provinces, searchValue]);

  const showPopover = isOpen && searchValue.trim().length > 0;

  return (
    <div className="space-y-4 animate-fadeIn">
      <h2 className="font-heading font-extrabold text-[19px] sm:text-[21px] text-[#022f3a]">
        Pilih PDAM
      </h2>

      <div ref={wrapperRef} className="relative">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#738a85] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchValue}
            autoComplete="off"
            placeholder="Cari provinsi"
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              onChangeSearch(e.target.value);
              setIsOpen(true);
            }}
            className="w-full h-12 pl-10 pr-4 rounded-xl border border-[#d8e5dd] bg-white text-sm font-medium text-[#022f3a] placeholder:text-[#9badaa] focus:outline-none focus:border-[#75c85c] focus:ring-3 focus:ring-[#7ed957]/20 transition-all"
          />
        </div>

        {/* Floating Dropdown Popover sesuai WF 19 Step 1 */}
        {showPopover && (
          <div
            role="listbox"
            aria-label="Daftar provinsi PDAM"
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-60 overflow-y-auto rounded-2xl border border-[#d8e5dd] bg-white shadow-[0_14px_34px_rgba(2,47,58,0.14)] py-1.5"
          >
            {filteredProvinces.length === 0 ? (
              <div className="px-4 py-3 text-xs text-[#728883]">
                Provinsi tidak ditemukan.
              </div>
            ) : (
              filteredProvinces.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    setIsOpen(false);
                    onSelectProvince(item);
                  }}
                  className="w-full text-left px-4 py-2.5 text-sm font-medium text-[#022f3a] hover:bg-[#f1f9ee] hover:text-[#17683f] transition-colors cursor-pointer"
                >
                  {item.provinceName}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
