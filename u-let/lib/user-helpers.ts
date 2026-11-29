export const DEMO_USER_EMAIL = "demo@ulet.id";
export const DEMO_USER_PHONE = "+6281291998087";

/**
 * Mengecek apakah user adalah akun demo standar prototype U-LET
 */
export function isDemoAccount(
  user?: { email?: string | null; nomor_hp?: string | null } | null
): boolean {
  if (!user) return false;
  const email = (user.email || "").toLowerCase().trim();
  const phone = (user.nomor_hp || "").replace(/\D/g, "");
  return (
    email === "demo@ulet.id" ||
    email === "demo@u-let.id" ||
    phone === "6281291998087" ||
    phone === "081291998087"
  );
}

/**
 * Normalisasi nomor HP Indonesia ke format internasional +62...
 */
export function normalizeToPlus62(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("62")) return `+${digits}`;
  if (digits.startsWith("0")) return `+62${digits.slice(1)}`;
  return `+62${digits}`;
}

/**
 * Normalisasi nomor HP Indonesia ke format lokal 08... (10-13 digit)
 */
export function toLocalPhoneDigits(phone?: string | null): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("62")) return `0${digits.slice(2)}`;
  if (digits.startsWith("0")) return digits;
  return `0${digits}`;
}

/**
 * Mengembalikan variasi nomor HP Indonesia untuk pencarian di database (+62, 0, 62, raw)
 */
export function getPhoneLookupVariants(phone: string): string[] {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return [phone.trim()];
  const withoutPrefix = digits.startsWith("62")
    ? digits.slice(2)
    : digits.startsWith("0")
    ? digits.slice(1)
    : digits;

  return Array.from(
    new Set([
      phone.trim(),
      `+62${withoutPrefix}`,
      `62${withoutPrefix}`,
      `0${withoutPrefix}`,
      withoutPrefix,
    ])
  );
}

/**
 * Format masking nomor telepon/rekening: •••• 8087
 */
export function maskAccountNumber(num?: string | null): string {
  if (!num) return "•••• 0000";
  const digits = num.replace(/\D/g, "");
  if (digits.length < 4) return num;
  return `•••• ${digits.slice(-4)}`;
}
