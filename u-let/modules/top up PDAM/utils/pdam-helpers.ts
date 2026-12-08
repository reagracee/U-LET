export function formatPdamRupiah(amount: number): string {
  const clean = Math.max(0, Math.round(Number(amount) || 0));
  return "Rp" + new Intl.NumberFormat("id-ID").format(clean);
}

export function formatPdamWibDateTime(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "-";
  return (
    new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(d) + " WIB"
  );
}

export function normalizeProvinceQuery(value: string): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID")
    .trim();
}

export function extractLast10PhoneDigits(phone?: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.slice(-10);
}

export function formatPhonePlus62Display(phone?: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "+62 812 9199 8087";
  const core = digits.startsWith("62")
    ? digits.slice(2)
    : digits.startsWith("0")
    ? digits.slice(1)
    : digits;
  const p1 = core.slice(0, 3);
  const p2 = core.slice(3, 7);
  const p3 = core.slice(7);
  return ["+62", p1, p2, p3].filter(Boolean).join(" ");
}
