# User Flow: Registrasi Akun (US-02)

```mermaid
flowchart TD
    A([Mulai / Dari Landing Page]) --> B[Pengguna memilih 'Daftar Akun Baru']
    B --> C[Pengguna memasukkan Nomor HP atau Email yang valid]
    C --> D[Sistem memvalidasi format & keunikan data di database]
    D --> E{Data unik & valid?}

    E -- Tidak --> F[Tampilkan pesan error format salah / nomor/email sudah terdaftar]
    F --> C

    E -- Ya --> G[Sistem mengirimkan kode OTP via SMS/WhatsApp/Email]
    G --> H[Sistem menampilkan halaman input OTP dengan timer kedaluwarsa]
    H --> I[Pengguna memasukkan kode OTP]
    I --> J{OTP Valid & Belum Kedaluwarsa?}

    J -- Tidak --> K[Tampilkan error OTP salah / tawarkan fitur Resend OTP]
    K --> H

    J -- Ya --> L[Sistem mengarahkan ke halaman pembuatan 6-digit PIN]
    L --> M[Pengguna membuat & mengonfirmasi 6-digit PIN keamanan]
    M --> N{PIN Sesuai Aturan & Konfirmasi Cocok?}

    N -- Tidak --> O[Tampilkan peringatan PIN tidak cocok atau terlalu lemah]
    O --> L

    N -- Ya --> P[Sistem menyimpan pin_hash & mencatat akun baru di database]
    P --> Q[Tampilkan notifikasi registrasi sukses]
    Q --> R([Arahkan ke tahap verifikasi berikutnya / Deferred e-KYC])
```

**Terhubung ke**
US-02 Registrasi Akun (Nomor HP / Email & OTP). Mengatur alur pendaftaran akun baru mulai dari input identitas (nomor HP/email), validasi keunikan database, pengiriman dan verifikasi OTP, pembuatan PIN keamanan 6-digit, hingga sukses pembuatan akun dan pengalihan ke tahap verifikasi identitas (e-KYC) sesuai BR-01 hingga BR-03.

**Terhubung dengan User Story Lain**
- US-01 Landing Page & Splash Screen: Menerima pengguna yang menekan tombol "Daftar Akun Baru".
- US-03 Login / Autentikasi: Menjadi dasar kredensial (nomor HP/email dan PIN) yang digunakan untuk proses login selanjutnya.
- Modul e-KYC: Menjadi transisi lanjutan setelah akun berhasil didaftarkan untuk verifikasi identitas pengguna secara resmi.

**Dipakai Role Lain**
- UI/UX Designer: Merancang antarmuka formulir input nomor HP/email, layar masukkan OTP dengan fitur hitung mundur (*resend timer*), serta halaman pembuatan 6-digit PIN yang aman dan intuitif.
- System Analyst: Menetapkan aturan logika validasi keunikan data, manajemen kedaluwarsa OTP, aturan kompleksitas PIN, serta keamanan penyimpanan *pin_hash*.
- Vibe Coder/Developer: Mengimplementasikan integrasi gateway SMS/WhatsApp/Email untuk pengiriman OTP, logika validasi form, serta enkripsi penyimpanan PIN transaksi.
- QA: Menguji skenario pendaftaran normal, pengujian penolakan nomor/email ganda, pengujian kode OTP kedaluwarsa dan tombol *resend*, serta pengujian aturan validasi 6-digit PIN.