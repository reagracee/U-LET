# User Flow Modul FAQ U-LET

## 1. Pendahuluan

### 1.1 Tujuan

Dokumen ini menjelaskan alur interaksi pengguna ketika mengakses menu
Frequently Asked Questions (FAQ) pada website U-LET (Universal Wallet).
User flow digunakan sebagai panduan untuk memahami perpindahan halaman,
pilihan kategori, pilihan fitur, serta cara pengguna menemukan
pertanyaan dan jawaban.

### 1.2 Ruang Lingkup

Alur FAQ mencakup:

- Membuka halaman utama FAQ.
- Memilih salah satu kategori bantuan.
- Memilih fitur di dalam kategori.
- Melihat daftar pertanyaan dan jawaban.
- Membuka dan menutup jawaban melalui accordion.
- Mencari pertanyaan menggunakan kata kunci.
- Menggunakan navigasi kembali dan breadcrumb.
- Menangani kondisi konten kosong dan kegagalan pemuatan data.

## 2. Struktur Navigasi FAQ

Navigasi FAQ menggunakan tiga tingkat utama:

| Level   | Halaman           | Isi                                                                     |
|---------|-------------------|-------------------------------------------------------------------------|
| Level 1 | Halaman utama FAQ | Judul FAQ, deskripsi, kolom pencarian, dan tujuh kategori.              |
| Level 2 | Halaman kategori  | Daftar fitur yang termasuk dalam kategori yang dipilih.                 |
| Level 3 | Halaman fitur     | Daftar pertanyaan dalam bentuk accordion dan jawaban yang dapat dibuka. |

**Ketentuan khusus General:** kategori General tidak memiliki halaman
pilihan fitur. Ketika pengguna memilih General, sistem langsung
menampilkan daftar pertanyaan umum.

## 3. Daftar Kategori dan Pilihan Fitur

| Kategori             | Pilihan fitur                                                                                                           |
|----------------------|-------------------------------------------------------------------------------------------------------------------------|
| General              | Langsung menampilkan daftar pertanyaan umum.                                                                            |
| Akun & E-Wallet      | Menghubungkan dan Mengelola E-Wallet.                                                                                   |
| QRIS & Transfer      | QRIS Scanner, Promo Hub, & Smart Auto-Split Engine; Transfer Setup & Smart AI Fund Allocation; Smart AI Recommendation. |
| Top Up Saldo         | Top Up.                                                                                                                 |
| Pengelolaan Keuangan | Smart Budgeting; Subscription Reminder & Billing Tracker; Split Bill.                                                   |
| Pembelian & Tagihan  | Isi Ulang Pulsa; Isi Ulang Paket Data; Top Up Game; Top Up PLN; Pembayaran PDAM.                                        |
| Donasi & Riwayat     | Donasi Pohon; Riwayat Transaksi Multi-Wallet.                                                                           |

## 4. User Flow Utama FAQ

Alur ini menggambarkan perjalanan pengguna sejak membuka menu FAQ hingga
membaca jawaban.

``` mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka menu FAQ]
    B --> C[Sistem menampilkan halaman utama FAQ]
    C --> D{Pilihan pengguna}
    D --> E[Memilih kategori]
    D --> F[Memasukkan kata kunci pencarian]
    E --> G{Kategori yang dipilih}
    G --> H[General]
    G --> I[Kategori selain General]
    H --> J[Sistem menampilkan pertanyaan umum]
    I --> K[Sistem menampilkan pilihan fitur]
    K --> L[Pengguna memilih fitur]
    L --> M[Sistem menampilkan pertanyaan sesuai fitur]
    J --> N[Pengguna memilih pertanyaan]
    M --> N
    N --> O[Sistem membuka accordion dan menampilkan jawaban]
    O --> P{Tindakan selanjutnya}
    P --> Q[Membuka pertanyaan lain]
    P --> R[Kembali ke halaman sebelumnya]
    P --> S([Selesai])
    Q --> O
    R --> C
```

## 5. User Flow Halaman Utama FAQ

Ketika menu FAQ dibuka, sistem menampilkan halaman awal yang berisi:

1.  Judul halaman FAQ.
2.  Deskripsi singkat atau kalimat bantuan.
3.  Kolom pencarian.
4.  Daftar tujuh kategori FAQ.

``` mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna memilih menu FAQ]
    B --> C[Sistem memuat data kategori FAQ]
    C --> D{Data berhasil dimuat?}
    D -- Ya --> E[Tampilkan judul dan deskripsi FAQ]
    E --> F[Tampilkan kolom pencarian]
    F --> G[Tampilkan tujuh kategori]
    G --> H{Tindakan pengguna}
    H --> I[Memilih kategori]
    H --> J[Menggunakan pencarian]
    I --> K[Masuk ke alur kategori]
    J --> L[Masuk ke alur pencarian]
    D -- Tidak --> M[Tampilkan pesan gagal memuat FAQ]
    M --> N[Pengguna memilih Coba Lagi]
    N --> C
```

## 6. User Flow Kategori General

Kategori General berisi pertanyaan umum mengenai U-LET. Pengguna tidak
perlu memilih submenu fitur.

``` mermaid
flowchart TD
    A([Halaman Utama FAQ]) --> B[Pengguna memilih General]
    B --> C[Sistem mengambil pertanyaan General]
    C --> D{Pertanyaan tersedia?}
    D -- Ya --> E[Tampilkan daftar pertanyaan General]
    E --> F[Pengguna memilih pertanyaan]
    F --> G[Buka accordion]
    G --> H[Tampilkan jawaban]
    H --> I{Tindakan pengguna}
    I -- Membuka pertanyaan lain --> F
    I -- Menutup jawaban --> E
    I -- Kembali --> A
    I -- Selesai --> J([Selesai])
    D -- Tidak --> K[Tampilkan informasi belum ada pertanyaan]
    K --> A
```

### Contoh pertanyaan General

- Apa itu U-LET?
- Apa saja fitur yang tersedia di U-LET?
- Bagaimana cara mulai menggunakan U-LET?
- Apakah U-LET dapat digunakan tanpa menghubungkan e-wallet?
- Bagaimana cara mengetahui apakah transaksi berhasil?

## 7. User Flow Kategori Akun & E-Wallet

Kategori ini berisi panduan untuk menghubungkan dan mengelola akun
e-wallet.

``` mermaid
flowchart TD
    A([Halaman Utama FAQ]) --> B[Pengguna memilih Akun & E-Wallet]
    B --> C[Sistem menampilkan pilihan fitur]
    C --> D[Pengguna memilih Menghubungkan dan Mengelola E-Wallet]
    D --> E[Sistem menampilkan daftar pertanyaan]
    E --> F[Pengguna memilih pertanyaan]
    F --> G[Sistem membuka accordion]
    G --> H[Sistem menampilkan jawaban]
    H --> I{Tindakan pengguna}
    I -- Pertanyaan lain --> F
    I -- Kembali ke pilihan fitur --> C
    I -- Kembali ke kategori --> B
    I -- Selesai --> J([Selesai])
```

### Cakupan pertanyaan

- Cara menghubungkan e-wallet.
- E-wallet yang dapat dihubungkan.
- Cara memutuskan koneksi e-wallet.
- Penyebab e-wallet gagal terhubung.
- Cara melakukan autentikasi ulang jika koneksi kedaluwarsa.

## 8. User Flow Kategori QRIS & Transfer

Kategori QRIS & Transfer memiliki tiga pilihan fitur. Pengguna memilih
fitur terlebih dahulu sebelum melihat pertanyaan dan jawaban.

``` mermaid
flowchart TD
    A([Halaman Utama FAQ]) --> B[Pengguna memilih QRIS & Transfer]
    B --> C[Sistem menampilkan tiga pilihan fitur]
    C --> D[QRIS Scanner, Promo Hub, & Smart Auto-Split Engine]
    C --> E[Transfer Setup & Smart AI Fund Allocation]
    C --> F[Smart AI Recommendation]
    D --> G[Sistem menampilkan FAQ QRIS]
    E --> H[Sistem menampilkan FAQ Transfer]
    F --> I[Sistem menampilkan FAQ Smart AI]
    G --> J[Pengguna memilih pertanyaan]
    H --> J
    I --> J
    J --> K[Sistem membuka accordion dan menampilkan jawaban]
    K --> L{Tindakan pengguna}
    L -- Membuka pertanyaan lain --> J
    L -- Kembali ke pilihan fitur --> C
    L -- Kembali ke halaman utama FAQ --> A
    L -- Selesai --> M([Selesai])
```

