"use client";

import React, { useEffect } from "react";
import { FileText, Lock, X } from "lucide-react";
import {
  PolicyDocumentType,
  UletPolicyContent,
} from "./UletPolicyContent";

interface UletPolicyModalProps {
  policyType: PolicyDocumentType | null;
  onClose: () => void;
  actionLabel?: string;
}

export const UletPolicyModal: React.FC<UletPolicyModalProps> = ({
  policyType,
  onClose,
  actionLabel = "Mengerti",
}) => {
  useEffect(() => {
    if (!policyType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [policyType, onClose]);

  if (!policyType) return null;

  const isTerms = policyType === "terms";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="uletPolicyModalTitle"
      onClick={onClose}
    >
      <section
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[600px] rounded-[24px] bg-white border border-[#dce8de] shadow-[0_24px_60px_rgba(2,47,58,0.24)] overflow-hidden animate-fadeIn flex flex-col max-h-[88vh]"
      >
        <header className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-[#e8f0e9]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ebf8e6] text-[#009339]">
              {isTerms ? (
                <FileText className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </span>
            <h2
              id="uletPolicyModalTitle"
              className="font-heading text-[17px] font-extrabold text-[#022f3a]"
            >
              {isTerms
                ? "Syarat dan Ketentuan Penggunaan U-LET"
                : "Kebijakan Privasi U-LET"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#dce8de] text-[#022f3a] hover:bg-[#f2f7f3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <UletPolicyContent policyType={policyType} />
        </div>

        <footer className="shrink-0 px-6 py-4 border-t border-[#e8f0e9] bg-[#fafdfa]">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-[12px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[14px] py-2.5 px-4 cursor-pointer"
          >
            {actionLabel}
          </button>
        </footer>
      </section>
    </div>
  );
};
