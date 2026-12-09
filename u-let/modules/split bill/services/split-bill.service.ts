import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import prisma from "@/db/client";
import {
  isDemoAccount,
  normalizeToPlus62,
  toLocalPhoneDigits,
} from "@/lib/user-helpers";
import {
  debitFundingSourceInTx,
  getUnifiedFundingSources,
} from "@/lib/funding-sources.service";
import { syncExpenseToActiveBudgetsInTx } from "@/lib/budget-sync.service";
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
  SplitBillStatus,
  SplitBillUserRef,
} from "../types";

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

const splitBillWithRelations = {
  creator: {
    select: {
      id: true,
      nama: true,
      nomor_hp: true,
      userProfile: { select: { url_foto_profil: true } },
      settingsNavigationHub: {
        select: { privasi_foto_profil: true, izin_split_bill: true },
      },
    },
  },
  members: {
    include: {
      member: {
        select: {
          id: true,
          nama: true,
          nomor_hp: true,
          userProfile: { select: { url_foto_profil: true } },
          settingsNavigationHub: {
            select: { privasi_foto_profil: true, izin_split_bill: true },
          },
        },
      },
      payment: true,
    },
    orderBy: [{ apakah_pembuat: "desc" as const }, { createdAt: "asc" as const }],
  },
} satisfies Prisma.SplitBillInclude;

type SplitBillWithRelations = Prisma.SplitBillGetPayload<{
  include: typeof splitBillWithRelations;
}>;

