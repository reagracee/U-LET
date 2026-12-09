import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import {
  isDemoAccount,
  maskAccountNumber,
  toLocalPhoneDigits,
} from "@/lib/user-helpers";

export interface UnifiedExternalConnection {
  connectionId: string;
  providerId: string;
  id: string;
  logoCode: string;
  name: string;
  kind: "E-Wallet" | "Bank";
  account: string;
  rawAccount: string;
  balance: number;
  syncedAt: string;
  connectedAt: string;
}

const DEFAULT_DEMO_CONNECTIONS = [
  { kode: "GOPAY", nama: "GoPay", kategori: "E-WALLET", balance: 420500 },
  { kode: "OVO", nama: "OVO", kategori: "E-WALLET", balance: 255000 },
  { kode: "DANA", nama: "DANA", kategori: "E-WALLET", balance: 625000 },
  { kode: "SHOPEEPAY", nama: "ShopeePay", kategori: "E-WALLET", balance: 149500 },
];

export function expandProviderAliases(sourceId: string, sourceName?: string): string[] {
  const cleanId = sourceId.trim().toLowerCase();
  const aliases = new Set<string>([
    sourceId.trim(),
    cleanId,
    sourceId.trim().toUpperCase(),
  ]);
  if (sourceName) {
    aliases.add(sourceName.trim());
    aliases.add(sourceName.trim().toUpperCase());
    aliases.add(sourceName.trim().toLowerCase());
  }
  if (cleanId === "shopee" || cleanId === "shopeepay") {
    aliases.add("shopee");
    aliases.add("SHOPEE");
    aliases.add("shopeepay");
    aliases.add("SHOPEEPAY");
    aliases.add("ShopeePay");
  }
  return Array.from(aliases).filter(Boolean);
}

export async function resolveActiveUser(userId?: string) {
  if (userId && userId !== "user-demo-id" && userId !== "demo-user-id" && userId !== "usr_demo_01") {
    const found = await prisma.user.findUnique({ where: { id: userId } });
    if (found) return found;
  }

  let user = await prisma.user.findFirst({
    where: {
      OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
    },
  });

  if (!user) {
    user = await prisma.user.findFirst({ orderBy: { waktu_daftar: "desc" } });
  }

  if (!user) {
    const hashedPin = await bcrypt.hash("123456", 10);
    user = await prisma.user.create({
      data: {
        nama: "Faza Aghniya Nafisah",
        nomor_hp: "+6281291998087",
        email: "demo@ulet.id",
        pin_hash: hashedPin,
        status_verifikasi: true,
        status_kyc: false,
        limit_transaksi: 2000000,
      },
    });
  }

  return user;
}

export async function ensureUserWalletsAndDemoConnections(user: {
  id: string;
  email?: string | null;
  nomor_hp?: string | null;
}) {
  const isDemo = isDemoAccount(user);
  const localPhone = toLocalPhoneDigits(user.nomor_hp) || "081291998087";

  let internalWallet = await prisma.uletInternalWallet.findUnique({
    where: { userId: user.id },
  });

  if (!internalWallet) {
    internalWallet = await prisma.uletInternalWallet.create({
      data: {
        userId: user.id,
        saldo_aktif: isDemo ? 350000 : 0,
      },
    });
  }

  // Hanya seed akun demo jika user belum pernah memiliki baris koneksi sama sekali,
  // sehingga e-wallet yang sudah diputus user di Akun Tertaut tetap menghilang di semua modul.
  if (isDemo) {
    const totalConnCount = await prisma.userEwalletConnection.count({
      where: { userId: user.id },
    });

    if (totalConnCount === 0) {
      for (const item of DEFAULT_DEMO_CONNECTIONS) {
        let prov = await prisma.supportedEwalletProvider.findFirst({
          where: {
            OR: [
              { kode_provider: item.kode },
              ...(item.kode === "SHOPEEPAY" ? [{ kode_provider: "SHOPEE" }] : []),
              { nama_provider: item.nama },
            ],
          },
        });
        if (!prov) {
          prov = await prisma.supportedEwalletProvider.create({
            data: {
              kode_provider: item.kode,
              nama_provider: item.nama,
              kategori: item.kategori,
              status_layanan_aktif: true,
            },
          });
        }
        const tokenHash = await bcrypt.hash(`TOKEN_${item.kode}_${user.id}`, 6);
        await prisma.userEwalletConnection.create({
          data: {
            userId: user.id,
            providerId: prov.id,
            nomor_akun_ewallet: localPhone,
            saldo_terkini: item.balance,
            status_koneksi: "CONNECTED",
            access_token_encrypted: tokenHash,
          },
        });
      }
    }
  }

  const [dbConnections, settingsHub] = await Promise.all([
    prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: { provider: true },
      orderBy: { waktu_terhubung: "asc" },
    }),
    prisma.userSettingsNavigationHub.findUnique({
      where: { userId: user.id },
      include: {
        priorities: { orderBy: { urutan_prioritas: "asc" } },
      },
    }),
  ]);

  const rawConnections: UnifiedExternalConnection[] = dbConnections.map((conn) => {
    const codeUpper = conn.provider.kode_provider.toUpperCase();
    const normalizedId =
      codeUpper === "SHOPEEPAY" ? "shopee" : conn.provider.kode_provider.toLowerCase();
    const isBank = conn.provider.kategori === "BANK";
    const effectiveNumber =
      !isBank && user.nomor_hp && conn.nomor_akun_ewallet.startsWith("08123456")
        ? localPhone
        : conn.nomor_akun_ewallet;

    return {
      connectionId: conn.id,
      providerId: conn.provider.id,
      id: normalizedId,
      logoCode: codeUpper,
      name: conn.provider.nama_provider,
      kind: isBank ? "Bank" : "E-Wallet",
      account: maskAccountNumber(effectiveNumber),
      rawAccount: effectiveNumber,
      balance: Math.round(conn.saldo_terkini),
      syncedAt: conn.waktu_sinkronisasi_terakhir.toISOString(),
      connectedAt: conn.waktu_terhubung.toISOString(),
    };
  });

  const savedOrderMap = new Map<string, number>();
  if (settingsHub?.priorities?.length) {
    settingsHub.priorities.forEach((p, idx) => {
      savedOrderMap.set(p.source_id.toLowerCase(), idx);
    });
  }

  const connections = [...rawConnections].sort((a, b) => {
    const aRank = savedOrderMap.has(a.id.toLowerCase())
      ? savedOrderMap.get(a.id.toLowerCase())!
      : Number.MAX_SAFE_INTEGER;
    const bRank = savedOrderMap.has(b.id.toLowerCase())
      ? savedOrderMap.get(b.id.toLowerCase())!
      : Number.MAX_SAFE_INTEGER;
    return aRank - bRank;
  });

  return {
    isDemo,
    localPhone,
    internalWallet,
    connections,
  };
}

