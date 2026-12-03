import { PulsaOperatorCode } from "../types";

export const OPERATOR_PREFIX_MAP: Record<PulsaOperatorCode, string[]> = {
  TELKOMSEL: [
    "0811",
    "0812",
    "0813",
    "0821",
    "0822",
    "0823",
    "0851",
    "0852",
    "0853",
    "0854",
  ],
  XL: ["0817", "0818", "0819", "0859", "0877", "0878", "0879"],
  AXIS: [
    "0831",
    "0832",
    "0833",
    "0834",
    "0835",
    "0836",
    "0837",
    "0838",
    "0839",
  ],
  INDOSAT: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"],
  TRI: ["0894", "0895", "0896", "0897", "0898", "0899"],
  SMARTFREN: [
    "0881",
    "0882",
    "0883",
    "0884",
    "0885",
    "0886",
    "0887",
    "0888",
    "0889",
  ],
};

export function extractDigits(value: string): string {
  return String(value || "").replace(/\D/g, "");
}

/**
 * Normalisasi seluruh format nomor HP Indonesia (08..., +62..., 62..., 0062..., +620..., 8...) menjadi lokal 08...
 */
export function normalizeLocalPhone(value: string): string {
  let d = extractDigits(value);
  if (d.startsWith("0062") && d.length > 4) {
    const rest = d.slice(4);
    d = rest.startsWith("0") ? rest : "0" + rest;
  } else if (d.startsWith("62") && d.length > 2) {
    const rest = d.slice(2);
    d = rest.startsWith("0") ? rest : "0" + rest;
  } else if (d.startsWith("8")) {
    d = "0" + d;
  }
  return d;
}

/**
 * Validasi nomor seluler Indonesia: 10-13 digit dengan awalan 08 setelah normalisasi
 */
export function isValidLocalPhone(value: string): boolean {
  return /^08\d{8,11}$/.test(normalizeLocalPhone(value));
}

/**
 * Format tampilan internasional +62 8xx xxxx xxxx saat input kehilangan fokus / pada receipt
 */
export function formatInternationalPhone(value: string): string {
  const local = normalizeLocalPhone(value);
  if (!local) return "";
  const body = local.startsWith("0") ? local.slice(1) : local;
  const groups = [body.slice(0, 3), body.slice(3, 7), body.slice(7)].filter(
    Boolean
  );
  return groups.length ? `+62 ${groups.join(" ")}` : "";
}

/**
 * Deteksi operator seluler berdasarkan 4 digit pertama nomor yang telah dinormalisasi
 */
export function detectOperatorByPhone(
  value: string
): PulsaOperatorCode | null {
  const normalized = normalizeLocalPhone(value);
  if (normalized.length < 4 || !normalized.startsWith("08")) return null;
  const prefix = normalized.slice(0, 4);
  for (const [code, prefixes] of Object.entries(OPERATOR_PREFIX_MAP)) {
    if (prefixes.includes(prefix)) {
      return code as PulsaOperatorCode;
    }
  }
  return null;
}

export function formatRupiah(value: number): string {
  return (
    "Rp " +
    new Intl.NumberFormat("id-ID").format(Math.max(0, Math.round(Number(value) || 0)))
  );
}
