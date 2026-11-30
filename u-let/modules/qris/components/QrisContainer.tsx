"use client";

import React, { useState, useEffect } from "react";
import { QrisHeader } from "./QrisHeader";
import { QrisScannerView } from "./QrisScannerView";
import { QrisPromoHubModal } from "./QrisPromoHubModal";
import { QrisPaymentModal } from "./QrisPaymentModal";
import {
  QrisFundingSource,
  QrisMerchantPayload,
  QrisPromoItem,
} from "../types";

export function QrisContainer() {
  const [fundingSources, setFundingSources] = useState<QrisFundingSource[]>([]);
  const [promos, setPromos] = useState<QrisPromoItem[]>([]);
  const [activeMerchant, setActiveMerchant] =
    useState<QrisMerchantPayload | null>(null);

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isPromoHubOpen, setIsPromoHubOpen] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [userName, setUserName] = useState<string>("Pengguna U-LET");

  // Fetch funding sources and active promos on mount
  const loadQrisData = async () => {
    try {
      setIsLoadingData(true);
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("u_let_user");
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (parsed.nama) setUserName(parsed.nama);
          } catch (e) {
            console.warn("Gagal parse u_let_user:", e);
          }
        }
      }
      const res = await fetch("/api/qris");
      const json = await res.json();
      if (json.success) {
        setFundingSources(json.data.fundingSources || []);
        setPromos(json.data.promos || []);
      }
    } catch (err) {
      console.error("Gagal memuat data QRIS:", err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    loadQrisData();
  }, []);

  // When a QR is scanned (Demo or file or camera)
  const handleScanComplete = (payload: QrisMerchantPayload) => {
    setActiveMerchant(payload);
    setIsPaymentModalOpen(true);
  };

  const handleClosePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setActiveMerchant(null);
  };

  return (
    <div className="min-h-screen bg-[#eff6ed] text-[#022f3a]">
      {/* HEADER QRIS */}
      <QrisHeader userName={userName} />

      {/* CONTENT AREA: SCANNER */}
      <main className="pb-16">
        <QrisScannerView
          onScanComplete={handleScanComplete}
          onOpenPromoHub={() => setIsPromoHubOpen(true)}
          activePromoCount={promos.length}
        />
      </main>

      {/* MODAL 1: PROMO HUB */}
      <QrisPromoHubModal
        isOpen={isPromoHubOpen}
        onClose={() => setIsPromoHubOpen(false)}
        promos={promos}
      />

      {/* MODAL 2: PEMBAYARAN QRIS MULTI-STEP */}
      <QrisPaymentModal
        isOpen={isPaymentModalOpen}
        merchant={activeMerchant}
        fundingSources={fundingSources}
        activePromos={promos}
        onClose={handleClosePaymentModal}
        onOpenPromoHub={() => setIsPromoHubOpen(true)}
        onSuccess={() => {
          // Refresh sources in background to sync deducted balances
          loadQrisData();
        }}
      />
    </div>
  );
}
