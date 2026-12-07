# User Flow: Riwayat Transaksi Multi-Wallet & Audit Log (US-21)

```mermaid
flowchart TD
    A([Mulai / Dari Beranda Website U-Let]) --> B[Pengguna membuka halaman Riwayat Transaksi Multi-Wallet]
    B --> C[Sistem memuat & mengagregasi mutasi transaksi dari seluruh E-Wallet terhubung dengan periode default]
    C --> D[Sistem mengurutkan daftar transaksi secara kronologis dari yang terbaru]
    D --> E[Sistem menghitung ringkasan rekapitulasi: Total Pengeluaran '-' & Total Pemasukan '+']
    E --> F[Sistem menampilkan Halaman Riwayat Transaksi (Kartu Rekap Nominal & Daftar Mutasi Gabungan beserta rincian multi-wallet)]

    F --> G{Pilihan Tindakan / Interaksi Pengguna?}

    %% Sub-alur 1: Filter Rentang Tanggal
    G -- Filter Rentang Tanggal --> H[Pengguna membuka panel Filter Tanggal pada website]
    H --> I{Pilih Metode Filter?}

    I -- Pilihan Cepat Preset --> J[Pengguna memilih: 7 Hari Terakhir, 30 Hari Terakhir, atau 90 Hari Terakhir]
    J --> K[Sistem menyaring data mutasi & memperbarui ringkasan rekapitulasi secara otomatis]
    K --> F

    I -- Rentang Tanggal Kustom --> L[Pengguna memasukkan Tanggal Mulai 'Dari' & Tanggal Akhir 'Sampai']
    L --> M{Validasi Tanggal: Tanggal Awal <= Tanggal Akhir?}
    M -- Tidak Valid --> N[Tampilkan pesan error rentang tanggal tidak valid]
    N --> L
    M -- Valid --> K

    I -- Reset Filter --> O[Sistem mengembalikan parameter filter ke periode default awal]
    O --> C

    %% Sub-alur 2: Detail Resi Digital & Audit Log
    G -- Klik Item Transaksi --> P[Sistem membuka halaman/modal Resi Digital & Audit Log]
    P --> Q[Tampilkan rincian lengkap: ID Transaksi unik ULET-YYYYXXXXXXXX, status SNAP SETTLED, merchant/penerima, waktu presisi, & tabel pemotongan saldo per E-Wallet]
    Q --> R{Aksi pada Resi Digital?}
    R -- Unduh / Bagikan Resi Individual --> S[Sistem men-generate file gambar/PDF resi transaksi & mengunduh ke perangkat atau menyalin tautan]
    S --> Q
    R -- Tutup Resi --> F

    %% Sub-alur 3: Unduh Laporan Mutasi
    G -- Unduh Laporan Mutasi --> T[Pengguna memilih tombol 'Unduh Laporan Mutasi']
    T --> U[Pengguna memilih format dokumen laporan: PDF atau CSV]
    U --> V[Sistem mengkompilasi seluruh data transaksi sesuai kriteria filter tanggal aktif]
    V --> W{Apakah terdapat data mutasi pada periode terpilih?}
    W -- Kosong / Tidak Ada Data --> X[Tampilkan informasi tidak ada data transaksi untuk diekspor]
    X --> F
    W -- Ada Data --> Y[Sistem men-generate dokumen PDF/CSV & memulai proses unduhan otomatis melalui peramban]
    Y --> F

    G -- Selesai / Kembali ke Beranda --> Z([Selesai])
```

**Terhubung ke**
US-21 Riwayat Transaksi Multi-Wallet & Audit Log. Mengatur alur agregasi dan penayangan catatan mutasi gabungan dari seluruh dompet digital yang terhubung pada website U-Let, perhitungan dinamis total pemasukan dan pengeluaran, penyaringan transaksi menggunakan filter preset maupun rentang tanggal kustom dengan validasi kronologis, pemeriksaan detail resi digital beserta rincian pemotongan saldo *multi-source* (`wallet_split_breakdown`), hingga fitur unduh resi individual maupun ekspor laporan mutasi dalam format PDF dan CSV.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan pintasan langsung menuju halaman Riwayat Transaksi lengkap dari widget aktivitas transaksi terbaru di beranda.
- US-07 Connect & Manage E-Wallet: Menyuplai data mutasi yang tersinkronisasi dari penyedia dompet digital yang terhubung (*GoPay, OVO, DANA, ShopeePay*).
- US-09 Transfer, US-15 s/d US-20 Transaksi & PPOB: Menghasilkan catatan transaksi beserta porsi pemotongan saldo *auto-split* yang tercatat ke dalam log riwayat ini.
- US-12 Smart Budgeting: Memanfaatkan aliran mutasi keluar (`OUTFLOW`) yang terverifikasi untuk pemantauan anggaran pengeluaran secara berkala.

**Dipakai Role Lain**
- UI/UX Designer: Merancang tata letak kartu ringkasan pemasukan dan pengeluaran, daftar mutasi gabungan dengan badge logo sumber dana terpotong, komponen pemilih filter tanggal (*preset* & *custom date picker*), tampilan modal resi digital dengan stempel `SNAP SETTLED`, serta tombol ekspor dokumen PDF/CSV.
- System Analyst: Menetapkan logika agregasi mutasi lintas penyedia dompet digital, aturan validasi rentang tanggal kustom, mekanisme transparansi pencatatan rincian *multi-wallet split*, serta struktur format file ekspor laporan audit.
- Vibe Coder/Developer: Mengimplementasikan fungsi pengurutan dan penyaringan data mutasi di sisi klien maupun server, validasi kalender rentang tanggal, generator dokumen PDF dan CSV pada browser, serta komponen tampilan resi digital dinamis.
- QA: Menguji keakuratan penjumlahan rekap pemasukan dan pengeluaran saat filter diubah, pengujian validasi error apabila tanggal mulai melebihi tanggal akhir, verifikasi tampilan tabel rincian pemotongan saldo pada transaksi multi-wallet, serta pengujian pengunduhan file laporan dalam format PDF dan CSV.