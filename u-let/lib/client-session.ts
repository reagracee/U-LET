import { useEffect, useState } from "react";

export interface ClientSessionUser {
  userId: string;
  nama: string;
  email: string;
  nomorHp: string;
  statusKyc: boolean;
  urlFotoProfil: string | null;
}

export function readClientSession(): ClientSessionUser {
  const empty: ClientSessionUser = {
    userId: "",
    nama: "",
    email: "",
    nomorHp: "",
    statusKyc: false,
    urlFotoProfil: null,
  };

  if (typeof window === "undefined") return empty;

  try {
    const raw = localStorage.getItem("u_let_user");
    const avatar = localStorage.getItem("u_let_avatar");
    if (!raw) {
      return { ...empty, urlFotoProfil: avatar || null };
    }
    const parsed = JSON.parse(raw);
    return {
      userId: parsed.id || parsed.userId || "",
      nama: parsed.nama || parsed.namaLengkap || "",
      email: parsed.email || "",
      nomorHp: parsed.nomor_hp || parsed.nomorHp || "",
      statusKyc: Boolean(
        parsed.status_kyc === true ||
          parsed.statusKyc === true ||
          parsed.statusKyc === "VERIFIED"
      ),
      urlFotoProfil: parsed.urlFotoProfil || parsed.url_foto_profil || avatar || null,
    };
  } catch {
    return empty;
  }
}

export function syncClientSession(update: {
  id?: string;
  nama?: string | null;
  email?: string | null;
  nomorHp?: string | null;
  statusKyc?: boolean;
  limitTransaksi?: number;
  urlFotoProfil?: string | null;
}) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem("u_let_user");
    const current = raw ? JSON.parse(raw) : {};
    const merged = {
      ...current,
      ...(update.id ? { id: update.id } : {}),
      ...(update.nama ? { nama: update.nama } : {}),
      ...(update.email !== undefined ? { email: update.email } : {}),
      ...(update.nomorHp !== undefined ? { nomor_hp: update.nomorHp } : {}),
      ...(update.statusKyc !== undefined ? { status_kyc: update.statusKyc } : {}),
      ...(update.limitTransaksi !== undefined
        ? { limit_transaksi: update.limitTransaksi }
        : {}),
      ...(update.urlFotoProfil !== undefined
        ? { urlFotoProfil: update.urlFotoProfil }
        : {}),
    };
    localStorage.setItem("u_let_user", JSON.stringify(merged));
    if (update.urlFotoProfil) {
      localStorage.setItem("u_let_avatar", update.urlFotoProfil);
    }
  } catch {
    // ignore storage errors
  }
}

export function useClientSession(): ClientSessionUser | null {
  const [session, setSession] = useState<ClientSessionUser | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSession(readClientSession());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return session;
}

export function getInitials(name?: string | null): string {
  const cleaned = String(name || "").trim();
  if (!cleaned) return "U";
  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}
