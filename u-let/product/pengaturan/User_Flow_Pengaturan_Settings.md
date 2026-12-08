# User Flow: Pengaturan (Settings) (US-25)

```mermaid
flowchart TD
    A([Mulai / Dari Halaman Utama atau Dashboard Website U-LET]) --> B[Sistem memeriksa status sesi aktif pengguna pada website]
    B --> C{Apakah sesi login aktif? (BR-01)}

    C -- Tidak / Sesi Kedaluwarsa --> D([Arahkan ke Halaman Login US-03])
    C -- Ya (Aktif) --> E[Pengguna memilih menu 'Pengaturan' pada navigasi website]

    E --> F[Sistem memuat & menampilkan Halaman Pengaturan Terpusat]
    F --> G["Tampilkan Daftar Menu Pengaturan:<br/>1. Profil<br/>2. PIN Keamanan<br/>3. Kelola Akun Tertaut<br/>4. Pengaturan Lainnya"]
    G --> H{Pilihan Menu Pengguna?}

    %% Jalur 1: Pengaturan Profil (US-06)
    H -- Klik 'Profil' --> I[Sistem mengarahkan pengguna ke Halaman Profil & Pengaturan]
    I --> J([Lanjut ke Alur Modul US-06: Profil & Pengaturan Akun])

    %% Jalur 2: PIN Keamanan (Ubah PIN Masuk)
    H -- Klik 'PIN Keamanan' --> K[Sistem mengarahkan ke bagian 'Kelola Akun' & menampilkan opsi 'Ubah PIN Masuk']
    K --> L[Pengguna memilih opsi 'Ubah PIN Masuk']
    L --> M["Sistem menampilkan Formulir Ubah PIN:<br/>- Input PIN Saat Ini<br/>- Input PIN Baru<br/>- Input Konfirmasi PIN Baru"]
    M --> N[Pengguna mengisi ketiga kolom input & menekan tombol 'Simpan']
    N --> O{Validasi Kelengkapan & Format 6-Digit Angka? (BR-04, BR-07)}

    O -- Tidak Lengkap / Format Salah --> P[Tampilkan pesan error lengkapi seluruh kolom 6-digit PIN dengan benar]
    P --> M

    O -- Valid --> Q[Sistem memverifikasi kecocokan 'PIN Saat Ini' dengan kredensial tersimpan (BR-03)]
    Q --> R{PIN Saat Ini Benar?}

    R -- Salah --> S[Tampilkan notifikasi error: PIN Saat Ini tidak sesuai]
    S --> M

    R -- Benar --> T{Apakah 'PIN Baru' == 'PIN Saat Ini'? (BR-05)}
    T -- Sama --> U[Tolak perubahan & tampilkan peringatan: PIN Baru harus berbeda dari PIN sebelumnya]
    U --> M

    T -- Berbeda --> V{Apakah 'PIN Baru' == 'Konfirmasi PIN Baru'? (BR-04)}
    V -- Tidak Cocok --> W[Tampilkan notifikasi error: Konfirmasi PIN Baru tidak cocok]
    W --> M

    V -- Cocok --> X[Sistem melakukan hashing/enkripsi PIN Baru & menyimpan ke basis data keamanan (BR-06)]
    X --> Y{Penyimpanan Berhasil?}

    Y -- Gangguan Sistem / Gagal --> Z[Tampilkan pesan gagal menyimpan perubahan PIN & opsi coba lagi]
    Z --> M

    Y -- Berhasil --> AA[Tampilkan notifikasi sukses: PIN Keamanan berhasil diperbarui]
    AA --> AB([Selesai])

    %% Jalur 3: Kelola Akun Tertaut (US-07)
    H -- Klik 'Kelola Akun Tertaut' --> AC[Sistem memuat ringkasan status E-Wallet yang terhubung]
    AC --> AD[Tampilkan ringkasan singkat akun e-wallet terhubung & tombol 'Kelola']
    AD --> AE[Pengguna menekan tombol 'Kelola']
    AE --> AF[Sistem mengarahkan pengguna ke Halaman Pengelolaan Akun Tertaut]
    AF --> AG([Lanjut ke Alur Modul US-07: Menghubungkan dan Mengelola E-Wallet])

    %% Jalur 4: Pengaturan Lainnya
    H -- Klik 'Pengaturan Lainnya' --> AH[Sistem menjalankan fitur pengaturan tambahan sesuai rancangan sebelumnya]
    AH --> AB
```

**Terhubung ke**
US-25 Pengaturan (Settings). Mengatur alur navigasi pusat pengaturan pada website U-LET bagi pengguna terautentikasi untuk mengakses pengelolaan profil pribadi, memperbarui 6-digit PIN keamanan masuk secara mandiri melalui validasi berlapis (verifikasi PIN saat ini, pencegahan duplikasi PIN lama, dan pencocokan konfirmasi PIN baru dengan penyimpanan terenkripsi), meninjau serta mengakses manajemen akun e-wallet tertaut, serta mempertahankan seluruh opsi pengaturan lainnya tanpa duplikasi fungsi.

**Terhubung dengan User Story Lain**

* US-03 Autentikasi / Login: Menjadi prasyarat validasi sesi aktif sebelum pengguna dapat mengakses halaman Pengaturan pada website U-LET.
* US-05 Beranda Dashboard: Menyediakan titik akses menu navigasi utama menuju halaman Pengaturan.
* US-06 Profil & Pengaturan Akun: Menerima pengalihan navigasi langsung ketika pengguna memilih menu **Profil** dari halaman Pengaturan.
* US-07 Menghubungkan dan Mengelola E-Wallet: Menerima pengalihan navigasi langsung ketika pengguna memilih menu **Kelola Akun Tertaut** dan menekan tombol **Kelola**.

**Dipakai Role Lain**

* UI/UX Designer: Merancang tata letak pusat navigasi halaman Pengaturan yang terstruktur, kartu ringkasan status akun tertaut, serta formulir perubahan 6-digit PIN masuk lengkap dengan umpan balik pesan validasi dan notifikasi sukses/gagal.
* System Analyst: Menetapkan aturan perutean lintas modul untuk mencegah duplikasi logika antara US-25, US-06, dan US-07, menyusun aturan bisnis validasi PIN berjenjang (`BR-03` hingga `BR-07`), serta memastikan kredensial PIN disimpan dalam format terenkripsi (`new_pin_hash`).
* Vibe Coder/Developer: Mengimplementasikan perlindungan rute berbasis sesi aktif (*authenticated route guard*), validasi formulir PIN di sisi klien maupun server, algoritma *hashing* kredensial PIN, serta integrasi ringkasan status koneksi e-wallet pada halaman Pengaturan.
* QA: Menguji akses halaman Pengaturan dalam kondisi sesi aktif maupun tidak aktif, memverifikasi kelancaran navigasi ke US-06 dan US-07, serta menguji seluruh skenario validasi perubahan PIN (PIN saat ini salah, kolom kosong, PIN baru sama dengan PIN lama, dan konfirmasi PIN tidak cocok).