# User Flow: Landing Page & Splash Screen (US-01)

```mermaid
flowchart TD
    A([Website Dibuka / Akses URL U-Let]) --> B[Sistem memeriksa status sesi pengguna web_session_state]
    B --> C{Apakah sesi sudah aktif?}

    C -- Ya (Sudah Login) --> D([Arahkan langsung ke Halaman Beranda / Dashboard U-Let])
    C -- Tidak (Belum Login / Pengunjung Baru) --> E[Tampilkan Halaman Pembuka / Landing Page U-Let]

    E --> F[Sistem menampilkan Logo Resmi & Identitas Visual Platform Web U-Let]
    F --> G[Sistem menyajikan Dual CTA Buttons: 'Daftar Akun Baru' & 'Masuk']
    G --> H{Pilihan Tindakan Pengguna?}

    H -- Mengklik 'Daftar Akun Baru' --> I([Arahkan ke Halaman Pendaftaran Akun Baru])
    H -- Mengklik 'Masuk' --> J([Arahkan ke Halaman Autentikasi Login])
```

**Terhubung ke**
US-01 Landing Page & Splash Screen. Mengatur alur awal saat pengguna mengakses situs web U-Let, pemeriksaan status sesi browser (*session state*), penayangan halaman pembuka beserta logo branding, penyediaan tombol aksi ganda (*Dual CTA*), serta pengalihan navigasi awal menuju halaman registrasi atau login sesuai BR-01 dan BR-02.

**Terhubung dengan User Story Lain**
- US-02 / US-03 Auth & Registration/Login: Menerima limpahan navigasi dari tombol "Daftar Akun Baru" atau "Masuk" untuk memulai proses autentikasi pengguna pada platform web.
- Seluruh Modul Transaksi U-Let: Menjadi titik masuk wajib bagi setiap pengunjung yang belum memiliki sesi aktif sebelum mengakses layanan keuangan di situs U-Let.

**Dipakai Role Lain**
- UI/UX Designer: Merancang identitas visual halaman pembuka (*landing page*), penempatan logo, serta tata letak tombol *Dual CTA* ("Daftar Akun Baru" dan "Masuk") yang responsif di browser.
- System Analyst: Menetapkan logika pemeriksaan status sesi awal situs web (*web_session_state*) saat URL pertama kali dimuat.
- Vibe Coder/Developer: Mengimplementasikan logika pengalihan rute (*web routing*) awal berdasarkan status autentikasi sesi pengguna.
- QA: Menguji alur pemuatan halaman awal website, kepastian munculnya komponen *landing page*, serta ketepatan fungsi tombol navigasi menuju halaman registrasi maupun login.