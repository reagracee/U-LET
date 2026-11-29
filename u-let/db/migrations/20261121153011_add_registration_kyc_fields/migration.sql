-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT,
    "nomor_hp" TEXT,
    "email" TEXT,
    "passwordHash" TEXT,
    "pin_hash" TEXT,
    "status_verifikasi" BOOLEAN NOT NULL DEFAULT false,
    "status_kyc" BOOLEAN NOT NULL DEFAULT false,
    "limit_transaksi" INTEGER NOT NULL DEFAULT 2000000,
    "waktu_daftar" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_users" ("createdAt", "email", "id", "nama", "nomor_hp", "passwordHash", "pin_hash", "status_verifikasi", "updatedAt", "waktu_daftar") SELECT "createdAt", "email", "id", "nama", "nomor_hp", "passwordHash", "pin_hash", "status_verifikasi", "updatedAt", "waktu_daftar" FROM "users";
DROP TABLE "users";
ALTER TABLE "new_users" RENAME TO "users";
CREATE UNIQUE INDEX "users_nomor_hp_key" ON "users"("nomor_hp");
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
