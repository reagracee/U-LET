"use client";

import React, { useEffect } from "react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  isOpen,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) onCancel();
    };
    if (isOpen) window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, isDeleting, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#021e24]/45 p-4 backdrop-blur-xs"
    >
      <section
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmTitle"
        className="w-full max-w-[420px] rounded-[18px] border border-[#e0eae0] bg-white p-5 shadow-[0_24px_65px_rgba(2,47,58,0.22)]"
      >
        <h3
          id="confirmTitle"
          className="font-heading text-lg font-extrabold text-[#022f3a]"
        >
          Hapus langganan?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#71858a]">
          Catatan ini akan dihapus dan pengingat berikutnya dihentikan.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="h-10 rounded-[10px] bg-[#eff4ed] text-xs font-black text-[#49665f] transition hover:bg-[#e5eee2] disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="h-10 rounded-[10px] bg-[#fff0ee] text-xs font-black text-[#b54b45] transition hover:bg-[#ffe5e1] disabled:opacity-60"
          >
            {isDeleting ? "Menghapus..." : "Hapus reminder"}
          </button>
        </div>
      </section>
    </div>
  );
}
