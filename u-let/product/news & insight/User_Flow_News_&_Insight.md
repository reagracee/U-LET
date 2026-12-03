# User Flow: News & Insight (Financial Information & Education) (US-22)

```mermaid
flowchart TD
    A([Mulai / Dari Beranda Dashboard Website U-Let]) --> B[Pengguna menggulir ke bagian paling bawah Dashboard: 'Insight & Kabar Terkini']
    B --> C[Sistem memuat pratinjau artikel pilihan dari CMS resmi U-LET]
    C --> D{Pilihan Tindakan Pengguna pada Pratinjau Dashboard?}

    %% Jalur 1: Baca Langsung dari Dashboard
    D -- Klik 'Baca berita' / 'Baca artikel' --> E[Sistem mempertahankan posisi scroll halaman Dashboard]
    E --> F[Sistem membuka Jendela Pop-Up / Modal Baca Artikel & memuat full_body_content]

    %% Jalur 2: Menjelajahi Halaman Berita Terkini
    D -- Klik 'Lihat Semua Artikel' --> G[Sistem mengarahkan pengguna ke Halaman Khusus 'Berita Terkini']
    G --> H[Tampilkan Breadcrumb, Pintasan Cepat 'SCAN QRIS', serta 2 Bagian Konten: 'Trending Now' & 'Artikel Pilihan']
    H --> I{Pilihan Interaksi di Halaman Berita Terkini?}

    I -- Geser Carousel 'Trending Now' --> J[Pengguna menavigasi artikel populer secara horizontal menggunakan tombol ‹ atau ›]
    J --> H

    I -- Gulir ke 'Artikel Pilihan' --> K[Pengguna meninjau daftar artikel edukatif beserta kategori & estimasi waktu baca]
    K --> H

    I -- Klik Pintasan 'SCAN QRIS' --> L([Arahkan ke Modul Pemindai QRIS])

    I -- Klik 'Baca berita' / 'Baca artikel' --> M[Sistem mempertahankan posisi scroll halaman Berita Terkini]
    M --> F

    %% Alur Pembacaan pada Modal Pop-Up
    F --> N{Apakah konten artikel berhasil dimuat?}

    N -- Gagal Dimuat / Gangguan Jaringan --> O[Tampilkan pesan informasi gagal memuat artikel & tombol 'Coba Lagi' atau 'Tutup']
    O --> P{Aksi Pengguna?}
    P -- Coba Lagi --> F
    P -- Tutup --> Q[Sistem menutup modal tanpa merusak tampilan halaman]

    N -- Berhasil Dimuat --> R[Tampilkan Modal Bacaan: Kategori, Judul Lengkap, & Isi Artikel]
    R --> S[Pengguna menggulir isi artikel secara vertikal independen tanpa menggeser halaman belakang]
    S --> T[Pengguna selesai membaca & menekan tombol 'Tutup artikel' di bagian bawah modal]
    T --> Q

    Q --> U[Sistem mengembalikan fokus & posisi scroll pengguna persis ke halaman asal]
    U --> V([Selesai])
```

**Terhubung ke**
US-22 News & Insight (Financial Information & Education). Mengatur alur akses informasi dan edukasi keuangan pada website U-LET melalui dua titik masuk utama: bagian pratinjau di bagian paling bawah Dashboard serta halaman khusus *Berita Terkini* (yang memuat *Trending Now* dan *Artikel Pilihan*), pembacaan konten lengkap di dalam jendela pop-up/modal dengan gulir independen (*independent vertical scroll*) tanpa melakukan perpindahan halaman penuh, pemeliharaan posisi gulir halaman asal saat modal ditutup, penanganan kegagalan pemuatan konten, serta ketersediaan pintasan cepat `SCAN QRIS`.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan titik penempatan komponen pratinjau *Insight & Kabar Terkini* pada bagian paling bawah halaman beranda website.
- Modul Pemindai QRIS: Terhubung melalui tombol akses cepat `SCAN QRIS` yang tetap tersedia secara konsisten saat pengguna menjelajahi halaman *Berita Terkini*.

**Dipakai Role Lain**
- UI/UX Designer: Merancang komponen kartu pratinjau di bagian bawah Dashboard, tata letak halaman *Berita Terkini* (*breadcrumb*, *horizontal carousel* untuk *Trending Now*, kartu edukasi untuk *Artikel Pilihan*), serta desain jendela pop-up/modal bacaan dengan *scroll lock* pada layar latar belakang dan tombol `Tutup artikel`.
- System Analyst: Menetapkan struktur model data konten publikasi (`article_id`, `section_type`, `category_label`), aturan manajemen *scroll state* saat membuka dan menutup modal tanpa *full-page redirect*, serta skenario penanganan error saat pemuatan konten dari CMS gagal.
- Vibe Coder/Developer: Mengimplementasikan komponen *carousel* responsif pada web, mekanisme *modal portal* dengan penguncian gulir latar belakang (*background scroll-lock*), *lazy loading* konten artikel, serta integrasi API pengambilan data dari CMS resmi U-LET.
- QA: Menguji akses pembacaan artikel baik dari pratinjau Dashboard maupun halaman *Berita Terkini*, memastikan gulir vertikal di dalam modal berjalan independen tanpa menggeser halaman belakang, memverifikasi posisi gulir halaman asal tetap terjaga setelah klik `Tutup artikel`, serta menguji tampilan pesan error saat koneksi terputus.