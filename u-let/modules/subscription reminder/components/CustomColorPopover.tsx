"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { normalizeHexColor } from "../utils/subscription-helpers";

interface CustomColorPopoverProps {
  isOpen: boolean;
  initialColor: string;
  onApply: (hex: string) => void;
  onClose: () => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = normalizeHexColor(hex).slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) =>
        Math.max(0, Math.min(255, Math.round(Number(v) || 0)))
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
      .toUpperCase()
  );
}

export function CustomColorPopover({
  isOpen,
  initialColor,
  onApply,
  onClose,
}: CustomColorPopoverProps) {
  const [draftHex, setDraftHex] = useState(normalizeHexColor(initialColor));
  const [hexInput, setHexInput] = useState(normalizeHexColor(initialColor));
  const [rgb, setRgb] = useState<[number, number, number]>(
    hexToRgb(initialColor)
  );

  useEffect(() => {
    if (isOpen) {
      const norm = normalizeHexColor(initialColor);
      setDraftHex(norm);
      setHexInput(norm);
      setRgb(hexToRgb(norm));
    }
  }, [isOpen, initialColor]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const syncFromHex = (val: string) => {
    const upper = val.toUpperCase();
    setHexInput(upper);
    if (/^#[0-9A-F]{6}$/.test(upper)) {
      setDraftHex(upper);
      setRgb(hexToRgb(upper));
    }
  };

  const handleRgbChange = (idx: 0 | 1 | 2, raw: string) => {
    const num = Math.max(0, Math.min(255, Number(raw) || 0));
    const nextRgb: [number, number, number] = [...rgb] as [
      number,
      number,
      number
    ];
    nextRgb[idx] = num;
    setRgb(nextRgb);
    const nextHex = rgbToHex(nextRgb[0], nextRgb[1], nextRgb[2]);
    setDraftHex(nextHex);
    setHexInput(nextHex);
  };

  const handleApplyClick = () => {
    const candidate = hexInput.trim().toUpperCase();
    if (/^#[0-9A-F]{6}$/.test(candidate)) {
      onApply(candidate);
      onClose();
    } else {
      onApply(draftHex);
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#021e24]/25 p-4 backdrop-blur-[2px]"
    >
      <section
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="colorPopoverTitle"
        className="w-full max-w-[320px] rounded-[16px] border border-[#dce8de] bg-white p-4 shadow-[0_24px_65px_rgba(2,47,58,0.24)]"
      >
        <div className="mb-3 flex items-center justify-between">
          <strong
            id="colorPopoverTitle"
            className="font-heading text-base font-extrabold text-[#022f3a]"
          >
            Warna custom
          </strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid h-7 w-7 place-items-center rounded-lg border border-[#e1eae0] bg-white text-[#6b8081] hover:bg-[#f2f7f1]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <label
          htmlFor="colorChart"
          className="block text-[10px] font-extrabold text-[#58706b]"
        >
          Pilih dari color chart
        </label>
        <input
          id="colorChart"
          type="color"
          value={draftHex}
          onChange={(e) => syncFromHex(e.target.value)}
          className="mt-1.5 h-10 w-full cursor-pointer rounded-lg border border-[#dce7dd] bg-white p-0.5"
        />

        <div className="mt-3 grid grid-cols-3 gap-2">
          <div>
            <label
              htmlFor="rgbR"
              className="mb-1 block text-[9px] font-extrabold text-[#7d8f8a]"
            >
              RED
            </label>
            <input
              id="rgbR"
              type="number"
              min={0}
              max={255}
              value={rgb[0]}
              onChange={(e) => handleRgbChange(0, e.target.value)}
              className="h-8 w-full rounded-lg border border-[#dce7dd] bg-[#fbfdf9] px-2 text-xs font-bold text-[#022f3a] focus:border-[#009339] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="rgbG"
              className="mb-1 block text-[9px] font-extrabold text-[#7d8f8a]"
            >
              GREEN
            </label>
            <input
              id="rgbG"
              type="number"
              min={0}
              max={255}
              value={rgb[1]}
              onChange={(e) => handleRgbChange(1, e.target.value)}
              className="h-8 w-full rounded-lg border border-[#dce7dd] bg-[#fbfdf9] px-2 text-xs font-bold text-[#022f3a] focus:border-[#009339] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="rgbB"
              className="mb-1 block text-[9px] font-extrabold text-[#7d8f8a]"
            >
              BLUE
            </label>
            <input
              id="rgbB"
              type="number"
              min={0}
              max={255}
              value={rgb[2]}
              onChange={(e) => handleRgbChange(2, e.target.value)}
              className="h-8 w-full rounded-lg border border-[#dce7dd] bg-[#fbfdf9] px-2 text-xs font-bold text-[#022f3a] focus:border-[#009339] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-2.5">
          <label
            htmlFor="hexValue"
            className="mb-1 block text-[9px] font-extrabold text-[#7d8f8a]"
          >
            HEX CODE
          </label>
          <div className="flex items-center gap-2">
            <input
              id="hexValue"
              maxLength={7}
              value={hexInput}
              onChange={(e) => syncFromHex(e.target.value)}
              onBlur={() => {
                if (!/^#[0-9A-F]{6}$/i.test(hexInput.trim())) {
                  setHexInput(draftHex);
                }
              }}
              spellCheck={false}
              className="h-8 flex-1 rounded-lg border border-[#dce7dd] bg-[#fbfdf9] px-2.5 text-xs font-extrabold tracking-wider text-[#022f3a] uppercase focus:border-[#009339] focus:outline-none"
            />
            <span
              className="h-8 w-8 shrink-0 rounded-lg border border-[#dce7dd]"
              style={{ backgroundColor: draftHex }}
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-[10px] bg-[#eff4ed] px-4 text-[11px] font-black text-[#49665f] transition hover:bg-[#e5eee2]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleApplyClick}
            className="h-9 rounded-[10px] bg-[#7ed957] px-4 text-[11px] font-black text-[#073d35] shadow-xs transition hover:brightness-95"
          >
            Gunakan warna
          </button>
        </div>
      </section>
    </div>
  );
}
