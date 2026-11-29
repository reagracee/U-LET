-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT,
    "nomor_hp" TEXT,
    "email" TEXT,
    "passwordHash" TEXT,
    "pin_hash" TEXT,
    "status_verifikasi" BOOLEAN NOT NULL DEFAULT false,
    "waktu_daftar" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "app_sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sudah_lihat_landing" BOOLEAN NOT NULL DEFAULT true,
    "pilihan_aksi" TEXT,
    "waktu_akses" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT,
    "userAgent" TEXT,
    "ipAddress" TEXT,
    CONSTRAINT "app_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "otp_verifications" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "kode_otp" TEXT NOT NULL,
    "kanal_pengiriman" TEXT NOT NULL,
    "sudah_terverifikasi" BOOLEAN NOT NULL DEFAULT false,
    "waktu_kadaluarsa" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "otp_verifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_nomor_hp_key" ON "users"("nomor_hp");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
