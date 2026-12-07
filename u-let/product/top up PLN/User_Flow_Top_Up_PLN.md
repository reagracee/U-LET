# User Flow: Top Up PLN (Token, Pascabayar, & Non-Taglis) (US-18)

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka menu Top Up PLN]
    B --> C[Pengguna memasukkan ID Pelanggan atau Nomor Meter / Registrasi]
    C --> D[Sistem memvalidasi format ID Pelanggan]
    D --> E{ID Valid?}

    E -- Tidak Valid --> F[Tampilkan pesan error format ID salah / tidak dikenali]
    F --> C

    E -- Valid --> G[Pengguna memilih Jenis Layanan PLN]
    G --> H{Pilih Layanan?}

    H -- Token PLN (Prabayar) --> I[Sistem menampilkan daftar pilihan nominal token, harga, & perkiraan kWh]
    I --> J[Pengguna memilih nominal token yang diinginkan]
    J --> K[Sistem menampilkan Halaman Konfirmasi Pembayaran (ID Pelanggan, nama, nominal, perkiraan kWh, harga, & total tagihan)]

    H -- Pascabayar --> L[Sistem melakukan inquiry data tagihan bulanan dari biller PLN]
    L --> M{Tagihan Ditemukan?}
    M -- Tidak Ditemukan / Sudah Lunas --> N[Tampilkan informasi tagihan tidak tersedia / sudah lunas]
    N --> G
    M -- Ditemukan --> O[Sistem menampilkan Rincian Tagihan Pascabayar (Periode, nama, total tagihan, & biaya admin)]
    O --> K

    H -- Non-Taglis --> P[Sistem melakukan inquiry data layanan non-tagihan (penyambungan baru/perubahan daya)]
    P --> Q[Sistem menampilkan rincian registrasi Non-Taglis & total biaya]
    Q --> K

    K --> R[Pengguna menekan tombol konfirmasi pembayaran]
    R --> S[Sistem memeriksa kecukupan saldo & meminta autentikasi keamanan (PIN/Biometrik)]
    S --> T{Autentikasi & Saldo Cukup?}

    O -- Tidak --> U[Tampilkan error saldo kurang / PIN salah]
    U --> R

    O -- Ya --> V[Sistem mengirimkan permintaan transaksi PLN ke penyedia layanan / biller dengan nomor referensi unik]
    V --> W{Status Respons Penyedia Layanan?}

    W -- SUCCESS (Berhasil) --> X[Saldo terpotong permanen & Sistem men-generate struk transaksi]
    X --> Y{Jenis Layanan?}
    Y -- Token PLN --> Z[Struk menampilkan Nomor Token Listrik Stroom Token]
    Y -- Pascabayar / Non-Taglis --> Z1[Struk menampilkan Bukti Pembayaran Lunas]
    Z --> End([Selesai])
    Z1 --> End

    W -- PENDING (Menunggu) --> AA[Sistem mencatat transaksi pending & melakukan pengecekan berkala tanpa duplikasi (double-processing)]
    AA --> AB[Tampilkan struk status Pending]
    AB --> End

    W -- FAILED (Gagal) --> AC[Sistem membatalkan transaksi]
    AC --> AD{Apakah saldo sempat terdebit?}
    AD -- Ya --> AE[Sistem memicu rekonsiliasi & proses pengembalian dana otomatis (refund) ke akun pengguna]
    AD -- Tidak --> AF[Tampilkan informasi transaksi gagal]
    AE --> AF
    AF --> End
```

**Terhubung ke**
US-18 Top Up PLN (Token, Pascabayar, & Non-Taglis). Mengatur alur pembayaran layanan kelistrikan PLN mulai dari penginputan ID Pelanggan, pemilihan jenis layanan (*Token Prabayar, Pascabayar, dan Non-Taglis*), proses *inquiry* data tagihan atau perkiraan kWh, konfirmasi pembayaran, otorisasi keamanan, hingga penanganan status transaksi secara andal (*Success, Pending, Failed*) termasuk penerbitan nomor *Stroom Token* dan rekonsiliasi *refund* otomatis jika saldo terlanjur terdebit pada transaksi gagal.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan akses pintasan langsung menuju fitur pembayaran utilitas PLN.
- US-01 Auth & Onboarding: Memastikan otorisasi keamanan transaksi menggunakan PIN atau biometrik terverifikasi.
- US-12 Smart Budgeting: Berintegrasi dalam mencatat pengeluaran tagihan listrik atau pembelian token ke dalam kategori pengeluaran utilitas rutin.
- US-13 Account Activity & Transaction Notifications: Mengirimkan struk digital berisikan nomor token atau bukti lunas serta pemberitahuan status transaksi kepada pengguna.

**Dipakai Role Lain**
- UI/UX Designer: Merancang tata letak halaman PLN dengan input ID Pelanggan, tab pilihan layanan (*Token, Pascabayar, Non-Taglis*), kartu pilihan nominal token, layar rincian tagihan bulanan, halaman konfirmasi, serta layar struk yang memuat nomor *Stroom Token* atau bukti pembayaran.
- System Analyst: Menetapkan aturan validasi ID Pelanggan PLN, logika *inquiry* data tagihan bulanan dan non-taglis, mekanisme pencegahan *double-processing* pada status *pending*, serta alur rekonsiliasi *refund* otomatis untuk transaksi gagal.
- Vibe Coder/Developer: Mengimplementasikan integrasi API *biller* PLN eksternal, logika kalkulasi perkiraan kWh token, manajemen state status transaksi, serta modul pemrosesan referensi unik (*audit trail*).
- QA: Menguji skenario pembelian token prabayar, pembayaran tagihan pascabayar, pengujian ID Pelanggan tidak valid, pengujian transaksi sukses beserta kemunculan *Stroom Token*, serta validasi penanganan skenario *pending* dan *refund* otomatis pada transaksi gagal.