### 8.1 Alur fitur QRIS Scanner, Promo Hub, & Smart Auto-Split Engine

``` mermaid
flowchart TD
    A[Halaman QRIS & Transfer] --> B[Pengguna memilih QRIS Scanner, Promo Hub, & Smart Auto-Split]
    B --> C[Sistem menampilkan daftar pertanyaan QRIS]
    C --> D{Pertanyaan yang dipilih}
    D --> E[Cara membayar menggunakan QRIS]
    D --> F[Cara scan QRIS menggunakan kamera]
    D --> G[Cara unggah QRIS dari galeri]
    D --> H[Cara melihat promo QRIS]
    D --> I[Cara menggunakan rekomendasi promo otomatis]
    D --> J[Perbedaan Smart Auto-Split dan Kustom Manual]
    D --> K[Cara mengatur pembagian saldo]
    D --> L[Kendala tombol pembayaran]
    D --> M[Transaksi gagal tetapi saldo terpotong]
    E --> N[Sistem menampilkan jawaban]
    F --> N
    G --> N
    H --> N
    I --> N
    J --> N
    K --> N
    L --> N
    M --> N
```

### 8.2 Alur fitur Transfer Setup & Smart AI Fund Allocation

``` mermaid
flowchart TD
    A[Halaman QRIS & Transfer] --> B[Pengguna memilih Transfer Setup & Smart AI Fund Allocation]
    B --> C[Sistem menampilkan daftar pertanyaan transfer]
    C --> D{Pertanyaan yang dipilih}
    D --> E[Cara melakukan transfer]
    D --> F[Transfer menggunakan beberapa e-wallet]
    D --> G[Nama penerima tidak muncul]
    D --> H[Arti status SUCCESS, PENDING, dan FAILED]
    E --> I[Sistem menampilkan jawaban]
    F --> I
    G --> I
    H --> I
```

### 8.3 Alur fitur Smart AI Recommendation

``` mermaid
flowchart TD
    A[Halaman QRIS & Transfer] --> B[Pengguna memilih Smart AI Recommendation]
    B --> C[Sistem menampilkan daftar pertanyaan Smart AI]
    C --> D{Pertanyaan yang dipilih}
    D --> E[Cara kerja Smart AI Recommendation]
    D --> F[Apakah rekomendasi wajib diikuti]
    D --> G[Penyebab rekomendasi tidak tersedia]
    E --> H[Sistem menampilkan jawaban]
    F --> H
    G --> H
```

## 9. User Flow Kategori Top Up Saldo

Kategori ini berisi panduan pengisian saldo U-LET.

``` mermaid
flowchart TD
    A([Halaman Utama FAQ]) --> B[Pengguna memilih Top Up Saldo]
    B --> C[Sistem menampilkan pilihan fitur]
    C --> D[Pengguna memilih Top Up]
    D --> E[Sistem menampilkan daftar pertanyaan]
    E --> F{Pertanyaan yang dipilih}
    F --> G[Cara melakukan top up saldo]
    F --> H[Metode pembayaran yang tersedia]
    F --> I[Saldo belum bertambah setelah top up]
    G --> J[Sistem menampilkan jawaban]
    H --> J
    I --> J
    J --> K{Tindakan pengguna}
    K -- Pertanyaan lain --> E
    K -- Kembali --> C
```

## 10. User Flow Kategori Pengelolaan Keuangan

Kategori ini memiliki tiga pilihan fitur, yaitu Smart Budgeting,
Subscription Reminder & Billing Tracker, dan Split Bill.

``` mermaid
flowchart TD
    A([Halaman Utama FAQ]) --> B[Pengguna memilih Pengelolaan Keuangan]
    B --> C[Sistem menampilkan tiga pilihan fitur]
    C --> D[Smart Budgeting]
    C --> E[Subscription Reminder & Billing Tracker]
    C --> F[Split Bill]
    D --> G[Sistem menampilkan FAQ Smart Budgeting]
    E --> H[Sistem menampilkan FAQ Subscription Reminder]
    F --> I[Sistem menampilkan FAQ Split Bill]
    G --> J[Pengguna memilih pertanyaan]
    H --> J
    I --> J
    J --> K[Sistem membuka accordion dan menampilkan jawaban]
    K --> L{Tindakan pengguna}
    L -- Pertanyaan lain --> J
    L -- Kembali ke pilihan fitur --> C
    L -- Kembali ke halaman utama FAQ --> A
```

