import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import {
  isDemoAccount,
  maskAccountNumber,
  normalizeToPlus62,
  toLocalPhoneDigits,
} from "@/lib/user-helpers";
import {
  ensureSplitBillContacts,
  seedSplitBillsForDemo,
} from "@/db/seed-split-bill";
import { DashboardService } from "@/modules/dashboard/services/dashboard.service";
import {
  CancelSplitBillInput,
  CreateSplitBillInput,
  PaySplitBillInput,
  cancelSplitBillSchema,
  createSplitBillSchema,
  paySplitBillSchema,
} from "../schemas/split-bill.schema";
import {
  SplitBillFundingSource,
  SplitBillItem,
  SplitBillMemberPaymentStatus,
  SplitBillReceiptData,
  SplitBillSourceId,
  SplitBillStatus,
  SplitBillUserRef,
} from "../types";

const SOURCE_DEFINITIONS: Array<{
  id: SplitBillSourceId;
  name: string;
  demoAccount: string;
  demoBalance: number;
}> = [
  { id: "ulet", name: "U-LET", demoAccount: "Dompet U-LET", demoBalance: 350000 },
  { id: "gopay", name: "GoPay", demoAccount: "•••• 2841", demoBalance: 420500 },
  { id: "ovo", name: "OVO", demoAccount: "•••• 0912", demoBalance: 255000 },
  { id: "dana", name: "DANA", demoAccount: "•••• 7620", demoBalance: 625000 },
  { id: "shopee", name: "ShopeePay", demoAccount: "•••• 4438", demoBalance: 149500 },
];

export function formatIndonesianPhoneDisplay(phone?: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "-";
  const core = digits.startsWith("62")
    ? digits.slice(2)
    : digits.startsWith("0")
    ? digits.slice(1)
    : digits;
  const part1 = core.slice(0, 3);
  const part2 = core.slice(3, 7);
  const part3 = core.slice(7);
  return ["+62", part1, part2, part3].filter(Boolean).join(" ");
}

function generateReceiptCode(): string {
  const stamp = Date.now().toString().slice(-8);
  const rand = Math.floor(10 + Math.random() * 90);
  return `SB${stamp}${rand}`;
}

function serializeSplitBill(bill: any): SplitBillItem {
  return {
    id: bill.id,
    kodeStruk: bill.kode_struk_split,
    title: bill.nama_tagihan,
    total: Math.round(bill.total_nominal_tagihan),
    category: bill.kategori_transaksi,
    note: bill.keterangan || "",
    image: bill.foto_tagihan_url || "",
    jumlahAnggota: bill.jumlah_anggota,
    metodePembagian:
      bill.metode_pembagian === "CUSTOM_MANUAL" ? "CUSTOM_MANUAL" : "EQUAL_SPLIT",
    selisihPembulatan: Math.round(bill.selisih_pembulatan || 0),
    status: (bill.status_split_bill as SplitBillStatus) || "ACTIVE",
    createdAt: new Date(bill.waktu_dibuat).toISOString(),
    cancelledAt: bill.waktu_dibatalkan
      ? new Date(bill.waktu_dibatalkan).toISOString()
      : null,
    cancelledBy: bill.dibatalkan_oleh_user_id || null,
    creator: {
      id: bill.creator.id,
      name: bill.creator.nama || "Pengguna U-LET",
      phone: normalizeToPlus62(bill.creator.nomor_hp || ""),
    },
    members: (bill.members || []).map((m: any) => {
      const status = (m.status_pembayaran as SplitBillMemberPaymentStatus) || "UNPAID";
      const refunded = status === "REFUNDED" || m.payment?.status_transaksi === "REFUNDED";
      const paid = status === "PAID" || refunded;
      return {
        id: m.id,
        userId: m.memberUserId,
        name: m.member.nama || "Pengguna U-LET",
        phone: normalizeToPlus62(m.member.nomor_hp || ""),
        isCreator: Boolean(m.apakah_pembuat),
        addMethod: m.metode_penambahan,
        share: Math.round(m.nominal_kewajiban),
        roundingAdjustment: Math.round(m.penyesuaian_pembulatan || 0),
        statusPembayaran: status,
        paid,
        refunded,
        paidAt: m.waktu_pelunasan ? new Date(m.waktu_pelunasan).toISOString() : null,
        payment: m.payment
          ? {
              sourceId: m.payment.source_id,
              sourceName: m.payment.source_name,
              reference: m.payment.nomor_referensi,
              status: m.payment.status_transaksi,
              paidAt: new Date(m.payment.waktu_bayar).toISOString(),
              refundedAt: m.payment.waktu_refund
                ? new Date(m.payment.waktu_refund).toISOString()
                : null,
            }
          : null,
      };
    }),
  };
}

