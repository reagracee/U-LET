export interface QrisHeaderUser {
  id: string;
  nama: string;
  email?: string | null;
  statusKyc: boolean;
  urlFotoProfil?: string | null;
}

export interface QrisMerchantPayload {
  merchantName: string;
  nmid: string;
  acquirer: string;
  city: string;
  billAmount: number;
  hasEmbeddedAmount?: boolean;
  rawPayload?: string;
  metodePemindaian?: "LIVE_CAMERA" | "GALLERY_UPLOAD" | "DEMO_SCAN";
}

export interface QrisFundingSource {
  id: string; // connection id or "source-ulet-internal"
  providerCode: string; // ULET, GOPAY, OVO, DANA, SHOPEEPAY, BCA, ...
  providerName: string;
  accountNumber: string;
  balance: number;
  promoApplicable?: {
    id: string;
    kodePromo: string;
    judulPromo: string;
    nominalPotongan: number;
    minimumTransaksi: number;
    promoType?: "PERCENT" | "FIXED";
    promoRate?: number;
  } | null;
}

export interface QrisWalletAllocationInput {
  connectionId?: string | null;
  providerName: string;
  nominalAlokasi: number;
  promoId?: string | null;
  nominalPotonganPromo?: number;
}

export interface QrisPromoItem {
  id: string;
  kodePromo: string;
  namaProvider: string;
  judulPromo: string;
  deskripsiSyarat: string;
  nominalPotongan: number;
  minimumTransaksi: number;
  promoType: "PERCENT" | "FIXED";
  promoRate?: number;
  expiryText?: string;
  statusAktif: boolean;
  waktuBerlakuMulai: string;
  waktuBerlakuSelesai: string;
}

export interface QrisBudgetCategoryHint {
  namaKategori: string;
  nominalAlokasi: number;
  nominalTerpakai: number;
  sisaKategori: number;
  persentasePenggunaan: number;
}

export interface QrisBudgetSnapshot {
  periodeLabel: string;
  year: number;
  month: number;
  categories: QrisBudgetCategoryHint[];
}

export interface QrisTransactionResult {
  transactionId: string;
  kodeTransaksiUnik: string;
  statusSettlementSnap: "SETTLED" | "ROLLED_BACK" | "FAILED";
  namaMerchant: string;
  nmidMerchant: string;
  kotaMerchant?: string | null;
  kategoriTransaksi: string;
  totalTagihan: number;
  totalDiskonPromo: number;
  totalBayarAkhir: number;
  modeAlokasi: "SMART_AUTO_SPLIT" | "CUSTOM_MANUAL";
  allocations: {
    id: string;
    providerName: string;
    nominalAlokasi: number;
    nominalPotonganPromo: number;
    statusDebitProvider: string;
    referensiSnapProvider: string;
  }[];
  waktuTransaksi: string;
  catatanKegagalan?: string | null;
  budgetUpdated?: {
    periodeLabel: string;
    year: number;
    month: number;
    kategori: string;
    persentaseBaru: number;
    sisaKategoriBaru: number;
  } | null;
}

export const QRIS_CATEGORIES = [
  "Kebutuhan Pokok",
  "Tagihan",
  "Kesehatan",
  "Perawatan Diri",
  "Transportasi",
  "Gaya Hidup & Hiburan",
  "Kewajiban Finansial",
  "Sosial & Keluarga",
  "Lainnya",
] as const;

export type QrisCategoryType = (typeof QRIS_CATEGORIES)[number];
