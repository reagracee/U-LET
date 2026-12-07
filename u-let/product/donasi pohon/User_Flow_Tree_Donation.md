# User Flow: Donasi Pohon (Tree Donation & Green Initiative) (US-20)

```mermaid
flowchart TD
    A([Mulai]) --> B{Pilih Jalur Donasi?}

    B -- Donasi Saat Checkout Transaksi --> C[Sistem menampilkan opsi donasi opsional (Rp100, Rp200, atau Rp300) pada halaman konfirmasi]
    C --> D{Pengguna memilih donasi?}
    D -- Lewati / Tidak Pilih --> E[Lanjut ke pembayaran transaksi utama tanpa donasi]
    D -- Pilih Nominal (Rp100/200/300) --> F[Sistem menambahkan nominal donasi secara terpisah ke total pembayaran utama]
    F --> G[Pengguna mengonfirmasi & menyelesaikan pembayaran transaksi utama]

    B -- Donasi Langsung via Menu Utama --> H[Pengguna membuka menu Donasi Pohon]
    H --> I[Sistem menampilkan daftar program penghijauan & mitra resmi]
    I --> J[Pengguna memilih program & menentukan nominal donasi (pilihan tetap / kustom)]
    J --> K[Sistem menampilkan ringkasan donasi & rincian pembayaran]
    K --> L[Pengguna menekan konfirmasi & otorisasi PIN / Biometrik]
    L --> M[Sistem memeriksa saldo & memproses pembayaran donasi]

    G --> N{Pembayaran Transaksi Utama Sukses?}
    M --> O{Pembayaran Donasi Langsung Sukses?}

    N -- Ya --> P[Sistem mencatat donation_status = SUCCESS & distribution_status = WAITING_DISTRIBUTION]
    N -- Gagal / Dibatalkan / Refund --> Q[Sistem membatalkan / menyesuaikan pencatatan donasi terkait]

    O -- Ya --> P
    O -- Gagal / Pending --> R[Sistem menangani status pembayaran donasi (PENDING/FAILED)]

    P --> S[Sistem memperbarui riwayat donasi, kontribusi pribadi, & akumulasi komunitas]
    S --> T([Selesai])
    Q --> T
    R --> T
```

**Terhubung ke**
US-20 Donasi Pohon (Tree Donation & Green Initiative). Mengatur alur pemberian kontribusi penghijauan melalui dua jalur: donasi mikro sukarela saat *checkout* transaksi (*opt-in* manual Rp100, Rp200, atau Rp300) dan donasi langsung melalui menu khusus, pemrosesan pembayaran terpisah, pengelolaan status penyaluran (`WAITING_DISTRIBUTION` hingga `DISTRIBUTED`), serta pemantauan riwayat dan dampak lingkungan komunitas.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard & Seluruh Modul Transaksi (Top Up, Transfer, QRIS, PPOB): Menyediakan titik integrasi opsi donasi mikro sukarela pada halaman konfirmasi pembayaran (*checkout*).
- US-01 Auth & Onboarding: Memastikan otorisasi keamanan transaksi donasi langsung menggunakan PIN atau biometrik terverifikasi.
- US-12 Smart Budgeting: Berintegrasi dalam mencatat pengeluaran donasi langsung yang berhasil ke dalam kategori pengeluaran sosial/amal.

**Dipakai Role Lain**
- UI/UX Designer: Merancang komponen *checkbox* donasi mikro di halaman *checkout* transaksi, halaman utama Donasi Pohon, kartu program penghijauan, formulir input nominal kustom, serta halaman riwayat dan dasbor dampak lingkungan (*carbon offset / tree counter*).
- System Analyst: Menetapkan aturan pencatatan terpisah antara dana transaksi utama dan donasi, logika pembatalan pencatatan donasi jika transaksi utama di-*refund*, serta manajemen sinkronisasi status penyaluran dari mitra.
- Vibe Coder/Developer: Mengimplementasikan modul kalkulasi donasi mikro di keranjang pembayaran, integrasi API donasi langsung, pengelolaan state status pembayaran dan penyaluran, serta fungsi agregasi statistik kontribusi komunitas.
- QA: Menguji skenario pemilihan donasi mikro saat *checkout* (memastikan tidak terpilih otomatis/opt-in manual), pengujian donasi langsung dengan nominal kustom, pengujian pembatalan pencatatan donasi saat transaksi utama gagal/*refund*, serta validasi pelacakan status penyaluran.