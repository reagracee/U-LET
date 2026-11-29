# User Story Modul FAQ U-LET

## 1. Pendahuluan

### 1.1 Tujuan

Dokumen ini menjelaskan kebutuhan pengguna (*user story*) untuk
pengembangan modul Frequently Asked Questions (FAQ) pada website U-LET
(Universal Wallet). Modul FAQ berfungsi sebagai pusat bantuan mandiri
yang memungkinkan pengguna memperoleh informasi dan panduan penggunaan
fitur U-LET secara terstruktur.

### 1.2 Ruang Lingkup

Modul FAQ mencakup:

- Halaman utama FAQ yang menampilkan kategori bantuan.
- Halaman kategori yang menampilkan pilihan fitur.
- Halaman fitur yang menampilkan daftar pertanyaan dan jawaban.
- Kategori General yang langsung menampilkan pertanyaan umum tanpa
  submenu fitur.
- Pencarian pertanyaan berdasarkan kata kunci.
- Navigasi kembali dan breadcrumb.
- Tampilan responsif pada desktop dan perangkat seluler.

Modul ini berfokus pada penyajian informasi bantuan. Fitur live chat,
chatbot, tiket pengaduan, dan panel administrasi khusus tidak termasuk
dalam ruang lingkup utama kecuali dikembangkan sebagai kebutuhan
terpisah.

## 2. Aktor

| Aktor                | Deskripsi                                                                                                        |
|----------------------|------------------------------------------------------------------------------------------------------------------|
| Pengguna U-LET       | Pengguna website yang mengakses FAQ untuk mencari informasi atau panduan penggunaan fitur U-LET.                 |
| Pengelola konten FAQ | Pihak yang menyiapkan, memperbarui, mengatur, dan memublikasikan kategori, fitur, pertanyaan, serta jawaban FAQ. |

## 3. Struktur Navigasi FAQ

Navigasi FAQ menggunakan tiga tingkat:

1.  **Level 1 — Kategori FAQ:** pengguna memilih kelompok bantuan yang
    dibutuhkan.
2.  **Level 2 — Pilihan fitur:** pengguna memilih fitur yang ingin
    dipelajari dari kategori yang dipilih.
3.  **Level 3 — Pertanyaan dan jawaban:** pengguna memilih pertanyaan
    untuk melihat jawaban dalam bentuk accordion.

**Ketentuan khusus kategori General:** ketika pengguna memilih General,
sistem langsung menampilkan daftar pertanyaan umum. Kategori General
tidak memiliki submenu fitur.

## 4. Daftar Kategori FAQ

| No. | Kategori             | Isi                                                                                                                     |
|----:|----------------------|-------------------------------------------------------------------------------------------------------------------------|
|   1 | General              | Informasi umum mengenai U-LET dan penggunaan website.                                                                   |
|   2 | Akun & E-Wallet      | Menghubungkan dan Mengelola E-Wallet.                                                                                   |
|   3 | QRIS & Transfer      | QRIS Scanner, Promo Hub, & Smart Auto-Split Engine; Transfer Setup & Smart AI Fund Allocation; Smart AI Recommendation. |
|   4 | Top Up Saldo         | Top Up.                                                                                                                 |
|   5 | Pengelolaan Keuangan | Smart Budgeting; Subscription Reminder & Billing Tracker; Split Bill.                                                   |
|   6 | Pembelian & Tagihan  | Isi Ulang Pulsa; Isi Ulang Paket Data; Top Up Game; Top Up PLN; Pembayaran PDAM.                                        |
|   7 | Donasi & Riwayat     | Donasi Pohon; Riwayat Transaksi Multi-Wallet.                                                                           |

## 5. User Story Utama

### Mengakses Pusat Bantuan FAQ

**User Story**

Sebagai pengguna U-LET, saya ingin mengakses halaman FAQ yang berisi
kategori bantuan, pilihan fitur, serta daftar pertanyaan dan jawaban,
agar saya dapat menemukan informasi mengenai penggunaan website U-LET
dengan mudah dan terstruktur.

**Kriteria Penerimaan**

- Pengguna dapat membuka halaman FAQ melalui navigasi website U-LET.
- Halaman utama FAQ menampilkan judul, deskripsi singkat, kolom
  pencarian, dan daftar kategori.
