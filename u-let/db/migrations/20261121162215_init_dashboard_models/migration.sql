-- CreateTable
CREATE TABLE "user_dashboard_settings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "mode_privasi_saldo" BOOLEAN NOT NULL DEFAULT false,
    "total_saldo_agregasi" REAL NOT NULL DEFAULT 0,
    "waktu_sinkronisasi_terakhir" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "user_dashboard_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "connected_ewallets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "nama_provider" TEXT NOT NULL,
    "url_logo_provider" TEXT,
    "nomor_akun_ewallet" TEXT NOT NULL,
    "saldo_saat_ini" REAL NOT NULL DEFAULT 0,
    "status_koneksi" TEXT NOT NULL DEFAULT 'CONNECTED',
    "token_otorisasi_oauth" TEXT,
    "waktu_terhubung" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "waktu_pembaruan_saldo" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "connected_ewallets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dashboard_recent_activities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "transaction_id" TEXT,
    "jenis_transaksi" TEXT NOT NULL,
    "metode_atau_tujuan" TEXT NOT NULL,
    "nominal" REAL NOT NULL DEFAULT 0,
    "arah_arus_dana" TEXT NOT NULL DEFAULT 'OUT',
    "waktu_transaksi" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "dashboard_recent_activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "user_dashboard_settings_user_id_key" ON "user_dashboard_settings"("user_id");