export class SplitBillService {
  /**
   * Resolve active user from userId or fallback to demo account
   */
  static async resolveUser(userId?: string) {
    if (userId && userId !== "user-demo-id" && userId !== "demo-user-id") {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) return user;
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
      const demoPinHash = await bcrypt.hash("123456", 10);
      user = await prisma.user.create({
        data: {
          nama: "Faza Aghniya Nafisah",
          nomor_hp: "+6281291998087",
          email: "demo@ulet.id",
          pin_hash: demoPinHash,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    return user;
  }

  /**
   * Cari pengguna U-LET terdaftar berdasarkan nama atau nomor telepon (+62 / 08)
   */
  static async searchContacts(
    userId?: string,
    query?: string
  ): Promise<SplitBillUserRef[]> {
    const user = await this.resolveUser(userId);
    await ensureSplitBillContacts();

    const allUsers = await prisma.user.findMany({
      where: {
        id: { not: user.id },
      },
      select: {
        id: true,
        nama: true,
        email: true,
        nomor_hp: true,
      },
      orderBy: { nama: "asc" },
    });

    const trimmed = String(query || "").trim().toLowerCase();
    const qDigits = trimmed.replace(/\D/g, "");
    const qStripped = qDigits.startsWith("62")
      ? qDigits.slice(2)
      : qDigits.startsWith("0")
      ? qDigits.slice(1)
      : qDigits;

    const filtered = !trimmed
      ? allUsers
      : allUsers.filter((u) => {
          const nameLower = (u.nama || "").toLowerCase();
          const emailLower = (u.email || "").toLowerCase();
          if (nameLower.includes(trimmed) || emailLower.includes(trimmed)) {
            return true;
          }
          if (!qDigits) return false;
          const plus62 = normalizeToPlus62(u.nomor_hp || "").replace(/\D/g, "");
          const local = toLocalPhoneDigits(u.nomor_hp || "").replace(/\D/g, "");
          const bare = local.startsWith("0") ? local.slice(1) : local;
          return (
            plus62.includes(qDigits) ||
            local.includes(qDigits) ||
            (qStripped.length > 0 && bare.includes(qStripped))
          );
        });

    const ranked = filtered.sort((a, b) => {
      const aName = a.nama || "";
      const bName = b.nama || "";
      if (!trimmed) return aName.localeCompare(bName);
      const aStarts =
        aName.toLowerCase().startsWith(trimmed) ||
        (qDigits.length > 0 &&
          (normalizeToPlus62(a.nomor_hp || "").replace(/\D/g, "").startsWith(qDigits) ||
            toLocalPhoneDigits(a.nomor_hp || "").replace(/\D/g, "").startsWith(qDigits)));
      const bStarts =
        bName.toLowerCase().startsWith(trimmed) ||
        (qDigits.length > 0 &&
          (normalizeToPlus62(b.nomor_hp || "").replace(/\D/g, "").startsWith(qDigits) ||
            toLocalPhoneDigits(b.nomor_hp || "").replace(/\D/g, "").startsWith(qDigits)));
      if (aStarts !== bStarts) return aStarts ? -1 : 1;
      return aName.localeCompare(bName);
    });

    return ranked.slice(0, 20).map((u) => ({
      id: u.id,
      name: u.nama || "Pengguna U-LET",
      phone: normalizeToPlus62(u.nomor_hp || ""),
    }));
  }

  /**
   * Ambil daftar sumber dana yang diizinkan di Split Bill (U-LET, GoPay, OVO, DANA, ShopeePay)
   */
  static async getFundingSources(userId?: string): Promise<SplitBillFundingSource[]> {
    const user = await this.resolveUser(userId);
    const isDemo = isDemoAccount(user);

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

    const dbConnections = await prisma.userEwalletConnection.findMany({
      where: {
        userId: user.id,
        status_koneksi: "CONNECTED",
      },
      include: { provider: true },
    });

    const byCode = new Map<string, (typeof dbConnections)[number]>();
    for (const conn of dbConnections) {
      const code = conn.provider.kode_provider.toLowerCase();
      byCode.set(code, conn);
      byCode.set(conn.provider.nama_provider.toLowerCase(), conn);
    }

    return SOURCE_DEFINITIONS.map((def) => {
      if (def.id === "ulet") {
        return {
          id: "ulet",
          name: "U-LET",
          account: "Dompet U-LET",
          balance: Math.round(internalWallet!.saldo_aktif),
          connected: true,
        };
      }

      const conn =
        byCode.get(def.id) ||
        byCode.get(def.name.toLowerCase()) ||
        (def.id === "shopee" ? byCode.get("shopeepay") : undefined);

      if (conn) {
        return {
          id: def.id,
          name: def.name,
          account: maskAccountNumber(conn.nomor_akun_ewallet),
          balance: Math.round(conn.saldo_terkini),
          connected: true,
        };
      }

      return {
        id: def.id,
        name: def.name,
        account: isDemo ? def.demoAccount : "Belum tertaut",
        balance: isDemo ? def.demoBalance : 0,
        connected: isDemo,
      };
    });
  }

  /**
   * Ambil seluruh Split Bill milik pengguna (dibuat maupun diterima)
   */
  static async getSplitBills(userId?: string) {
    const user = await this.resolveUser(userId);
    if (isDemoAccount(user)) {
      await seedSplitBillsForDemo(user.id);
    } else {
      await ensureSplitBillContacts();
    }

    const [bills, sources] = await Promise.all([
      prisma.splitBill.findMany({
        where: {
          OR: [
            { creatorUserId: user.id },
            { members: { some: { memberUserId: user.id } } },
          ],
        },
        include: {
          creator: {
            select: { id: true, nama: true, nomor_hp: true },
          },
          members: {
            include: {
              member: {
                select: { id: true, nama: true, nomor_hp: true },
              },
              payment: true,
            },
            orderBy: [{ apakah_pembuat: "desc" }, { createdAt: "asc" }],
          },
        },
        orderBy: { waktu_dibuat: "desc" },
      }),
      this.getFundingSources(user.id),
    ]);

    return {
      user: {
        id: user.id,
        name: user.nama || "Pengguna U-LET",
        phone: normalizeToPlus62(user.nomor_hp || ""),
        isDemo: isDemoAccount(user),
      },
      bills: bills.map(serializeSplitBill),
      sources,
    };
  }

  /**
   * Ambil satu detail Split Bill
   */
  static async getSplitBillById(billId: string, userId?: string): Promise<SplitBillItem> {
    const user = await this.resolveUser(userId);
    const bill = await prisma.splitBill.findUnique({
      where: { id: billId },
      include: {
        creator: { select: { id: true, nama: true, nomor_hp: true } },
        members: {
          include: {
            member: { select: { id: true, nama: true, nomor_hp: true } },
            payment: true,
          },
          orderBy: [{ apakah_pembuat: "desc" }, { createdAt: "asc" }],
        },
      },
    });

    if (!bill) {
      throw new Error("Data Split Bill tidak ditemukan.");
    }

    const isParticipant =
      bill.creatorUserId === user.id ||
      bill.members.some((m) => m.memberUserId === user.id);

    if (!isParticipant) {
      throw new Error("Anda tidak memiliki akses ke Split Bill ini.");
    }

    return serializeSplitBill(bill);
  }

  /**
   * Buat Split Bill baru (Zod + Prisma atomic transaction)
   */
  static async createSplitBill(input: CreateSplitBillInput): Promise<SplitBillItem> {
    const validated = createSplitBillSchema.parse(input);
    const creator = await this.resolveUser(validated.userId);

    const creatorIncluded = validated.members.some((m) => m.userId === creator.id);
    if (!creatorIncluded) {
      throw new Error("Pembuat wajib menjadi salah satu anggota Split Bill.");
    }

    const memberIds = validated.members.map((m) => m.userId);
    const existingUsers = await prisma.user.findMany({
      where: { id: { in: memberIds } },
      select: { id: true },
    });
    if (existingUsers.length !== memberIds.length) {
      throw new Error("Terdapat anggota yang belum terdaftar di U-LET.");
    }

    const count = validated.members.length;
    const baseShare = Math.floor(validated.total / count);
    const roundingDiff = validated.total - baseShare * count;

    const orderedMembers = [
      ...validated.members.filter((m) => m.userId === creator.id),
      ...validated.members.filter((m) => m.userId !== creator.id),
    ];

    const matchesEqualSplit = orderedMembers.every(
      (m, idx) => m.share === baseShare + (idx < roundingDiff ? 1 : 0)
    );
    const divisionMethod =
      validated.divisionMethod ||
      (matchesEqualSplit ? "EQUAL_SPLIT" : "CUSTOM_MANUAL");

    const created = await prisma.$transaction(async (tx) => {
      const bill = await tx.splitBill.create({
        data: {
          creatorUserId: creator.id,
          kode_struk_split: generateReceiptCode(),
          nama_tagihan: validated.title,
          total_nominal_tagihan: validated.total,
          kategori_transaksi: validated.category,
          keterangan: validated.note || null,
          foto_tagihan_url: validated.image || null,
          jumlah_anggota: count,
          metode_pembagian: divisionMethod,
          selisih_pembulatan: divisionMethod === "EQUAL_SPLIT" ? roundingDiff : 0,
          status_split_bill: "ACTIVE",
        },
      });

      for (let i = 0; i < orderedMembers.length; i++) {
        const m = orderedMembers[i];
        const isCreatorMember = m.userId === creator.id;
        const expectedEqual = baseShare + (i < roundingDiff ? 1 : 0);
        const adjustment = divisionMethod === "EQUAL_SPLIT" ? expectedEqual - baseShare : 0;

        await tx.splitBillMember.create({
          data: {
            splitBillId: bill.id,
            memberUserId: m.userId,
            apakah_pembuat: isCreatorMember,
            metode_penambahan: isCreatorMember ? "CREATOR_SELF" : m.addMethod,
            nominal_kewajiban: m.share,
            penyesuaian_pembulatan: adjustment,
            status_pembayaran: isCreatorMember ? "CREATOR" : "UNPAID",
          },
        });
      }

      return tx.splitBill.findUniqueOrThrow({
        where: { id: bill.id },
        include: {
          creator: { select: { id: true, nama: true, nomor_hp: true } },
          members: {
            include: {
              member: { select: { id: true, nama: true, nomor_hp: true } },
              payment: true,
            },
            orderBy: [{ apakah_pembuat: "desc" }, { createdAt: "asc" }],
          },
        },
      });
    });

    return serializeSplitBill(created);
  }

  /**
   * Bayar bagian Split Bill yang diterima oleh anggota dengan single funding source & verifikasi PIN bcrypt
   */
  static async paySplitBillMember(
    billId: string,
    input: PaySplitBillInput
  ): Promise<{ receipt: SplitBillReceiptData; bill: SplitBillItem }> {
    const validated = paySplitBillSchema.parse(input);
    const payer = await this.resolveUser(validated.userId);
    const isDemo = isDemoAccount(payer);

    let isPinValid = false;
    if (payer.pin_hash) {
      isPinValid = await bcrypt.compare(validated.pin, payer.pin_hash);
    }
    if (!isPinValid && isDemo && validated.pin === "123456") {
      isPinValid = true;
    }
    if (!isPinValid) {
      throw new Error("PIN tidak sesuai. Coba lagi.");
    }

    const bill = await prisma.splitBill.findUnique({
      where: { id: billId },
      include: {
        creator: { select: { id: true, nama: true, nomor_hp: true } },
        members: {
          include: {
            member: { select: { id: true, nama: true, nomor_hp: true } },
            payment: true,
          },
        },
      },
    });

    if (!bill) {
      throw new Error("Split Bill tidak ditemukan.");
    }
    if (bill.status_split_bill !== "ACTIVE") {
      throw new Error("Split Bill ini sudah tidak aktif.");
    }

    const member = bill.members.find((m) => m.memberUserId === payer.id);
    if (!member || member.apakah_pembuat) {
      throw new Error("Pembayaran ini tidak tersedia untuk akun Anda.");
    }
    if (member.status_pembayaran !== "UNPAID") {
      throw new Error("Bagian tagihan Anda sudah diselesaikan sebelumnya.");
    }

    const sources = await this.getFundingSources(payer.id);
    const selectedSource = sources.find((s) => s.id === validated.sourceId);
    const due = Math.round(member.nominal_kewajiban);

    if (!selectedSource || selectedSource.balance < due) {
      throw new Error("Saldo tidak mencukupi untuk bagian tagihan ini.");
    }

    const reference = generateReceiptCode();
    const paidAt = new Date();

    if (validated.simulateFailure) {
      return {
        receipt: {
          billId: bill.id,
          billName: bill.nama_tagihan,
          category: bill.kategori_transaksi,
          amount: due,
          creatorName: bill.creator.nama || "Pengguna U-LET",
          creatorPhone: normalizeToPlus62(bill.creator.nomor_hp || ""),
          sourceId: selectedSource.id,
          sourceName: selectedSource.name,
          paidAt: paidAt.toISOString(),
          reference,
          success: false,
          failureReason:
            "Simulasi transaksi gagal (rollback): saldo sumber dana dan status tagihan tidak berubah.",
        },
        bill: serializeSplitBill(bill),
      };
    }

    const updatedBill = await prisma.$transaction(async (tx) => {
      // 1. Potong saldo sumber dana terpilih milik pembayar
      if (selectedSource.id === "ulet") {
        const wallet = await tx.uletInternalWallet.findUnique({
          where: { userId: payer.id },
        });
        if (!wallet || wallet.saldo_aktif < due) {
          throw new Error("Saldo tidak mencukupi untuk bagian tagihan ini.");
        }
        await tx.uletInternalWallet.update({
          where: { userId: payer.id },
          data: { saldo_aktif: wallet.saldo_aktif - due },
        });
      } else {
        const providerAliases = [
          selectedSource.id,
          selectedSource.name,
          ...(selectedSource.id === "shopee" ? ["SHOPEEPAY"] : []),
        ];
        const conn = await tx.userEwalletConnection.findFirst({
          where: {
            userId: payer.id,
            status_koneksi: "CONNECTED",
            provider: {
              OR: providerAliases.flatMap((alias) => [
                { kode_provider: { equals: alias, mode: "insensitive" } },
                { nama_provider: { equals: alias, mode: "insensitive" } },
              ]),
            },
          },
          include: { provider: true },
        });

        if (conn) {
          if (conn.saldo_terkini < due) {
            throw new Error("Saldo tidak mencukupi untuk bagian tagihan ini.");
          }
          await tx.userEwalletConnection.update({
            where: { id: conn.id },
            data: {
              saldo_terkini: conn.saldo_terkini - due,
              waktu_sinkronisasi_terakhir: paidAt,
            },
          });
        } else if (isDemo) {
          // Ensure a persistent connection row exists for demo fallback so balances persist across reloads
          let provider = await tx.supportedEwalletProvider.findFirst({
            where: {
              OR: [
                { kode_provider: selectedSource.id.toUpperCase() },
                { nama_provider: selectedSource.name },
              ],
            },
          });
          if (!provider) {
            provider = await tx.supportedEwalletProvider.create({
              data: {
                kode_provider: selectedSource.id.toUpperCase(),
                nama_provider: selectedSource.name,
                kategori: "E-WALLET",
                status_layanan_aktif: true,
              },
            });
          }
          await tx.userEwalletConnection.create({
            data: {
              userId: payer.id,
              providerId: provider.id,
              nomor_akun_ewallet: selectedSource.account.replace(/\D/g, "") || "0000",
              status_koneksi: "CONNECTED",
              saldo_terkini: Math.max(0, selectedSource.balance - due),
              waktu_sinkronisasi_terakhir: paidAt,
            },
          });
        } else {
          throw new Error("Sumber dana terpilih belum tertaut di akun Anda.");
        }
      }

      // 2. Kredit saldo U-LET pembuat tagihan
      const creatorWallet = await tx.uletInternalWallet.findUnique({
        where: { userId: bill.creatorUserId },
      });
      if (creatorWallet) {
        await tx.uletInternalWallet.update({
          where: { userId: bill.creatorUserId },
          data: { saldo_aktif: creatorWallet.saldo_aktif + due },
        });
      } else {
        await tx.uletInternalWallet.create({
          data: { userId: bill.creatorUserId, saldo_aktif: due },
        });
      }

      // 3. Tandai anggota sebagai PAID & buat SplitBillPayment
      await tx.splitBillMember.update({
        where: { id: member.id },
        data: {
          status_pembayaran: "PAID",
          waktu_pelunasan: paidAt,
        },
      });

      await tx.splitBillPayment.create({
        data: {
          splitBillId: bill.id,
          splitBillMemberId: member.id,
          payerUserId: payer.id,
          source_id: selectedSource.id,
          source_name: selectedSource.name,
          nominal_bayar: due,
          nomor_referensi: reference,
          status_transaksi: "SUCCESS",
          waktu_bayar: paidAt,
        },
      });

      // 4. Refresh status Split Bill (SETTLED jika semua anggota eksternal sudah PAID)
      const latestMembers = await tx.splitBillMember.findMany({
        where: { splitBillId: bill.id, apakah_pembuat: false },
      });
      const allPaid =
        latestMembers.length > 0 &&
        latestMembers.every((m) => m.status_pembayaran === "PAID");

      if (allPaid) {
        await tx.splitBill.update({
          where: { id: bill.id },
          data: { status_split_bill: "SETTLED" },
        });
      }

      // 5. Catat ke DashboardRecentActivity untuk pembayar & pembuat
      await tx.dashboardRecentActivity.create({
        data: {
          userId: payer.id,
          jenis_transaksi: "SPLIT_BILL",
          metode_atau_tujuan: `Split Bill · ${bill.nama_tagihan} (${selectedSource.name})`,
          nominal: due,
          arah_arus_dana: "OUT",
          transaction_id: reference,
        },
      });

      await tx.dashboardRecentActivity.create({
        data: {
          userId: bill.creatorUserId,
          jenis_transaksi: "SPLIT_BILL_MASUK",
          metode_atau_tujuan: `Split Bill dari ${payer.nama} (${bill.nama_tagihan})`,
          nominal: due,
          arah_arus_dana: "IN",
          transaction_id: reference,
        },
      });

      // 6. Sinkronkan Smart Budgeting jika pembayar memiliki budget aktif
      const budget = await tx.userBudget.findFirst({
        where: {
          userId: payer.id,
          status_aktif: true,
          tanggal_mulai: { lte: paidAt },
          tanggal_selesai: { gte: paidAt },
        },
        include: {
          allocations: {
            include: { category: true },
          },
        },
      });
      if (budget) {
        const matchingAlloc = budget.allocations.find(
          (a) => a.category.nama_kategori === bill.kategori_transaksi
        );
        await tx.budgetExpenseRecord.create({
          data: {
            budgetId: budget.id,
            allocationId: matchingAlloc?.id || null,
            userId: payer.id,
            transaction_id: reference,
            sumber_pencatatan: "AUTO_ULET_TRANSACTION",
            judul_pengeluaran: `Split Bill: ${bill.nama_tagihan}`,
            nominal_pengeluaran: due,
            dikategorikan_otomatis: true,
            status_transaksi: "SUCCESS",
            waktu_transaksi: paidAt,
          },
        });
        await tx.userBudget.update({
          where: { id: budget.id },
          data: {
            total_terpakai: budget.total_terpakai + due,
            sisa_anggaran: budget.sisa_anggaran - due,
          },
        });
        if (matchingAlloc) {
          const nextSpent = matchingAlloc.nominal_terpakai + due;
          const nextPct =
            matchingAlloc.nominal_alokasi > 0
              ? Math.round((nextSpent / matchingAlloc.nominal_alokasi) * 100)
              : 0;
          await tx.budgetCategoryAllocation.update({
            where: { id: matchingAlloc.id },
            data: {
              nominal_terpakai: nextSpent,
              sisa_kategori: matchingAlloc.nominal_alokasi - nextSpent,
              persentase_penggunaan: nextPct,
            },
          });
        }
      }

      return tx.splitBill.findUniqueOrThrow({
        where: { id: bill.id },
        include: {
          creator: { select: { id: true, nama: true, nomor_hp: true } },
          members: {
            include: {
              member: { select: { id: true, nama: true, nomor_hp: true } },
              payment: true,
            },
            orderBy: [{ apakah_pembuat: "desc" }, { createdAt: "asc" }],
          },
        },
      });
    });

    // Sinkronkan saldo dashboard pembayar dan penerima dana (pembuat) secara nyata
    await Promise.all([
      DashboardService.syncBalance(payer.id),
      DashboardService.syncBalance(bill.creatorUserId),
    ]);

    return {
      receipt: {
        billId: bill.id,
        billName: bill.nama_tagihan,
        category: bill.kategori_transaksi,
        amount: due,
        creatorName: bill.creator.nama || "Pengguna U-LET",
        creatorPhone: normalizeToPlus62(bill.creator.nomor_hp || ""),
        sourceId: selectedSource.id,
        sourceName: selectedSource.name,
        paidAt: paidAt.toISOString(),
        reference,
        success: true,
      },
      bill: serializeSplitBill(updatedBill),
    };
  }

  /**
   * Batalkan Split Bill yang masih aktif & kembalikan dana anggota yang sudah membayar
   */
  static async cancelSplitBill(
    billId: string,
    input: CancelSplitBillInput
  ): Promise<SplitBillItem> {
    const validated = cancelSplitBillSchema.parse(input);
    const requester = await this.resolveUser(validated.userId);

    const bill = await prisma.splitBill.findUnique({
      where: { id: billId },
      include: {
        creator: { select: { id: true, nama: true, nomor_hp: true } },
        members: {
          include: {
            member: { select: { id: true, nama: true, nomor_hp: true } },
            payment: true,
          },
        },
      },
    });

    if (!bill) {
      throw new Error("Split Bill tidak ditemukan.");
    }
    if (bill.creatorUserId !== requester.id) {
      throw new Error("Hanya pembuat Split Bill yang dapat membatalkan tagihan.");
    }
    if (bill.status_split_bill !== "ACTIVE") {
      throw new Error("Split Bill ini sudah tidak aktif.");
    }

    const now = new Date();
    const refundedUserIds = new Set<string>();

    const updated = await prisma.$transaction(async (tx) => {
      await tx.splitBill.update({
        where: { id: bill.id },
        data: {
          status_split_bill: "CANCELLED",
          dibatalkan_oleh_user_id: requester.id,
          waktu_dibatalkan: now,
        },
      });

      let totalRefundFromCreator = 0;

      for (const m of bill.members) {
        if (m.apakah_pembuat) continue;

        if (m.status_pembayaran === "PAID") {
          await tx.splitBillMember.update({
            where: { id: m.id },
            data: { status_pembayaran: "REFUNDED" },
          });

          if (m.payment) {
            await tx.splitBillPayment.update({
              where: { id: m.payment.id },
              data: {
                status_transaksi: "REFUNDED",
                waktu_refund: now,
              },
            });

            const refundAmount = Math.round(m.payment.nominal_bayar);
            totalRefundFromCreator += refundAmount;
            refundedUserIds.add(m.memberUserId);

            if (m.payment.source_id === "ulet") {
              await tx.uletInternalWallet.updateMany({
                where: { userId: m.memberUserId },
                data: { saldo_aktif: { increment: refundAmount } },
              });
            } else {
              await tx.userEwalletConnection.updateMany({
                where: {
                  userId: m.memberUserId,
                  status_koneksi: "CONNECTED",
                  OR: [
                    { provider: { kode_provider: m.payment.source_id.toUpperCase() } },
                    { provider: { kode_provider: m.payment.source_id.toLowerCase() } },
                    { provider: { nama_provider: m.payment.source_name } },
                  ],
                },
                data: {
                  saldo_terkini: { increment: refundAmount },
                  waktu_sinkronisasi_terakhir: now,
                },
              });
            }
          }
        } else if (m.status_pembayaran === "UNPAID") {
          await tx.splitBillMember.update({
            where: { id: m.id },
            data: { status_pembayaran: "CANCELLED" },
          });
        }
      }

      if (totalRefundFromCreator > 0) {
        const creatorWallet = await tx.uletInternalWallet.findUnique({
          where: { userId: bill.creatorUserId },
        });
        if (creatorWallet) {
          await tx.uletInternalWallet.update({
            where: { userId: bill.creatorUserId },
            data: {
              saldo_aktif: Math.max(
                0,
                creatorWallet.saldo_aktif - totalRefundFromCreator
              ),
            },
          });
        }
      }

      return tx.splitBill.findUniqueOrThrow({
        where: { id: bill.id },
        include: {
          creator: { select: { id: true, nama: true, nomor_hp: true } },
          members: {
            include: {
              member: { select: { id: true, nama: true, nomor_hp: true } },
              payment: true,
            },
            orderBy: [{ apakah_pembuat: "desc" }, { createdAt: "asc" }],
          },
        },
      });
    });

    await Promise.all([
      DashboardService.syncBalance(bill.creatorUserId),
      ...Array.from(refundedUserIds).map((uid) =>
        DashboardService.syncBalance(uid)
      ),
    ]);

    return serializeSplitBill(updated);
  }
}