- Sistem menampilkan tujuh kategori FAQ sesuai urutan yang telah
  ditentukan.
- Halaman utama tidak menampilkan seluruh pertanyaan dari semua fitur
  sekaligus.
- Pengguna dapat memilih kategori untuk melanjutkan pencarian informasi.
- Tampilan halaman FAQ dapat digunakan pada desktop maupun perangkat
  seluler.

## 6. User Story Turunan

### 6.1 Melihat Kategori FAQ

**User Story**

Sebagai pengguna U-LET, saya ingin melihat daftar kategori FAQ agar saya
dapat memilih kelompok informasi sesuai dengan kebutuhan saya.

**Kriteria Penerimaan**

- Sistem menampilkan tujuh kategori, yaitu General, Akun & E-Wallet,
  QRIS & Transfer, Top Up Saldo, Pengelolaan Keuangan, Pembelian &
  Tagihan, serta Donasi & Riwayat.
- Setiap kategori menampilkan nama dan deskripsi singkat.
- Kategori ditampilkan berdasarkan urutan yang telah ditentukan.
- Kategori yang tidak aktif atau tidak dipublikasikan tidak ditampilkan
  kepada pengguna.
- Pengguna dapat memilih kategori melalui kartu, tombol, atau elemen
  navigasi yang disediakan.

### 6.2 Melihat Pertanyaan pada Kategori General

**User Story**

Sebagai pengguna U-LET, saya ingin membuka kategori General dan langsung
melihat pertanyaan umum tanpa harus memilih submenu fitur, agar saya
dapat memperoleh informasi dasar mengenai U-LET dengan lebih cepat.

**Kriteria Penerimaan**

- Ketika kategori General dipilih, sistem langsung menampilkan daftar
  pertanyaan umum.
- Kategori General tidak menampilkan submenu pilihan fitur.
- Pertanyaan General ditampilkan dalam bentuk accordion.
- Pengguna dapat memilih pertanyaan untuk membuka jawaban.
- Pengguna dapat menutup kembali jawaban dengan memilih pertanyaan yang
  sedang terbuka.
- Pengguna dapat kembali ke halaman utama FAQ.

### 6.3 Memilih Fitur dalam Kategori

**User Story**

Sebagai pengguna U-LET, saya ingin melihat pilihan fitur setelah memilih
kategori selain General, agar saya dapat menemukan panduan yang sesuai
dengan fitur U-LET yang ingin saya gunakan.

**Kriteria Penerimaan**

- Setelah pengguna memilih kategori selain General, sistem menampilkan
  daftar fitur yang termasuk dalam kategori tersebut.
- Setiap pilihan fitur menampilkan nama dan deskripsi singkat.
- Fitur ditampilkan sesuai urutan yang telah ditentukan.
- Daftar fitur hanya menampilkan fitur yang aktif dan dipublikasikan.
- Ketika pengguna memilih salah satu fitur, sistem membuka halaman FAQ
  khusus fitur tersebut.
- Pengguna dapat kembali ke halaman kategori sebelumnya.

### 6.4 Melihat Pertanyaan dan Jawaban Berdasarkan Fitur

**User Story**

Sebagai pengguna U-LET, saya ingin melihat daftar pertanyaan dan jawaban
berdasarkan fitur yang dipilih, agar informasi yang ditampilkan relevan
dengan fitur yang sedang saya pelajari.

**Kriteria Penerimaan**

- Halaman fitur menampilkan nama dan deskripsi fitur.
- Sistem hanya menampilkan pertanyaan yang berkaitan dengan fitur
  tersebut.
- Pertanyaan ditampilkan dalam bentuk accordion.
- Ketika pertanyaan dipilih, sistem menampilkan jawaban yang sesuai.
- Ketika pertanyaan yang sedang terbuka dipilih kembali, jawaban dapat
  ditutup.
- Jawaban dapat berisi paragraf, daftar langkah, penekanan teks, dan
  tautan apabila diperlukan.
- Pertanyaan yang belum dipublikasikan atau tidak memiliki jawaban yang
  siap ditampilkan tidak muncul pada halaman pengguna.
