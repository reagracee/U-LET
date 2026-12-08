import bcrypt from "bcryptjs";
import prisma from "@/db/client";
import { ensurePusatBantuanSeeded } from "@/db/seed-pusat-bantuan";
import { resolveActiveUser } from "@/lib/funding-sources.service";
import { isDemoAccount } from "@/lib/user-helpers";
import {
  submitSupportTicketSchema,
  verifySupportPinSchema,
} from "../schemas/pusat-bantuan.schema";
import {
  PusatBantuanBootstrapData,
  SubmittedSupportTicket,
} from "../types";

const MAX_PROCESSING_MS = 7 * 24 * 60 * 60 * 1000; // 1 minggu (7 hari)

function generateTicketNumber(): string {
  const datePart = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(new Date())
    .replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TKT-${datePart}-${suffix}`;
}

export class PusatBantuanService {
  static async verifySupportPin(rawInput: unknown, userId?: string) {
    const validated = verifySupportPinSchema.parse(rawInput);
    const user = await resolveActiveUser(userId);
    const isDemo = isDemoAccount(user);

    let valid = false;
    if (user.pin_hash) {
      valid = await bcrypt.compare(validated.pin, user.pin_hash);
    }
    if (!valid && isDemo && validated.pin === "123456") {
      valid = true;
    }
    if (!valid) {
      throw new Error("PIN tidak sesuai. Silakan coba kembali.");
    }
    return true;
  }

  static async getBootstrapData(
    userId?: string
  ): Promise<PusatBantuanBootstrapData> {
    await ensurePusatBantuanSeeded();
    const user = await resolveActiveUser(userId);

    const [profile, categories, guides, tickets] = await Promise.all([
      prisma.userProfile.findUnique({
        where: { userId: user.id },
        select: { nama_lengkap: true, status_kyc: true },
      }),
      prisma.supportTicketCategory.findMany({
        where: { status_aktif: true },
        orderBy: { urutan_tampil: "asc" },
      }),
      prisma.helpCenterGuide.findMany({
        where: { status_aktif: true },
        orderBy: { urutan_tampil: "asc" },
      }),
      prisma.supportTicket.findMany({
        where: { userId: user.id },
        include: { category: true },
        orderBy: { waktu_dikirim: "desc" },
        take: 5,
      }),
    ]);

    return {
      user: {
        id: user.id,
        fullName: profile?.nama_lengkap || user.nama || "Pengguna U-LET",
        email: user.email || "demo@ulet.id",
        statusKyc: Boolean(user.status_kyc || profile?.status_kyc === "VERIFIED"),
      },
      categories: categories.map((c) => ({
        id: c.id,
        code: c.kode_kategori,
        name: c.nama_kategori,
        description: c.deskripsi_singkat,
      })),
      guides: guides.map((g) => ({
        id: g.id,
        code: g.kode_panduan,
        infoType: g.jenis_informasi as
          | "HOW_ULET_WORKS"
          | "FAQ_ITEM"
          | "CALL_CENTER_INFO",
        kicker: g.kicker,
        title: g.judul_panduan,
        content: g.isi_panduan,
      })),
      recentTickets: tickets.map((t) => ({
        id: t.id,
        ticketNumber: t.nomor_tiket,
        categoryName: t.category.nama_kategori,
        referenceId: t.reference_id_transaksi,
        description: t.deskripsi_kendala,
        status: t.status_tiket,
        maxProcessingDate: t.estimasi_selesai_maksimal.toISOString(),
        submittedAt: t.waktu_dikirim.toISOString(),
      })),
    };
  }

  static async submitTicket(
    rawInput: unknown,
    userId?: string
  ): Promise<SubmittedSupportTicket> {
    await ensurePusatBantuanSeeded();
    const validated = submitSupportTicketSchema.parse(rawInput);
    const user = await resolveActiveUser(userId);

    const category = await prisma.supportTicketCategory.findFirst({
      where: {
        OR: [
          { kode_kategori: validated.categoryCode },
          { id: validated.categoryCode },
          { nama_kategori: validated.categoryCode },
        ],
        status_aktif: true,
      },
    });
    if (!category) {
      throw new Error("Silakan pilih kategori kendala.");
    }

    const now = new Date();
    const maxProcessingDate = new Date(now.getTime() + MAX_PROCESSING_MS);
    const cleanRef = validated.referenceId?.trim() || null;

    const created = await prisma.supportTicket.create({
      data: {
        userId: user.id,
        categoryId: category.id,
        nomor_tiket: generateTicketNumber(),
        reference_id_transaksi: cleanRef,
        deskripsi_kendala: validated.description.trim(),
        status_tiket: "RECEIVED",
        estimasi_selesai_maksimal: maxProcessingDate,
        waktu_dikirim: now,
      },
      include: { category: true },
    });

    return {
      id: created.id,
      ticketNumber: created.nomor_tiket,
      categoryName: created.category.nama_kategori,
      referenceId: created.reference_id_transaksi,
      description: created.deskripsi_kendala,
      status: created.status_tiket,
      maxProcessingDate: created.estimasi_selesai_maksimal.toISOString(),
      submittedAt: created.waktu_dikirim.toISOString(),
    };
  }
}
