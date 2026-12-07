# User Flow: Pembayaran PDAM (Water Bill Payment) (US-19)

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka menu Pembayaran PDAM]
    B --> C[Sistem menampilkan kolom pencarian & daftar wilayah/perusahaan PDAM]
    C --> D[Pengguna mencari atau memilih PDAM tujuan (misal: PDAM Kota Depok)]
    D --> E[Pengguna memasukkan ID Pelanggan PDAM]
    E --> F[Sistem memvalidasi format ID Pelanggan]
    F --> G{ID Valid?}

    G -- Tidak Valid --> H[Tampilkan pesan error format ID salah]
    H --> E

    G -- Valid --> I[Sistem melakukan inquiry data tagihan dari biller PDAM]
    I --> J{Tagihan Ditemukan & Belum Lunas?}
    J -- Tidak Ditemukan / Sudah Lunas --> K[Tampilkan informasi tagihan tidak tersedia / sudah lunas]
    K --> D

    J -- Ditemukan --> L[Sistem menampilkan Informasi Pelanggan & Rincian Tagihan (Periode, air, denda, & biaya admin)]
    L --> M[Pengguna menekan tombol konfirmasi pembayaran / Bayar]
    M --> N[Sistem memeriksa kecukupan saldo & meminta autentikasi keamanan (PIN/Biometrik)]
    N --> O{Autentikasi & Saldo Cukup?}

    O -- Tidak --> P[Tampilkan error saldo kurang / PIN salah]
    P --> M

    O -- Ya --> Q[Sistem mengirimkan permintaan transaksi PDAM ke biller dengan nomor referensi unik]
    Q --> R{Status Respons Penyedia Layanan?}

    R -- SUCCESS (Berhasil) --> S[Saldo terpotong permanen & Sistem men-generate struk Bukti Pembayaran Lunas]
    S --> Z([Selesai])

    R -- PENDING (Menunggu) --> T[Sistem mencatat transaksi pending & melakukan pengecekan berkala tanpa duplikasi (double-processing)]
    T --> U[Tampilkan struk status Pending]
    U --> Z

    R -- FAILED (Gagal) --> V[Sistem membatalkan transaksi]
    V --> W{Apakah saldo sempat terdebit?}
    W -- Ya --> X[Sistem memicu rekonsiliasi & proses pengembalian dana otomatis (refund) ke akun pengguna]
    W -- Tidak --> Y[Tampilkan informasi transaksi gagal]
    X --> Y
    Y --> Z
```

**Terhubung ke**
US-19 Pembayaran PDAM (Water Bill Payment). Mengatur alur pembayaran tagihan air daerah mulai dari pencarian wilayah/perusahaan PDAM, penginputan ID Pelanggan, proses *inquiry* data tagihan aktual beserta rincian denda dan biaya admin, konfirmasi pembayaran, otorisasi keamanan PIN/Biometrik, hingga penanganan status transaksi secara andal (*Success, Pending, Failed*) termasuk rekonsiliasi *refund* otomatis jika saldo terlanjur terdebit pada transaksi gagal.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan akses pintasan langsung menuju fitur pembayaran utilitas PDAM.
- US-01 Auth & Onboarding: Memastikan otorisasi keamanan transaksi menggunakan PIN atau biometrik terverifikasi.
- US-12 Smart Budgeting: Berintegrasi dalam mencatat pengeluaran pembayaran tagihan air bulanan ke dalam kategori pengeluaran utilitas rutin.
- US-13 Account Activity & Transaction Notifications: Mengirimkan struk digital bukti pembayaran lunas serta pemberitahuan status transaksi kepada pengguna.

**Dipakai Role Lain**
- UI/UX Designer: Merancang halaman pencarian wilayah PDAM, formulir input ID Pelanggan, layar rincian informasi pelanggan dan tagihan air (periode, denda, admin), halaman konfirmasi, serta layar struk bukti pembayaran lunas (*Berhasil, Pending, Gagal*).
- System Analyst: Menetapkan aturan validasi format ID Pelanggan PDAM, logika *inquiry* data tagihan air daerah, mekanisme pencegahan *double-processing* pada status *pending*, serta alur rekonsiliasi *refund* otomatis untuk transaksi gagal.
- Vibe Coder/Developer: Mengimplementasikan integrasi API *biller* PDAM regional, logika pengecekan saldo, manajemen state status transaksi, serta modul pemrosesan referensi unik (*audit trail*).
- QA: Menguji skenario pencarian wilayah PDAM, pengujian ID Pelanggan tidak valid atau tagihan sudah lunas, pengujian transaksi sukses beserta struk lunas, serta validasi penanganan skenario *pending* dan *refund* otomatis pada transaksi gagal.