# User Flow: Split Bill & Bill Sharing (US-14)

```mermaid
flowchart TD
    A([Mulai / Dari Beranda Website U-Let]) --> B[Pengguna membuka menu Split Bill pada website U-LET]
    B --> C{Apakah sudah ada riwayat Split Bill?}

    C -- Sudah Ada --> D[Sistem menampilkan daftar riwayat Split Bill aktif/selesai & tombol 'Buat Split Bill Baru']
    C -- Belum Ada --> E[Tampilkan halaman kosong Empty State & tombol 'Buat Split Bill Baru']

    D --> F{Pilihan Tindakan Pengguna?}
    F -- Lihat Rincian Struk Lama --> G[Tampilkan struk ringkasan Split Bill yang dipilih]
    G --> D
    F -- Buat Split Bill Baru --> H[Pengguna menekan tombol 'Buat Split Bill Baru']
    E --> H

    H --> I[Pengguna memasukkan Nama Tagihan bill_name & Total Nominal Tagihan total_bill_amount]
    I --> J{Input Nama & Nominal Valid?}
    J -- Kosong / Nominal <= 0 --> K[Tampilkan pesan validasi nama & nominal wajib diisi benar]
    K --> I

    J -- Valid --> L[Sistem otomatis memasukkan pembuat Split Bill creator_user_id sebagai anggota pertama]
    L --> M[Sistem menampilkan opsi pemilihan anggota tambahan]
    M --> N{Pilih Metode Pemilihan Anggota?}

    N -- Rekomendasi Kontak --> O[Sistem menampilkan daftar pengguna U-LET yang pernah berinteraksi/bertransaksi]
    N -- Pencarian Manual --> P[Pengguna mengetik nama atau nomor HP pada kolom pencarian]

    O --> Q[Pengguna memilih satu atau beberapa kontak dari daftar]
    P --> R[Sistem memvalidasi apakah nomor HP / nama terdaftar sebagai pengguna aktif U-LET]
    R --> S{Pengguna Terdaftar di U-LET?}
    S -- Tidak Terdaftar --> T[Tampilkan informasi pengguna belum terdaftar di website U-LET]
    T --> M
    S -- Terdaftar --> Q

    Q --> U[Sistem menampilkan daftar sementara anggota terpilih members_list beserta pembuat tagihan]
    U --> V{Apakah ingin menambah atau menghapus anggota?}
    V -- Tambah Anggota --> M
    V -- Hapus Anggota --> W[Pengguna menghapus anggota tertentu dari daftar sementara]
    W --> U

    V -- Sudah Sesuai (Minimal 2 Orang) --> X[Sistem menjalankan kalkulasi pembagian nominal secara merata otomatis]
    X --> Y[Sistem memeriksa sisa pembagian & mengalokasikan selisih pembulatan agar total sama persis dengan tagihan awal]
    Y --> Z[Pengguna meninjau pratinjau pembagian & menekan tombol 'Konfirmasi Split Bill']

    Z --> AA[Sistem men-generate split_bill_id & menyimpan data dengan split_status = ACTIVE]
    AA --> AB[Sistem menampilkan Struk Split Bill Resmi: Nama Tagihan, Total Nominal, Jumlah Anggota, & Kewajiban Per Individu]
    AB --> AC[Pengguna dapat menyimpan/membagikan struk ringkasan kewajiban ke anggota lain]
    AC --> AD([Selesai])
```

**Terhubung ke**
US-14 Split Bill & Bill Sharing. Mengatur alur pembuatan pembagian tagihan bersama pada website U-LET, mulai dari pengisian nama tagihan dan total nominal, penyertaan otomatis pembuat tagihan sebagai anggota, pemilihan anggota tambahan melalui rekomendasi kontak maupun pencarian pengguna terdaftar U-LET, tinjauan serta penyuntingan daftar anggota, kalkulasi pembagian nominal merata beserta penyesuaian pembulatan presisi, hingga penerbitan dan penyimpanan struk ringkasan kewajiban per individu.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan pintu akses pintasan menuju fitur Split Bill pada antarmuka utama website.
- US-09 Transfer: Memudahkan anggota yang terlibat apabila ingin melunasi bagian tagihannya secara langsung ke akun pembuat Split Bill.
- US-12 Smart Budgeting: Berintegrasi dalam mencatat porsi pengeluaran pribadi pengguna pada kategori kebutuhan terkait.

**Dipakai Role Lain**
- UI/UX Designer: Merancang halaman utama daftar riwayat Split Bill, formulir pembuatan tagihan baru, komponen pencarian dan rekomendasi kontak terverifikasi, layar pratinjau pembagian nominal per anggota, serta tampilan struk ringkasan Split Bill yang mudah dibagikan.
- System Analyst: Menetapkan aturan validasi kepesertaan pengguna aktif U-LET, logika penyertaan otomatis pembuat tagihan, rumus pembagian merata (*equal split*) beserta aturan pembulatan sisa desimal agar presisi dengan `total_bill_amount`, serta struktur basis data `split_bill_id`.
- Vibe Coder/Developer: Mengimplementasikan fungsi pencarian kontak real-time di database pengguna U-LET, algoritma pembagian nominal dan distribusi selisih pembulatan, manajemen state penambahan/penghapusan anggota sebelum konfirmasi, serta penyimpanan riwayat struk Split Bill.
- QA: Menguji skenario pembuatan Split Bill dengan 2 hingga banyak anggota, verifikasi bahwa total pembagian dengan angka ganjil/desimal tetap sama persis dengan nominal awal, pengujian pencarian nomor HP yang tidak terdaftar di U-LET, serta validasi penyimpanan dan tampilan ulang struk Split Bill.