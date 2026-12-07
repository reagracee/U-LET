import { z } from "zod";
import { GAME_ACCOUNT_RULES } from "../utils/game-validators";
import { GameCode } from "../types";

export const GAME_CODES = [
  "mlbb",
  "pubgm",
  "freefire",
  "genshin",
  "roblox",
  "valorant",
] as const;

export const executeGamePurchaseSchema = z
  .object({
    userId: z.string().optional(),
    gameCode: z.enum(GAME_CODES, {
      message: "Game yang dipilih tidak valid.",
    }),
    productId: z.string().min(1, "Pilih produk top up game terlebih dahulu."),
    sourceId: z.string().min(1, "Pilih sumber dana pembayaran terlebih dahulu."),
    accountDetails: z
      .record(z.string(), z.string())
      .refine(
        (obj) => Object.keys(obj).length > 0,
        "Informasi akun game wajib dilengkapi."
      ),
    pin: z.string().regex(/^\d{6}$/, "PIN harus 6 digit angka."),
    simulatePending: z.boolean().optional().default(false),
    simulateFailed: z.boolean().optional().default(false),
    simulateDebitedFailure: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    const gameRules = GAME_ACCOUNT_RULES[data.gameCode as GameCode];
    if (!gameRules) return;

    for (const [key, rule] of Object.entries(gameRules)) {
      const val = (data.accountDetails[key] ?? "").trim();
      if (!val) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["accountDetails", key],
          message: rule.requiredMessage,
        });
      } else if (!rule.regex.test(val)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["accountDetails", key],
          message: rule.invalidMessage,
        });
      }
    }
  });

export const checkPendingGameSchema = z.object({
  userId: z.string().optional(),
  transactionId: z.string().min(1, "ID transaksi game wajib disertakan."),
});

export type ExecuteGamePurchaseInput = z.infer<typeof executeGamePurchaseSchema>;
export type CheckPendingGameInput = z.infer<typeof checkPendingGameSchema>;
