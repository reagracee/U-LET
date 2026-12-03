import { QrisFundingSource, QrisPromoItem } from "../types";

export interface SmartRecommendationPlan {
  recommendedSourceIds: string[];
  primarySourceId: string | null;
  allocations: Record<string, number>;
  promoApplied: {
    id: string;
    kodePromo: string;
    providerCode: string;
    providerName: string;
    judulPromo: string;
    nominalPotongan: number;
  } | null;
  totalDiskon: number;
  totalPayable: number;
  isMultiSplit: boolean;
  isAffordable: boolean;
  reason: string;
}

/**
 * Menghitung potongan promo secara dinamis berdasarkan tipe promo (persen atau nominal tetap).
 */
export function computePromoDiscount(
  promo: {
    judulPromo: string;
    nominalPotongan: number;
    minimumTransaksi: number;
    promoType?: "PERCENT" | "FIXED";
    promoRate?: number;
  },
  billAmount: number
): number {
  if (billAmount <= 0 || billAmount < promo.minimumTransaksi) {
    return 0;
  }

  let discount = promo.nominalPotongan;

  // Deteksi tipe persen (mis. "Cashback 10%", "Bonus koin 7%", "Cashback 6%")
  if (promo.promoType === "PERCENT" && promo.promoRate) {
    discount = Math.round(billAmount * promo.promoRate);
  } else {
    const pctMatch = promo.judulPromo.match(/(\d+(?:[.,]\d+)?)\s*%/);
    if (pctMatch) {
      const pct = parseFloat(pctMatch[1].replace(",", "."));
      if (Number.isFinite(pct) && pct > 0) {
        discount = Math.round((billAmount * pct) / 100);
      }
    }
  }

  // Pastikan nominal bayar minimal Rp 1
  return Math.max(0, Math.min(discount, Math.max(0, billAmount - 1)));
}

/**
 * Mencocokkan promo ke sumber dana secara konsisten (kode atau nama provider).
 */
export function findMatchingPromoForSource(
  source: Pick<QrisFundingSource, "providerCode" | "providerName" | "promoApplicable">,
  promos: QrisPromoItem[]
): QrisPromoItem | null {
  const sCode = source.providerCode.toUpperCase();
  const sName = source.providerName.toUpperCase();

  const found = promos.find((p) => {
    const pProv = p.namaProvider.toUpperCase();
    return (
      pProv === sCode ||
      pProv === sName ||
      sName.includes(pProv) ||
      pProv.includes(sCode)
    );
  });

  return found || null;
}

/**
 * Engine Smart Recommendation sesuai MU 8_QRIS.html:
 * 1. Memilih satu sumber dana dengan potongan promo paling besar yang memenuhi syarat minimum & saldo cukup.
 * 2. Jika tidak ada promo yang memenuhi syarat/saldo, pilih satu sumber dana dengan saldo terbesar yang mencukupi penuh.
 * 3. Jika saldo satu sumber tidak mencukupi penuh, lakukan auto-split ke kombinasi sumber dana dengan saldo terbesar.
 */