export async function getUnifiedFundingSources(userId?: string) {
  const user = await resolveActiveUser(userId);
  const { isDemo, localPhone, internalWallet, connections } =
    await ensureUserWalletsAndDemoConnections(user);

  return {
    user,
    isDemo,
    localPhone,
    internalWallet,
    connections,
  };
}

export async function findConnectedEwalletInTx(
  tx: Prisma.TransactionClient,
  userId: string,
  sourceId: string,
  sourceName?: string
) {
  const aliases = expandProviderAliases(sourceId, sourceName);
  return tx.userEwalletConnection.findFirst({
    where: {
      userId,
      status_koneksi: "CONNECTED",
      OR: [
        { id: sourceId },
        {
          provider: {
            OR: aliases.flatMap((alias) => [
              { kode_provider: { equals: alias, mode: "insensitive" } },
              { nama_provider: { equals: alias, mode: "insensitive" } },
            ]),
          },
        },
      ],
    },
    include: { provider: true },
  });
}

export async function debitFundingSourceInTx(
  tx: Prisma.TransactionClient,
  userId: string,
  sourceId: string,
  sourceName: string,
  amount: number,
  now: Date
) {
  const cleanAmount = Math.round(amount);
  const isUlet =
    sourceId.trim().toLowerCase() === "ulet" ||
    sourceName.trim().toUpperCase() === "U-LET";

  if (isUlet) {
    const wallet = await tx.uletInternalWallet.findUnique({ where: { userId } });
    if (!wallet || wallet.saldo_aktif < cleanAmount) {
      throw new Error("Saldo U-LET tidak mencukupi.");
    }
    await tx.uletInternalWallet.update({
      where: { userId },
      data: {
        saldo_aktif: Math.round(wallet.saldo_aktif - cleanAmount),
        waktu_diperbarui: now,
      },
    });
    return { kind: "ULET" as const, deductedFrom: "U-LET" };
  }

  const conn = await findConnectedEwalletInTx(tx, userId, sourceId, sourceName);
  if (!conn) {
    throw new Error(`Sumber dana ${sourceName} sudah tidak tertaut di akun Anda.`);
  }
  if (conn.saldo_terkini < cleanAmount) {
    throw new Error(`Saldo ${conn.provider.nama_provider} tidak mencukupi.`);
  }

  await tx.userEwalletConnection.update({
    where: { id: conn.id },
    data: {
      saldo_terkini: Math.round(conn.saldo_terkini - cleanAmount),
      waktu_sinkronisasi_terakhir: now,
    },
  });

  return { kind: "EXTERNAL" as const, deductedFrom: conn.provider.nama_provider };
}

export async function refundFundingSourceInTx(
  tx: Prisma.TransactionClient,
  userId: string,
  sourceId: string,
  sourceName: string,
  amount: number,
  now: Date
) {
  const cleanAmount = Math.round(amount);
  const isUlet =
    sourceId.trim().toLowerCase() === "ulet" ||
    sourceName.trim().toUpperCase() === "U-LET";

  if (isUlet) {
    await tx.uletInternalWallet.updateMany({
      where: { userId },
      data: { saldo_aktif: { increment: cleanAmount }, waktu_diperbarui: now },
    });
    return;
  }

  const conn = await findConnectedEwalletInTx(tx, userId, sourceId, sourceName);
  if (conn) {
    await tx.userEwalletConnection.update({
      where: { id: conn.id },
      data: {
        saldo_terkini: { increment: cleanAmount },
        waktu_sinkronisasi_terakhir: now,
      },
    });
  }
}

export async function syncUserAggregatedBalance(userId: string) {
  const [internalWallet, connections] = await Promise.all([
    prisma.uletInternalWallet.findUnique({ where: { userId } }),
    prisma.userEwalletConnection.findMany({
      where: { userId, status_koneksi: "CONNECTED" },
    }),
  ]);

  const externalTotal = connections.reduce((acc, curr) => acc + curr.saldo_terkini, 0);
  const total = Math.round((internalWallet?.saldo_aktif || 0) + externalTotal);

  const updated = await prisma.userDashboardSetting.upsert({
    where: { userId },
    update: {
      total_saldo_agregasi: total,
      waktu_sinkronisasi_terakhir: new Date(),
    },
    create: {
      userId,
      total_saldo_agregasi: total,
      mode_privasi_saldo: false,
      waktu_sinkronisasi_terakhir: new Date(),
    },
  });

  return {
    success: true,
    totalSaldoAgregasi: updated.total_saldo_agregasi,
    waktuSinkronisasiTerakhir: updated.waktu_sinkronisasi_terakhir.toISOString(),
  };
}
