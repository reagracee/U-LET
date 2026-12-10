"use client";

import React, { Suspense } from "react";
import { useRouter } from "next/navigation";
import { UletLoader } from "@/components/brand";
import { PlnContainer } from "@/modules/top up PLN";

function ListrikPlnContent() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf3e9] via-[#f5f7f1] to-[#e9f0e8] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#022f3a]/40 backdrop-blur-sm pointer-events-none" />
      <PlnContainer isOpen={true} onClose={() => router.push("/dashboard")} />
    </div>
  );
}

export default function ListrikPlnPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f5f8f3] flex items-center justify-center p-4">
          <UletLoader size="lg" label="Memuat Top Up PLN..." />
        </div>
      }
    >
      <ListrikPlnContent />
    </Suspense>
  );
}
