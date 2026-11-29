-- CreateTable
CREATE TABLE "supported_ewallet_providers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kode_provider" TEXT NOT NULL,
    "nama_provider" TEXT NOT NULL,
    "url_logo" TEXT,
    "kategori" TEXT NOT NULL DEFAULT 'E-WALLET',
    "status_layanan_aktif" BOOLEAN NOT NULL DEFAULT true,
    "waktu_diperbarui" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "user_ewallet_connections" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "nomor_akun_ewallet" TEXT NOT NULL,
    "saldo_terkini" REAL NOT NULL DEFAULT 0,
    "status_koneksi" TEXT NOT NULL DEFAULT 'CONNECTED',
    "access_token_encrypted" TEXT,
    "refresh_token_encrypted" TEXT,
    "waktu_token_kadaluarsa" DATETIME,
    "waktu_terhubung" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "waktu_sinkronisasi_terakhir" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "user_ewallet_connections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "user_ewallet_connections_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "supported_ewallet_providers" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ewallet_access_consents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "connection_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "ruang_lingkup_akses" TEXT NOT NULL DEFAULT 'READ_BALANCE,READ_TRANSACTIONS',
    "tujuan_penggunaan" TEXT NOT NULL DEFAULT 'Agregasi saldo dan riwayat transaksi pada U-LET',
    "status_persetujuan" BOOLEAN NOT NULL DEFAULT true,
    "waktu_disetujui" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "waktu_berakhir_persetujuan" DATETIME,
    "waktu_dicabut" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ewallet_access_consents_connection_id_fkey" FOREIGN KEY ("connection_id") REFERENCES "user_ewallet_connections" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ewallet_connection_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "jenis_aktivitas" TEXT NOT NULL,
    "status_hasil" TEXT NOT NULL DEFAULT 'SUCCESS',
    "keterangan_pesan" TEXT NOT NULL,
    "waktu_aktivitas" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ewallet_connection_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ewallet_connection_logs_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "supported_ewallet_providers" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "supported_ewallet_providers_kode_provider_key" ON "supported_ewallet_providers"("kode_provider");
