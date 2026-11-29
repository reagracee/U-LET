# User Flow: Profil & Pengaturan Akun (US-06)

```mermaid
flowchart TD
    A([Mulai / Dari Halaman Beranda Website]) --> B[Pengguna membuka menu Profil & Pengaturan Akun]
    B --> C[Sistem memuat user_profile, verification_flags, referral_code, & language_preference]
    C --> D[Sistem menampilkan Ringkasan Profil: Foto/Inisial, Nama Lengkap, Email Tersensor, & Nomor HP Tersensor]
    D --> E{Cek Status Verifikasi e-KYC & Email?}

    E -- Belum Verifikasi KTP / Email --> F[Tampilkan Banner Peringatan Verifikasi Kondisional dengan Tombol Pintasan]
    F --> G[Tampilkan Daftar Menu Pengaturan Akun Personal]
    E -- Sudah Terverifikasi Semua --> G

    G --> H{Pilih Menu / Aksi Pengguna?}

    %% Sub-alur 1: Ubah Profil
    H -- Ubah Profil --> I[Buka Sub-Halaman Ubah Profil: Foto, Nama Lengkap, Nomor HP, & Verifikasi Email]
    I --> J{Aksi pada Form Profil?}
    J -- Klik Verifikasi Email --> K[Sistem mengirimkan kode OTP / tautan verifikasi ke email pengguna]
    K --> L[Pengguna memasukkan kode / klik tautan & sistem memperbarui status verifikasi email]
    L --> I
    J -- Edit Foto / Nama / No HP --> M[Sistem mendeteksi perubahan valid & mengaktifkan tombol Simpan]
    M --> N[Pengguna menekan Simpan & sistem memperbarui user_profile]
    N --> D

    %% Sub-alur 2: Kelola Akun & Keamanan
    H -- Kelola Akun & Keamanan --> O[Buka Sub-Halaman Kelola Akun: Info No HP, Ubah PIN, & Hapus Akun]
    O --> P{Pilih Pengaturan Keamanan?}
    P -- Ubah 6-Digit PIN --> Q[Pengguna memasukkan 6-digit PIN lama]
    Q --> R{PIN Lama Valid?}
    R -- Salah --> S[Tampilkan pesan error PIN lama tidak sesuai]
    S --> Q
    R -- Benar --> T[Pengguna memasukkan & mengonfirmasi 6-digit PIN baru]
    T --> U[Sistem memperbarui pin_hash di database & tampilkan notifikasi sukses]
    U --> D

    P -- Hapus Akun Permanen --> V[Tampilkan modal peringatan penghapusan data permanen & konfirmasi PIN]
    V --> W{Pengguna Mengonfirmasi Hapus Akun?}
    W -- Batal --> O
    W -- Konfirmasi Ya & PIN Valid --> X[Sistem menghapus akun secara permanen & membersihkan seluruh token sesi browser]
    X --> Y([Arahkan Kembali ke Landing Page US-01])

    %% Sub-alur 3: Preferensi Bahasa & Referral
    H -- Preferensi Bahasa --> Z[Pengguna memilih bahasa antarmuka website: Indonesia ID / Inggris EN]
    Z --> AA[Sistem memperbarui language_preference & merender ulang teks halaman website]
    AA --> D

    H -- Kode Referral --> AB[Sistem menampilkan kode referral unik pengguna & tombol salin/bagikan tautan]
    AB --> D

    %% Sub-alur 4: Informasi Website & Keluar Sesi
    H -- Informasi Website --> AC[Tampilkan versi website, Syarat & Ketentuan, Kebijakan Privasi, & form beri penilaian]
    AC --> D

    H -- Keluar / Logout --> AD[Tampilkan konfirmasi keluar sesi]
    AD --> AE{Konfirmasi Keluar?}
    AE -- Batal --> D
    AE -- Ya --> AF[Sistem mengakhiri sesi aktif di peramban & menghapus token autentikasi]
    AF --> Y
```

**Terhubung ke**
US-06 Profil & Pengaturan Akun. Mengatur alur pengelolaan data profil personal pengguna pada platform website, penampilan identitas tersensor (*masked*), peringatan kondisional verifikasi e-KYC dan email, pembaruan data profil dengan validasi perubahan form, pengaturan keamanan (ubah 6-digit PIN dan penghapusan akun permanen), pengaturan bahasa website (*ID/EN*), pengelolaan kode referral, penayangan metadata legal website, hingga mekanisme keluar sesi (*Logout*).

**Terhubung dengan User Story Lain**
- US-01 Landing Page: Menjadi halaman tujuan akhir setelah pengguna berhasil melakukan proses keluar sesi (*Logout*) atau penghapusan akun permanen.
- US-04 Verifikasi KTP & Deferred e-KYC: Terhubung melalui banner peringatan kondisional di halaman profil untuk mengarahkan pengguna menyelesaikan verifikasi identitas.
- US-05 Beranda Dashboard: Menyediakan titik akses navigasi utama menuju menu Profil & Pengaturan Akun.

**Dipakai Role Lain**
- UI/UX Designer: Merancang tata letak halaman profil personal, komponen masking email dan nomor HP, banner peringatan status verifikasi, sub-halaman ubah profil dengan deteksi state tombol simpan, modal ubah PIN dan hapus akun, serta pemilih bahasa website.
- System Analyst: Menetapkan aturan privasi penyensoran data (*masking*), logika validasi perubahan formulir, alur verifikasi PIN lama sebelum pembaruan `pin_hash`, mekanisme penghapusan akun permanen beserta pembersihan token sesi browser, serta pengelolaan lokalisasi bahasa.
- Vibe Coder/Developer: Mengimplementasikan komponen profil responsif, fungsi *form dirty-checking* untuk tombol simpan, integrasi API pengiriman verifikasi email, mekanisme enkripsi pembaruan PIN, sistem i18n (*internationalization*) bahasa web, serta manajemen penghapusan sesi pada *localStorage/cookies*.
- QA: Menguji penampilan sensor email/HP, pengujian kemunculan banner peringatan jika KYC/email belum terverifikasi, pengujian tombol simpan yang aktif hanya saat ada perubahan, pengujian ubah PIN (valid & invalid), serta verifikasi pembersihan sesi peramban saat *Logout* atau hapus akun permanen.