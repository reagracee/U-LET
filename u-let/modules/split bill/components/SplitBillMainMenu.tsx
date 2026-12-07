"use client";

import React from "react";
import { ArrowUpRight, History, ReceiptText, Wallet } from "lucide-react";

interface SplitBillMainMenuProps {
  onOpenHistory: () => void;
  onOpenManage: () => void;
  onStartCreate: () => void;
  pendingReceivedCount?: number;
  activeManageCount?: number;
}

export const SplitBillMainMenu: React.FC<SplitBillMainMenuProps> = ({
  onOpenHistory,
  onOpenManage,
  onStartCreate,
  pendingReceivedCount = 0,
  activeManageCount = 0,
}) => {
  const items = [
    {
      id: "history",
      title: "Riwayat Split Bill",
      desc: "Lihat tagihan yang sudah selesai atau dibatalkan.",
      icon: <History className="w-[25px] h-[25px]" strokeWidth={1.9} />,
      badge: null as string | null,
      onClick: onOpenHistory,
    },
    {
      id: "manage",
      title: "Kelola Split Bill",
      desc: "Pantau tagihan yang kamu buat atau terima.",
      icon: <Wallet className="w-[25px] h-[25px]" strokeWidth={1.9} />,
      badge:
        pendingReceivedCount > 0
          ? `${pendingReceivedCount} menunggu`
          : activeManageCount > 0
          ? `${activeManageCount} aktif`
          : null,
      onClick: onOpenManage,
    },
    {
      id: "create",
      title: "Buat Split Bill",
      desc: "Buat pembagian tagihan bersama teman.",
      icon: <ReceiptText className="w-[25px] h-[25px]" strokeWidth={1.9} />,
      badge: null as string | null,
      onClick: onStartCreate,
    },
  ];

  return (
    <div
      className="grid grid-cols-1 md:grid-cols-3 gap-2.5 md:gap-3 animate-fadeIn"
      aria-label="Menu Split Bill"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={item.onClick}
          className="group relative w-full min-h-[88px] md:min-h-[158px] p-4 md:px-4 md:pt-[18px] md:pb-11 rounded-[18px] border border-[#dce8de] bg-white hover:border-[#b8d8bf] hover:-translate-y-0.5 active:scale-[0.99] transition-all flex flex-row md:flex-col items-center md:items-start gap-3.5 md:gap-3 text-left cursor-pointer shadow-xs hover:shadow-md"
        >
          <div className="flex items-center justify-between md:w-full shrink-0">
            <span className="w-[42px] h-[42px] md:w-11 md:h-11 rounded-[14px] bg-[#edf7ea] border border-[#d6ebd0] text-[#1f7d43] grid place-items-center shrink-0 group-hover:scale-105 transition-transform">
              {item.icon}
            </span>
            {item.badge && (
              <span className="hidden md:inline-flex items-center rounded-full bg-[#fff3d6] border border-[#f5dfa6] px-2 py-0.5 text-[10px] font-extrabold text-[#8d5c00]">
                {item.badge}
              </span>
            )}
          </div>

          <span className="flex-1 min-w-0 flex flex-col gap-1 pr-7 md:pr-0">
            <span className="flex items-center gap-1.5 flex-wrap">
              <span className="font-heading font-extrabold text-[13px] md:text-[13px] leading-snug text-[#022f3a]">
                {item.title}
              </span>
              {item.badge && (
                <span className="md:hidden inline-flex items-center rounded-full bg-[#fff3d6] border border-[#f5dfa6] px-2 py-0.5 text-[10px] font-extrabold text-[#8d5c00]">
                  {item.badge}
                </span>
              )}
            </span>
            <span className="text-[11px] leading-[1.48] text-[#778d8b]">
              {item.desc}
            </span>
          </span>

          <span
            aria-hidden="true"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 md:top-auto md:bottom-3.5 md:translate-y-0 w-7 h-7 rounded-lg bg-[#f3f8f1] group-hover:bg-[#e5f4e1] text-[#1f7d43] grid place-items-center transition-colors"
          >
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </button>
      ))}
    </div>
  );
};
