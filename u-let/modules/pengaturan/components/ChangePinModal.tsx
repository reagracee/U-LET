"use client";

import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Lock, ShieldAlert, X } from "lucide-react";
import { UletLoader } from "@/components/brand";

interface ChangePinModalProps {
  isOpen: boolean;
  isDemo: boolean;
  onClose: () => void;
  onSubmitPinChange: (payload: {
    currentPin: string;
    newPin: string;
    confirmNewPin: string;
  }) => Promise<void>;
}

export const ChangePinModal: React.FC<ChangePinModalProps> = ({
  isOpen,
  isDemo,
  onClose,
  onSubmitPinChange,
}) => {
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmNewPin, setConfirmNewPin] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const resetForm = () => {
    setCurrentPin("");
    setNewPin("");
    setConfirmNewPin("");
    setErrorMsg("");
  };

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!/^\d{6}$/.test(currentPin) || !/^\d{6}$/.test(newPin) || !/^\d{6}$/.test(confirmNewPin)) {
      setErrorMsg("Lengkapi seluruh kolom PIN 6 digit angka dengan benar.");
      return;
    }
    if (newPin === currentPin) {
      setErrorMsg("PIN Baru harus berbeda dari PIN sebelumnya.");
      return;
    }
    if (newPin !== confirmNewPin) {
      setErrorMsg("Konfirmasi PIN Baru tidak cocok.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitPinChange({ currentPin, newPin, confirmNewPin });
      resetForm();
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui PIN keamanan."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderPinField = (
    id: string,
    label: string,
    value: string,
    onChange: (val: string) => void,
    visible: boolean,
    toggleVisible: () => void,
    placeholder: string,
    autoFocus = false
  ) => (
    <div>
      <label
        htmlFor={id}
        className="block text-[12.5px] font-bold text-[#022f3a] mb-1.5"
      >
        {label}
      </label>
      <div className="relative flex items-center rounded-[12px] border border-[#d6e4d9] bg-white px-3.5 py-2.5 focus-within:border-[#009339] focus-within:ring-2 focus-within:ring-[#7ed957]/25 transition-all">
        <input
          id={id}
          type={visible ? "text" : "password"}
          inputMode="numeric"
          maxLength={6}
          autoFocus={autoFocus}
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            setErrorMsg("");
            onChange(e.target.value.replace(/\D/g, "").slice(0, 6));
          }}
          className="w-full bg-transparent text-[15px] font-bold tracking-[0.2em] text-[#022f3a] placeholder:tracking-normal placeholder:font-normal placeholder:text-[#93a7ab] focus:outline-none pr-8"
        />
        <button
          type="button"
          onClick={toggleVisible}
          aria-label={visible ? `Sembunyikan ${label}` : `Tampilkan ${label}`}
          className="text-[#6d8387] hover:text-[#022f3a] cursor-pointer"
        >
          {visible ? (
            <EyeOff className="w-4 h-4" />
          ) : (
            <Eye className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="changePinTitle"
      onClick={handleClose}
    >
      <section
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-[24px] bg-white border border-[#dce8de] shadow-[0_24px_60px_rgba(2,47,58,0.24)] overflow-hidden animate-fadeIn"
      >
        <header className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-[#e8f0e9]">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] shrink-0">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <span className="block text-[10px] font-extrabold tracking-[0.09em] uppercase text-[#009339]">
                KELOLA AKUN
              </span>
              <h2
                id="changePinTitle"
                className="font-heading text-[18px] font-extrabold text-[#022f3a]"
              >
                Ubah PIN Masuk
              </h2>
            </div>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleClose}
            aria-label="Tutup"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#dce8de] text-[#022f3a] hover:bg-[#f2f7f3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {renderPinField(
            "currentPinInput",
            "PIN Saat Ini",
            currentPin,
            setCurrentPin,
            showCurrent,
            () => setShowCurrent((s) => !s),
            "Masukkan 6 digit PIN saat ini",
            true
          )}

          {renderPinField(
            "newPinInput",
            "PIN Baru",
            newPin,
            setNewPin,
            showNew,
            () => setShowNew((s) => !s),
            "Masukkan 6 digit PIN baru"
          )}

          {renderPinField(
            "confirmNewPinInput",
            "Konfirmasi PIN Baru",
            confirmNewPin,
            setConfirmNewPin,
            showConfirm,
            () => setShowConfirm((s) => !s),
            "Ulangi 6 digit PIN baru"
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[12px] border border-[#f5c2c2] bg-[#fef2f2] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#b91c1c]">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isDemo && (
            <p className="text-[12px] text-[#6d8387]">
              PIN bawaan akun demo awal: <b className="text-[#022f3a]">123456</b>
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleClose}
              className="rounded-[12px] border border-[#cde0cf] bg-white hover:bg-[#f4faf3] text-[#022f3a] font-bold text-[14px] py-3 px-4 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[14px] py-3 px-4 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <UletLoader
                  variant="inline"
                  size="sm"
                  tone="on-primary"
                  label="Menyimpan..."
                />
              ) : (
                <span>Simpan</span>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
