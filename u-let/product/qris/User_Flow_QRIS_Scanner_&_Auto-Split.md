# User Flow: QRIS Scanner, Promo Hub, & Smart Auto-Split Engine (US-05)

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka menu QRIS Scanner]
    B --> C{Pilih Metode Pemindaian?}

    C -- Live Camera Scan --> D[Kamera memindai kode QR fisik]
    C -- Import Galeri --> E[Pengguna mengunggah gambar QRIS dari memori perangkat]

    D --> F[Sistem mem-parse payload QRIS: Merchant Name, NMID, & Total Bill]
    E --> F

    F --> G[Sistem menampilkan halaman Checkout dengan Draggable Promo Hub Sheet]
    G --> H[Pengguna memilih Mode Alokasi Saldo]

    H -- Tab 1: Smart Auto-Split (Default) --> I[AI menghitung kombinasi e-wallet terhemat berdasarkan promo & saldo tertinggi]
    I --> J[Pengguna menekan Terapkan Rekomendasi Cerdas]

    H -- Tab 2: Kustom Manual --> K[Pengguna memasukkan nominal pemotongan per e-wallet secara mandiri]

    J --> L[Sistem menghitung validasi real-time: Sisa Alokasi = Total Tagihan - Total Alokasi]
    K --> L

    L --> M{Sisa Alokasi == Rp0?}
    M -- Belum (Sisa != 0) --> N[Tombol Bayar Sekarang BERSTATUS DISABLED]
    N --> H

    M -- Saja (Sisa == 0) --> O[Tombol Bayar Sekarang AKTIF warna hijau #6EC030]
    O --> P[Pengguna menekan tombol Bayar Sekarang]
    P --> Q[Sistem memunculkan pop-up input PIN Transaksi 6-digit]
    Q --> R{PIN Valid?}

    R -- Tidak --> S[Tampilkan error PIN salah & batasi percobaan]
    S --> Q

    R -- Ya --> T[Sistem mengeksekusi API SNAP BI secara Atomic All-or-Nothing]
    T --> U{Semua e-wallet berhasil terpotong?}

    U -- Gagal Parsial (Ada yang gagal) --> V[Sistem menjalankan Atomic Rollback 100% & mengembalikan saldo]
    V --> W[Tampilkan informasi transaksi gagal & pembatalan]
    W --> Z([Selesai])

    U -- Semua Berhasil (Settled) --> X[Sistem men-generate Transaction ID: ULET-XXXXXX]
    X --> Y[Tampilkan Resi Digital dengan badge SNAP SETTLED 🔒 & rincian multi-wallet]
    Y --> Z
```

**Terhubung ke**
US-05 QRIS Scanner, Promo Hub, & Smart Auto-Split Engine. Mengatur alur pemindaian kode QRIS (kamera langsung maupun unggah galeri), pemilihan mode alokasi (*Smart Auto-Split* vs Kustom Manual), validasi real-time keseimbangan alokasi tagihan, otorisasi PIN 6-digit, hingga eksekusi transaksi atomik berbasis API SNAP BI dengan mekanisme *rollback* otomatis serta penerbitan resi berstatus `SNAP SETTLED 🔒`.

**Terhubung dengan User Story Lain**
- US-01 Auth & Onboarding: Otorisasi keamanan transaksi melalui verifikasi PIN 6-digit.
- US-06 & US-07 Alokasi & E-Wallet: Menyediakan sumber data saldo aktif dan riwayat/preferensi e-wallet terhubung untuk diperhitungkan oleh *Smart Auto-Split Engine*.
- US-10 Transfer Execution: Menggunakan standar logika eksekusi transaksi dan penanganan status yang selaras dengan prinsip atomik.
- US-12 / US-13 Account Activity & Transaction Notifications: Mengirimkan pemberitahuan instan (*Toast*, *Push*, *In-App*) begitu transaksi QRIS berhasil diselesaikan atau dibatalkan.

**Dipakai Role Lain**
- UI/UX Designer: Merancang antarmuka *scanner* dengan tombol utilitas (senter, galeri, bantuan), *Draggable Promo Hub Sheet*, tab alokasi (Auto-Split vs Manual), status tombol dinamis, pop-up PIN, hingga resi digital berlabel SNAP.
- System Analyst: Menetapkan spesifikasi *parsing* payload QRIS, algoritma rekomendasi *Smart Auto-Split*, rumus validasi real-time, dan aturan transaksi atomik SNAP BI.
- Vibe Coder/Developer: Mengimplementasikan pustaka pembaca QRIS (*camera/gallery parser*), logika kalkulasi alokasi *frontend/backend*, integrasi API SNAP BI dengan penanganan *rollback*, serta *generator* ID transaksi `ULET-XXXXXX`.
- QA: Menguji skenario pemindaian QRIS via kamera & galeri, keakuratan alokasi *Smart Auto-Split*, pengujian tombol *disabled/enabled* saat sisa alokasi belum/sudah nol, serta pengujian skenario kegagalan parsial (*atomic rollback*).