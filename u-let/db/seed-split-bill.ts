import bcrypt from "bcryptjs";
import { prisma } from "./client";

const SEED_CONTACTS = [
  {
    nama: "Caelus Moretti",
    nomor_hp: "+628666666666",
    email: "caelus.moretti@ulet.id",
    saldo: 500000,
  },
  {
    nama: "Rea Grace Sianturi",
    nomor_hp: "+6286767676767",
    email: "rea.grace@ulet.id",
    saldo: 450000,
  },
  {
    nama: "Yudistira Leto",
    nomor_hp: "+6281266667777",
    email: "yudistira.leto@ulet.id",
    saldo: 600000,
  },
];

function daysAgo(days: number, hours = 0): Date {
  return new Date(Date.now() - (days * 24 + hours) * 3600 * 1000);
}

export async function ensureSplitBillContacts() {
  const pinHash = await bcrypt.hash("123456", 10);
  const contacts: Record<string, { id: string; nama: string; nomor_hp: string }> = {};

  for (const item of SEED_CONTACTS) {
    let user = await prisma.user.findFirst({
      where: {
        OR: [{ email: item.email }, { nomor_hp: item.nomor_hp }],
      },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          nama: item.nama,
          nomor_hp: item.nomor_hp,
          email: item.email,
          pin_hash: pinHash,
          status_verifikasi: true,
          status_kyc: true,
          limit_transaksi: 20000000,
        },
      });
    }

    await prisma.userProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        nama_lengkap: item.nama,
        nomor_hp: item.nomor_hp,
        email: item.email,
        status_verifikasi_email: true,
        status_kyc: "VERIFIED",
        kode_referral: `SB-${user.id.slice(0, 6).toUpperCase()}`,
      },
    });

    await prisma.uletInternalWallet.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        saldo_aktif: item.saldo,
      },
    });

    await prisma.userSettingsNavigationHub.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        privasi_foto_profil: true,
        izin_split_bill: true,
        notif_subscription_reminder: true,
        notif_smart_budgeting: true,
        notif_aktivitas_transaksi: true,
        notif_update_edukasi: false,
        notif_marketing: false,
      },
    });

    contacts[item.email] = {
      id: user.id,
      nama: user.nama || item.nama,
      nomor_hp: user.nomor_hp || item.nomor_hp,
    };
  }

  return {
    caelus: contacts["caelus.moretti@ulet.id"],
    rea: contacts["rea.grace@ulet.id"],
    yudistira: contacts["yudistira.leto@ulet.id"],
  };
}