### 10.1 Alur fitur Smart Budgeting

Daftar pertanyaan:

- Cara membuat anggaran keuangan.
- Cara sistem menghitung penggunaan anggaran.
- Fungsi notifikasi peringatan anggaran.

### 10.2 Alur fitur Subscription Reminder & Billing Tracker

Daftar pertanyaan:

- Cara menambahkan langganan baru.
- Waktu dan pengaturan pengingat pembayaran.
- Cara mengubah atau menghapus data langganan.

### 10.3 Alur fitur Split Bill

Daftar pertanyaan:

- Cara membuat Split Bill.
- Cara sistem membagi nominal tagihan.
- Ketentuan anggota yang dapat dimasukkan.
- Apakah pembayaran Split Bill dilakukan otomatis.

## 11. User Flow Kategori Pembelian & Tagihan

Kategori ini memiliki lima pilihan fitur.

``` mermaid
flowchart TD
    A([Halaman Utama FAQ]) --> B[Pengguna memilih Pembelian & Tagihan]
    B --> C[Sistem menampilkan lima pilihan fitur]
    C --> D[Isi Ulang Pulsa]
    C --> E[Isi Ulang Paket Data]
    C --> F[Top Up Game]
    C --> G[Top Up PLN]
    C --> H[Pembayaran PDAM]
    D --> I[Sistem menampilkan FAQ Pulsa]
    E --> J[Sistem menampilkan FAQ Paket Data]
    F --> K[Sistem menampilkan FAQ Game]
    G --> L[Sistem menampilkan FAQ PLN]
    H --> M[Sistem menampilkan FAQ PDAM]
    I --> N[Pengguna memilih pertanyaan]
    J --> N
    K --> N
    L --> N
    M --> N
    N --> O[Sistem membuka accordion dan menampilkan jawaban]
    O --> P{Tindakan pengguna}
    P -- Pertanyaan lain --> N
    P -- Kembali ke pilihan fitur --> C
    P -- Kembali ke halaman utama FAQ --> A
```

### 11.1 Alur fitur Isi Ulang Pulsa

Daftar pertanyaan:

- Cara membeli pulsa melalui U-LET.
- Cara membeli pulsa untuk nomor orang lain.

### 11.2 Alur fitur Isi Ulang Paket Data

Daftar pertanyaan:

- Cara membeli paket data melalui U-LET.
- Cara melihat detail paket data sebelum membeli.

### 11.3 Alur fitur Top Up Game

Daftar pertanyaan:

- Cara melakukan top up game.
- Cara mengetahui status transaksi top up game.

### 11.4 Alur fitur Top Up PLN

Daftar pertanyaan:

- Jenis layanan PLN yang tersedia.
- Cara melakukan pembayaran PLN.

### 11.5 Alur fitur Pembayaran PDAM

Daftar pertanyaan:

- Cara membayar tagihan PDAM.
- Penyebab tagihan PDAM tidak ditemukan.

## 12. User Flow Kategori Donasi & Riwayat

Kategori ini memiliki dua pilihan fitur, yaitu Donasi Pohon dan Riwayat
Transaksi Multi-Wallet.

``` mermaid
flowchart TD
    A([Halaman Utama FAQ]) --> B[Pengguna memilih Donasi & Riwayat]
    B --> C[Sistem menampilkan dua pilihan fitur]
    C --> D[Donasi Pohon]
    C --> E[Riwayat Transaksi Multi-Wallet]
    D --> F[Sistem menampilkan FAQ Donasi Pohon]
    E --> G[Sistem menampilkan FAQ Riwayat Transaksi]
    F --> H[Pengguna memilih pertanyaan]
    G --> H
    H --> I[Sistem membuka accordion dan menampilkan jawaban]
    I --> J{Tindakan pengguna}
    J -- Pertanyaan lain --> H
    J -- Kembali ke pilihan fitur --> C
    J -- Kembali ke halaman utama FAQ --> A
```