function serializeSplitBill(bill: SplitBillWithRelations): SplitBillItem {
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
      avatarUrl: bill.creator.settingsNavigationHub?.privasi_foto_profil
        ? bill.creator.userProfile?.url_foto_profil || null
        : null,
    },
    members: (bill.members || []).map((m: SplitBillWithRelations["members"][number]) => {
      const status = (m.status_pembayaran as SplitBillMemberPaymentStatus) || "UNPAID";
      const refunded = status === "REFUNDED" || m.payment?.status_transaksi === "REFUNDED";
      const paid = status === "PAID" || refunded;
      return {
        id: m.id,
        userId: m.memberUserId,
        name: m.member.nama || "Pengguna U-LET",
        phone: normalizeToPlus62(m.member.nomor_hp || ""),
        avatarUrl: m.member.settingsNavigationHub?.privasi_foto_profil
          ? m.member.userProfile?.url_foto_profil || null
          : null,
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
  /**
   * Cari pengguna U-LET terdaftar hanya berdasarkan nomor telepon (minimal 10-12 digit)
   */
  static async searchContacts(
    userId?: string,
    query?: string
  ): Promise<SplitBillUserRef[]> {
    const rawDigits = String(query || "").trim().replace(/\D/g, "");
    if (rawDigits.length < 10) {
      return [];
    }

    const localQuery = rawDigits.startsWith("62")
      ? `0${rawDigits.slice(2)}`
      : rawDigits.startsWith("0")
      ? rawDigits
      : `0${rawDigits}`;

    if (localQuery.length < 10 || localQuery.length > 12) {
      return [];
    }

    const user = await this.resolveUser(userId);
    const allUsers = await prisma.user.findMany({
      where: {
        id: { not: user.id },
      },
      select: {
        id: true,
        nama: true,
        nomor_hp: true,
        userProfile: { select: { url_foto_profil: true } },
        settingsNavigationHub: {
          select: { privasi_foto_profil: true, izin_split_bill: true },
        },
      },
      orderBy: { nama: "asc" },
    });

    let candidateUsers = allUsers;
    if (candidateUsers.length === 0) {
      await ensureSplitBillContacts();
      candidateUsers = await prisma.user.findMany({
        where: {
          id: { not: user.id },
        },
        select: {
          id: true,
          nama: true,
          nomor_hp: true,
          userProfile: { select: { url_foto_profil: true } },
          settingsNavigationHub: {
            select: { privasi_foto_profil: true, izin_split_bill: true },
          },
        },
        orderBy: { nama: "asc" },
      });
    }

    const filtered = candidateUsers.filter((u) => {
      const userLocal = toLocalPhoneDigits(u.nomor_hp || "").replace(/\D/g, "");
      if (!userLocal) return false;
      return userLocal === localQuery || userLocal.startsWith(localQuery);
    });

    const ranked = filtered.sort((a, b) => {
      const aLocal = toLocalPhoneDigits(a.nomor_hp || "").replace(/\D/g, "");
      const bLocal = toLocalPhoneDigits(b.nomor_hp || "").replace(/\D/g, "");
      const aExact = aLocal === localQuery;
      const bExact = bLocal === localQuery;
      if (aExact !== bExact) return aExact ? -1 : 1;
      return (a.nama || "").localeCompare(b.nama || "");
    });

    return ranked.slice(0, 20).map((u) => ({
      id: u.id,
      name: u.nama || "Pengguna U-LET",
      phone: normalizeToPlus62(u.nomor_hp || ""),
      avatarUrl: u.settingsNavigationHub?.privasi_foto_profil
        ? u.userProfile?.url_foto_profil || null
        : null,
      allowSplitBill: Boolean(u.settingsNavigationHub?.izin_split_bill),
    }));
  }

  /**
   * Ambil daftar sumber dana yang tersedia di Split Bill (U-LET + seluruh akun tertaut aktif di DB)
   */
  static async getFundingSources(userId?: string): Promise<SplitBillFundingSource[]> {
    const user = await this.resolveUser(userId);
    const { internalWallet, connections } = await getUnifiedFundingSources(user.id);

    return [
      {
        id: "ulet",
        name: "U-LET",
        account: "Dompet U-LET",
        balance: Math.round(internalWallet.saldo_aktif),
        connected: true,
      },
      ...connections.map((conn) => ({
        id: conn.id,
        name: conn.name,
        account: conn.account,
        balance: conn.balance,
        connected: true,
      })),
    ];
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
        include: splitBillWithRelations,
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
      include: splitBillWithRelations,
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
      select: {
        id: true,
        nama: true,
        settingsNavigationHub: { select: { izin_split_bill: true } },
      },
    });
    if (existingUsers.length !== memberIds.length) {
      throw new Error("Terdapat anggota yang belum terdaftar di U-LET.");
    }

    const blockedMember = existingUsers.find(
      (u) => u.id !== creator.id && !Boolean(u.settingsNavigationHub?.izin_split_bill)
    );
    if (blockedMember) {
      throw new Error(
        `${
          blockedMember.nama || "Pengguna tersebut"
        } menonaktifkan Izin Split Bill di menu Pengaturan.`
      );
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

    const created = await prisma.splitBill.create({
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
        members: {
          create: orderedMembers.map((m, i) => {
            const isCreatorMember = m.userId === creator.id;
            const expectedEqual = baseShare + (i < roundingDiff ? 1 : 0);
            const adjustment =
              divisionMethod === "EQUAL_SPLIT" ? expectedEqual - baseShare : 0;

            return {
              memberUserId: m.userId,
              apakah_pembuat: isCreatorMember,
              metode_penambahan: isCreatorMember ? "CREATOR_SELF" : m.addMethod,
              nominal_kewajiban: m.share,
              penyesuaian_pembulatan: adjustment,
              status_pembayaran: isCreatorMember ? "CREATOR" : "UNPAID",
            };
          }),
        },
      },
      include: splitBillWithRelations,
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
      include: splitBillWithRelations,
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

    await prisma.$transaction(
      async (tx) => {
        // 1. Potong saldo sumber dana terpilih milik pembayar dari database
        await debitFundingSourceInTx(
          tx,
          payer.id,
          selectedSource.id,
          selectedSource.name,
          due,
          paidAt
        );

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
        const remainingUnpaidCount = await tx.splitBillMember.count({
          where: {
            splitBillId: bill.id,
            apakah_pembuat: false,
            status_pembayaran: { not: "PAID" },
          },
        });

        if (remainingUnpaidCount === 0) {
          await tx.splitBill.update({
            where: { id: bill.id },
            data: { status_split_bill: "SETTLED" },
          });
        }

        // 5. Catat ke DashboardRecentActivity untuk pembayar & pembuat dalam satu batch
        await tx.dashboardRecentActivity.createMany({
          data: [
            {
              userId: payer.id,
              jenis_transaksi: "SPLIT_BILL",
              metode_atau_tujuan: `Split Bill · ${bill.nama_tagihan} (${selectedSource.name})`,
              nominal: due,
              arah_arus_dana: "OUT",
              transaction_id: reference,
            },
            {
              userId: bill.creatorUserId,
              jenis_transaksi: "SPLIT_BILL_MASUK",
              metode_atau_tujuan: `Split Bill dari ${payer.nama} (${bill.nama_tagihan})`,
              nominal: due,
              arah_arus_dana: "IN",
              transaction_id: reference,
            },
          ],
        });

        // 6. Sinkronkan ke semua Smart Budgeting aktif milik pembayar
        await syncExpenseToActiveBudgetsInTx(tx, {
          userId: payer.id,
          transactionRef: reference,
          title: `Split Bill: ${bill.nama_tagihan}`,
          categoryName: bill.kategori_transaksi,
          amount: due,
          occurredAt: paidAt,
          autoCategorized: true,
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    // Sinkronkan saldo & ambil state terbaru Split Bill di luar transaksi agar bebas timeout
    const [, , updatedBill] = await Promise.all([
      DashboardService.syncBalance(payer.id),
      DashboardService.syncBalance(bill.creatorUserId),
      prisma.splitBill.findUniqueOrThrow({
        where: { id: bill.id },
        include: splitBillWithRelations,
      }),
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
      include: splitBillWithRelations,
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

    await prisma.$transaction(
      async (tx) => {
        await tx.splitBill.update({
          where: { id: bill.id },
          data: {
            status_split_bill: "CANCELLED",
            dibatalkan_oleh_user_id: requester.id,
            waktu_dibatalkan: now,
          },
        });

        await tx.splitBillMember.updateMany({
          where: {
            splitBillId: bill.id,
            apakah_pembuat: false,
            status_pembayaran: "UNPAID",
          },
          data: { status_pembayaran: "CANCELLED" },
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
      },
      { maxWait: 10000, timeout: 30000 }
    );

    const [, updated] = await Promise.all([
      Promise.all([
        DashboardService.syncBalance(bill.creatorUserId),
        ...Array.from(refundedUserIds).map((uid) =>
          DashboardService.syncBalance(uid)
        ),
      ]),
      prisma.splitBill.findUniqueOrThrow({
        where: { id: bill.id },
        include: splitBillWithRelations,
      }),
    ]);

    return serializeSplitBill(updated);
  }
}
