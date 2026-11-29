"use client";

import React, { useState } from "react";
import { Wallet, ArrowLeftRight, Layers, Bell } from "lucide-react";
import { Creator } from "../types";

const CREATORS: Creator[] = [
  {
    name: "Izzah Fatihah Aliyah",
    role: "Scrum Master",
    catBreed: "Persian Leader",
    avatarUrl:
      "https://images.unsplash.com/photo-1543852786-1cf6624b9987?auto=format&fit=crop&w=260&q=80",
  },
  {
    name: "Faza Aghniya Nafisah",
    role: "System Analyst",
    catBreed: "British Shorthair",
    avatarUrl:
      "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=260&q=80",
  },
  {
    name: "Nisrina Ramadhani",
    role: "UI/UX Design",
    catBreed: "Calico Creative",
    avatarUrl:
      "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=260&q=80",
  },
  {
    name: "Rea Grace Sianturi",
    role: "Vibe Coder",
    catBreed: "Scottish Fold Dev",
    avatarUrl:
      "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&w=260&q=80",
  },
  {
    name: "Indah Dwi Lestari",
    role: "QA / Tester",
    catBreed: "Siamese Detective",
    avatarUrl:
      "https://images.unsplash.com/photo-1495360010541-f48722b34f7d?auto=format&fit=crop&w=260&q=80",
  },
];

