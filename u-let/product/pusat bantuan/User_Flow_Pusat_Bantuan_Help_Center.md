# User Flow: Pusat Bantuan (Help Center) (US-26)

```mermaid
flowchart TD
    A([Mulai / Dari Halaman Utama atau Dashboard Website U-LET]) --> B[Sistem memeriksa status sesi aktif pengguna pada website]
    B --> C{Apakah sesi login aktif?}

    C -- Tidak / Sesi Kedaluwarsa --> D([Arahkan ke Halaman Login US-03])
    C -- Ya (Aktif) --> E[Pengguna memilih menu 'Pusat Bantuan' pada navigasi website]

    E --> F[Sistem memuat & menampilkan Halaman Pusat Bantuan Terpusat]
    F --> G["Tampilkan Tiga Bagian Utama:<br/>1. Formulir Hubungi Tim U-LET<br/>2. Panel Panduan & Informasi Singkat U-LET<br/>3. Informasi Dukungan Call Center"]

    G --> H{Pilihan Interaksi Pengguna pada Halaman?}

    %% Jalur 1: Membaca Panduan & Informasi
    H -- Membaca Panel Panduan / FAQ --> I{Apakah fitur FAQ lengkap aktif?}
    I -- Belum Aktif (AF-05) --> J[Tampilkan informasi ringkas cara kerja U-LET & anjuran Reference ID tanpa tautan rusak]
    J --> G
    I -- Aktif --> K[Tampilkan panduan/FAQ sesuai ketersediaan fitur sistem]
    K --> G

    %% Jalur 2: Melihat Informasi Call Center
    H -- Melihat Jalur Call Center --> L[Pengguna membaca informasi kontak dukungan lanjutan Call Center U-LET]
    L --> G

    %% Jalur 3: Mengisi & Mengirim Formulir Laporan Kendala
    H -- Mengisi Formulir Pelaporan Kendala --> M[Pengguna memilih 'Kategori Kendala' wajib:<br/>Akun Pengguna, Akun Tertaut, Saldo & Transaksi, dll]
    M --> N[Pengguna mengisi 'Reference ID' opsional maksimal 40 karakter jika terkait transaksi]
    N --> O[Pengguna menuliskan 'Deskripsi Kendala' wajib pada area teks]
    O --> P[Sistem memperbarui penghitung jumlah karakter secara real-time 0 - 1.000 karakter]
    P --> Q[Pengguna menekan tombol 'Kirim Laporan']

    %% Validasi Form
    Q --> R{Apakah 'Kategori Kendala' sudah dipilih? (BR-01, AF-01)}
    R -- Belum Dipilih --> S[Tandai kolom Kategori tidak valid, tampilkan pesan error, & fokuskan kursor ke kolom Kategori]
    S --> M

    R -- Sudah Dipilih --> T{Apakah 'Deskripsi Kendala' >= 10 karakter setelah di-trim & <= 1.000? (BR-03, AF-02)}
    T -- Kurang dari 10 Karakter / Kosong --> U[Tandai kolom Deskripsi tidak valid, tampilkan pesan error minimal 10 karakter, & fokuskan ke kolom Deskripsi]
    U --> O

    T -- Valid --> V[Sistem mencatat laporan kendala pengguna beserta data referensi terkait]
    V --> W[Sistem menampilkan Dialog Konfirmasi: Laporan diterima & diproses maksimal dalam 1 minggu BR-04]
    W --> X[Pengguna menekan tombol konfirmasi / menutup dialog AF-04]
    X --> Y[Sistem menutup dialog, memulihkan posisi scroll & fokus layar, serta me-reset formulir ke kondisi awal BR-06]
    Y --> Z([Selesai])
```

**Terhubung ke**
US-26 Pusat Bantuan (Help Center). Mengatur alur akses layanan bantuan terpusat pada website U-LET bagi pengguna terautentikasi, mencakup penayangan informasi ringkas cara kerja platform (saldo tetap berada di sumber dana asal tanpa ditampung oleh U-LET), akses panduan/FAQ aman tanpa tautan rusak, informasi pendampingan lanjutan melalui call center, serta alur pelaporan kendala melalui formulir tervalidasi (kategori wajib, *Reference ID* opsional, deskripsi 10–1.000 karakter dengan penghitung berjalan), dialog konfirmasi estimasi penanganan maksimal 1 minggu, hingga reset formulir dan pemulihan fokus layar setelah dialog ditutup.

**Terhubung dengan User Story Lain**

* US-03 Autentikasi / Login: Menjadi prasyarat validasi sesi aktif sebelum pengguna dapat mengakses halaman Pusat Bantuan pada website U-LET.

* US-05 Beranda Dashboard: Menyediakan titik akses menu navigasi utama menuju modul Pusat Bantuan.

* US-07 Menghubungkan dan Mengelola E-Wallet: Terkait secara kontekstual apabila kendala yang dilaporkan pengguna berada pada kategori *Akun Tertaut*.

* US-21 Riwayat Transaksi Multi-Wallet & Audit Log: Menjadi sumber rujukan bagi pengguna untuk menyalin *Reference ID* transaksi saat melaporkan kendala pada kategori *Saldo & Transaksi*.

**Dipakai Role Lain**

* UI/UX Designer: Merancang tata letak terpadu halaman Pusat Bantuan yang memuat formulir pelaporan kendala, panel informasi panduan cara kerja platform, kartu informasi dukungan call center, indikator penghitung karakter langsung, penanda validasi kolom error, serta modal dialog konfirmasi pengiriman.

* System Analyst: Menetapkan aturan validasi input formulir (`BR-01` hingga `BR-06`), batasan karakter deskripsi setelah di-*trim*, penanganan *fallback* aman apabila halaman FAQ lengkap belum aktif (`AF-05`), serta struktur penyimpanan tiket laporan kendala beserta metadata referensi transaksi.

* Vibe Coder/Developer: Mengimplementasikan validasi formulir sisi klien dan server, penghitung karakter *real-time* (`0/1000`), manajemen fokus otomatis ke kolom pertama yang tidak valid (`AF-03`), kontrol modal dialog konfirmasi beserta mekanisme reset *state* formulir, dan pemeliharaan posisi gulir halaman.

* QA: Menguji pengiriman laporan valid hingga muncul dialog konfirmasi estimasi 1 minggu, menguji skenario validasi gagal (kategori kosong, deskripsi kurang dari 10 karakter setelah di-*trim*, pengisian parsial), memverifikasi reset formulir dan posisi layar saat dialog ditutup, serta memastikan panel panduan tetap tampil rapi tanpa *broken link* ketika FAQ belum tersedia.