### 12.1 Alur fitur Donasi Pohon

Daftar pertanyaan:

- Cara melakukan donasi melalui U-LET.
- Cara memantau donasi yang sudah diberikan.

### 12.2 Alur fitur Riwayat Transaksi Multi-Wallet

Daftar pertanyaan:

- Cara melihat seluruh riwayat transaksi.
- Cara memfilter riwayat berdasarkan tanggal.
- Informasi yang tersedia pada rincian transaksi.
- Cara melihat pembagian pemotongan saldo dari beberapa e-wallet.

## 13. User Flow Pencarian FAQ

Pengguna dapat mencari pertanyaan dari halaman utama FAQ tanpa harus
membuka kategori terlebih dahulu.

``` mermaid
flowchart TD
    A([Halaman Utama FAQ]) --> B[Pengguna memasukkan kata kunci]
    B --> C[Sistem mencari pertanyaan dan kata kunci pendukung]
    C --> D{Apakah hasil ditemukan?}
    D -- Ya --> E[Sistem menampilkan hasil pencarian]
    E --> F[Hasil menampilkan pertanyaan, kategori, dan fitur jika ada]
    F --> G[Pengguna memilih hasil]
    G --> H{Asal pertanyaan}
    H --> I[General]
    H --> J[Fitur tertentu]
    I --> K[Sistem membuka pertanyaan General]
    J --> L[Sistem membuka halaman fitur terkait]
    L --> M[Sistem membuka pertanyaan yang dipilih]
    K --> N[Sistem menampilkan jawaban]
    M --> N
    N --> O([Selesai])
    D -- Tidak --> P[Sistem menampilkan pesan pertanyaan tidak ditemukan]
    P --> Q[Pengguna mengubah kata kunci]
    Q --> B
```

### Ketentuan pencarian

- Pencarian dapat mencocokkan kata kunci pada teks pertanyaan dan kata
  kunci pendukung.
- Hasil pencarian hanya menampilkan pertanyaan yang telah
  dipublikasikan.
- Setiap hasil menampilkan kategori dan nama fitur asal jika tersedia.
- Pengguna dapat membuka jawaban dari hasil pencarian tanpa harus
  mengulangi navigasi dari halaman utama.
- Jika tidak ditemukan hasil, sistem menampilkan pesan yang jelas dan
  memungkinkan pengguna mencoba kata kunci lain.

## 14. User Flow Accordion Pertanyaan dan Jawaban

``` mermaid
flowchart TD
    A[Halaman daftar pertanyaan] --> B[Pengguna memilih pertanyaan]
    B --> C{Apakah pertanyaan sedang tertutup?}
    C -- Ya --> D[Sistem membuka accordion]
    D --> E[Sistem menampilkan jawaban]
    E --> F{Tindakan pengguna}
    F -- Memilih pertanyaan yang sama --> G[Sistem menutup accordion]
    G --> A
    F -- Memilih pertanyaan lain --> H[Sistem menampilkan jawaban pertanyaan lain]
    H --> F
    F -- Kembali --> I[Pengguna kembali ke halaman sebelumnya]
```

**Aturan tampilan accordion:**

- Pertanyaan ditampilkan sebagai daftar yang dapat dipilih.
- Jawaban hanya muncul setelah pertanyaan dipilih.
- Pengguna dapat menutup jawaban dengan memilih pertanyaan yang sedang
  terbuka.
- Jika menggunakan pola satu accordion terbuka, saat pertanyaan lain
  dipilih, jawaban sebelumnya ditutup dan jawaban yang baru dibuka.
- Tampilan jawaban harus mudah dibaca pada desktop maupun perangkat
  seluler.

## 15. Navigasi Kembali dan Breadcrumb

Breadcrumb menunjukkan posisi pengguna di dalam struktur FAQ.

| Halaman          | Contoh breadcrumb                                                            |
|------------------|------------------------------------------------------------------------------|
| Halaman utama    | FAQ                                                                          |
| Halaman kategori | FAQ \> QRIS & Transfer                                                       |
| Halaman fitur    | FAQ \> QRIS & Transfer \> QRIS Scanner, Promo Hub, & Smart Auto-Split Engine |
| Halaman General  | FAQ \> General                                                               |

Ketentuan navigasi:

