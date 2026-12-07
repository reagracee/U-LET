import { PlnServiceType } from "../types";

export const PLN_ADMIN_FEE = 2500;
export const PLN_PPJ_RATE = 0.03;
export const PLN_PPN_RATE = 0.11;

export function sanitizeNumericInput(raw: string, maxLen = 12): string {
  return raw.replace(/\D/g, "").slice(0, maxLen);
}

export function sanitizeRegistrationInput(raw: string, maxLen = 32): string {
  return raw
    .replace(/[^A-Za-z0-9-]/g, "")
    .toUpperCase()
    .slice(0, maxLen);
}

/**
 * SUPPORT_PRABAYAR: token bersih = (bayar - meterai) / (1 + PPJ + PPN); kWh = token bersih / tarif
 */
export function calculateEstimatedKwh(
  nominal: number,
  ratePerKwh: number,
  ppjRate = PLN_PPJ_RATE,
  ppnRate = 0
): number {
  if (!nominal || !ratePerKwh || ratePerKwh <= 0) return 0;
  const stamp = nominal > 5000000 ? 10000 : 0;
  const paidNet = nominal - stamp;
  const tokenRupiah = paidNet / (1 + ppjRate + ppnRate);
  return Math.round((tokenRupiah / ratePerKwh) * 100) / 100;
}

export function formatKwh(kwh: number): string {
  return `${new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(kwh)} kWh`;
}

export function formatPlnMoney(amount: number): string {
  const value = Number(amount) || 0;
  return `Rp ${new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value)}`;
}

export function formatPlnRupiah(amount: number): string {
  const value = Math.round(Number(amount) || 0);
  return `Rp${new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(value)}`;
}

export function formatPlnWibDateTime(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime()) || date.getTime() === 0) {
    return "-";
  }
  const datePart = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })
    .format(date)
    .replace(".", ":");

  return `${datePart}, ${timePart} WIB`;
}

export function getPlnServiceLabel(
  serviceType: PlnServiceType
): "PLN Prabayar" | "PLN Pascabayar" | "PLN Non-Taglis" {
  if (serviceType === "TOKEN") return "PLN Prabayar";
  if (serviceType === "POSTPAID") return "PLN Pascabayar";
  return "PLN Non-Taglis";
}

export function generateStroomToken(): string {
  const groups: string[] = [];
  for (let i = 0; i < 5; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    groups.push(String(num));
  }
  return groups.join(" ");
}
