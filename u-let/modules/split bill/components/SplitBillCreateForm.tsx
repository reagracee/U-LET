"use client";

import React from "react";
import { Image as ImageIcon, Trash2 } from "lucide-react";
import { SPLIT_BILL_CATEGORIES } from "../types";

export interface SplitBillFormDraft {
  image: string;
  name: string;
  total: string;
  category: string;
  note: string;
}

interface SplitBillCreateFormProps {
  draft: SplitBillFormDraft;
  onChange: (next: SplitBillFormDraft) => void;
  showToast: (msg: string) => void;
}

export const SplitBillCreateForm: React.FC<SplitBillCreateFormProps> = ({
  draft,
  onChange,
  showToast,
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showToast("Format foto harus JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      showToast("Ukuran foto tagihan maksimal 3 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({ ...draft, image: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <h1 className="font-heading font-extrabold text-xl text-[#022f3a]">
        Buat Split Bill
      </h1>

      <div className="space-y-4">
        {/* Foto Tagihan (Opsional) */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#022f3a]">
            Foto tagihan <span className="font-normal text-[#7f918d]">(Opsional)</span>
          </label>
          <label className="block w-full min-h-[120px] rounded-2xl border-2 border-dashed border-[#cfe0d4] bg-[#f8fbf8] hover:border-[#7ed957] transition-colors cursor-pointer overflow-hidden">
            {draft.image ? (
              <img
                src={draft.image}
                alt="Pratinjau foto Split Bill"
                className="w-full h-44 object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-7 px-4 text-center">
                <span className="w-11 h-11 rounded-xl bg-[#eaf6e7] text-[#1f7d43] flex items-center justify-center mb-2">
                  <ImageIcon className="w-6 h-6" />
                </span>
                <b className="text-xs font-bold text-[#022f3a]">
                  Tambah foto tagihan
                </b>
                <small className="text-[11px] text-[#7c908b] mt-0.5">
                  Opsional · JPG, PNG, atau WEBP
                </small>
              </div>
            )}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
          {draft.image && (
            <button
              type="button"
              onClick={() => onChange({ ...draft, image: "" })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fff4f3] hover:bg-[#ffe8e6] text-[#c04843] text-xs font-bold transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus foto</span>
            </button>
          )}
        </div>

        {/* Nama Split Bill (Wajib) */}
        <div className="space-y-1.5">
          <label htmlFor="billName" className="block text-xs font-bold text-[#022f3a]">
            Nama Split Bill <span className="text-[#d4443f]">*</span>
          </label>
          <input
            id="billName"
            type="text"
            maxLength={70}
            value={draft.name}
            onChange={(e) => onChange({ ...draft, name: e.target.value })}
            placeholder="Contoh: Makan Bersama"
            autoComplete="off"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e4da] bg-white text-sm text-[#022f3a] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20"
          />
          <small className="block text-[11px] text-[#7c908b]">
            Gunakan nama yang mudah dikenali semua anggota.
          </small>
        </div>

        {/* Total Split Bill (Wajib) */}
        <div className="space-y-1.5">
          <label htmlFor="billTotal" className="block text-xs font-bold text-[#022f3a]">
            Total Split Bill <span className="text-[#d4443f]">*</span>
          </label>
          <div className="flex items-center rounded-xl border border-[#d6e4da] bg-white focus-within:border-[#7ed957] focus-within:ring-2 focus-within:ring-[#7ed957]/20 overflow-hidden">
            <span className="px-3.5 py-2.5 bg-[#f4f8f4] text-xs font-extrabold text-[#476a5e] border-r border-[#e4ede6]">
              Rp
            </span>
            <input
              id="billTotal"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={15}
              autoComplete="off"
              value={draft.total}
              onChange={(e) => {
                const numericOnly = e.target.value.replace(/\D/g, "").slice(0, 15);
                onChange({ ...draft, total: numericOnly });
              }}
              placeholder="Contoh: 150000"
              className="w-full px-3.5 py-2.5 text-sm font-bold text-[#022f3a] focus:outline-none"
            />
          </div>
        </div>

        {/* Kategori Transaksi (Wajib) */}
        <div className="space-y-1.5">
          <label
            htmlFor="billCategory"
            className="block text-xs font-bold text-[#022f3a]"
          >
            Kategori Transaksi <span className="text-[#d4443f]">*</span>
          </label>
          <select
            id="billCategory"
            value={draft.category}
            onChange={(e) => onChange({ ...draft, category: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e4da] bg-white text-sm text-[#022f3a] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20"
          >
            <option value="">Pilih kategori transaksi</option>
            {SPLIT_BILL_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Keterangan (Opsional) */}
        <div className="space-y-1.5">
          <label htmlFor="billNote" className="block text-xs font-bold text-[#022f3a]">
            Keterangan <span className="font-normal text-[#7f918d]">(Opsional)</span>
          </label>
          <textarea
            id="billNote"
            rows={3}
            maxLength={600}
            value={draft.note}
            onChange={(e) => onChange({ ...draft, note: e.target.value })}
            placeholder="Tambahkan detail atau catatan untuk anggota Split Bill"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6e4da] bg-white text-sm text-[#022f3a] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20 resize-y"
          />
        </div>
      </div>
    </div>
  );
};
