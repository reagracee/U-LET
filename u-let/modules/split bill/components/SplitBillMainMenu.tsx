"use client";

import React from "react";
import { History, ReceiptText, Wallet } from "lucide-react";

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
      icon: <History className="w-6 h-6" />,
      badge: null as string | null,
      onClick: onOpenHistory,
    },
    {
      id: "manage",
      title: "Kelola Split Bill",
      desc: "Pantau tagihan yang kamu buat atau terima.",
      icon: <Wallet className="w-6 h-6" />,
      badge:
        pendingReceivedCount > 0
          ? `${pendingReceivedCount} tagihan belum dibayar`
          : activeManageCount > 0
          ? `${activeManageCount} aktif`
          : null,
      onClick: onOpenManage,
    },
    {
      id: "create",
      title: "Buat Split Bill",
      desc: "Buat pembagian tagihan bersama teman.",
      icon: <ReceiptText className="w-6 h-6" />,
      badge: null as string | null,
      onClick: onStartCreate,
    },
  ];

  return (
    <div
      className="grid grid-cols-1 gap-3.5 animate-fadeIn"
      aria-label="Menu Split Bill"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={item.onClick}
          className="group w-full flex items-center gap-4 p-4 sm:p-5 rounded-2xl border border-[#e0ebe3] bg-white hover:bg-[#f7fbf5] hover:border-[#94d87d] transition-all text-left cursor-pointer shadow-xs"
        >
          <span className="w-12 h-12 rounded-2xl bg-[#eef8e9] text-[#177a3f] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            {item.icon}
          </span>
          <span className="flex-1 min-w-0">
            <span className="flex items-center gap-2 flex-wrap">
              <span className="block font-heading font-extrabold text-[15px] text-[#022f3a]">
                {item.title}
              </span>
              {item.badge && (
                <span className="inline-flex items-center rounded-full bg-[#fff3d6] border border-[#f5dfa6] px-2 py-0.5 text-[10px] font-extrabold text-[#8d5c00]">
                  {item.badge}
                </span>
              )}
            </span>
            <span className="block text-xs text-[#6f8387] mt-0.5 leading-relaxed">
              {item.desc}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="text-lg font-bold text-[#618b7e] group-hover:text-[#009339] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
          >
            ↗
          </span>
        </button>
      ))}
    </div>
  );
};