export function computeSmartRecommendation(
  billAmount: number,
  sources: QrisFundingSource[],
  promos: QrisPromoItem[] = []
): SmartRecommendationPlan {
  if (sources.length === 0 || billAmount <= 0) {
    return {
      recommendedSourceIds: [],
      primarySourceId: null,
      allocations: {},
      promoApplied: null,
      totalDiskon: 0,
      totalPayable: billAmount,
      isMultiSplit: false,
      isAffordable: false,
      reason: "Belum ada sumber dana tersedia untuk transaksi ini.",
    };
  }

  // 1. Cari sumber dana dengan promo diskon terbesar yang memenuhi ketentuan & saldo cukup
  type PromoCandidate = {
    source: QrisFundingSource;
    promoId: string;
    kodePromo: string;
    judulPromo: string;
    discount: number;
    payable: number;
  };

  const candidates: PromoCandidate[] = [];

  for (const s of sources) {
    const matchedPromo =
      findMatchingPromoForSource(s, promos) ||
      (s.promoApplicable
        ? {
            id: s.promoApplicable.id,
            kodePromo: s.promoApplicable.kodePromo,
            namaProvider: s.providerName,
            judulPromo: s.promoApplicable.judulPromo,
            deskripsiSyarat: "",
            nominalPotongan: s.promoApplicable.nominalPotongan,
            minimumTransaksi: s.promoApplicable.minimumTransaksi,
            promoType: s.promoApplicable.promoType || "FIXED",
            promoRate: s.promoApplicable.promoRate,
            statusAktif: true,
            waktuBerlakuMulai: "",
            waktuBerlakuSelesai: "",
          }
        : null);

    if (!matchedPromo) continue;

    const discount = computePromoDiscount(matchedPromo, billAmount);
    if (discount <= 0) continue;

    const payable = Math.max(1, billAmount - discount);
    if (s.balance >= payable) {
      candidates.push({
        source: s,
        promoId: matchedPromo.id,
        kodePromo: matchedPromo.kodePromo,
        judulPromo: matchedPromo.judulPromo,
        discount,
        payable,
      });
    }
  }

  candidates.sort((a, b) => {
    if (b.discount !== a.discount) return b.discount - a.discount;
    return b.source.balance - a.source.balance;
  });

  if (candidates.length > 0) {
    const winner = candidates[0];
    return {
      recommendedSourceIds: [winner.source.id],
      primarySourceId: winner.source.id,
      allocations: { [winner.source.id]: winner.payable },
      promoApplied: {
        id: winner.promoId,
        kodePromo: winner.kodePromo,
        providerCode: winner.source.providerCode,
        providerName: winner.source.providerName,
        judulPromo: winner.judulPromo,
        nominalPotongan: winner.discount,
      },
      totalDiskon: winner.discount,
      totalPayable: winner.payable,
      isMultiSplit: false,
      isAffordable: true,
      reason:
        "Smart Recommendation memilih satu sumber dana dengan potongan promo paling besar yang memenuhi ketentuan.",
    };
  }

  // 2. Fallback: pilih 1 sumber dana dengan saldo terbesar yang mencukupi tagihan penuh
  const singleAffordable = [...sources]
    .filter((s) => s.balance >= billAmount)
    .sort((a, b) => b.balance - a.balance);

  if (singleAffordable.length > 0) {
    const chosen = singleAffordable[0];
    return {
      recommendedSourceIds: [chosen.id],
      primarySourceId: chosen.id,
      allocations: { [chosen.id]: billAmount },
      promoApplied: null,
      totalDiskon: 0,
      totalPayable: billAmount,
      isMultiSplit: false,
      isAffordable: true,
      reason: `Smart Recommendation memilih ${chosen.providerName} karena saldo mencukupi penuh tanpa biaya tambahan.`,
    };
  }

  // 3. Auto-Split kombinasi beberapa sumber dana jika 1 sumber saja tidak mencukupi
  const sorted = [...sources]
    .filter((s) => s.balance > 0)
    .sort((a, b) => b.balance - a.balance);

  let remaining = billAmount;
  const splitAllocations: Record<string, number> = {};
  const splitIds: string[] = [];

  for (const s of sorted) {
    if (remaining <= 0) break;
    const take = Math.min(s.balance, remaining);
    if (take > 0) {
      splitAllocations[s.id] = take;
      splitIds.push(s.id);
      remaining -= take;
    }
  }

  const totalBalance = sorted.reduce((sum, s) => sum + s.balance, 0);

  return {
    recommendedSourceIds: splitIds,
    primarySourceId: splitIds[0] || null,
    allocations: splitAllocations,
    promoApplied: null,
    totalDiskon: 0,
    totalPayable: billAmount,
    isMultiSplit: splitIds.length > 1,
    isAffordable: remaining <= 0 && totalBalance >= billAmount,
    reason:
      remaining <= 0
        ? "Smart Recommendation membagi pembayaran ke beberapa sumber dana agar transaksi tetap terpenuhi."
        : "Total saldo seluruh sumber dana belum mencukupi nominal tagihan. Silakan lakukan Top Up saldo terlebih dahulu.",
  };
}
