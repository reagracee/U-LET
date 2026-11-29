"use client";

import React from "react";
import { UserProfileData } from "../types";

interface ProfileHeaderProps {
  profile: UserProfileData;
  onBack: () => void;
  onOpenNotifications: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  onBack,
  onOpenNotifications,
}) => {
  const initials = profile.namaLengkap
    ? profile.namaLengkap
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "FN";

  return (
    <header className="sticky top-0 z-30 h-20 w-full bg-[#f8fbf6]/90 backdrop-blur-md border-b border-[#022f3a]/10 flex items-center justify-between px-5 sm:px-8 transition-all">
      {/* Tombol Kembali (WF 6: Pojok kiri atas) */}
      <button
        type="button"
        onClick={onBack}
        className="px-3.5 py-2 rounded-xl border border-[#d8e5da] bg-white text-xs font-bold text-[#41636a] hover:bg-[#f7fcf3] hover:border-[#93cb83] transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-95"
      >
        <svg className="w-4 h-4 text-[#009339]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        <span>Kembali</span>
      </button>

      {/* Header Right: Notifikasi & Profile Chip (WF 6: Pojok kanan atas) */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Tombol Notifikasi */}
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Notifikasi"
          className="relative w-10 h-10 rounded-xl bg-white border border-[#dce8de] text-[#42616a] hover:border-[#80c98d] hover:text-[#022f3a] grid place-items-center transition-all shadow-xs cursor-pointer active:scale-95"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
          <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#e75d58] border-2 border-white" />
        </button>

        {/* Profile Chip */}
        <div className="border border-[#dce8dc] bg-white/95 rounded-2xl p-1.5 pr-3 sm:pr-4 flex items-center gap-2.5 shadow-xs select-none">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#67c18d] to-[#c4eea9] text-[#1d583e] font-black text-xs grid place-items-center flex-shrink-0 shadow-xs">
            {initials}
          </span>
          <div className="min-w-0">
            <b className="block text-xs font-bold text-[#022f3a] truncate max-w-[130px] sm:max-w-[180px]">
              {profile.namaLengkap}
            </b>
            <small className="block text-[10px] mt-0.5">
              {profile.statusKyc === "VERIFIED" ? (
                <span className="text-[#009339] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009339]" />
                  Akun terverifikasi
                </span>
              ) : (
                <span className="text-[#c08608] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f5c85b]" />
                  Akun belum terverifikasi
                </span>
              )}
            </small>
          </div>
        </div>
      </div>
    </header>
  );
};

export default ProfileHeader;
