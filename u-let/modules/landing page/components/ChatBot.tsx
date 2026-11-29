"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, ChevronUp, Send, Bot } from "lucide-react";
import { ChatMessage, FaqItem } from "../types";

const FAQ_LIST: FaqItem[] = [
  {
    question: "Apa itu U-LET?",
    answer:
      "U-LET (Universal Wallet) adalah konsep platform money aggregator dan payment orchestrator yang menyatukan akses saldo e-wallet dan rekening bank dalam satu antarmuka terpadu.",
  },
  {
    question: "Bagaimana split payment bekerja?",
    answer:
      "Split payment memungkinkan satu transaksi dibayar dari gabungan dua atau lebih sumber dana (misal: Rp60.000 dari GoPay dan Rp40.000 dari DANA untuk total tagihan Rp100.000), dengan otorisasi eksplisit pengguna.",
  },
  {
    question: "Apakah saldo saya disimpan di U-LET?",
    answer:
      "Tidak. U-LET bukan penerbit e-wallet baru. Dana Anda tetap tersimpan aman di rekening bank atau akun e-wallet masing-masing penyedia resmi.",
  },
  {
    question: "Bagaimana cara kerja pengingat langganan?",
    answer:
      "Fitur Smart Subscription Reminder mengonsolidasikan jadwal tagihan berulang dan mengirimkan notifikasi H-7, H-3, atau H-1 agar Anda dapat menyiapkan saldo atau mengevaluasi langganan.",
  },
];

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial-bot",
      sender: "bot",
      text: "Halo! Saya asisten virtual informasi U-LET. Kamu bisa menanyakan seputar konsep money aggregator, split payment, maupun pengingat langganan digital.",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText("");

    // Cek apakah cocok dengan pertanyaan FAQ
    const matchedFaq = FAQ_LIST.find(
      (f) =>
        f.question.toLowerCase() === text.toLowerCase() ||
        text.toLowerCase().includes(f.question.toLowerCase())
    );

    setTimeout(() => {
      let botResponse = "";
      if (matchedFaq) {
        botResponse = matchedFaq.answer;
      } else {
        const lower = text.toLowerCase();
        if (lower.includes("daftar") || lower.includes("registrasi")) {
          botResponse =
            "Untuk mendaftar, silakan klik tombol 'Daftar Sekarang' atau 'Mulai Gratis' pada halaman utama untuk membuka formulir pembuatan akun.";
        } else if (lower.includes("masuk") || lower.includes("login")) {
          botResponse =
            "Anda dapat masuk dengan menekan tombol 'Masuk' di sudut kanan atas dan memasukkan email/nomor HP serta kata sandi.";
        } else if (lower.includes("creator") || lower.includes("tim")) {
          botResponse =
            "U-LET dirancang oleh Kelompok 2 Vokasi UI: Izzah Fatihah Aliyah (Scrum Master), Faza Aghniya Nafisah (System Analyst), Nisrina Ramadhani (UI/UX), Rea Grace Sianturi (Vibe Coder), dan Indah Dwi Lestari (QA/Tester).";
        } else {
          botResponse =
            "Terima kasih atas pertanyaanmu! U-LET hadir menyatukan kontrol likuiditas digitalmu. Silakan pilih salah satu pertanyaan rekomendasi di bawah untuk jawaban instan.";
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: botResponse,
        },
      ]);
    }, 450);
  };

  return (
    <>
      {/* Floating Launcher Button (WF 1_Landing Page: Icon bulat dengan logo customer service, stay at right bottom) */}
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
          className="fixed right-4 sm:right-6 bottom-24 w-[calc(100vw-32px)] sm:w-[380px] max-h-[540px] h-[calc(100vh-140px)] bg-white border border-[#dce8de] rounded-3xl shadow-2xl shadow-[#022f3a]/25 z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#063c43] to-[#087653] text-white p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 text-[#c9f6a9] flex items-center justify-center shrink-0">
              <Bot className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <strong className="block font-['Raleway'] font-extrabold text-sm truncate">
                Asisten Virtual U-LET
              </strong>
              <small className="block text-[#b9d8cd] text-[11px] truncate">
                Bantuan cepat seputar konsep &amp; layanan
              </small>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Tutup obrolan"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages container */}
          <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-[#f6faf3] to-white flex flex-col gap-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  m.sender === "bot"
                    ? "self-start bg-white border border-[#e1ebe0] text-[#526c70] rounded-tl-sm shadow-sm"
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
            <div className="p-3 bg-white border-t border-[#e7eee6] flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto">
              {FAQ_LIST.map((faq, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(faq.question)}
                  className="text-left text-[11px] font-bold text-[#376b4b] bg-[#f6fbf3] hover:bg-[#e7f5df] border border-[#cfe2c9] rounded-full px-3 py-1.5 transition-colors"
                >
                  {faq.question}
                </button>
              ))}
            </div>
          )}

          {/* Input Row with Toggle (WF 1_Landing Page: panah ke atas di sebelah kotak chat) */}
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
              className={`w-9 h-9 rounded-xl border border-[#dce8de] bg-[#f7fbf5] text-[#3d6d51] flex items-center justify-center shrink-0 transition-transform ${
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
