-- CreateTable
CREATE TABLE "user_profiles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "nama_lengkap" TEXT NOT NULL,
    "url_foto_profil" TEXT,
    "nomor_hp" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "status_verifikasi_email" BOOLEAN NOT NULL DEFAULT false,
    "status_kyc" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "kode_referral" TEXT NOT NULL,
    "waktu_diperbarui" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "user_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "user_preferences" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "preferensi_bahasa" TEXT NOT NULL DEFAULT 'ID',
    "waktu_diperbarui" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "user_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "account_security_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "jenis_aksi" TEXT NOT NULL,
    "pin_hash_baru" TEXT,
    "konfirmasi_penghapusan" BOOLEAN NOT NULL DEFAULT false,
    "status_eksekusi" TEXT NOT NULL DEFAULT 'SUCCESS',
    "waktu_eksekusi" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "account_security_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "app_metadata" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "versi_aplikasi" TEXT NOT NULL DEFAULT '1.0.0',
    "url_syarat_ketentuan" TEXT NOT NULL DEFAULT '/terms',
    "url_kebijakan_privasi" TEXT NOT NULL DEFAULT '/privacy',
    "waktu_rilis" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "user_profiles_user_id_key" ON "user_profiles"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_profiles_kode_referral_key" ON "user_profiles"("kode_referral");

-- CreateIndex
CREATE UNIQUE INDEX "user_preferences_user_id_key" ON "user_preferences"("user_id");
