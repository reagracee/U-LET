# User Flow: Isi Ulang Paket Data (Cellular Data Package Top-Up) (US-16)

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka menu Isi Ulang Paket Data]
    B --> C[Sistem otomatis menampilkan nomor telepon akun U-LET sebagai default nomor tujuan]
    C --> D{Apakah ingin mengubah nomor tujuan?}
    
    D -- Ya (Nomor Lain) --> E[Pengguna mengetik nomor telepon tujuan secara manual]
    D -- Tidak (Nomor Sendiri) --> F[Sistem menggunakan nomor akun saat ini]

    E --> G[Sistem memvalidasi format nomor & mendeteksi operator seluler otomatis (Telkomsel, XL, Indosat, dll)]
    F --> G

    G --> H{Nomor & Operator Valid?}
    H -- Tidak Valid --> I[Tampilkan pesan error format nomor salah / operator tidak didukung]
    I --> E

    H -- Valid --> J[Sistem menampilkan daftar pilihan paket data, rincian kuota, masa berlaku, & harga jual]
    J --> K[Pengguna memilih paket data yang diinginkan]
    K --> L[Sistem menampilkan Halaman Konfirmasi Pembayaran (Nomor tujuan, operator, rincian paket, masa berlaku, harga, & total tagihan)]
    
    L --> M[Pengguna menekan tombol konfirmasi pembayaran]
    M --> N[Sistem memeriksa kecukupan saldo & meminta autentikasi keamanan (PIN/Biometrik)]
    N --> O{Autentikasi & Saldo Cukup?}

    O -- Tidak --> P[Tampilkan error saldo kurang / PIN salah]
    P --> M

    O -- Ya --> Q[Sistem mengirimkan permintaan transaksi paket data ke penyedia layanan / biller dengan nomor referensi unik]
    Q --> R{Status Respons Penyedia Layanan?}

    R -- SUCCESS (Berhasil) --> S[Saldo terpotong permanen & Sistem men-generate struk dengan status Berhasil]
    S --> Z([Selesai])

    R -- PENDING (Menunggu) --> T[Sistem mencatat transaksi pending & melakukan pengecekan berkala tanpa duplikasi (double-processing)]
    T --> U[Tampilkan struk status Pending]
    U --> Z

    R -- FAILED (Gagal) --> V[Sistem membatalkan transaksi]
    V --> W{Apakah saldo sempat terdebit?}
    W -- Ya --> X[Sistem memicu rekonsiliasi & proses pengembalian dana otomatis (refund) ke akun pengguna]
    W -- Tidak --> Y[Tampilkan informasi transaksi gagal]
    X --> Y
    Y --> Z
```

**Terhubung ke**
US-16 Isi Ulang Paket Data (Cellular Data Package Top-Up). Mengatur alur pembelian paket internet seluler mulai dari pengisian otomatis nomor akun, penyuntingan nomor tujuan manual, validasi format serta deteksi operator seluler (*Telkomsel, XL, Indosat, dll*), pemilihan paket kuota dan masa berlaku, konfirmasi pembayaran, otorisasi keamanan, hingga penanganan status transaksi secara andal (*Success, Pending, Failed*) termasuk rekonsiliasi *refund* otomatis jika saldo terlanjur terdebit pada transaksi gagal.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan akses pintasan langsung menuju fitur pembelian paket data dan PPOB.
- US-01 Auth & Onboarding: Memastikan otorisasi keamanan transaksi menggunakan PIN atau biometrik terverifikasi.
- US-12 Smart Budgeting: Berintegrasi dalam mencatat pengeluaran pembelian paket internet yang berhasil ke dalam kategori pengeluaran rutin.
- US-13 Account Activity & Transaction Notifications: Mengirimkan struk digital serta pemberitahuan status transaksi kepada pengguna.

**Dipakai Role Lain**
- UI/UX Designer: Merancang tampilan menu isi paket data dengan fitur *auto-fill* nomor akun, tata letak pemilihan operator seluler, katalog kartu/pilihan paket data, halaman konfirmasi rincian kuota dan masa berlaku, serta layar struk status transaksi (*Berhasil, Pending, Gagal*).
- System Analyst: Menetapkan aturan validasi format nomor seluler, logika pengenalan prefix operator, mekanisme pencegahan *double-processing* pada status *pending*, serta alur rekonsiliasi *refund* otomatis untuk transaksi gagal.
- Vibe Coder/Developer: Mengimplementasikan integrasi API *biller* paket data eksternal, logika pengecekan saldo, manajemen state status transaksi, serta modul pemrosesan referensi unik (*audit trail*).
- QA: Menguji skenario pembelian paket data nomor sendiri dan nomor lain, pengujian validasi nomor tidak dikenal, pengujian transaksi sukses, serta validasi penanganan skenario *pending* dan *refund* otomatis pada transaksi gagal.