export default function ProfileSection() {
  const [activeTab, setActiveTab] = useState<0 | 1 | 2>(0);

  return (
    <section id="profil" className="py-20 sm:py-24 bg-gradient-to-b from-white to-[#f7fbf5]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
        {/* Section Title */}
        <h2 className="font-['Raleway'] font-extrabold text-3xl sm:text-4xl text-center text-[#022f3a] tracking-tight mb-7">
          Profil U-LET
        </h2>

        {/* Tab Buttons (WF 1_Landing Page: Judul Slides: Tentang U-LET, Kenapa U-LET, Creator U-LET) */}
        <div className="flex items-center justify-center gap-2 max-w-max mx-auto p-2 bg-white/95 border border-[#e4ece3] rounded-2xl shadow-sm mb-8">
          <button
            type="button"
            onClick={() => setActiveTab(0)}
            className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTab === 0
                ? "bg-[#022f3a] text-white shadow-md shadow-[#022f3a]/20"
                : "text-[#668083] hover:text-[#022f3a] hover:bg-[#f2f8ee]"
            }`}
          >
            Tentang U-LET
          </button>
          <button
            type="button"
            onClick={() => setActiveTab(1)}
            className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTab === 1
                ? "bg-[#022f3a] text-white shadow-md shadow-[#022f3a]/20"
                : "text-[#668083] hover:text-[#022f3a] hover:bg-[#f2f8ee]"
            }`}
          >
            Kenapa U-LET
          </button>
          <button
            type="button"
            onClick={() => setActiveTab(2)}
            className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTab === 2
                ? "bg-[#022f3a] text-white shadow-md shadow-[#022f3a]/20"
                : "text-[#668083] hover:text-[#022f3a] hover:bg-[#f2f8ee]"
            }`}
          >
            Creator U-LET
          </button>
        </div>

        {/* Tab Panels */}
        <div className="max-w-[1080px] mx-auto overflow-hidden rounded-2xl">
          {/* Panel 0: Tentang U-LET */}
          {activeTab === 0 && (
            <div className="bg-white/95 border border-[#e1ebe1] rounded-2xl p-6 sm:p-10 text-center shadow-sm animate-in fade-in duration-300">
              <h3 className="font-['Raleway'] font-extrabold text-2xl text-[#022f3a] mb-5">
                Tentang U-LET
              </h3>
              <p className="text-sm sm:text-base text-[#526d70] leading-relaxed max-w-[850px] mx-auto mb-4">
                U-LET (Universal Wallet) adalah konsep <em>money aggregator</em> dan{" "}
                <em>payment orchestrator</em> yang menyatukan akses ke berbagai akun e-wallet dan
                rekening bank dalam satu antarmuka. Produk ini dirancang untuk membantu pengguna
                memahami posisi dana yang tersebar di beberapa platform tanpa harus membuka setiap
                aplikasi satu per satu.
              </p>
              <p className="text-sm sm:text-base text-[#526d70] leading-relaxed max-w-[850px] mx-auto mb-4">
                Melalui satu tampilan terpadu, pengguna dapat memantau saldo per akun, memilih atau
                mengatur prioritas sumber pembayaran, serta merancang pembayaran multisumber dari dua
                atau lebih akun untuk menyelesaikan satu transaksi—apabila mekanisme tersebut
                didukung oleh mitra. U-LET juga mengusung pemantauan langganan digital dan pengingat
                sebelum penagihan berulang.
              </p>
              <p className="text-sm sm:text-base text-[#526d70] leading-relaxed max-w-[850px] mx-auto">
                Prinsipnya, pengguna tetap memegang kendali atas akun yang ditautkan, izin akses,
                sumber dana, batas penggunaan, dan konfirmasi pembayaran.
              </p>
            </div>
          )}

          {/* Panel 1: Kenapa U-LET */}
          {activeTab === 1 && (
            <div className="bg-white/95 border border-[#e1ebe1] rounded-2xl p-6 sm:p-10 shadow-sm animate-in fade-in duration-300">
              <h3 className="font-['Raleway'] font-extrabold text-2xl text-[#022f3a] text-center mb-6">
                Kenapa U-LET?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 max-w-[860px] mx-auto">
                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#f7fbf4] border border-[#e6f0e4]">
                  <div className="w-9 h-9 rounded-xl bg-[#e5f4de] text-[#247b45] flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div>
                    <b className="block text-sm sm:text-base font-bold text-[#022f3a] mb-1">
                      Saldo terfragmentasi
                    </b>
                    <small className="block text-xs sm:text-sm text-[#708689] leading-relaxed">
                      Dana berada di beberapa e-wallet, sementara saldo pada satu akun belum tentu
                      cukup untuk satu transaksi.
                    </small>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#f7fbf4] border border-[#e6f0e4]">
                  <div className="w-9 h-9 rounded-xl bg-[#e5f4de] text-[#247b45] flex items-center justify-center shrink-0">
                    <ArrowLeftRight className="w-5 h-5" />
                  </div>
                  <div>
                    <b className="block text-sm sm:text-base font-bold text-[#022f3a] mb-1">
                      Biaya dan hambatan pindah dana
                    </b>
                    <small className="block text-xs sm:text-sm text-[#708689] leading-relaxed">
                      Pengguna bisa kerepotan melakukan top up atau transfer antarplatform untuk
                      mengumpulkan saldo.
                    </small>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#f7fbf4] border border-[#e6f0e4]">
                  <div className="w-9 h-9 rounded-xl bg-[#e5f4de] text-[#247b45] flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <b className="block text-sm sm:text-base font-bold text-[#022f3a] mb-1">
                      Informasi keuangan tersebar
                    </b>
                    <small className="block text-xs sm:text-sm text-[#708689] leading-relaxed">
                      Saldo, transaksi, dan pengeluaran perlu diperiksa melalui beberapa aplikasi
                      berbeda.
                    </small>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 rounded-xl bg-[#f7fbf4] border border-[#e6f0e4]">
                  <div className="w-9 h-9 rounded-xl bg-[#e5f4de] text-[#247b45] flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <b className="block text-sm sm:text-base font-bold text-[#022f3a] mb-1">
                      Langganan sulit dipantau
                    </b>
                    <small className="block text-xs sm:text-sm text-[#708689] leading-relaxed">
                      Pengingat sebelum tanggal penagihan membantu pengguna menyiapkan dana atau
                      mengevaluasi langganan.
                    </small>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Panel 2: Creator U-LET */}
          {activeTab === 2 && (
            <div className="bg-white/95 border border-[#e1ebe1] rounded-2xl p-6 sm:p-10 shadow-sm animate-in fade-in duration-300">
              <h3 className="font-['Raleway'] font-extrabold text-2xl text-[#022f3a] text-center mb-6">
                Creator U-LET
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 max-w-[960px] mx-auto">
                {CREATORS.map((c, idx) => (
                  <article
                    key={idx}
                    className="text-center p-3 sm:p-4 rounded-2xl bg-gradient-to-b from-[#f7fbf4] to-white border border-[#e8f0e5] shadow-sm hover:-translate-y-1 hover:shadow-md transition-all"
                  >
                    <div className="relative w-20 sm:w-24 h-20 sm:h-24 mx-auto mb-3 rounded-full overflow-hidden border-4 border-white shadow-md bg-[#e8f3e4]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.avatarUrl}
                        alt={`Avatar ${c.name}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="font-['Raleway'] font-extrabold text-xs sm:text-sm text-[#022f3a] min-h-[32px] flex items-center justify-center">
                      {c.name}
                    </h4>
                    <p className="text-[11px] text-[#708689] font-medium mt-1">{c.role}</p>
                    {c.catBreed && (
                      <span className="block text-[9px] font-extrabold text-[#248047] mt-1.5 bg-[#eaf5e5] py-0.5 px-2 rounded-full max-w-max mx-auto">
                        {c.catBreed}
                      </span>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
