"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { DataPackageContainer } from "@/modules/top up paket data";

export default function PaketDataPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf3e9] via-[#f5f7f1] to-[#e9f0e8] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#022f3a]/40 backdrop-blur-sm pointer-events-none" />
      <DataPackageContainer
        isOpen={true}
        onClose={() => router.push("/dashboard")}
      />
    </div>
  );
}
