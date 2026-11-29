# User Flow: Login & Autentikasi Pengguna (US-03)

```mermaid
flowchart TD
    A([Mulai / Dari Landing Page]) --> B[Pengguna memilih tombol 'Masuk']
    B --> C[Pengguna memasukkan Nomor HP atau Email terdaftar]
    C --> D[Sistem memverifikasi keaktifan & keberadaan akun di database]
    D --> E{Akun Terdaftar & Aktif?}

    E -- Tidak --> F[Tampilkan pesan error akun tidak ditemukan / tidak aktif]
    F --> C

    E -- Ya --> G{Pilih Metode Autentikasi?}

    G -- Biometrik (Fingerprint / Face ID) --> H[Sistem memverifikasi biometric_token perangkat tepercaya]
    G -- 6-Digit PIN --> I[Pengguna memasukkan 6-digit PIN keamanan]

    I --> J{PIN Benar?}

    J -- Salah --> K[Sistem mencatat percobaan gagal & menambah counter error]
    K --> L{Melebihi batas toleransi maksimal?}
    L -- Ya --> M[Tampilkan peringatan & lakukan lockout sementara akun]
    M --> Z([Akses Ditolak Sementara])
    L -- Tidak --> N[Tampilkan pesan error PIN salah & sisa kesempatan]
    N --> I

    H --> O{Autentikasi Berhasil?}
    J -- Benar --> O

    O -- Gagal / Dibatalkan --> G
    O -- Sukses --> P[Sistem memeriksa device_id (Deteksi Perangkat Baru / 2FA)]

    P --> Q{Apakah Perangkat Dikenali?}
    Q -- Belum Dikenali (New Device) --> R[Sistem mengirimkan OTP 2FA keamanan ke HP/Email]
    R --> S[Pengguna memasukkan kode OTP 2FA]
    S --> T{OTP 2FA Valid?}
    T -- Tidak --> U[Tampilkan error OTP salah & minta input ulang]
    T -- Ya --> V[Sistem mendaftarkan device_id sebagai perangkat tepercaya]

    Q -- Sudah Dikenali (Trusted Device) --> V
    V --> W[Sistem menerbitkan session_token aktif]
    W --> X([Arahkan ke Dashboard Utama U-Let])
```

**Terhubung ke**
US-03 Login & Autentikasi Pengguna. Mengatur alur masuk akun mulai dari verifikasi identitas, pilihan metode login (6-digit PIN atau biometrik terverifikasi), penanganan batas salah PIN (*lockout*), proteksi perangkat baru melalui verifikasi 2FA OTP, hingga penerbitan token sesi (*session_token*) menuju Dashboard Utama sesuai BR-01 hingga BR-03.

**Terhubung dengan User Story Lain**
- US-01 Landing Page & Splash Screen: Titik awal navigasi bagi pengguna yang memilih tombol "Masuk".
- US-02 Registrasi Akun: Menggunakan kredensial data akun (nomor HP/email dan PIN) yang telah dibuat sebelumnya.
- US-12 / US-13 Account Activity & Transaction Notifications: Memicu notifikasi keamanan (*Security Alert*) apabila terdeteksi upaya login dari perangkat baru (*new device login*).

**Dipakai Role Lain**
- UI/UX Designer: Merancang halaman input nomor HP/email, antarmuka entri PIN 6-digit dengan fitur visibilitas angka, tombol pemicu biometrik, serta layar verifikasi OTP 2FA khusus perangkat baru.
- System Analyst: Menetapkan aturan verifikasi kredensial, ambang batas *lockout* keamanan, logika pengenalan `device_id`, serta manajemen penerbitan `session_token`.
- Vibe Coder/Developer: Mengimplementasikan integrasi biometrik perangkat (*LocalAuthentication* API), validasi hash PIN, sistem manajemen sesi aman (*JWT/session_token*), serta alur pengecekan perangkat baru.
- QA: Menguji skenario login sukses via PIN, pengujian login via biometrik, pengujian pembatasan *lockout* akibat salah PIN berulang, serta validasi skenario 2FA OTP saat login dari perangkat baru.