"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, Plus } from "lucide-react";
import {
  BillingCycleLabel,
  ReminderFrequency,
  ReminderLeadDay,
  SubscriptionItem,
} from "../types";
import {
  BILLING_CYCLES,
  PAYMENT_SOURCES,
  SubscriptionPayloadInput,
  subscriptionPayloadSchema,
} from "../schemas/subscription.schema";
import {
  PRESET_COLORS,
  REMINDER_LEAD_OPTIONS,
  formatRupiah,
  formatShortDate,
  getContrastTextColor,
  normalizeHexColor,
  normalizeReminderLeads,
  parseLocalDate,
} from "../utils/subscription-helpers";
import { CustomColorPopover } from "./CustomColorPopover";

interface SubscriptionFormModalProps {
  isOpen: boolean;
  editingItem: SubscriptionItem | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: SubscriptionPayloadInput, editingId?: string) => Promise<void>;
  onRequestDelete: (id: string) => void;
}

export function SubscriptionFormModal({
  isOpen,
  editingItem,
  isSubmitting,
  onClose,
  onSubmit,
  onRequestDelete,
}: SubscriptionFormModalProps) {
  const [name, setName] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [cycle, setCycle] = useState<BillingCycleLabel>("Bulanan");
  const [source, setSource] = useState("Belum ditentukan");
  const [reminderFrequency, setReminderFrequency] =
    useState<ReminderFrequency>("custom");
  const [reminderLeads, setReminderLeads] = useState<ReminderLeadDay[]>([3]);
  const [cardColor, setCardColor] = useState("#E3404C");
  const [amountColor, setAmountColor] = useState("#FFFFFF");

  const [errors, setErrors] = useState<{
    name?: string;
    amount?: string;
    dueDate?: string;
    reminderLeads?: string;
    submit?: string;
  }>({});

  const [colorPopoverTarget, setColorPopoverTarget] = useState<
    "card" | "amount" | null
  >(null);

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingItem) {
        setName(editingItem.name);
        setAmountStr(String(editingItem.amount));
        setDueDate(editingItem.dueDate);
        setCycle(editingItem.cycle);
        setSource(editingItem.source || "Belum ditentukan");
        setReminderFrequency(editingItem.reminderFrequency);
        setReminderLeads(normalizeReminderLeads(editingItem.reminderLeads));
        setCardColor(normalizeHexColor(editingItem.color, "#E3404C"));
        setAmountColor(normalizeHexColor(editingItem.amountColor, "#FFFFFF"));
      } else {
        setName("");
        setAmountStr("");
        setDueDate("");
        setCycle("Bulanan");
        setSource("Belum ditentukan");
        setReminderFrequency("custom");
        setReminderLeads([3]);
        setCardColor("#E3404C");
        setAmountColor("#FFFFFF");
      }
      setErrors({});
      setColorPopoverTarget(null);
      setTimeout(() => nameInputRef.current?.focus(), 40);
    }
  }, [isOpen, editingItem]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !colorPopoverTarget && !isSubmitting) {
        onClose();
      }
    };
    if (isOpen) window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, colorPopoverTarget, isSubmitting, onClose]);

  if (!isOpen) return null;

  const toggleLeadDay = (lead: ReminderLeadDay) => {
    setErrors((prev) => ({ ...prev, reminderLeads: undefined }));
    setReminderLeads((prev) => {
      if (prev.includes(lead)) {
        return prev.filter((item) => item !== lead);
      }
      return [...prev, lead].sort((a, b) => b - a);
    });
  };

  const handleSave = async () => {
    const numericAmount = Number(amountStr.replace(/\D/g, "")) || 0;
    const candidate: SubscriptionPayloadInput = {
      name: name.trim(),
      amount: numericAmount,
      dueDate,
      cycle,
      source,
      reminderFrequency,
      reminderLeads,
      color: normalizeHexColor(cardColor, "#E3404C"),
      amountColor: normalizeHexColor(amountColor, "#FFFFFF"),
    };

    const parsed = subscriptionPayloadSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || "");
        if (key === "name" && !nextErrors.name)
          nextErrors.name = issue.message;
        else if (key === "amount" && !nextErrors.amount)
          nextErrors.amount = issue.message;
        else if (key === "dueDate" && !nextErrors.dueDate)
          nextErrors.dueDate = issue.message;
        else if (key === "reminderLeads" && !nextErrors.reminderLeads)
          nextErrors.reminderLeads = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      await onSubmit(parsed.data, editingItem?.id);
    } catch (err: any) {
      setErrors({
        submit: err?.message || "Gagal menyimpan catatan langganan.",
      });
    }
  };

  // Live preview computed values
  const previewCardColor = normalizeHexColor(cardColor, "#E3404C");
  const previewCardInk = getContrastTextColor(previewCardColor);
  const previewAmountColor = normalizeHexColor(amountColor, "#FFFFFF");
  const previewAmountInk = getContrastTextColor(previewAmountColor);
  const previewAmountNum = Number(amountStr.replace(/\D/g, "")) || 0;
  const previewDate = parseLocalDate(dueDate);
  const previewTagText =
    reminderFrequency === "daily"
      ? "SETIAP HARI"
      : reminderLeads.length === 1
      ? reminderLeads[0] === 0
        ? "HARI-H"
        : `H-${reminderLeads[0]}`
      : reminderLeads.length > 1
      ? `${reminderLeads.length} PENGINGAT`
      : "PILIH WAKTU";

  const renderColorRow = (
    target: "card" | "amount",
    selectedHex: string,
    onSelect: (hex: string) => void
  ) => {
    const isCustomSelected = !PRESET_COLORS.includes(
      normalizeHexColor(selectedHex)
    );

    return (
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {PRESET_COLORS.map((preset) => {
          const isSelected = normalizeHexColor(selectedHex) === preset;
          const isWhite = preset === "#FFFFFF";
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onSelect(preset)}
              aria-label={`${
                target === "card" ? "Warna kartu" : "Warna nominal dan tag"
              } ${preset}`}
              aria-pressed={isSelected}
              style={{ backgroundColor: preset }}
              className={`h-[27px] w-[27px] justify-self-center rounded-full border-2 border-white transition hover:scale-110 ${
                isSelected
                  ? "shadow-[0_0_0_2px_#009339,0_0_0_5px_rgba(0,147,57,0.12)]"
                  : isWhite
                  ? "border-[#cbd8cf] shadow-[inset_0_0_0_1px_rgba(2,47,58,0.08)]"
                  : "shadow-[0_0_0_1px_#d9e5d9]"
              }`}
            />
          );
        })}

        {/* Custom trigger selalu di posisi paling akhir */}
        <button
          type="button"
          onClick={() => setColorPopoverTarget(target)}
          aria-label="Pilih warna custom"
          aria-pressed={isCustomSelected}
          className="grid h-[27px] w-[27px] justify-self-center place-items-center rounded-full border-[1.5px] border-dashed border-[#7aa987] bg-transparent text-[#2d6940] transition hover:scale-105"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#021e24]/40 p-2.5 backdrop-blur-[3px] sm:items-center sm:p-5">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
        className="flex max-h-[92vh] w-full max-w-[720px] flex-col overflow-hidden rounded-[21px] border border-white/70 bg-[#f9fcf8] shadow-[0_28px_80px_rgba(2,31,37,0.28)]"
      >
        {/* Header Modal */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#e4ede2] bg-white px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <h2
              id="modalTitle"
              className="font-heading text-xl font-extrabold text-[#022f3a] sm:text-[22px]"
            >
              {editingItem ? "Kelola langganan" : "Tambah langganan"}
            </h2>
            <p className="mt-1 text-[11px] text-[#7b8f8c]">
              Lengkapi informasi tagihan dan pilih warna kartu langgananmu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-[11px] border border-[#e0e9df] bg-white text-[#537177] transition hover:bg-[#f0f8ed]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void handleSave();
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              (e.target as HTMLElement).tagName !== "BUTTON" &&
              (e.target as HTMLElement).tagName !== "TEXTAREA"
            ) {
              e.preventDefault();
            }
          }}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
            {/* SECTION A: PRATINJAU KARTU */}
            <div className="mb-3.5 rounded-[11px] border border-[#e0edda] bg-[#edf7e9] px-3.5 py-2.5 text-center text-[11px] font-black tracking-wider text-[#276b3b] uppercase">
              Pratinjau kartu
            </div>

            <div className="mx-auto mb-4 grid w-full max-w-[420px] grid-rows-[116px_116px] overflow-hidden rounded-[15px] border border-[#e1eae0] shadow-[0_9px_23px_rgba(2,47,58,0.09)]">
              <div
                className="relative flex flex-col justify-between p-4"
                style={{
                  backgroundColor: previewCardColor,
                  color: previewCardInk,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <strong
                    className="truncate font-heading text-base font-extrabold"
                    style={{ color: previewCardInk }}
                  >
                    {name.trim() || "Nama layanan"}
                  </strong>
                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 text-[9px] font-black"
                    style={{
                      backgroundColor: previewAmountColor,
                      color: previewAmountInk,
                    }}
                  >
                    {previewTagText}
                  </span>
                </div>
                <span
                  className="my-auto text-center font-heading text-2xl font-extrabold tabular-nums"
                  style={{ color: previewAmountColor }}
                >
                  {formatRupiah(previewAmountNum)}
                </span>
              </div>

              <div className="flex flex-col justify-between bg-white px-4 py-3">
                <div>
                  <small className="block text-[9px] text-[#8a9a96]">
                    Tanggal jatuh tempo
                  </small>
                  <strong className="mt-0.5 block text-xs font-extrabold text-[#022f3a]">
                    {previewDate ? formatShortDate(previewDate) : "Pilih tanggal"}
                  </strong>
                  <div className="mt-0.5 text-[9px] text-[#879893]">
                    {cycle} · {source}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <small className="text-[9px] text-[#8a9a96]">
                    Pengingat langganan
                  </small>
                  <span
                    className="rounded-lg px-2.5 py-1.5 text-[9px] font-black"
                    style={{
                      backgroundColor: previewCardColor,
                      color: previewCardInk,
                    }}
                  >
                    Kelola
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION B: PENGATURAN WARNA KARTU (50:50) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <section className="rounded-[13px] border border-[#e1ebe0] bg-white p-3">
                <div className="mb-2.5 text-center">
                  <strong className="block text-[11px] font-extrabold text-[#365a57]">
                    Warna kartu
                  </strong>
                </div>
                {renderColorRow("card", cardColor, setCardColor)}
              </section>

              <section className="rounded-[13px] border border-[#e1ebe0] bg-white p-3">
                <div className="mb-2.5 text-center">
                  <strong className="block text-[11px] font-extrabold text-[#365a57]">
                    Warna nominal &amp; tag
                  </strong>
                </div>
                {renderColorRow("amount", amountColor, setAmountColor)}
              </section>
            </div>

            {/* Soft Divider sesuai WF 13 & MU 13 */}
            <div
              role="separator"
              aria-orientation="horizontal"
              className="my-6 h-px w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, #dce7de 9%, #ceddd1 50%, #dce7de 91%, transparent 100%)",
              }}
            />

            {/* SECTION C: INFORMASI LANGGANAN */}
            <div className="mb-3.5 rounded-[11px] border border-[#e0edda] bg-[#edf7e9] px-3.5 py-2.5 text-center text-[11px] font-black tracking-wider text-[#276b3b] uppercase">
              Informasi langganan
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="serviceName"
                  className="mb-1.5 block text-[10px] font-extrabold text-[#49666b]"
                >
                  Nama website atau layanan
                </label>
                <input
                  ref={nameInputRef}
                  id="serviceName"
                  type="text"
                  maxLength={60}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Contoh: Netflix"
                  autoComplete="off"
                  className="h-[42px] w-full rounded-[10px] border border-[#dce7dd] bg-white px-3 text-xs font-medium text-[#022f3a] focus:border-[#7fc86a] focus:ring-2 focus:ring-[#7ed957]/20 focus:outline-none"
                />
                {errors.name && (
                  <span className="mt-1 block text-[10px] font-semibold text-[#c14d48]">
                    {errors.name}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="serviceAmount"
                  className="mb-1.5 block text-[10px] font-extrabold text-[#49666b]"
                >
                  Nominal pembayaran
                </label>
                <input
                  id="serviceAmount"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={amountStr}
                  onChange={(e) => {
                    setAmountStr(e.target.value.replace(/\D/g, ""));
                    setErrors((prev) => ({ ...prev, amount: undefined }));
                  }}
                  placeholder="186000"
                  autoComplete="off"
                  className="h-[42px] w-full rounded-[10px] border border-[#dce7dd] bg-white px-3 text-xs font-medium text-[#022f3a] focus:border-[#7fc86a] focus:ring-2 focus:ring-[#7ed957]/20 focus:outline-none"
                />
                {errors.amount && (
                  <span className="mt-1 block text-[10px] font-semibold text-[#c14d48]">
                    {errors.amount}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="dueDate"
                  className="mb-1.5 block text-[10px] font-extrabold text-[#49666b]"
                >
                  Tanggal jatuh tempo berikutnya
                </label>
                <input
                  id="dueDate"
                  type="date"
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    setErrors((prev) => ({ ...prev, dueDate: undefined }));
                  }}
                  className="h-[42px] w-full rounded-[10px] border border-[#dce7dd] bg-white px-3 text-xs font-medium text-[#022f3a] focus:border-[#7fc86a] focus:ring-2 focus:ring-[#7ed957]/20 focus:outline-none"
                />
                {errors.dueDate && (
                  <span className="mt-1 block text-[10px] font-semibold text-[#c14d48]">
                    {errors.dueDate}
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor="billingCycle"
                  className="mb-1.5 block text-[10px] font-extrabold text-[#49666b]"
                >
                  Periode tagihan
                </label>
                <select
                  id="billingCycle"
                  value={cycle}
                  onChange={(e) => setCycle(e.target.value as BillingCycleLabel)}
                  className="h-[42px] w-full rounded-[10px] border border-[#dce7dd] bg-white px-3 text-xs font-medium text-[#022f3a] focus:border-[#7fc86a] focus:ring-2 focus:ring-[#7ed957]/20 focus:outline-none"
                >
                  {BILLING_CYCLES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="paymentSource"
                  className="mb-1.5 block text-[10px] font-extrabold text-[#49666b]"
                >
                  Sumber dana (opsional)
                </label>
                <select
                  id="paymentSource"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="h-[42px] w-full rounded-[10px] border border-[#dce7dd] bg-white px-3 text-xs font-medium text-[#022f3a] focus:border-[#7fc86a] focus:ring-2 focus:ring-[#7ed957]/20 focus:outline-none"
                >
                  {PAYMENT_SOURCES.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="reminderFrequency"
                  className="mb-1.5 block text-[10px] font-extrabold text-[#49666b]"
                >
                  Frekuensi pengingat
                </label>
                <select
                  id="reminderFrequency"
                  value={reminderFrequency}
                  onChange={(e) => {
                    const nextFreq = e.target.value as ReminderFrequency;
                    setReminderFrequency(nextFreq);
                    if (nextFreq === "daily") {
                      setErrors((prev) => ({
                        ...prev,
                        reminderLeads: undefined,
                      }));
                    }
                  }}
                  className="h-[42px] w-full rounded-[10px] border border-[#dce7dd] bg-white px-3 text-xs font-medium text-[#022f3a] focus:border-[#7fc86a] focus:ring-2 focus:ring-[#7ed957]/20 focus:outline-none"
                >
                  <option value="custom">Custom</option>
                  <option value="daily">Setiap hari</option>
                </select>
              </div>

              {/* Waktu Pengingat Multi-Checkbox (disembunyikan saat "Setiap hari" dipilih) */}
              {reminderFrequency === "custom" && (
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-[10px] font-extrabold text-[#49666b]">
                    Waktu pengingat
                  </label>
                  <div
                    role="group"
                    aria-label="Pilih satu atau lebih waktu pengingat"
                    className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {REMINDER_LEAD_OPTIONS.map((opt) => {
                      const checked = reminderLeads.includes(opt.value);
                      return (
                        <label
                          key={opt.value}
                          className={`flex cursor-pointer items-center gap-2 rounded-[11px] border px-2.5 py-2.5 transition hover:-translate-y-0.5 ${
                            checked
                              ? "border-[#66b85c] bg-[#eff8eb] shadow-[inset_0_0_0_1px_rgba(0,147,57,0.12)]"
                              : "border-[#dce8de] bg-white hover:border-[#a8d49a] hover:bg-[#f8fcf5]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleLeadDay(opt.value)}
                            className="h-4 w-4 shrink-0 cursor-pointer accent-[#009339]"
                          />
                          <span className="min-w-0">
                            <strong className="block text-[11px] font-black text-[#1e6540]">
                              {opt.shortLabel}
                            </strong>
                            <small className="block text-[9px] whitespace-nowrap text-[#758b81]">
                              {opt.desc}
                            </small>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.reminderLeads && (
                    <span className="mt-1.5 block text-[10px] font-semibold text-[#c14d48]">
                      {errors.reminderLeads}
                    </span>
                  )}
                </div>
              )}

              {errors.submit && (
                <div className="rounded-xl bg-[#fff0ef] p-3 text-xs font-semibold text-[#b5423d] sm:col-span-2">
                  {errors.submit}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Modal Footer */}
          <div className="flex shrink-0 flex-col gap-2.5 border-t border-[#e5ede3] bg-white px-5 py-3.5 sm:px-6 sm:py-4">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="h-10 rounded-[10px] bg-[#eff4ed] text-xs font-black text-[#49665f] transition hover:bg-[#e5eee2] disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-10 rounded-[10px] bg-[#7ed957] text-xs font-black text-[#073d35] shadow-[0_6px_14px_rgba(126,217,87,0.22)] transition hover:brightness-95 disabled:opacity-60"
              >
                {isSubmitting
                  ? "Menyimpan..."
                  : editingItem
                  ? "Simpan perubahan"
                  : "Simpan langganan"}
              </button>
            </div>

            {editingItem && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => onRequestDelete(editingItem.id)}
                className="h-10 w-full rounded-[10px] border border-[#f0d4d1] bg-[#fff1ef] text-xs font-black text-[#b74640] transition hover:bg-[#ffe7e4] disabled:opacity-60"
              >
                Hapus reminder
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Popover Warna Custom */}
      <CustomColorPopover
        isOpen={Boolean(colorPopoverTarget)}
        initialColor={
          colorPopoverTarget === "amount" ? amountColor : cardColor
        }
        onApply={(hex) => {
          if (colorPopoverTarget === "amount") setAmountColor(hex);
          else setCardColor(hex);
        }}
        onClose={() => setColorPopoverTarget(null)}
      />
    </div>
  );
}
