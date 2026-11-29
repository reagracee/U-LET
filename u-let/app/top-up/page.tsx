"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { TopupContainer } from "@/modules/top up";

export default function TopupPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf3e9] via-[#f5f7f1] to-[#e9f0e8] flex items-center justify-center p-4">
      {/* Blurred background preview giving the feel of an overlay on top of Dashboard */}
      <div className="fixed inset-0 bg-[#022f3a]/40 backdrop-blur-sm pointer-events-none" />
      <TopupContainer isOpen={true} onClose={() => router.push("/dashboard")} />
    </div>
  );
}
