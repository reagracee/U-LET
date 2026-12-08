import React from "react";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { UletPolicyContent } from "@/components/legal/UletPolicyContent";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f4f7f5] text-[#022f3a] py-8 px-4 sm:px-6 font-sans">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#dce8de] bg-white hover:bg-[#ebf8e6] hover:border-[#7ed957] px-3.5 py-2 text-xs font-bold text-[#022f3a] transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </Link>
          <Link
            href="/terms"
            className="text-xs font-bold text-[#009339] hover:underline"
          >
            Lihat Syarat &amp; Ketentuan &rarr;
          </Link>
        </div>

        <article className="rounded-[24px] border border-[#dce8de] bg-white p-6 sm:p-8 shadow-[0_10px_28px_rgba(2,47,58,0.04)]">
          <header className="flex items-center gap-3 pb-4 mb-5 border-b border-[#e8f0e9]">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#ebf8e6] text-[#009339]">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#009339]">
                PRIVASI &amp; PERLINDUNGAN DATA
              </span>
              <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#022f3a]">
                Kebijakan Privasi U-LET
              </h1>
            </div>
          </header>

          <UletPolicyContent policyType="privacy" />
        </article>
      </div>
    </main>
  );
}
