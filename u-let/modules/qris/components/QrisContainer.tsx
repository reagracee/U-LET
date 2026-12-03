"use client";

import React, { useState, useEffect, useCallback } from "react";
import { QrisSidebar } from "./QrisSidebar";
import { QrisHeader } from "./QrisHeader";
import { QrisScannerView } from "./QrisScannerView";
import { QrisPaymentModal } from "./QrisPaymentModal";
import {
  QrisBudgetSnapshot,
  QrisFundingSource,
  QrisHeaderUser,
  QrisMerchantPayload,
  QrisPromoItem,
} from "../types";

export function QrisContainer() {
  const [fundingSources, setFundingSources] = useState<QrisFundingSource[]>([]);
  const [promos, setPromos] = useState<QrisPromoItem[]>([]);
  const [budgetSnapshot, setBudgetSnapshot] =
    useState<QrisBudgetSnapshot | null>(null);
  const [user, setUser] = useState<QrisHeaderUser | null>(null);

  const [scannedMerchant, setScannedMerchant] =
    useState<QrisMerchantPayload | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const fetchQrisData = useCallback(async () => {
    try {
      let storedUserId = "";
      let storedName = "";
      let storedKyc = false;
      let storedAvatar: string | null = null;

      if (typeof window !== "undefined") {
        const storedUser = localStorage.getItem("u_let_user");
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            if (parsed.id) storedUserId = parsed.id;
            if (parsed.nama) storedName = parsed.nama;
            storedKyc = Boolean(parsed.status_kyc);
          } catch {}
        }
        storedAvatar = localStorage.getItem("u_let_avatar");
      }

      if (storedName) {
        setUser((prev) => ({
          id: storedUserId || prev?.id || "",
          nama: storedName,
          statusKyc: storedKyc,
          urlFotoProfil: prev?.urlFotoProfil || storedAvatar,
        }));
      }

      const query = storedUserId
        ? `?userId=${encodeURIComponent(storedUserId)}`
        : "";
      const res = await fetch(`/api/qris${query}`);
      const json = await res.json();
      if (json.success && json.data) {
        setFundingSources(json.data.fundingSources || []);
        setPromos(json.data.promos || []);
        setBudgetSnapshot(json.data.budgetSnapshot || null);

        if (json.data.user) {
          setUser({
            id: json.data.user.id,
            nama: json.data.user.nama || storedName || "Pengguna U-LET",
            email: json.data.user.email,
            statusKyc: Boolean(json.data.user.statusKyc),
            urlFotoProfil:
              json.data.user.urlFotoProfil || storedAvatar || null,
          });
        }
      }
    } catch (err) {
      console.error("Gagal memuat data QRIS:", err);
    }
  }, []);

  useEffect(() => {
    fetchQrisData();
  }, [fetchQrisData]);

  const handleScanComplete = (merchant: QrisMerchantPayload) => {
    setScannedMerchant(merchant);
    setIsPaymentModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#eff6ed] text-[#022f3a]">
      {/* SIDEBAR U-LET (Desktop) */}
      <QrisSidebar />

      {/* MAIN AREA */}
      <div className="min-h-screen md:ml-[238px]">
        {/* HEADER QRIS */}
        <QrisHeader user={user} />

        {/* SCANNER VIEW */}
        <main className="pb-16">
          <QrisScannerView onScanComplete={handleScanComplete} />
        </main>
      </div>

      {/* MODAL PEMBAYARAN QRIS (Step 1..4) — Promo Hub hanya ada di atas Smart Recommendation */}
      <QrisPaymentModal
        isOpen={isPaymentModalOpen}
        userId={user?.id}
        merchant={scannedMerchant}
        fundingSources={fundingSources}
        activePromos={promos}
        budgetSnapshot={budgetSnapshot}
        onClose={() => setIsPaymentModalOpen(false)}
        onSuccess={fetchQrisData}
      />
    </div>
  );
}
