"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { MessageSquare, X, ChevronUp, Send, Bot } from "lucide-react";
import {
  FAQ_CATEGORIES_DATA,
  FAQ_QUESTIONS_DATA,
  SeedQuestion,
} from "@/modules/FAQ/constants/faq-seed-data";
import { ChatMessage } from "../types";

const STOPWORDS = new Set([
  "apa",
  "apakah",
  "itu",
  "bagaimana",
  "cara",
  "di",
  "ke",
  "dari",
  "yang",
  "dan",
  "atau",
  "untuk",
  "dengan",
  "saya",
  "aku",
  "kamu",
  "kita",
  "bisa",
  "dapat",
  "ada",
  "jika",
  "kalau",
  "saat",
  "ketika",
  "pada",
  "dalam",
  "menggunakan",
  "gunakan",
  "pakai",
  "memiliki",
  "punya",
  "adalah",
  "tentang",
  "seputar",
  "saja",
  "aja",
  "ya",
  "nih",
  "dong",
  "kok",
  "mau",
  "ingin",
  "harus",
  "wajib",
  "tidak",
  "gak",
  "ga",
  "nya",
  "u",
  "let",
  "ulet",
]);

const SYNONYM_MAP: Record<string, string[]> = {
  patungan: ["split", "bill", "tagihan", "bersama"],
  bagi: ["split", "bill", "pembagian"],
  listrik: ["pln", "token", "tagihan"],
  token: ["pln", "listrik"],
  air: ["pdam", "tagihan"],
  kuota: ["paket", "data", "internet"],
  internet: ["paket", "data", "kuota"],
  voucher: ["game", "top"],
  ml: ["game", "mobile"],
  ff: ["game"],
  hp: ["pulsa", "telepon", "nomor"],
  topup: ["top", "up", "isi", "saldo"],
  isi: ["top", "up", "saldo", "pulsa"],
  taut: ["hubungkan", "koneksi", "akun", "ewallet"],
  tautkan: ["hubungkan", "koneksi", "ewallet"],
  hubungkan: ["menghubungkan", "tautkan", "koneksi"],
  putus: ["putuskan", "cabut", "lepas", "koneksi"],
  hapus: ["putuskan", "cabut", "hapus"],
  ai: ["smart", "rekomendasi", "sumber", "dana"],
  saran: ["rekomendasi", "smart", "ai"],
  hemat: ["budgeting", "anggaran", "promo", "smart"],
  anggaran: ["budgeting", "budget", "alokasi"],
  budget: ["budgeting", "anggaran", "smart"],
  langganan: ["subscription", "reminder", "tagihan"],
  netflix: ["subscription", "langganan", "reminder"],
  spotify: ["subscription", "langganan", "reminder"],
  pengingat: ["reminder", "notifikasi", "subscription"],
  hijau: ["donasi", "pohon"],
  tanam: ["donasi", "pohon"],
  lingkungan: ["donasi", "pohon"],
  riwayat: ["histori", "history", "mutasi", "transaksi"],
  histori: ["riwayat", "transaksi"],
  cek: ["memeriksa", "status", "lihat"],
  gagal: ["failed", "kendala", "masalah"],
  pending: ["menunggu", "tertunda"],
  sukses: ["success", "berhasil"],
  cashback: ["promo", "keuntungan", "rekomendasi"],
  diskon: ["promo", "voucher"],
  scan: ["qris", "barcode", "kode"],
  kirim: ["transfer", "bank", "ewallet"],
  rek: ["rekening", "bank", "transfer"],
  gopay: ["ewallet", "e-wallet", "akun"],
  ovo: ["ewallet", "e-wallet", "akun"],
  dana: ["ewallet", "e-wallet", "akun", "sumber"],
  shopeepay: ["ewallet", "e-wallet", "akun"],
  tarik: ["withdraw", "penarikan", "tunai", "saldo"],
  withdraw: ["tarik", "tunai", "saldo"],
};

