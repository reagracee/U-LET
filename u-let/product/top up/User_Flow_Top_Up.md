# User Flow: Top Up Saldo U-Let (US-08)

```mermaid
flowchart TD
    A([Mulai]) --> B[Buka Halaman Utama / Dashboard U-Let]
    B --> C[Pilih menu Top Up]
    C --> D[Sistem menampilkan pilihan metode pembayaran]
    D --> E{Kategori Metode?}

    E -- Rekomendasi Utama --> F[Pilih Indomaret, Alfamart, atau Bank Transfer]
    E -- Alternatif --> G[Pilih Connected E-Wallet atau QRIS]

    F --> H[Pengguna memasukkan nominal top up]
    G --> H

    H --> I{Nominal Valid (Batas Min & Max)?}
    I -- Tidak --> J[Tampilkan pesan error batas minimum/maksimum]
    J --> H

    I -- Ya --> K[Sistem menampilkan Halaman Ringkasan Transaksi]
    K --> L[Pengguna meninjau rincian & menekan konfirmasi pembayaran]
    L --> M[Sistem generate Unique Transaction ID & kirim permintaan ke Payment Provider]
    M --> N[Sistem menampilkan layar instruksi pembayaran & status PENDING dengan Expiry Time]

    N --> O{Hasil Callback / Webhook dari Payment Provider?}
    O -- Sukses Terverifikasi --> P[Saldo internal U-Let bertambah, notifikasi sukses muncul, Status SUCCESS]
    P --> Q([Selesai])

    O -- Gagal / Kedaluwarsa (Expired) --> R[Saldo tidak bertambah & Status berubah menjadi EXPIRED / FAILED]
    R --> Q
```

**Terhubung ke**
US-08 Top Up Saldo U-Let. Mengakomodasi alur pengisian saldo dengan pembedaan kategori metode rekomendasi utama (Indomaret, Alfamart, Bank Transfer) dan alternatif, validasi nominal, halaman ringkasan, pembuatan instruksi pembayaran, hingga siklus pembaruan saldo berbasis *webhook/callback*.

**Terhubung dengan User Story Lain**
- US-01 Auth & Onboarding: Memastikan pengguna telah terautentikasi dan memiliki akses akun aktif di Dashboard.
- US-06 & US-07 Alokasi & E-Wallet: Terhubung dengan kapabilitas e-wallet eksternal apabila dipilih sebagai metode alternatif top up.
- US-12 / US-13 Account Activity & Transaction Notifications: Mengirimkan pemberitahuan status transaksi (Pending, Success, Failed/Expired) serta pembaruan saldo kepada pengguna.

**Dipakai Role Lain**
- UI/UX Designer: Merancang antarmuka pemilihan metode top up (dengan penekanan visual pada rekomendasi utama), layar input nominal, halaman ringkasan transaksi, dan halaman instruksi pembayaran (kode bayar/VA).
- System Analyst: Menetapkan aturan batas minimum/maksimum top up, logika pembuatan ID transaksi unik, serta penanganan status *webhook* dari *payment provider*.
- Vibe Coder/Developer: Mengimplementasikan integrasi API *payment gateway*, manajemen state status transaksi (*Pending/Success/Expired*), serta fungsi penambahan saldo otomatis.
- QA: Menguji skenario top up melalui Indomaret, Alfamart, dan Bank Transfer, pengujian validasi batas nominal, serta pengujian skenario pembayaran kedaluwarsa (*expired*).