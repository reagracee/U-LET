# User Flow: Beranda Dashboard & E-Wallet Vault Aggregator (US-05)

```mermaid
flowchart TD
    A([Mulai / Setelah Login / Splash]) --> B[Pengguna masuk ke Halaman Beranda Dashboard U-Let]
    B --> C[Sistem memuat profil pengguna & status verifikasi e-KYC secara real-time]
    C --> D[Sistem mengagregasi total likuiditas saldo dari seluruh e-wallet terhubung di Vault]

    D --> E{Apakah mode privasi masking saldo aktif?}
    E -- Ya (Hidden) --> F[Tampilkan total saldo disensor / masked: ******]
    E -- Tidak (Visible) --> G[Tampilkan nominal total likuiditas secara jelas]

    F --> H[Sistem memeriksa status kyc_status pengguna]
    G --> H

    H --> I{Apakah akun status UNVERIFIED?}
    I -- Ya --> J[Tampilkan banner peringatan batas limit saldo & transaksi]
    I -- Tidak --> K[Tampilkan akses fitur penuh tanpa pembatasan limit]

    J --> L[Sistem menampilkan E-Wallet Vault: GoPay, OVO, DANA, ShopeePay]
    K --> L

    L --> M[Sistem menampilkan Widget Aktivitas Transaksi Terbaru & Pintasan QRIS]
    M --> N{Pilihan Interaksi / Aksi Cepat Pengguna?}

    N -- Klik Menu Kirim --> O([Arahkan ke Modul Transfer Setup US-09])
    N -- Klik Menu Top-Up --> P([Arahkan ke Modul Top-Up Saldo US-08])
    N -- Klik Pintasan QRIS --> Q([Arahkan ke Modul QRIS Scanner US-05])
    N -- Klik Hubungkan E-Wallet Baru --> R([Arahkan ke Modul Connect E-Wallet US-07])
    N -- Klik Lihat Riwayat Lengkap --> S([Arahkan ke Halaman Riwayat Mutasi Transaksi])
    N -- Toggle Masking Mata Saldo --> E
```

**Terhubung ke**
US-05 Beranda Dashboard & E-Wallet Vault Aggregator. Mengatur alur tampilan utama aplikasi setelah login, pemuatan data profil dan status *e-KYC* secara *real-time*, agregasi matematis total likuiditas saldo dari seluruh dompet digital, fitur privasi penyensoran nominal (*masking*), peringatan banner limit bagi akun *unverified*, manajemen *vault e-wallet*, hingga penyediaan tombol aksi cepat (Kirim, Top-Up, QRIS Scanner, dan Riwayat Mutasi).

**Terhubung dengan User Story Lain**
- US-03 Login & US-01 Landing Page: Menjadi halaman tujuan utama (*Landing Dashboard*) begitu pengguna berhasil masuk sesi aktif.
- US-04 Verifikasi KTP & e-KYC: Menentukan kemunculan banner peringatan limit saldo apabila akun masih berstatus *unverified*.
- US-07 Connect & Manage E-Wallet: Menyediakan kontrol interaktif pada *E-Wallet Vault* di beranda untuk menghubungkan dompet baru.
- US-08 Top Up, US-09/10 Transfer, & US-05 QRIS Scanner: Menyediakan akses tombol pintasan aksi cepat (*quick actions*) menuju masing-masing modul transaksi.

**Dipakai Role Lain**
- UI/UX Designer: Merancang tata letak beranda (*dashboard layout*), kartu total saldo agregasi, tombol togle privasi mata, banner peringatan limit KYC, komponen kartu *E-Wallet Vault*, serta pintasan tombol aksi cepat (Kirim, Top-Up, QRIS).
- System Analyst: Menetapkan aturan rumus agregasi saldo lintas dompet, logika pengecekan status *kyc_status*, penanganan *state privacy masking*, serta arsitektur pemuatan data mutasi transaksi terbaru (*widget*).
- Vibe Coder/Developer: Mengimplementasikan fungsi agregasi API saldo multi-wallet, pengelolaan state *masking* lokal, logika render banner bersyarat berdasarkan status KYC, serta pengalihan *routing* tombol aksi cepat.
- QA: Menguji keakuratan total penjumlahan saldo gabungan, pengujian fungsi togle privasi masking angka, pengujian kemunculan banner limit pada akun unverified, serta pengujian ketepatan navigasi seluruh tombol aksi cepat di beranda.