const POPULAR_QUESTION_IDS = [1, 2, 6, 11, 16, 22, 27, 49];

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/u[\s-]?let/g, " ulet ")
    .replace(/e[\s-]?wallet/g, " ewallet ")
    .replace(/top[\s-]?up/g, " topup ")
    .replace(/split[\s-]?bill/g, " splitbill ")
    .replace(/split[\s-]?payment/g, " splitpayment ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(raw: string): string[] {
  const norm = normalizeText(raw);
  if (!norm) return [];
  const baseTokens = norm.split(" ").filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  const expanded = new Set<string>(baseTokens);
  for (const tok of baseTokens) {
    const syns = SYNONYM_MAP[tok];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
  }
  return Array.from(expanded);
}

function formatFaqAnswer(raw: string): string {
  return raw.replace(/\*\*(.*?)\*\*/g, "$1").trim();
}

const PUBLISHED_FAQS: SeedQuestion[] = FAQ_QUESTIONS_DATA.filter(
  (item) => item.is_published
);

const CATEGORY_MAP = new Map(
  FAQ_CATEGORIES_DATA.map((c) => [c.id, c.category_name])
);

function findBestFaqMatches(
  query: string
): Array<{ item: SeedQuestion; score: number }> {
  const cleanQuery = normalizeText(query);
  if (!cleanQuery) return [];

  const tokens = tokenize(query);
  const rawWords = cleanQuery.split(" ").filter((w) => w.length >= 2);
  const results: Array<{ item: SeedQuestion; score: number }> = [];

  for (const faq of PUBLISHED_FAQS) {
    const normQuestion = normalizeText(faq.question_text);
    const normKeywords = normalizeText(faq.keywords);
    const normAnswer = normalizeText(faq.answer_content);
    const normCategory = normalizeText(
      CATEGORY_MAP.get(faq.category_id) || ""
    );

    let score = 0;

    if (normQuestion === cleanQuery) {
      score += 1000;
    } else if (
      normQuestion.includes(cleanQuery) ||
      cleanQuery.includes(normQuestion)
    ) {
      score += 140;
    }

    for (const tok of tokens) {
      const weight = tok.length >= 5 ? 1.35 : 1;
      if (normQuestion.includes(tok)) {
        score += 24 * weight;
      }
      if (normKeywords.includes(tok)) {
        score += 18 * weight;
      }
      if (normCategory.includes(tok)) {
        score += 10;
      }
      if (normAnswer.includes(tok)) {
        score += 6;
      }
    }

    // Bonus bila seluruh kata utama pertanyaan muncul berurutan / bersama
    if (rawWords.length >= 2) {
      let matchedRaw = 0;
      for (const w of rawWords) {
        if (normQuestion.includes(w) || normKeywords.includes(w)) {
          matchedRaw += 1;
        }
      }
      if (matchedRaw === rawWords.length) {
        score += 30;
      }
    }

    if (score > 0) {
      results.push({ item: faq, score });
    }
  }

  results.sort((a, b) => b.score - a.score || a.item.id - b.item.id);
  return results;
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [activeCategoryId, setActiveCategoryId] = useState<number | "popular" | "all">(
    "popular"
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial-bot",
      sender: "bot",
      text: `Halo! Saya Asisten Virtual U-LET dengan ${PUBLISHED_FAQS.length} panduan FAQ lengkap. Ketik pertanyaanmu atau pilih topik di bawah ini!`,
    },
  ]);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const msgSeqRef = useRef(0);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const displayedSuggestions = useMemo(() => {
    const query = inputText.trim();
    if (query.length >= 2) {
      const matched = findBestFaqMatches(query);
      if (matched.length > 0) {
        return matched.slice(0, 10).map((m) => m.item);
      }
    }

    if (activeCategoryId === "popular") {
      return PUBLISHED_FAQS.filter((q) => POPULAR_QUESTION_IDS.includes(q.id));
    }
    if (activeCategoryId === "all") {
      return PUBLISHED_FAQS;
    }
    return PUBLISHED_FAQS.filter((q) => q.category_id === activeCategoryId);
  }, [activeCategoryId, inputText]);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const nextUserSeq = ++msgSeqRef.current;
    const userMsg: ChatMessage = {
      id: `user-${nextUserSeq}`,
      sender: "user",
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText("");

    const matches = findBestFaqMatches(text);
    const bestMatch = matches[0];

    setTimeout(() => {
      let botResponse = "";

      if (bestMatch && bestMatch.score >= 18) {
        const categoryName = CATEGORY_MAP.get(bestMatch.item.category_id);
        const related = matches
          .slice(1, 3)
          .filter((m) => m.score >= 24)
          .map((m) => `• ${m.item.question_text}`);

        botResponse = `${categoryName ? `[${categoryName}] ` : ""}${
          bestMatch.item.question_text
        }\n\n${formatFaqAnswer(bestMatch.item.answer_content)}${
          related.length > 0
            ? `\n\nPertanyaan terkait yang bisa kamu tanyakan:\n${related.join("\n")}`
            : ""
        }`;
      } else {
        const lower = text.toLowerCase();
        if (lower.includes("daftar") || lower.includes("registrasi") || lower.includes("buat akun")) {
          botResponse =
            "Untuk mendaftar, silakan klik tombol 'Daftar Sekarang' atau 'Mulai Gratis' pada halaman utama (atau kunjungi /registrasi) untuk membuat akun U-LET.";
        } else if (lower.includes("masuk") || lower.includes("login")) {
          botResponse =
            "Anda dapat masuk dengan menekan tombol 'Masuk' di sudut kanan atas dan memasukkan email/nomor HP serta kata sandi dan PIN 6 digit.";
        } else if (lower.includes("creator") || lower.includes("tim") || lower.includes("pembuat")) {
          botResponse =
            "U-LET dirancang oleh Kelompok 2 Vokasi UI: Izzah Fatihah Aliyah (Scrum Master), Faza Aghniya Nafisah (System Analyst), Nisrina Ramadhani (UI/UX), Rea Grace Sianturi (Vibe Coder), dan Indah Dwi Lestari (QA/Tester).";
        } else if (lower.includes("tarik tunai") || lower.includes("withdraw")) {
          botResponse =
            "Fitur Withdraw memungkinkan penarikan Saldo Utama U-LET melalui Indomaret & Alfamart (minimal Rp20.000) atau ATM Bank (minimal Rp50.000) setelah verifikasi PIN 6 digit.";
        } else {
          const topSuggestions = matches
            .slice(0, 3)
            .map((m) => `• ${m.item.question_text}`);
          botResponse =
            topSuggestions.length > 0
              ? `Saya belum menemukan jawaban persis untuk pertanyaan tersebut, tapi berikut topik FAQ yang paling mendekati:\n\n${topSuggestions.join(
                  "\n"
                )}\n\nKamu bisa mengetik salah satu topik di atas atau memilih dari daftar rekomendasi di bawah.`
              : `Terima kasih atas pertanyaanmu! Kamu bisa menanyakan apa saja dari ${PUBLISHED_FAQS.length} topik FAQ U-LET (seperti QRIS, Transfer, Top Up, Pulsa, Paket Data, Game, PLN, PDAM, Smart Budgeting, Split Bill, Subscription Reminder, Donasi Pohon, atau Riwayat Transaksi).`;
        }
      }

      const nextBotSeq = ++msgSeqRef.current;
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${nextBotSeq}`,
          sender: "bot",
          text: botResponse,
        },
      ]);
    }, 350);
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Buka bantuan chatbot U-LET"
        className="fixed right-6 bottom-6 w-14 sm:w-16 h-14 sm:h-16 rounded-full bg-gradient-to-br from-[#8fe15f] to-[#009339] text-[#022f3a] border-4 border-white shadow-2xl flex items-center justify-center z-50 cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-[#022f3a]/30"
      >
        <MessageSquare className="w-6 sm:w-7 h-6 sm:h-7 stroke-[2]" />
      </button>

      {/* Floating Chat Panel */}
      {isOpen && (
        <section
          aria-label="Asisten Chat U-LET"
          className="fixed right-4 sm:right-6 bottom-24 w-[calc(100vw-32px)] sm:w-[400px] max-h-[590px] h-[calc(100vh-130px)] bg-white border border-[#dce8de] rounded-3xl shadow-2xl shadow-[#022f3a]/25 z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#063c43] to-[#087653] text-white p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 text-[#c9f6a9] flex items-center justify-center shrink-0">
              <Bot className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <strong className="block font-heading font-extrabold text-sm truncate">
                Asisten Virtual U-LET
              </strong>
              <small className="block text-[#b9d8cd] text-[11px] truncate">
                {PUBLISHED_FAQS.length} Tanya Jawab FAQ &amp; Panduan Layanan
              </small>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Tutup obrolan"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages container */}
          <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-[#f6faf3] to-white flex flex-col gap-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[88%] p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  m.sender === "bot"
                    ? "self-start bg-white border border-[#e1ebe0] text-[#435d61] rounded-tl-sm shadow-sm"
                    : "self-end bg-[#e2f4d9] text-[#1c5c39] rounded-tr-sm font-medium"
                }`}
              >
                {m.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* FAQ Suggestions */}
          {showSuggestions && (
            <div className="bg-white border-t border-[#e7eee6] flex flex-col max-h-[185px]">
              {/* Category Filter Strip */}
              <div className="px-3 pt-2 pb-1.5 flex items-center gap-1 overflow-x-auto border-b border-[#f0f5ef] shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveCategoryId("popular")}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                    activeCategoryId === "popular"
                      ? "bg-[#022f3a] text-[#7ed957]"
                      : "bg-[#f3f8f2] text-[#49656a] hover:bg-[#e7f5df]"
                  }`}
                >
                  Populer
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCategoryId("all")}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                    activeCategoryId === "all"
                      ? "bg-[#022f3a] text-[#7ed957]"
                      : "bg-[#f3f8f2] text-[#49656a] hover:bg-[#e7f5df]"
                  }`}
                >
                  Semua ({PUBLISHED_FAQS.length})
                </button>
                {FAQ_CATEGORIES_DATA.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                      activeCategoryId === cat.id
                        ? "bg-[#022f3a] text-[#7ed957]"
                        : "bg-[#f3f8f2] text-[#49656a] hover:bg-[#e7f5df]"
                    }`}
                  >
                    {cat.category_name}
                  </button>
                ))}
              </div>

              <div className="p-2.5 flex flex-wrap gap-1.5 overflow-y-auto">
                {displayedSuggestions.map((faq) => (
                  <button
                    key={faq.id}
                    type="button"
                    onClick={() => handleSend(faq.question_text)}
                    className="text-left text-[11px] font-bold text-[#376b4b] bg-[#f6fbf3] hover:bg-[#e7f5df] border border-[#cfe2c9] rounded-full px-3 py-1.5 transition-colors cursor-pointer"
                  >
                    {faq.question_text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Row */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-[#e7eee6] flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setShowSuggestions(!showSuggestions)}
              aria-expanded={showSuggestions}
              aria-label="Tampilkan rekomendasi pertanyaan"
              className={`w-9 h-9 rounded-xl border border-[#dce8de] bg-[#f7fbf5] text-[#3d6d51] flex items-center justify-center shrink-0 transition-transform cursor-pointer ${
                showSuggestions ? "rotate-180" : ""
              }`}
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ketik pertanyaan di sini..."
              className="flex-1 min-w-0 border border-[#dce8de] rounded-xl px-3 py-2 text-xs text-[#022f3a] focus:outline-none focus:ring-2 focus:ring-[#7ed957]"
            />
            <button
              type="submit"
              aria-label="Kirim pesan"
              className="w-9 h-9 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] flex items-center justify-center shrink-0 transition-colors shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4 stroke-[2]" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
