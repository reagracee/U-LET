# User Flow: Verifikasi KTP & Deferred e-KYC (US-04)

```mermaid
flowchart TD
    A([Mulai / Setelah Registrasi di Website]) --> B[Sistem memeriksa kyc_status pengguna]
    B --> C{Status KYC Akun?}

    C -- UNVERIFIED (Baru Daftar) --> D[Tampilkan Prompt / Opsi Verifikasi KTP pada Halaman Web]
    D --> E{Pilihan Pengguna?}

    E -- Nanti Saja (Verify Later / Deferred e-KYC) --> F[Atur limit saldo maksimal: Rp2.000.000]
    F --> G[Akses terbatas: Izinkan Top-up <= 2jt, QRIS, & PPOB; Batasi Transfer & Tarik Tunai]
    G --> H([Masuk ke Halaman Beranda / Dashboard Website U-Let])

    E -- Verifikasi Sekarang --> I[Pengguna masuk ke halaman unggah foto KTP]
    I --> J[Pengguna memotret via kamera browser atau mengunggah file foto dokumen KTP asli]
    J --> K[Sistem memproses foto KTP menggunakan ekstraksi teks OCR otomatis]
    K --> L[Sistem menampilkan layar pratinjau popup data KTP terisi otomatis: NIK, Nama, Tanggal Lahir, dll]
    L --> M{Apakah data sudah sesuai dan benar?}

    M -- Belum Sesuai / Ada yang Salah --> N[Pengguna mengetik dan mengedit informasi data KTP secara manual pada formulir]
    N --> O[Pengguna mengonfirmasi data yang telah disesuaikan]
    M -- Sesuai & Benar --> O

    O --> P[Pengguna melanjutkan ke verifikasi biometrik wajah liveness check melalui kamera web]
    P --> Q[Sistem mengirimkan data e-KYC lengkap & mengubah status menjadi PENDING_VERIFICATION]
    Q --> R{Hasil Verifikasi Sistem / Admin?}

    R -- Ditolak (Rejected) --> S[Tampilkan notifikasi penolakan & minta ulangi verifikasi KTP/Wajah]
    S --> I

    R -- Disetujui (Verified) --> T[Sistem memperbarui kyc_status menjadi VERIFIED]
    T --> U[Buka seluruh limit transaksi, transfer bank, & tarik tunai secara penuh di website]
    U --> H

    C -- VERIFIED / PENDING --> H
```

**Terhubung ke**
US-04 Verifikasi KTP & Deferred e-KYC. Mengatur alur peninjauan status verifikasi identitas pada platform web, pilihan opsi penundaan (*deferred e-KYC*), penerapan batasan limit saldo Rp2.000.000 serta pembatasan akses fitur untuk akun *unverified*, proses pemotretan/unggah KTP, ekstraksi otomatis berbasis OCR dengan layar pratinjau (*modal preview*), opsi penyuntingan manual jika data belum terbaca akurat, verifikasi wajah (*liveness check*), hingga pembaruan status akun menjadi *verified*.

**Terhubung dengan User Story Lain**
- US-02 Registrasi Akun: Menjadi kelanjutan langsung setelah proses pembuatan akun baru selesai di website.
- US-03 Login: Menyesuaikan status verifikasi saat pengguna masuk ke dalam sesi web.
- Modul Transaksi (Top Up, Transfer, QRIS, Withdraw): Menerapkan batasan nominal saldo (*max_balance_limit*) dan hak akses fitur berdasarkan status `kyc_status` pengguna.

**Dipakai Role Lain**
- UI/UX Designer: Merancang antarmuka modal pilihan *deferred e-KYC*, panduan bingkai kamera/unggah KTP pada browser, layar pratinjau form data hasil OCR terisi otomatis dengan opsi *editable fields*, layar instruksi *liveness check*, serta banner penanda status akun di dashboard web.
- System Analyst: Menetapkan aturan pembatasan sistem untuk akun unverified, manajemen *state machine* e-KYC, alur integrasi mesin OCR untuk ekstraksi data NIK/Nama, serta keamanan penyimpanan dokumen terenkripsi.
- Vibe Coder/Developer: Mengimplementasikan integrasi WebRTC kamera browser & upload file pemindai dokumen, pustaka ekstraksi OCR, logika *two-way binding* pada formulir pratinjau data KTP manual, serta pembatasan limit berbasis status KYC.
- QA: Menguji skenario penundaan verifikasi, pengujian keakuratan ekstraksi OCR pada berbagai kondisi pencahayaan KTP, pengujian fitur penyuntingan manual data KTP, serta alur sukses verifikasi hingga status menjadi *Verified*.