import {
  WithdrawMethodCode,
  WithdrawRefundStatus,
  WithdrawTransactionStatus,
} from "../types";

export const WITHDRAW_QUICK_AMOUNTS = [100000, 200000, 500000, 1000000] as const;

export const WITHDRAW_EXPIRY_MS = 60 * 60 * 1000; // 1 jam sesuai BR-04

export function formatWithdrawRupiah(value: number): string {
  return (
    "Rp " +
    new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(
      Math.max(0, Math.round(Number(value) || 0))
    )
  );
}

export function formatWithdrawNumber(value: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(
    Math.max(0, Math.round(Number(value) || 0))
  );
}

export function formatWithdrawWibDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB"
  );
}

export function formatWithdrawCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((val) => String(val).padStart(2, "0"))
    .join(":");
}

export function getWithdrawStatusBadge(
  status: WithdrawTransactionStatus,
  refundStatus: WithdrawRefundStatus
): {
  label: string;
  tone: "pending" | "success" | "expired" | "refunded" | "failed";
} {
  if (status === "SUCCESS") {
    return { label: "Success", tone: "success" };
  }
  if (status === "PENDING") {
    return { label: "Pending", tone: "pending" };
  }
  if (status === "FAILED") {
    return { label: "Gagal", tone: "failed" };
  }
  if (refundStatus === "PENDING_REFUND") {
    return { label: "Refund diproses", tone: "pending" };
  }
  if (refundStatus === "REFUNDED" || status === "CANCELLED") {
    return { label: "Refunded", tone: "refunded" };
  }
  return { label: "Expired", tone: "expired" };
}

export function getWithdrawInstructions(
  methodCode: WithdrawMethodCode,
  methodName: string
): string[] {
  if (methodCode === "ATM_BANK") {
    return [
      "Datangi ATM bank mitra yang mendukung tarik tunai tanpa kartu.",
      "Pilih menu Tarik Tunai Tanpa Kartu pada layar ATM.",
      "Masukkan kode penarikan dan ikuti instruksi pada ATM.",
    ];
  }
  return [
    `Datangi gerai ${methodName}.`,
    "Tunjukkan barcode kepada kasir untuk dipindai.",
    "Sebutkan kode transaksi apabila kasir memerlukannya.",
  ];
}

// Code 128B patterns (matching MU 23_Withdraw.html lines 1078-1080)
const CODE128_PATTERNS: readonly string[] = [
  "11011001100", "11001101100", "11001100110", "10010011000", "10010001100",
  "10001001100", "10011001000", "10011000100", "10001100100", "11001001000",
  "11001000100", "11000100100", "10110011100", "10011011100", "10011001110",
  "10111001100", "10011101100", "10011100110", "11001110010", "11001011100",
  "11001001110", "11011100100", "11001110100", "11101101110", "11101001100",
  "11100101100", "11100100110", "11101100100", "11100110100", "11100110010",
  "11011011000", "11011000110", "11000110110", "10100011000", "10001011000",
  "10001000110", "10110001000", "10001101000", "10001100010", "11010001000",
  "11000101000", "11000100010", "10110111000", "10110001110", "10001101110",
  "10111011000", "10111000110", "10001110110", "11101110110", "11010001110",
  "11000101110", "11011101000", "11011100010", "11011101110", "11101011000",
  "11101000110", "11100010110", "11101101000", "11101100010", "11100011010",
  "11101111010", "11001000010", "11110001010", "10100110000", "10100001100",
  "10010110000", "10010000110", "10000101100", "10000100110", "10110010000",
  "10110000100", "10011010000", "10011000010", "10000110100", "10000110010",
  "11000010010", "11001010000", "11110111010", "11000010100", "10001111010",
  "10100111100", "10010111100", "10010011110", "10111100100", "10011110100",
  "10011110010", "11110100100", "11110010100", "11110010010", "11011011110",
  "11011110110", "11110110110", "10101111000", "10100011110", "10001011110",
  "10111101000", "10111100010", "11110101000", "11110100010", "10111011110",
  "10111101110", "11101011110", "11110101110", "11010000100", "11010010000",
  "11010011100", "11000111010", "11",
];

export interface Code128Geometry {
  viewBoxWidth: number;
  viewBoxHeight: number;
  bars: Array<{ x: number; width: number }>;
}

export function buildCode128Geometry(data: string): Code128Geometry | null {
  const chars = Array.from(String(data || ""));
  if (chars.length === 0) return null;
  const values = chars.map((ch) => ch.charCodeAt(0) - 32);
  if (values.some((v) => v < 0 || v > 95)) return null;

  const checksum =
    (104 + values.reduce((sum, v, idx) => sum + v * (idx + 1), 0)) % 103;
  const bits = [
    CODE128_PATTERNS[104],
    ...values.map((v) => CODE128_PATTERNS[v]),
    CODE128_PATTERNS[checksum],
    CODE128_PATTERNS[106],
  ].join("");

  const quiet = 12;
  const bars: Array<{ x: number; width: number }> = [];
  let i = 0;
  while (i < bits.length) {
    if (bits[i] === "1") {
      let j = i + 1;
      while (j < bits.length && bits[j] === "1") {
        j++;
      }
      bars.push({ x: quiet + i, width: j - i });
      i = j;
    } else {
      i++;
    }
  }

  return {
    viewBoxWidth: bits.length + quiet * 2,
    viewBoxHeight: 72,
    bars,
  };
}
