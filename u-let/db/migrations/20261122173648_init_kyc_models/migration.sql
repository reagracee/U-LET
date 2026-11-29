-- CreateTable
CREATE TABLE "kyc_verifications" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "status_kyc" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "ditunda_sementara" BOOLEAN NOT NULL DEFAULT false,
    "url_foto_ktp" TEXT,
    "token_liveness" TEXT,
    "alasan_penolakan" TEXT,
    "waktu_pengajuan" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "waktu_diverifikasi" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "kyc_verifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "user_account_limits" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "batas_maksimal_saldo" REAL NOT NULL DEFAULT 2000000,
    "akses_transfer" BOOLEAN NOT NULL DEFAULT false,
    "akses_tarik_tunai" BOOLEAN NOT NULL DEFAULT false,
    "akses_fitur_lanjutan" BOOLEAN NOT NULL DEFAULT false,
    "waktu_diperbarui" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "user_account_limits_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "user_account_limits_user_id_key" ON "user_account_limits"("user_id");