1.  Pengguna dapat kembali dari halaman fitur ke daftar pilihan fitur
    dalam kategori yang sama.
2.  Pengguna dapat kembali dari halaman kategori ke halaman utama FAQ.
3.  Pengguna dapat memilih bagian breadcrumb untuk kembali ke tingkat
    navigasi tertentu.
4.  General langsung menampilkan pertanyaan sehingga tidak memiliki
    tingkat submenu fitur.
5.  Navigasi kembali tidak boleh mengarahkan pengguna ke halaman yang
    tidak sesuai dengan jalur navigasi sebelumnya.

## 16. Penanganan Kondisi Khusus

| Kondisi                                       | Respons sistem                                                                                             |
|-----------------------------------------------|------------------------------------------------------------------------------------------------------------|
| Kategori belum memiliki fitur aktif           | Tampilkan informasi bahwa pilihan fitur belum tersedia.                                                    |
| Fitur belum memiliki pertanyaan               | Tampilkan informasi bahwa pertanyaan untuk fitur tersebut belum tersedia.                                  |
| Pertanyaan tidak memiliki jawaban siap tampil | Jangan tampilkan pertanyaan tersebut kepada pengguna.                                                      |
| Kata kunci tidak menghasilkan hasil           | Tampilkan pesan bahwa pertanyaan tidak ditemukan dan sarankan kata kunci lain.                             |
| Data FAQ gagal dimuat                         | Tampilkan pesan bahwa FAQ tidak dapat dimuat dan sediakan pilihan untuk mencoba kembali.                   |
| Koneksi internet terputus                     | Tampilkan pemberitahuan bahwa koneksi bermasalah dan pengguna dapat mencoba kembali setelah koneksi pulih. |
| Pengguna kembali ke halaman sebelumnya        | Tampilkan kembali halaman kategori atau daftar fitur sesuai jalur navigasi.                                |

## 17. Ketentuan Implementasi untuk Vibe Coding

Ketentuan berikut harus diperhatikan ketika user flow diterapkan menjadi
fitur website:

1.  Jangan menampilkan kode identifikasi User Story seperti US-07,
    US-08, atau kode sejenis pada antarmuka pengguna.
2.  Gunakan nama kategori dan nama fitur sebagaimana tercantum dalam
    dokumen ini.
3.  Halaman utama FAQ hanya menampilkan kategori, kolom pencarian,
    judul, dan deskripsi singkat; jangan menampilkan seluruh pertanyaan
    sekaligus.
4.  Kategori selain General harus menampilkan pilihan fitur sebelum
    daftar pertanyaan.
5.  Kategori General harus langsung menampilkan daftar pertanyaan tanpa
    submenu fitur.
6.  Pertanyaan dan jawaban ditampilkan dalam bentuk accordion.
7.  Setiap fitur hanya menampilkan pertanyaan dan jawaban yang sesuai
    dengan fitur tersebut.
8.  Pencarian dapat dilakukan dari halaman utama dan hasilnya harus
    mengarahkan pengguna ke pertanyaan yang tepat.
9.  Sediakan navigasi kembali dan breadcrumb yang sesuai dengan posisi
    pengguna.
10. Seluruh tampilan harus responsif dan dapat digunakan pada desktop
    maupun perangkat seluler.
11. Jangan menambahkan langkah transaksi, metode pembayaran, atau
    kemampuan fitur yang belum didukung oleh implementasi U-LET.
12. Gunakan naskah FAQ yang telah disetujui sebagai sumber isi
    pertanyaan dan jawaban. Dokumen user flow ini menjelaskan navigasi,
    bukan menggantikan naskah FAQ.

## 18. Ringkasan Alur

Alur utama penggunaan FAQ U-LET adalah:

**Halaman FAQ → Pilih Kategori → Pilih Fitur (kecuali General) → Pilih
Pertanyaan → Baca Jawaban.**

Untuk kategori General:

**Halaman FAQ → General → Pilih Pertanyaan → Baca Jawaban.**

Untuk pencarian:

**Halaman FAQ → Masukkan Kata Kunci → Pilih Hasil Pencarian → Baca
Jawaban.**

Seluruh alur tersebut harus menggunakan nama kategori dan nama fitur
tanpa kode identifikasi User Story pada tampilan website.
