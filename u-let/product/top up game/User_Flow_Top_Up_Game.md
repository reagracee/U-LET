# User Flow: Top Up Game (Gaming Vouchers & Currency) (US-17)

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka menu Top Up Game]
    B --> C[Sistem menampilkan banner promosi & katalog game populer (Mobile Legends, PUBG Mobile, Free Fire, dll)]
    C --> D[Pengguna memilih salah satu game dari katalog]
    D --> E[Sistem menampilkan daftar produk top up (Jumlah Diamonds/mata uang virtual) & harga masing-masing]
    E --> F[Pengguna memilih produk top up yang diinginkan]
    F --> G[Pengguna memasukkan informasi akun tujuan (User ID & Zone ID / Server ID)]
    G --> H[Sistem memvalidasi format & kelengkapan informasi akun game]
    H --> I{Informasi Akun Valid?}

    I -- Tidak Valid --> J[Tampilkan pesan error format akun tidak lengkap / salah]
    J --> G

    I -- Valid --> K[Sistem menampilkan Halaman Konfirmasi Pembayaran (Game, akun tujuan, rincian produk, harga, & total tagihan)]
    K --> L[Pengguna menekan tombol pembayaran]
    L --> M[Sistem memeriksa kecukupan saldo & meminta autentikasi keamanan (PIN/Biometrik)]
    M --> N{Autentikasi & Saldo Cukup?}

    N -- Tidak --> O[Tampilkan error saldo kurang / PIN salah]
    O --> L

    N -- Ya --> P[Sistem mengirimkan permintaan transaksi top up game ke penyedia layanan / biller dengan nomor referensi unik]
    P --> Q{Status Respons Penyedia Layanan?}

    Q -- SUCCESS (Berhasil) --> R[Saldo terpotong permanen & Sistem men-generate struk dengan status Berhasil]
    R --> Z([Selesai])

    Q -- PENDING (Menunggu) --> S[Sistem mencatat transaksi pending & melakukan pengecekan berkala tanpa duplikasi (double-processing)]
    T --> U[Tampilkan struk status Pending]
    U --> Z

    Q -- FAILED (Gagal) --> V[Sistem membatalkan transaksi]
    V --> W{Apakah saldo sempat terdebit?}
    W -- Ya --> X[Sistem memicu rekonsiliasi & proses pengembalian dana otomatis (refund) ke akun pengguna]
    W -- Tidak --> Y[Tampilkan informasi transaksi gagal]
    X --> Y
    Y --> Z
```

**Terhubung ke**
US-17 Top Up Game (Gaming Vouchers & Currency). Mengatur alur pembelian mata uang virtual dan *voucher* game populer mulai dari penayangan banner promo dan katalog game, pemilihan produk top up, penginputan serta validasi informasi akun game (*User ID & Zone ID*), halaman konfirmasi pembayaran, otorisasi keamanan, hingga penanganan status transaksi secara andal (*Success, Pending, Failed*) termasuk rekonsiliasi *refund* otomatis jika saldo terlanjur terdebit pada transaksi gagal.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan akses pintasan langsung menuju fitur top up game dan hiburan digital.
- US-01 Auth & Onboarding: Memastikan otorisasi keamanan transaksi menggunakan PIN atau biometrik terverifikasi.
- US-12 Smart Budgeting: Berintegrasi dalam mencatat pengeluaran pembelian voucer game yang berhasil ke dalam kategori pengeluaran hiburan rutin.
- US-13 Account Activity & Transaction Notifications: Mengirimkan struk digital serta pemberitahuan status transaksi kepada pengguna.

**Dipakai Role Lain**
- UI/UX Designer: Merancang halaman promosi game, galeri katalog game berbasis poster/logo, daftar pilihan produk top up, formulir input User ID dan Zone ID, halaman konfirmasi, serta layar struk status transaksi (*Berhasil, Pending, Gagal*).
- System Analyst: Menetapkan aturan validasi format akun game, integrasi API *biller* voucher game eksternal, mekanisme pencegahan *double-processing* pada status *pending*, serta alur rekonsiliasi *refund* otomatis untuk transaksi gagal.
- Vibe Coder/Developer: Mengimplementasikan integrasi API pihak ketiga game, logika pengecekan saldo, manajemen state status transaksi, serta modul pemrosesan referensi unik (*audit trail*).
- QA: Menguji skenario pembelian voucer game populer, pengujian validasi User ID/Zone ID yang salah, pengujian transaksi sukses, serta validasi penanganan skenario *pending* dan *refund* otomatis pada transaksi gagal.