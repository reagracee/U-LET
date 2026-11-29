"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { TransferContainer } from "@/modules/transfer";

export default function TransferPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf3e9] via-[#f5f7f1] to-[#e9f0e8] flex items-center justify-center p-4">
      {/* Blurred background preview to give the feel of overlay on top of Dashboard */}
      <div className="fixed inset-0 bg-[#022f3a]/40 backdrop-blur-sm pointer-events-none" />
      <TransferContainer isOpen={true} onClose={() => router.push("/dashboard")} />
    </div>
  );
}
