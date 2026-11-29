# User Flow: Menghubungkan dan Mengelola E-Wallet (US-07)

```mermaid
flowchart TD
    A([Mulai / Dari Beranda Website U-Let]) --> B{Apakah sudah ada E-Wallet yang terhubung?}

    %% Kondisi Empty State
    B -- Belum Ada (Empty State) --> C[Tampilkan informasi belum ada E-Wallet terhubung & tombol 'Hubungkan E-Wallet']
    C --> D[Pengguna menekan tombol 'Hubungkan E-Wallet']

    %% Kondisi Sudah Ada E-Wallet Terhubung
    B -- Sudah Ada --> E[Tampilkan E-Wallet Vault: Daftar E-Wallet terhubung, saldo masing-masing, & status koneksi]
    E --> F{Pilihan Tindakan Pengguna?}

    F -- Tambah E-Wallet Baru --> D
    F -- Putuskan Koneksi (Disconnect) --> G[Tampilkan modal konfirmasi pemutusan koneksi & pencabutan izin akses]
    G --> H{Konfirmasi Putuskan?}
    H -- Batal --> E
    H -- Ya, Putuskan --> I[Sistem mencabut token akses API & menghapus e-wallet dari Vault]
    I --> J[Tampilkan notifikasi koneksi e-wallet berhasil diputus]
    J --> B

    F -- Autentikasi Ulang (Token Expired) --> K[Sistem mendeteksi status koneksi kedaluwarsa & pengguna klik 'Hubungkan Ulang']
    K --> L

    %% Alur Pemilihan & Otorisasi E-Wallet
    D --> L[Sistem menampilkan Daftar Provider E-Wallet didukung: GoPay, OVO, DANA, ShopeePay beserta status koneksi]
    L --> M[Pengguna memilih salah satu provider E-Wallet yang belum terhubung]
    M --> N[Sistem menampilkan Halaman Persetujuan Akses Data: Jenis data saldo/mutasi, tujuan penggunaan, & durasi izin]
    N --> O{Pengguna Setuju Memberikan Izin Akses?}

    O -- Tidak Setuju / Batal --> P[Tampilkan pesan proses penghubungan dibatalkan & opsi ulangi]
    P --> L

    O -- Setuju & Lanjut --> Q[Sistem mengarahkan peramban ke Halaman Autentikasi Resmi Provider E-Wallet via OAuth / SNAP BI]
    Q --> R[Pengguna menyelesaikan verifikasi identitas & OTP/PIN langsung di kanal resmi provider tanpa disimpan U-Let]
    R --> S{Hasil Autentikasi & Otorisasi Provider?}

    S -- Gagal / Dibatalkan di Provider --> T[Provider mengarahkan kembali ke website U-Let dengan status gagal]
    T --> U[Tampilkan notifikasi kegagalan penghubungan & tombol 'Coba Lagi']
    U --> L

    S -- Berhasil (Authorized) --> V[Provider mengirimkan authorization code / token akses ke callback URL website U-Let]
    V --> W[Sistem memverifikasi token, menyimpan kredensial API terenkripsi, & menarik data saldo awal]
    W --> X[Tampilkan notifikasi keberhasilan penghubungan E-Wallet]
    X --> E
```

**Terhubung ke**
US-07 Menghubungkan dan Mengelola E-Wallet (Connect & Manage E-Wallet). Mengatur alur integrasi dompet digital pihak ketiga (*GoPay, OVO, DANA, ShopeePay*) ke dalam platform website U-Let, mulai dari penanganan kondisi kosong (*Empty State*), pemilihan penyedia layanan, pemberian persetujuan akses data secara transparan (*Data Access Consent*), pengalihan autentikasi ke kanal resmi penyedia (*OAuth / SNAP BI*) tanpa menyimpan PIN/OTP di U-Let, pemrosesan token terenkripsi, hingga pengelolaan dompet terhubung (penambahan dompet baru, pemutusan koneksi, dan autentikasi ulang saat sesi kedaluwarsa).

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard & E-Wallet Vault Aggregator: Menampilkan kartu status koneksi dan saldo masing-masing e-wallet yang berhasil ditautkan serta mengagregasi total likuiditasnya.
- US-09 Transfer & US-11 Smart AI Recommendation: Menggunakan daftar e-wallet terhubung sebagai sumber dana aktif untuk transaksi dan kalkulasi optimasi AI.

**Dipakai Role Lain**
- UI/UX Designer: Merancang tampilan *Empty State* pada E-Wallet Vault, modal pemilihan provider e-wallet, layar transparansi persetujuan akses data (*Consent Screen*), animasi pengalihan ke halaman otorisasi eksternal, notifikasi sukses/gagal, serta kontrol manajemen (*Disconnect* & *Re-authenticate*).
- System Analyst: Menetapkan spesifikasi alur OAuth 2.0 / standar SNAP BI, ruang lingkup akses data (*scopes*), manajemen penyimpanan token terenkripsi, serta mekanisme pencabutan token (*token revocation*) saat koneksi diputus.
- Vibe Coder/Developer: Mengimplementasikan integrasi API *redirect* OAuth penyedia e-wallet, penanganan *callback URL* pada website, enkripsi penyimpanan *access/refresh token*, serta sinkronisasi penarikan saldo real-time.
- QA: Menguji tampilan *Empty State*, pengujian alur pembatalan pada layar persetujuan maupun halaman otorisasi provider, verifikasi keamanan bahwa PIN/OTP e-wallet tidak pernah terekam di website U-Let, serta pengujian pemutusan koneksi dan autentikasi ulang saat token kedaluwarsa.