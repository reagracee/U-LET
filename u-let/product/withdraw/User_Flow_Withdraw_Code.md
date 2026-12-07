# User Flow: Withdraw Saldo Utama U-Let (Tarik Tunai Berbasis Kode) (US-11)

```mermaid
flowchart TD
    A([Mulai]) --> B[Buka menu Withdraw / Tarik Tunai]
    B --> C[Sistem menampilkan Saldo Utama Main Balance]
    C --> D[Pilih metode penarikan: Indomaret, Alfamart, atau ATM Bank]
    D --> E[Pengguna memasukkan nominal penarikan]
    E --> F[Sistem melakukan validasi nominal & kecukupan saldo]
    F --> G{Saldo Cukup & Sesuai Batas?}

    G -- Tidak --> H[Tampilkan pesan error saldo kurang / tawarkan Top Up]
    H --> B

    G -- Ya --> I[Sistem menampilkan ringkasan penarikan & biaya admin]
    I --> J[Pengguna menekan Konfirmasi & masukkan PIN 6-digit U-Let]
    J --> K{PIN Valid?}

    K -- Tidak --> L[Tampilkan error PIN salah & batasi percobaan]
    L --> J

    K -- Ya --> M[Sistem memotong/menahan saldo & generate kode transaksi penarikan]
    M --> N{Cek Metode Penarikan}

    N -- Indomaret / Alfamart --> O[Tampilkan Halaman Sukses: Barcode yang bisa di-scan, Teks Kode, Countdown Timer 1 Jam, & Instruksi Gerai]
    N -- ATM Bank --> P[Tampilkan Halaman Sukses: Nomor Kode Penarikan Tanpa Kartu, Countdown Timer 1 Jam, & Instruksi ATM]

    O --> Q{Status Penggunaan Kode / Waktu Berjalan}
    P --> Q

    Q -- Kode berhasil dipindai/digunakan di gerai/ATM --> R[Partner memverifikasi kode sukses]
    R --> S[Status SUCCESS: Saldo terpotong permanen & resi tercatat]
    S --> Z([Selesai])

    Q -- Waktu 1 jam habis / Belum digunakan --> T[Sistem mengubah status transaksi menjadi EXPIRED]
    T --> U[Sistem melakukan verifikasi real-time ke partner]
    U --> V{Apakah kode sedang diproses partner?}
    V -- Ya --> R
    V -- Tidak --> W[Sistem menginisiasi pengembalian dana otomatis]
    W --> X[Status REFUNDED: Dana dikembalikan sepenuhnya ke Saldo Utama]
    X --> Z
```

**Terhubung ke**
US-11 Withdraw Saldo Utama U-Let (Tarik Tunai Berbasis Kode). Mengatur alur penarikan berbasis kode token fisik serta elemen visual **barcode yang dapat dipindai (*scannable barcode*) di atas kode transaksi** khusus untuk metode Indomaret dan Alfamart (serta kode penarikan kartu untuk ATM Bank), verifikasi PIN, manajemen masa berlaku kode selama 1 jam, hingga mekanisme pembatalan otomatis (*refund*) jika kedaluwarsa sesuai BR-01 hingga BR-08.

**Terhubung dengan User Story Lain**
- US-01 Auth & Onboarding: Verifikasi keamanan otorisasi transaksi menggunakan PIN 6-digit U-Let.
- US-08 Top Up: Jalur alternatif ketika saldo utama pengguna tidak mencukupi saat hendak melakukan penarikan.
- US-12 / US-13 Account Activity & Transaction Notifications: Mengirimkan pemberitahuan status keberhasilan, masa berlaku kode, ataupun status *refund* penarikan kepada pengguna.

**Dipakai Role Lain**
- UI/UX Designer: Merancang halaman pilihan metode penarikan, halaman ringkasan, input PIN, serta tampilan halaman khusus yang memuat **barcode di atas teks kode penarikan** beserta *countdown timer* 1 jam untuk gerai ritel.
- System Analyst: Menetapkan aturan pembuatan kode unik, integrasi rendering *barcode*, batas kedaluwarsa (*expiry time*), serta prosedur sinkronisasi rekonsiliasi *refund* otomatis dengan *partner*.
- Vibe Coder/Developer: Mengimplementasikan integrasi API pencairan berbasis kode, pustaka generator *barcode*, pengelolaan timer kedaluwarsa, serta logika *refund* sistemik yang aman dari konflik data.
- QA: Menguji skenario pemindaian *barcode* di kasir Indomaret/Alfamart, pengujian kedaluwarsa kode melewati 1 jam (memastikan *refund* berhasil masuk kembali ke saldo utama), serta pencegahan *refund* pada kode yang sedang aktif diproses.