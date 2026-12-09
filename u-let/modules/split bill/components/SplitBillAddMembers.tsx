"use client";

import React, { useEffect, useState } from "react";
import { Check, Plus, Search, Trash2 } from "lucide-react";
import { SplitBillUserRef } from "../types";
import {
  computeEqualShares,
  formatMaskedPhoneDisplay,
  formatRupiah,
  getInitials,
} from "../utils/formatters";

export interface SelectedSplitMember extends SplitBillUserRef {
  isCreator: boolean;
  addMethod: "CREATOR_SELF" | "CONTACT_PICKER" | "MANUAL_SEARCH";
}

interface SplitBillAddMembersProps {
  billName: string;
  totalAmount: number;
  currentUser: SplitBillUserRef;
  members: SelectedSplitMember[];
  allocations: Record<string, string>;
  onAddMember: (user: SplitBillUserRef) => void;
  onRemoveMember: (userId: string) => void;
  onChangeShare: (userId: string, value: string) => void;
  onEqualSplit: (shares: Record<string, string>) => void;
}

export const SplitBillAddMembers: React.FC<SplitBillAddMembersProps> = ({
  billName,
  totalAmount,
  currentUser,
  members,
  allocations,
  onAddMember,
  onRemoveMember,
  onChangeShare,
  onEqualSplit,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [contacts, setContacts] = useState<SplitBillUserRef[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const rawDigits = searchQuery.replace(/\D/g, "");
  const localDigits = rawDigits.startsWith("62")
    ? `0${rawDigits.slice(2)}`
    : rawDigits.startsWith("0")
    ? rawDigits
    : rawDigits
    ? `0${rawDigits}`
    : "";
  const isValidPhoneLength =
    rawDigits.length >= 10 &&
    localDigits.length >= 10 &&
    localDigits.length <= 12;

  useEffect(() => {
    if (!currentUser.id || !isValidPhoneLength) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/split-bill/contacts?userId=${encodeURIComponent(
            currentUser.id
          )}&q=${encodeURIComponent(rawDigits)}`
        );
        const json = await res.json();
        if (!cancelled && json.success) {
          setContacts(json.contacts || (Array.isArray(json.data) ? json.data : []));
        }
      } catch {
        if (!cancelled) setContacts([]);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [rawDigits, isValidPhoneLength, currentUser.id]);

  const memberIdsSet = new Set(members.map((m) => m.id));
  const filteredResults = isValidPhoneLength
    ? contacts.filter((c) => !memberIdsSet.has(c.id))
    : [];

  const allocatedTotal = members.reduce(
    (sum, m) => sum + (Number(allocations[m.id] || 0) || 0),
    0
  );
  const remaining = totalAmount - allocatedTotal;
  const pct =
    totalAmount > 0
      ? Math.max(0, Math.min(100, (allocatedTotal / totalAmount) * 100))
      : 0;
  const isGood =
    remaining === 0 &&
    totalAmount > 0 &&
    members.length >= 2 &&
    totalAmount >= members.length &&
    members.every((m) => Number(allocations[m.id] || 0) >= 1);

  const handleEqualSplit = () => {
    const shares = computeEqualShares(totalAmount, members.length);
    const next: Record<string, string> = {};
    members.forEach((m, i) => {
      next[m.id] = String(shares[i]);
    });
    onEqualSplit(next);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <h1 className="font-heading font-extrabold text-xl text-[#022f3a]">
        Tambah Anggota
      </h1>

      {/* Ringkasan Tagihan */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#f6faf4] border border-[#e3eee0]">
        <div className="min-w-0">
          <small className="block text-[10px] text-[#82938c] font-semibold">
            Nama Split Bill
          </small>
          <b className="block text-sm font-extrabold text-[#022f3a] truncate">
            {billName}
          </b>
        </div>
        <div className="text-right shrink-0">
          <small className="block text-[10px] text-[#82938c] font-semibold">
            Total tagihan
          </small>
          <strong className="block text-sm font-extrabold text-[#17633e]">
            {formatRupiah(totalAmount)}
          </strong>
        </div>
      </div>

      {/* Pencarian Pengguna Terdaftar U-LET */}
      <div className="relative space-y-1.5">
        <label htmlFor="memberSearch" className="block text-xs font-bold text-[#022f3a]">
          Cari nomor telepon anggota
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#789188] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="memberSearch"
            type="tel"
            inputMode="numeric"
            value={searchQuery}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, "");
              const maxLen = cleaned.startsWith("62") ? 13 : 12;
              setSearchQuery(cleaned.slice(0, maxLen));
            }}
            placeholder="Masukkan 10–12 digit nomor telepon (contoh: 081234567890)"
            autoComplete="off"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#d6e4da] bg-white text-sm text-[#022f3a] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20"
          />
        </div>
        <small className="block text-[11px] text-[#7c908b]">
          Ketik 10–12 digit nomor telepon terdaftar U-LET untuk menampilkan nama pengguna.
        </small>

        {/* Suggestion Box hanya tampil setelah 10-12 digit diketik */}
        {isValidPhoneLength && (
          <div className="mt-2 p-2 rounded-2xl border border-[#dbe7de] bg-white shadow-md space-y-1.5 max-h-56 overflow-y-auto">
            {isSearching ? (
              <div className="py-3 text-center text-xs text-[#7c908b]">
                Mencari pengguna U-LET...
              </div>
            ) : filteredResults.length === 0 ? (
              <div className="py-3 px-3 rounded-xl border border-dashed border-[#e2eae2] text-center text-xs text-[#8a9993]">
                Nomor telepon tidak terdaftar di U-LET atau sudah ditambahkan.
              </div>
            ) : (
              <>
                <div className="px-2 py-0.5 text-[11px] font-bold text-[#61787d]">
                  {filteredResults.length} pengguna ditemukan
                </div>
                {filteredResults.map((user) => {
                  const canJoinSplitBill = user.allowSplitBill !== false;
                  return (
                    <div
                      key={user.id}
                      className="flex items-center gap-2.5 p-2 rounded-xl border border-[#e7eee8] bg-white hover:bg-[#f8fbf8]"
                    >
                      <span className="w-9 h-9 rounded-xl bg-[#eaf4f5] text-[#317785] font-heading font-extrabold text-xs grid place-items-center shrink-0 overflow-hidden">
                        {user.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={user.avatarUrl}
                            alt={user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          getInitials(user.name)
                        )}
                      </span>
                      <div className="flex-1 min-w-0">
                        <b className="block text-xs font-bold text-[#163e43] truncate">
                          {user.name}
                        </b>
                        <small className="block text-[11px] text-[#8a9993]">
                          {formatMaskedPhoneDisplay(user.phone)}
                        </small>
                        {!canJoinSplitBill && (
                          <span className="inline-block mt-0.5 text-[10px] font-bold text-[#c64a42]">
                            Izin Split Bill dinonaktifkan pengguna
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!canJoinSplitBill}
                        onClick={() => {
                          if (!canJoinSplitBill) return;
                          onAddMember(user);
                          setSearchQuery("");
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-bold text-xs transition-colors ${
                          canJoinSplitBill
                            ? "bg-[#eef8e9] hover:bg-[#e1f3da] border-[#dcefd4] text-[#287341] cursor-pointer"
                            : "bg-[#f3f5f4] border-[#dfe5e2] text-[#8d9c96] cursor-not-allowed"
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{canJoinSplitBill ? "Tambah" : "Dibatasi"}</span>
                      </button>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}
      </div>

      {/* Daftar Anggota Terpilih */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <b className="text-xs font-extrabold text-[#244b50]">Anggota Split Bill</b>
          <span className="text-[11px] text-[#8a9993] font-semibold">
            {members.length} orang
          </span>
        </div>

        <div className="space-y-2">
          {members.map((member) => {
            const val = allocations[member.id] ?? "";
            return (
              <article
                key={member.id}
                className={`grid grid-cols-[38px_minmax(0,1fr)_minmax(125px,160px)_28px] items-center gap-2.5 p-2.5 rounded-xl border ${
                  member.isCreator
                    ? "bg-[#fbfef9] border-[#d9ead4]"
                    : "bg-white border-[#e0eae2]"
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-xl font-heading font-extrabold text-xs grid place-items-center overflow-hidden ${
                    member.isCreator
                      ? "bg-[#eef8e8] text-[#2c8242]"
                      : "bg-[#eaf4f5] text-[#317785]"
                  }`}
                >
                  {member.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials(member.name)
                  )}
                </span>

                <div className="min-w-0">
                  <b className="block text-xs font-bold text-[#163e43] truncate">
                    {member.name}
                  </b>
                  <small className="block text-[10px] text-[#8a9993] truncate">
                    {formatMaskedPhoneDisplay(member.phone)}
                  </small>
                  <span className="block text-[10px] font-bold text-[#428696]">
                    {member.isCreator ? "Pembuat · Kamu" : "Anggota"}
                  </span>
                </div>

                <label className="h-9 flex items-center gap-1 px-2.5 rounded-lg border border-[#d9e6da] bg-white focus-within:border-[#7ac866] focus-within:ring-2 focus-within:ring-[#7ed957]/20">
                  <span className="text-[11px] font-bold text-[#82938a]">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={val}
                    aria-label={`Nominal bagian ${member.name}`}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/\D/g, "").slice(0, 15);
                      onChangeShare(member.id, clean);
                    }}
                    className="w-full min-w-0 text-right text-xs font-bold text-[#164d35] focus:outline-none"
                  />
                </label>

                {member.isCreator ? (
                  <span className="w-7 h-7 rounded-lg bg-[#eaf6e6] text-[#278447] grid place-items-center">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRemoveMember(member.id)}
                    aria-label={`Hapus ${member.name}`}
                    className="w-7 h-7 rounded-lg bg-[#fff4f3] hover:bg-[#ffe7e4] text-[#c25a55] grid place-items-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Tombol Bagi Rata Full-Width */}
      <button
        type="button"
        onClick={handleEqualSplit}
        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[#cde6c5] bg-[#f4fbf1] hover:bg-[#eaf6e5] text-[#17703b] text-xs font-extrabold transition-colors cursor-pointer"
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
        >
          <path d="M5 9h14M5 15h14" />
        </svg>
        <span>Bagi Rata</span>
      </button>

      {/* Allocation Summary Box */}
      <section
        className={`p-3.5 rounded-2xl border transition-colors ${
          isGood
            ? "bg-[#f5fbf2] border-[#cde8c3]"
            : remaining < 0
            ? "bg-[#fff8f7] border-[#edc7c4]"
            : "bg-[#f8faf8] border-[#e2ebe3]"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <small className="block text-[10px] text-[#82938c]">
              Total dialokasikan
            </small>
            <strong className="block font-heading font-extrabold text-base text-[#164e36]">
              {formatRupiah(allocatedTotal)}
            </strong>
          </div>
          <div className="text-right">
            <small className="block text-[10px] text-[#82938c]">
              Total tagihan
            </small>
            <strong className="block font-heading font-extrabold text-base text-[#022f3a]">
              {formatRupiah(totalAmount)}
            </strong>
          </div>
        </div>

        <div className="h-2 rounded-full bg-[#e7eee8] overflow-hidden my-2.5">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              remaining < 0
                ? "bg-[#d85c54]"
                : "bg-gradient-to-r from-[#8bda67] to-[#15934b]"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div
          className={`flex items-center justify-between text-[11px] font-semibold ${
            isGood
              ? "text-[#27834b]"
              : remaining < 0
              ? "text-[#b84742]"
              : "text-[#728880]"
          }`}
        >
          <span>
            {isGood
              ? "Alokasi sudah sesuai"
              : remaining > 0
              ? `Kurang ${formatRupiah(remaining)}`
              : remaining < 0
              ? `Kelebihan ${formatRupiah(Math.abs(remaining))}`
              : "Masukkan nominal alokasi anggota"}
          </span>
          <b>{Math.round(pct)}%</b>
        </div>
      </section>

      <p className="text-[11px] text-[#7c908b] leading-relaxed">
        {totalAmount > 0 && totalAmount < members.length
          ? `Total tagihan minimal Rp${members.length.toLocaleString(
              "id-ID"
            )} agar setiap anggota mendapat bagian minimal Rp1.`
          : "Pembuat otomatis dihitung sebagai satu anggota. Total seluruh bagian harus sama persis dengan total tagihan."}
      </p>
    </div>
  );
};
