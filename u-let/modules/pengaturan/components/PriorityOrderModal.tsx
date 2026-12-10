"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Info, X } from "lucide-react";
import { ProviderLogo, UletLoader } from "@/components/brand";
import { PengaturanFundingAccount } from "../types";

interface PriorityOrderModalProps {
  isOpen: boolean;
  accounts: PengaturanFundingAccount[];
  savedOrder: string[];
  isSaving: boolean;
  onClose: () => void;
  onSave: (nextOrder: string[]) => Promise<void>;
}

export const PriorityOrderModal: React.FC<PriorityOrderModalProps> = ({
  isOpen,
  accounts,
  savedOrder,
  isSaving,
  onClose,
  onSave,
}) => {
  const [draftOrder, setDraftOrder] = useState<string[]>(savedOrder);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      setDraftOrder(savedOrder);
      setOpenIndex(null);
    }, 0);
    return () => clearTimeout(timer);
  }, [isOpen, savedOrder]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (listRef.current && !listRef.current.contains(e.target as Node)) {
        setOpenIndex(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (openIndex !== null) {
          setOpenIndex(null);
        } else if (!isSaving) {
          onClose();
        }
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, openIndex, isSaving, onClose]);

  if (!isOpen) return null;

  const byId = (id: string) =>
    accounts.find((a) => a.id === id) || accounts[0];

  const handleChooseAccount = (slotIdx: number, chosenId: string) => {
    setDraftOrder((prev) => {
      const next = [...prev];
      const previous = next[slotIdx];
      const otherIdx = next.indexOf(chosenId);
      next[slotIdx] = chosenId;
      if (otherIdx !== -1 && otherIdx !== slotIdx) {
        next[otherIdx] = previous;
      }
      return next;
    });
    setOpenIndex(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="priorityModalTitle"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <section
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] max-h-[90vh] flex flex-col rounded-[24px] bg-white border border-[#dce8de] shadow-[0_24px_60px_rgba(2,47,58,0.24)] overflow-hidden animate-fadeIn"
      >
        {/* Header Modal */}
        <header className="shrink-0 flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-[#e8f0e9]">
          <div>
            <span className="block text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-[#009339] mb-1">
              PREFERENSI PEMBAYARAN
            </span>
            <h2
              id="priorityModalTitle"
              className="font-heading text-[20px] font-extrabold text-[#022f3a]"
            >
              Atur Prioritas Sumber Dana
            </h2>
            <p className="text-[13px] text-[#5c7579] mt-0.5">
              Tentukan urutan seluruh akun tertaut yang akan diprioritaskan.
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#dce8de] text-[#022f3a] hover:bg-[#f2f7f3] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Body Modal */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-4 bg-[#fcfefd]"
        >
          <div className="flex items-start gap-2.5 rounded-[14px] border border-[#d6e8d5] bg-[#f4faf2] px-4 py-3 text-[12.5px] text-[#45685a] leading-relaxed">
            <Info className="w-4 h-4 text-[#009339] shrink-0 mt-0.5" />
            <span>
              Pilih akun untuk setiap urutan. Jika akun yang dipilih sudah
              menempati urutan lain, kedua akun akan bertukar posisi secara
              otomatis.
            </span>
          </div>

          <div className="space-y-3">
            {draftOrder.map((sourceId, idx) => {
              const currentAcc = byId(sourceId);
              if (!currentAcc) return null;
              const menuOpen = openIndex === idx;
              const openUpward =
                draftOrder.length > 3 && idx >= draftOrder.length - 2;

              return (
                <div
                  key={idx}
                  className="flex items-center gap-3"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ebf8e6] border border-[#cbe6c5] font-heading text-[14px] font-extrabold text-[#009339]">
                    {idx + 1}
                  </span>

                  <div className="relative flex-1 min-w-0">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        setOpenIndex((prev) => (prev === idx ? null : idx))
                      }
                      aria-haspopup="listbox"
                      aria-expanded={menuOpen}
                      className={`w-full flex items-center gap-3 rounded-[14px] border bg-white px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                        menuOpen
                          ? "border-[#009339] ring-2 ring-[#7ed957]/25"
                          : "border-[#d8e6da] hover:border-[#7ed957]"
                      }`}
                    >
                      <ProviderLogo
                        id={currentAcc.id}
                        name={currentAcc.name}
                        size="sm"
                        className="shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <strong className="block text-[13.5px] font-bold text-[#022f3a] truncate">
                          {currentAcc.name}
                        </strong>
                        <small className="block text-[11px] text-[#6d8387] truncate">
                          {currentAcc.detail}
                        </small>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6d8387] transition-transform shrink-0 ${
                          menuOpen ? "rotate-180 text-[#009339]" : ""
                        }`}
                      />
                    </button>

                    {/* Floating Popover Pilihan Sumber Dana */}
                    {menuOpen && (
                      <div
                        role="listbox"
                        aria-label={`Pilih sumber dana untuk urutan ${idx + 1}`}
                        className={`absolute left-0 right-0 z-40 rounded-[16px] border border-[#dce8de] bg-white shadow-[0_14px_34px_rgba(2,47,58,0.16)] max-h-[210px] overflow-y-auto p-1.5 space-y-1 ${
                          openUpward ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"
                        }`}
                      >
                        {accounts.map((option) => {
                          const selected = option.id === sourceId;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              onClick={() =>
                                handleChooseAccount(idx, option.id)
                              }
                              className={`w-full flex items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors cursor-pointer ${
                                selected
                                  ? "bg-[#eef9ea] text-[#009339]"
                                  : "hover:bg-[#f5faf4] text-[#022f3a]"
                              }`}
                            >
                              <ProviderLogo
                                id={option.id}
                                name={option.name}
                                size="sm"
                                className="shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <strong className="block text-[13px] font-bold truncate">
                                  {option.name}
                                </strong>
                                <small className="block text-[11px] text-[#6d8387] truncate">
                                  {option.detail}
                                </small>
                              </div>
                              {selected && (
                                <Check className="w-4 h-4 text-[#009339] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer 50:50 */}
        <footer className="shrink-0 grid grid-cols-2 gap-3 px-6 py-4 border-t border-[#e8f0e9] bg-white">
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="rounded-[12px] border border-[#cde0cf] bg-white hover:bg-[#f4faf3] text-[#022f3a] font-bold text-[14px] py-3 px-4 transition-colors cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => void onSave(draftOrder)}
            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[14px] py-3 px-4 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <UletLoader
                variant="inline"
                size="sm"
                tone="on-primary"
                label="Menyimpan..."
              />
            ) : (
              <span>Simpan Prioritas</span>
            )}
          </button>
        </footer>
      </section>
    </div>
  );
};