export async function seedSplitBillsForDemo(demoUserId?: string) {
  const { caelus, rea, yudistira } = await ensureSplitBillContacts();

  let demoUser = demoUserId
    ? await prisma.user.findUnique({ where: { id: demoUserId } })
    : null;
  if (!demoUser) {
    demoUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
      },
    });
  }
  if (!demoUser) return;

  const existingCount = await prisma.splitBill.count({
    where: {
      OR: [
        { creatorUserId: demoUser.id },
        { members: { some: { memberUserId: demoUser.id } } },
      ],
    },
  });

  if (existingCount > 0) return;

  const billsSpec: Array<{
    kode: string;
    title: string;
    total: number;
    category: string;
    note: string;
    status: string;
    creator: string;
    createdAt: Date;
    cancelledAt: Date | null;
    members: Array<{
      userId: string;
      isCreator: boolean;
      share: number;
      status: string;
      sourceId?: string;
      sourceName?: string;
      ref?: string;
      refunded?: boolean;
    }>;
  }> = [
    {
      kode: "SB-SEED-001",
      title: "Makan Siang Tim",
      total: 160000,
      category: "Kebutuhan Pokok",
      note: "Makan siang bersama setelah meeting mingguan.",
      status: "ACTIVE",
      creator: demoUser.id,
      createdAt: daysAgo(1),
      cancelledAt: null,
      members: [
        { userId: demoUser.id, isCreator: true, share: 40000, status: "CREATOR" },
        {
          userId: caelus.id,
          isCreator: false,
          share: 40000,
          status: "PAID",
          sourceId: "gopay",
          sourceName: "GoPay",
          ref: "SBSEED1001",
        },
        { userId: rea.id, isCreator: false, share: 40000, status: "UNPAID" },
        {
          userId: yudistira.id,
          isCreator: false,
          share: 40000,
          status: "PAID",
          sourceId: "dana",
          sourceName: "DANA",
          ref: "SBSEED1002",
        },
      ],
    },
    {
      kode: "SB-SEED-002",
      title: "Dinner Ramen",
      total: 180000,
      category: "Kebutuhan Pokok",
      note: "Patungan makan malam hari Jumat.",
      status: "ACTIVE",
      creator: rea.id,
      createdAt: daysAgo(0, 3),
      cancelledAt: null,
      members: [
        { userId: rea.id, isCreator: true, share: 45000, status: "CREATOR" },
        { userId: demoUser.id, isCreator: false, share: 45000, status: "UNPAID" },
        {
          userId: caelus.id,
          isCreator: false,
          share: 45000,
          status: "PAID",
          sourceId: "ovo",
          sourceName: "OVO",
          ref: "SBSEED2001",
        },
        {
          userId: yudistira.id,
          isCreator: false,
          share: 45000,
          status: "PAID",
          sourceId: "gopay",
          sourceName: "GoPay",
          ref: "SBSEED2002",
        },
      ],
    },
    {
      kode: "SB-SEED-003",
      title: "Nonton Bareng",
      total: 120000,
      category: "Gaya Hidup & Hiburan",
      note: "Tiket bioskop untuk empat orang.",
      status: "SETTLED",
      creator: demoUser.id,
      createdAt: daysAgo(8),
      cancelledAt: null,
      members: [
        { userId: demoUser.id, isCreator: true, share: 30000, status: "CREATOR" },
        {
          userId: caelus.id,
          isCreator: false,
          share: 30000,
          status: "PAID",
          sourceId: "gopay",
          sourceName: "GoPay",
          ref: "SBSEED3001",
        },
        {
          userId: rea.id,
          isCreator: false,
          share: 30000,
          status: "PAID",
          sourceId: "dana",
          sourceName: "DANA",
          ref: "SBSEED3002",
        },
        {
          userId: yudistira.id,
          isCreator: false,
          share: 30000,
          status: "PAID",
          sourceId: "ovo",
          sourceName: "OVO",
          ref: "SBSEED3003",
        },
      ],
    },
    {
      kode: "SB-SEED-004",
      title: "Kado Ulang Tahun",
      total: 150000,
      category: "Sosial & Keluarga",
      note: "Hadiah kejutan untuk teman.",
      status: "CANCELLED",
      creator: demoUser.id,
      createdAt: daysAgo(12),
      cancelledAt: daysAgo(11),
      members: [
        { userId: demoUser.id, isCreator: true, share: 50000, status: "CREATOR" },
        {
          userId: caelus.id,
          isCreator: false,
          share: 50000,
          status: "REFUNDED",
          sourceId: "gopay",
          sourceName: "GoPay",
          ref: "SBSEED4001",
          refunded: true,
        },
        { userId: rea.id, isCreator: false, share: 50000, status: "CANCELLED" },
      ],
    },
    {
      kode: "SB-SEED-005",
      title: "Patungan Villa",
      total: 200000,
      category: "Gaya Hidup & Hiburan",
      note: "Biaya penginapan akhir pekan.",
      status: "SETTLED",
      creator: yudistira.id,
      createdAt: daysAgo(5),
      cancelledAt: null,
      members: [
        { userId: yudistira.id, isCreator: true, share: 50000, status: "CREATOR" },
        {
          userId: demoUser.id,
          isCreator: false,
          share: 50000,
          status: "PAID",
          sourceId: "dana",
          sourceName: "DANA",
          ref: "SBSEED5001",
        },
        {
          userId: caelus.id,
          isCreator: false,
          share: 50000,
          status: "PAID",
          sourceId: "ovo",
          sourceName: "OVO",
          ref: "SBSEED5002",
        },
        {
          userId: rea.id,
          isCreator: false,
          share: 50000,
          status: "PAID",
          sourceId: "gopay",
          sourceName: "GoPay",
          ref: "SBSEED5003",
        },
      ],
    },
    {
      kode: "SB-SEED-006",
      title: "Weekend Brunch",
      total: 120000,
      category: "Kebutuhan Pokok",
      note: "Brunch hari Minggu.",
      status: "CANCELLED",
      creator: caelus.id,
      createdAt: daysAgo(9),
      cancelledAt: daysAgo(8),
      members: [
        { userId: caelus.id, isCreator: true, share: 40000, status: "CREATOR" },
        {
          userId: demoUser.id,
          isCreator: false,
          share: 40000,
          status: "REFUNDED",
          sourceId: "gopay",
          sourceName: "GoPay",
          ref: "SBSEED6001",
          refunded: true,
        },
        { userId: rea.id, isCreator: false, share: 40000, status: "CANCELLED" },
      ],
    },
  ];

  for (const spec of billsSpec) {
    const existing = await prisma.splitBill.findUnique({
      where: { kode_struk_split: spec.kode },
    });
    if (existing) continue;

    const bill = await prisma.splitBill.create({
      data: {
        creatorUserId: spec.creator,
        kode_struk_split: spec.kode,
        nama_tagihan: spec.title,
        total_nominal_tagihan: spec.total,
        kategori_transaksi: spec.category,
        keterangan: spec.note,
        jumlah_anggota: spec.members.length,
        metode_pembagian: "EQUAL_SPLIT",
        selisih_pembulatan: 0,
        status_split_bill: spec.status,
        dibatalkan_oleh_user_id: spec.status === "CANCELLED" ? spec.creator : null,
        waktu_dibatalkan: spec.cancelledAt,
        waktu_dibuat: spec.createdAt,
      },
    });

    for (const m of spec.members) {
      const paidAt = m.status === "PAID" || m.status === "REFUNDED" ? daysAgo(1, 2) : null;
      const memberRecord = await prisma.splitBillMember.create({
        data: {
          splitBillId: bill.id,
          memberUserId: m.userId,
          apakah_pembuat: m.isCreator,
          metode_penambahan: m.isCreator ? "CREATOR_SELF" : "CONTACT_PICKER",
          nominal_kewajiban: m.share,
          penyesuaian_pembulatan: 0,
          status_pembayaran: m.status,
          waktu_pelunasan: paidAt,
        },
      });

      if ((m.status === "PAID" || m.status === "REFUNDED") && m.sourceId && m.sourceName && m.ref) {
        await prisma.splitBillPayment.create({
          data: {
            splitBillId: bill.id,
            splitBillMemberId: memberRecord.id,
            payerUserId: m.userId,
            source_id: m.sourceId,
            source_name: m.sourceName,
            nominal_bayar: m.share,
            nomor_referensi: m.ref,
            status_transaksi: m.refunded ? "REFUNDED" : "SUCCESS",
            waktu_bayar: paidAt || new Date(),
            waktu_refund: m.refunded ? spec.cancelledAt : null,
          },
        });
      }
    }
  }
}

export async function seedSplitBillsData() {
  console.log("Memulai seeding Split Bill & kontak U-LET...");
  await ensureSplitBillContacts();
  await seedSplitBillsForDemo();
  console.log("✓ Seeding Split Bill selesai.");
}
