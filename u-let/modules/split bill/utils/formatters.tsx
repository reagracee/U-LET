import React from "react";
import { SplitBillItem, SplitBillMemberItem, SplitBillSourceId } from "../types";

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.round(value || 0));
}

export function formatPhoneDisplay(phone?: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "-";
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

export function formatMaskedPhoneDisplay(
  phone?: string | null,
  visibleDigits = 4
): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "-";
  if (digits.length <= visibleDigits) return digits;
  return `•••• ${digits.slice(-visibleDigits)}`;
}

export function formatDateLabel(value?: string | null, withTime = false): string {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  if (!withTime) {
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
  }
  return (
    d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    }) +
    ", " +
    d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Jakarta",
    }) +
    " WIB"
  );
}

export function getInitials(name?: string | null): string {
  return (
    String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

export function computeEqualShares(total: number, count: number): number[] {
  const safeCount = Math.max(1, count);
  const safeTotal = Math.max(0, Math.floor(total));
  const base = Math.floor(safeTotal / safeCount);
  const remainder = safeTotal - base * safeCount;
  return Array.from({ length: safeCount }, (_, idx) => base + (idx < remainder ? 1 : 0));
}

export function getCurrentMember(
  bill: SplitBillItem | null,
  currentUserId: string
): SplitBillMemberItem | null {
  if (!bill) return null;
  return bill.members.find((m) => m.userId === currentUserId) || null;
}

export function isCreatorOfBill(
  bill: SplitBillItem | null,
  currentUserId: string
): boolean {
  return !!bill && bill.creator.id === currentUserId;
}

export function isPayableByUser(
  bill: SplitBillItem | null,
  currentUserId: string
): boolean {
  const member = getCurrentMember(bill, currentUserId);
  return (
    !!bill &&
    bill.status === "ACTIVE" &&
    !isCreatorOfBill(bill, currentUserId) &&
    !!member &&
    !member.paid &&
    !member.refunded
  );
}

export function getBillProgress(bill: SplitBillItem) {
  const externals = bill.members.filter((m) => m.userId !== bill.creator.id);
  const paid = externals.filter((m) => m.paid && !m.refunded).length;
  const total = externals.length;
  const pct = total > 0 ? Math.round((paid / total) * 100) : 0;
  return { paid, total, pct };
}

export function getReceivedTotal(bill: SplitBillItem): number {
  return bill.members
    .filter((m) => m.userId !== bill.creator.id && m.paid && !m.refunded)
    .reduce((sum, m) => sum + m.share, 0);
}

export function allExternalMembersPaid(bill: SplitBillItem): boolean {
  const externals = bill.members.filter((m) => m.userId !== bill.creator.id);
  return externals.length > 0 && externals.every((m) => m.paid && !m.refunded);
}

export function getBillStatusBadge(
  bill: SplitBillItem,
  context: "created" | "received",
  currentUserId: string
): { label: string; tone: "active" | "settled" | "cancelled" } {
  const own = getCurrentMember(bill, currentUserId);
  if (bill.status === "CANCELLED") {
    return { label: "Dibatalkan", tone: "cancelled" };
  }
  if (context === "received" && own?.refunded) {
    return { label: "Dana dikembalikan", tone: "cancelled" };
  }
  if (context === "received" && own?.paid) {
    return { label: "Sudah dibayar", tone: "settled" };
  }
  if (bill.status === "SETTLED") {
    return { label: "Selesai", tone: "settled" };
  }
  return { label: "Berlangsung", tone: "active" };
}

export const SourceLogoTile: React.FC<{ sourceId: SplitBillSourceId | string }> = ({
  sourceId,
}) => {
  switch (sourceId) {
    case "ulet":
      return (
        <div className="w-10 h-10 rounded-xl bg-[#009339] text-white flex items-center justify-center font-heading font-extrabold text-xs shrink-0 shadow-sm">
          U
        </div>
      );
    case "gopay":
      return (
        <div className="w-10 h-10 rounded-xl bg-[#00AED6] text-white flex items-center justify-center font-heading font-extrabold text-[11px] shrink-0 shadow-sm">
          GP
        </div>
      );
    case "ovo":
      return (
        <div className="w-10 h-10 rounded-xl bg-[#4C3494] text-white flex items-center justify-center font-heading font-extrabold text-[11px] shrink-0 shadow-sm">
          OVO
        </div>
      );
    case "dana":
      return (
        <div className="w-10 h-10 rounded-xl bg-[#118EEA] text-white flex items-center justify-center font-heading font-extrabold text-[10px] shrink-0 shadow-sm">
          DANA
        </div>
      );
    case "shopee":
      return (
        <div className="w-10 h-10 rounded-xl bg-[#EE4D2D] text-white flex items-center justify-center font-heading font-extrabold text-[11px] shrink-0 shadow-sm">
          SPay
        </div>
      );
    default:
      return (
        <div className="w-10 h-10 rounded-xl bg-[#eef4ef] text-[#022f3a] flex items-center justify-center font-heading font-extrabold text-xs shrink-0">
          Rp
        </div>
      );
  }
};