- Pengguna dapat kembali ke daftar fitur dalam kategori yang sama.

### 6.5 Mencari Pertanyaan melalui Kolom Pencarian

**User Story**

Sebagai pengguna U-LET, saya ingin mencari informasi melalui kolom
pencarian dengan memasukkan kata kunci, agar saya dapat menemukan
pertanyaan yang dibutuhkan tanpa harus membuka kategori dan fitur satu
per satu.

**Kriteria Penerimaan**

- Kolom pencarian tersedia pada halaman utama FAQ.
- Sistem dapat mencari berdasarkan teks pertanyaan dan kata kunci
  pendukung yang disimpan.
- Hasil pencarian hanya menampilkan pertanyaan yang telah
  dipublikasikan.
- Setiap hasil pencarian menampilkan teks pertanyaan, kategori, dan nama
  fitur jika pertanyaan berasal dari suatu fitur.
- Pengguna dapat memilih hasil pencarian untuk membuka halaman
  pertanyaan yang sesuai.
- Jika hasil berasal dari kategori General, sistem mengarahkan pengguna
  ke pertanyaan General.
- Jika hasil berasal dari suatu fitur, sistem mengarahkan pengguna ke
  halaman fitur terkait dan membuka pertanyaan yang dipilih.
- Jika tidak ditemukan hasil, sistem menampilkan pemberitahuan bahwa
  pertanyaan belum ditemukan dan menyarankan pengguna mencoba kata kunci
  lain.

### 6.6 Menggunakan Navigasi Kembali dan Breadcrumb

**User Story**

Sebagai pengguna U-LET, saya ingin mengetahui posisi halaman FAQ yang
sedang dibuka dan dapat kembali ke halaman sebelumnya, agar saya dapat
berpindah kategori, fitur, dan pertanyaan tanpa kehilangan konteks
navigasi.

**Kriteria Penerimaan**

- Halaman FAQ menyediakan navigasi kembali atau breadcrumb sesuai
  tingkat halaman.
- Halaman utama menampilkan breadcrumb `FAQ`.
- Halaman kategori menampilkan breadcrumb `FAQ > Nama Kategori`.
- Halaman fitur menampilkan breadcrumb
  `FAQ > Nama Kategori > Nama Fitur`.
- Pengguna dapat memilih bagian breadcrumb untuk kembali ke tingkat
  navigasi sebelumnya.
- Kategori General tidak menampilkan tingkat submenu fitur.

### 6.7 Melihat Kondisi Kosong atau Konten Tidak Tersedia

**User Story**

Sebagai pengguna U-LET, saya ingin memperoleh informasi yang jelas
ketika kategori, fitur, atau hasil pencarian belum memiliki pertanyaan
yang tersedia, agar saya mengetahui bahwa konten bantuan belum tersedia
dan bukan menganggap website mengalami kesalahan.

**Kriteria Penerimaan**

- Jika kategori belum memiliki fitur aktif, sistem menampilkan pesan
  bahwa informasi fitur belum tersedia.
- Jika fitur belum memiliki pertanyaan yang dipublikasikan, sistem
  menampilkan pesan bahwa pertanyaan untuk fitur tersebut belum
  tersedia.
- Jika hasil pencarian kosong, sistem menampilkan pesan bahwa pertanyaan
  tidak ditemukan.
- Sistem tidak menampilkan halaman kosong tanpa keterangan.
- Pengguna tetap dapat kembali ke halaman sebelumnya atau melakukan
  pencarian dengan kata kunci lain.
- Jika data FAQ gagal dimuat, sistem menampilkan pesan kesalahan dan
  pilihan untuk mencoba kembali.

### 6.8 Mengakses FAQ melalui Perangkat Berbeda

**User Story**

Sebagai pengguna U-LET, saya ingin mengakses dan menggunakan halaman FAQ
melalui desktop maupun perangkat seluler, agar saya dapat memperoleh
bantuan dengan nyaman dari perangkat yang sedang digunakan.

**Kriteria Penerimaan**

- Tampilan kategori, fitur, kolom pencarian, dan accordion menyesuaikan
  ukuran layar.
- Seluruh elemen interaktif dapat digunakan melalui perangkat desktop
  maupun layar sentuh.
