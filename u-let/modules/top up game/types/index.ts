export type GameCode =
  | "mlbb"
  | "pubgm"
  | "freefire"
  | "genshin"
  | "roblox"
  | "valorant";

export type GameAccountInputType = "NUMERIC" | "TEXT" | "SELECT";

export type GameTransactionStatus = "PENDING" | "SUCCESS" | "FAILED";
export type GameRefundStatus = "NOT_REQUIRED" | "PENDING_REFUND" | "REFUNDED";

export type GameStep =
  | "select-game"
  | "detail"
  | "funding"
  | "review"
  | "pin"
  | "result";

export interface GameBootstrapUser {
  id: string;
  name: string;
  phone: string;
  isDemo: boolean;
}

export interface GameAccountFieldOptionItem {
  id: string;
  value: string;
  label: string;
}

export interface GameAccountFieldItem {
  id: string;
  key: string;
  label: string;
  inputType: GameAccountInputType;
  placeholder: string;
  helperText: string;
  minLength?: number | null;
  maxLength?: number | null;
  validationPattern?: string | null;
  fullWidth: boolean;
  options: GameAccountFieldOptionItem[];
}

export interface GameProductItem {
  id: string;
  gameId: string;
  sku: string;
  name: string;
  detail: string;
  badgeLabel?: string | null;
  virtualCurrencyAmount: number;
  hargaJual: number;
  biayaAdmin: number;
  hargaAkhir: number;
  available: boolean;
}

export interface GameCatalogItem {
  id: string;
  code: GameCode;
  name: string;
  genre: string;
  badgeLabel: string;
  monogram: string;
  accentColor: string;
  logoUrl?: string | null;
  requiresZoneId: boolean;
  accountHint?: string | null;
  accountFields: GameAccountFieldItem[];
  products: GameProductItem[];
}

export interface GamePromoBannerItem {
  id: string;
  gameId?: string | null;
  title: string;
  subtitle?: string | null;
  tag?: string | null;
  imageUrl: string;
}

export interface GameFundingSource {
  id: string;
  name: string;
  account: string;
  balance: number;
  logoCode: string;
  connected: boolean;
}

export interface GameAccountDetailEntry {
  key: string;
  label: string;
  value: string;
}

export interface GameTransactionReceipt {
  id: string;
  referenceNumber: string;
  gameCode: GameCode;
  gameName: string;
  gameGenre: string;
  category: "Gaya Hidup & Hiburan";
  accountDetails: GameAccountDetailEntry[];
  primaryAccountId: string;
  zoneId?: string | null;
  productName: string;
  productDetail: string;
  hargaProduk: number;
  biayaAdmin: number;
  totalPayment: number;
  sourceId: string;
  sourceName: string;
  status: GameTransactionStatus;
  refundStatus: GameRefundStatus;
  refundMessage: string;
  billerReference?: string | null;
  pendingChecks: number;
  transactionAt: string;
  completedAt?: string | null;
}
