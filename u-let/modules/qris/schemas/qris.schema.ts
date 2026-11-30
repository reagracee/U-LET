import { z } from "zod";
import { QRIS_CATEGORIES } from "../types";

export const qrisAllocationItemSchema = z.object({
  connectionId: z.string().nullable().optional(),
  providerName: z.string().min(1, "Nama penyedia dana wajib ada"),
  nominalAlokasi: z.number().min(0, "Nominal alokasi tidak boleh negatif"),
  promoId: z.string().nullable().optional(),
  nominalPotonganPromo: z.number().min(0).default(0),
});

export const executeQrisPaymentSchema = z
  .object({
    merchantName: z.string().min(1, "Nama merchant tidak boleh kosong"),
    nmid: z.string().min(1, "NMID merchant tidak boleh kosong"),
    acquirer: z.string().optional().default("QRIS National"),
    city: z.string().optional().default("Jakarta"),
    totalTagihan: z.number().min(1, "Total tagihan harus lebih dari 0"),
    totalDiskonPromo: z.number().min(0).default(0),
    totalBayarAkhir: z.number().min(1, "Total bayar akhir harus lebih dari 0"),
    modeAlokasi: z.enum(["SMART_AUTO_SPLIT", "CUSTOM_MANUAL"]),
    kategoriTransaksi: z.string().refine(
      (val) => QRIS_CATEGORIES.includes(val as any),
      "Kategori transaksi wajib dipilih dari daftar yang valid"
    ),
    metodePemindaian: z
      .enum(["LIVE_CAMERA", "GALLERY_UPLOAD", "DEMO_SCAN"])
      .default("DEMO_SCAN"),
    payloadQrisMentah: z.string().optional(),
    allocations: z
      .array(qrisAllocationItemSchema)
      .min(1, "Minimal satu sumber dana harus dipilih"),
    pin: z
      .string()
      .length(6, "PIN harus tepat 6 digit")
      .regex(/^\d{6}$/, "PIN harus berupa 6 angka"),
    simulateRollback: z.boolean().default(false).optional(),
  })
  .refine(
    (data) => {
      // Sum of non-zero allocations must equal totalBayarAkhir
      const totalAllocated = data.allocations.reduce(
        (sum, item) => sum + item.nominalAlokasi,
        0
      );
      // Allow minor floating point difference (< 1 rupiah)
      return Math.abs(totalAllocated - data.totalBayarAkhir) < 1;
    },
    {
      message:
        "Total alokasi sumber dana harus sama persis dengan total bayar akhir (Sisa alokasi harus Rp0)",
      path: ["allocations"],
    }
  );

export type ExecuteQrisPaymentInput = z.infer<typeof executeQrisPaymentSchema>;