- Teks pertanyaan dan jawaban dapat dibaca dengan jelas serta tidak
  terpotong.
- Navigasi kembali dan breadcrumb tetap mudah digunakan pada berbagai
  ukuran layar.
- Pengguna dapat membuka dan menutup accordion dengan baik pada
  perangkat yang berbeda.

## 7. Pemetaan Fitur terhadap Kategori FAQ

| Kategori             | Nama Fitur                                         |
|----------------------|----------------------------------------------------|
| Akun & E-Wallet      | Menghubungkan dan Mengelola E-Wallet               |
| QRIS & Transfer      | QRIS Scanner, Promo Hub, & Smart Auto-Split Engine |
| QRIS & Transfer      | Transfer Setup & Smart AI Fund Allocation          |
| QRIS & Transfer      | Smart AI Recommendation                            |
| Top Up Saldo         | Top Up                                             |
| Pengelolaan Keuangan | Smart Budgeting                                    |
| Pengelolaan Keuangan | Subscription Reminder & Billing Tracker            |
| Pengelolaan Keuangan | Split Bill                                         |
| Pembelian & Tagihan  | Isi Ulang Pulsa                                    |
| Pembelian & Tagihan  | Isi Ulang Paket Data                               |
| Pembelian & Tagihan  | Top Up Game                                        |
| Pembelian & Tagihan  | Top Up PLN                                         |
| Pembelian & Tagihan  | Pembayaran PDAM                                    |
| Donasi & Riwayat     | Donasi Pohon                                       |
| Donasi & Riwayat     | Riwayat Transaksi Multi-Wallet                     |

## 8. Ketentuan Konten FAQ

1.  Setiap pertanyaan harus ditempatkan pada kategori yang sesuai.
2.  Pertanyaan pada kategori selain General harus terhubung dengan satu
    fitur.
3.  Pertanyaan General terhubung langsung dengan kategori General dan
    tidak memerlukan submenu fitur.
4.  Setiap pertanyaan yang dipublikasikan harus memiliki jawaban.
5.  Jawaban harus menggunakan bahasa yang jelas, ringkas, dan mudah
    dipahami.
6.  Jawaban yang berisi prosedur harus disusun secara berurutan.
7.  Informasi biaya, status transaksi, batas transaksi, metode
    pembayaran, dan ketersediaan layanan harus mengikuti implementasi
    aktual U-LET.
8.  Informasi yang belum didukung oleh sistem tidak boleh ditulis
    seolah-olah sudah tersedia.
9.  Konten yang belum disetujui atau belum dipublikasikan tidak boleh
    ditampilkan kepada pengguna.
10. Urutan kategori, fitur, dan pertanyaan harus konsisten dengan
    rancangan navigasi FAQ.

## 9. Batasan Ruang Lingkup

User Story ini berfokus pada kebutuhan fungsional pengguna dalam
mengakses pusat bantuan FAQ, meliputi:

- Menampilkan kategori FAQ.
- Menampilkan submenu fitur.
- Menampilkan pertanyaan dan jawaban dalam bentuk accordion.
- Mencari pertanyaan berdasarkan kata kunci.
- Menampilkan navigasi kembali dan breadcrumb.
- Menangani kondisi konten kosong atau gagal dimuat.
- Mendukung tampilan responsif.

Fitur live chat, chatbot AI, tiket pengaduan, dan panel administrasi
khusus tidak termasuk dalam kebutuhan inti modul FAQ ini dan dapat
dikembangkan sebagai kebutuhan terpisah.

## 10. Ketentuan Penamaan untuk Implementasi

- Gunakan nama kategori dan nama fitur sebagaimana tercantum dalam
  dokumen ini.
- Jangan menambahkan kode identifikasi User Story pada tampilan website.
- Jangan menampilkan kode identifikasi pada judul kategori, submenu
  fitur, pertanyaan, jawaban, maupun elemen antarmuka lainnya.
- Gunakan nama kategori, nama fitur, pertanyaan, dan jawaban yang
  ditujukan kepada pengguna.
- Jika diperlukan untuk dokumentasi internal developer, identifikasi
  kebutuhan dilakukan menggunakan nama fitur atau judul user story,
  bukan kode yang ditampilkan kepada pengguna.
