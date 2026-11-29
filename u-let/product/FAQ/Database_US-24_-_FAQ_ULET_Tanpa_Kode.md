# Database FAQ U-LET

## 1. Pendahuluan

### 1.1 Tujuan

Dokumen ini menjelaskan rancangan database untuk menyimpan dan
menampilkan konten Frequently Asked Questions (FAQ) pada website U-LET.
Database mendukung navigasi FAQ bertingkat, yaitu **Kategori → Pilihan
Fitur → Pertanyaan dan Jawaban**.

Kategori **General** memiliki perlakuan khusus: pertanyaannya terhubung
langsung ke kategori dan tidak menggunakan submenu fitur.

### 1.2 Ruang Lingkup

Database FAQ mencakup:

- 7 kategori FAQ.
- 15 pilihan fitur di dalam kategori selain General.
- 54 pertanyaan dan jawaban sesuai naskah FAQ U-LET yang telah disusun.
- Pengaturan urutan tampilan dan status publikasi.
- Kata kunci untuk pencarian FAQ.
- Relasi kategori, fitur, pertanyaan, dan jawaban.

Dokumen ini berfokus pada penyimpanan dan pengambilan konten FAQ. Tabel
transaksi, saldo, e-wallet, autentikasi, serta data operasional lainnya
tetap berada pada database utama U-LET.

## 2. Aturan Struktur Data

1.  Setiap kategori dapat memiliki beberapa fitur.
2.  General tidak memiliki submenu fitur.
3.  Pertanyaan General menyimpan `feature_id` dengan nilai `NULL`.
4.  Pertanyaan dari kategori selain General harus terhubung ke satu
    fitur.
5.  Setiap pertanyaan yang dipublikasikan harus memiliki satu jawaban.
6.  Setiap pertanyaan hanya ditampilkan jika status publikasinya aktif.
7.  Urutan kategori, fitur, dan pertanyaan diatur menggunakan
    `display_order`.
8.  Nama kategori, nama fitur, pertanyaan, dan jawaban adalah konten
    yang ditampilkan kepada pengguna.
9.  Tidak ada kode identifikasi User Story yang diperlukan pada database
    maupun antarmuka FAQ.

## 3. Pemetaan Kategori dan Fitur

| ID kategori | Kategori             | Jumlah fitur |
|------------:|----------------------|-------------:|
|           1 | General              |            0 |
|           2 | Akun & E-Wallet      |            1 |
|           3 | QRIS & Transfer      |            3 |
|           4 | Top Up Saldo         |            1 |
|           5 | Pengelolaan Keuangan |            3 |
|           6 | Pembelian & Tagihan  |            5 |
|           7 | Donasi & Riwayat     |            2 |
|             | **Total**            |       **15** |

### Daftar fitur

| Kategori             | Nama fitur                                         |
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

## 4. Entity Relationship Diagram (ERD)

``` mermaid
erDiagram
    FAQ_CATEGORIES ||--o{ FAQ_FEATURES : memiliki
    FAQ_CATEGORIES ||--o{ FAQ_QUESTIONS : mengelompokkan
    FAQ_FEATURES o|--o{ FAQ_QUESTIONS : memiliki
    FAQ_QUESTIONS ||--|| FAQ_ANSWERS : memiliki

    FAQ_CATEGORIES {
        bigint id PK
        varchar category_name
        varchar slug
        text description
        boolean has_feature_menu
        int display_order
        boolean is_active
    }

    FAQ_FEATURES {
        bigint id PK
        bigint category_id FK
        varchar feature_name
        varchar slug
        text description
        int display_order
        boolean is_active
    }

    FAQ_QUESTIONS {
        bigint id PK
        bigint category_id FK
        bigint feature_id FK
        varchar question_text
        varchar slug
        text keywords
        int display_order
        boolean is_published
    }

    FAQ_ANSWERS {
        bigint id PK
        bigint question_id FK
        longtext answer_content
        varchar content_format
    }
```

### Penjelasan relasi

- `faq_categories` menyimpan kategori utama.
- `faq_features` menyimpan submenu fitur dan mengacu pada kategori
  induk.
- `faq_questions` menyimpan pertanyaan. Pertanyaan General menggunakan
  `feature_id = NULL`.
- `faq_answers` menyimpan jawaban untuk pertanyaan. Dalam rancangan ini,
  satu pertanyaan memiliki satu jawaban utama.

## 5. Struktur Tabel

### 5.1 Tabel `faq_categories`

| Kolom            | Tipe data         | Key    | Keterangan                                                     |
|------------------|-------------------|--------|----------------------------------------------------------------|
| id               | BIGINT UNSIGNED   | PK     | Identitas kategori.                                            |
| category_name    | VARCHAR(100)      |        | Nama kategori yang ditampilkan.                                |
| slug             | VARCHAR(120)      | UNIQUE | Identitas kategori untuk navigasi atau URL.                    |
| description      | VARCHAR(255)      |        | Deskripsi singkat kategori.                                    |
| has_feature_menu | TINYINT(1)        |        | 0 untuk General; 1 untuk kategori yang memiliki submenu fitur. |
| display_order    | SMALLINT UNSIGNED |        | Urutan kategori.                                               |
| is_active        | TINYINT(1)        |        | Status aktif kategori.                                         |
| created_at       | DATETIME          |        | Waktu pembuatan.                                               |
| updated_at       | DATETIME          |        | Waktu pembaruan.                                               |

### 5.2 Tabel `faq_features`

| Kolom         | Tipe data         | Key    | Keterangan                               |
|---------------|-------------------|--------|------------------------------------------|
| id            | BIGINT UNSIGNED   | PK     | Identitas fitur FAQ.                     |
| category_id   | BIGINT UNSIGNED   | FK     | Kategori induk fitur.                    |
| feature_name  | VARCHAR(180)      |        | Nama fitur yang ditampilkan.             |
| slug          | VARCHAR(180)      | UNIQUE | Identitas fitur untuk navigasi atau URL. |
| description   | TEXT              |        | Deskripsi singkat fitur.                 |
| display_order | SMALLINT UNSIGNED |        | Urutan fitur dalam kategori.             |
| is_active     | TINYINT(1)        |        | Status aktif fitur.                      |
| created_at    | DATETIME          |        | Waktu pembuatan.                         |
| updated_at    | DATETIME          |        | Waktu pembaruan.                         |

### 5.3 Tabel `faq_questions`

| Kolom         | Tipe data         | Key      | Keterangan                                    |
|---------------|-------------------|----------|-----------------------------------------------|
| id            | BIGINT UNSIGNED   | PK       | Identitas pertanyaan.                         |
| category_id   | BIGINT UNSIGNED   | FK       | Kategori tempat pertanyaan berada.            |
| feature_id    | BIGINT UNSIGNED   | FK, NULL | Fitur asal pertanyaan; NULL untuk General.    |
| question_text | VARCHAR(500)      |          | Teks pertanyaan.                              |
| slug          | VARCHAR(200)      | UNIQUE   | Identitas pertanyaan untuk navigasi langsung. |
| keywords      | TEXT              |          | Kata kunci pencarian.                         |
| display_order | SMALLINT UNSIGNED |          | Urutan pertanyaan.                            |
| is_published  | TINYINT(1)        |          | Status publikasi pertanyaan.                  |
| created_at    | DATETIME          |          | Waktu pembuatan.                              |
| updated_at    | DATETIME          |          | Waktu pembaruan.                              |

### 5.4 Tabel `faq_answers`

| Kolom          | Tipe data       | Key        | Keterangan                                         |
|----------------|-----------------|------------|----------------------------------------------------|
| id             | BIGINT UNSIGNED | PK         | Identitas jawaban.                                 |
| question_id    | BIGINT UNSIGNED | FK, UNIQUE | Pertanyaan yang dijawab.                           |
| answer_content | LONGTEXT        |            | Isi jawaban, termasuk paragraf dan daftar langkah. |
| content_format | VARCHAR(20)     |            | Format isi, misalnya `markdown` atau `plain`.      |
| created_at     | DATETIME        |            | Waktu pembuatan.                                   |
| updated_at     | DATETIME        |            | Waktu pembaruan.                                   |

## 6. SQL Pembuatan Tabel

Contoh SQL berikut menggunakan sintaks MySQL/MariaDB.

``` sql
CREATE TABLE faq_categories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(255) NULL,
    has_feature_menu TINYINT(1) NOT NULL DEFAULT 1,
    display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE faq_features (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT UNSIGNED NOT NULL,
    feature_name VARCHAR(180) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    description TEXT NULL,
    display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_faq_feature_id_category (id, category_id),
    KEY idx_faq_features_category (category_id, is_active, display_order),
    CONSTRAINT fk_faq_features_category
        FOREIGN KEY (category_id)
        REFERENCES faq_categories(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE faq_questions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT UNSIGNED NOT NULL,
    feature_id BIGINT UNSIGNED NULL,
    question_text VARCHAR(500) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    keywords TEXT NULL,
    display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    is_published TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_faq_questions_category (category_id, is_published, display_order),
    KEY idx_faq_questions_feature (feature_id, is_published, display_order),
    FULLTEXT KEY ft_faq_question_search (question_text, keywords),
    CONSTRAINT fk_faq_questions_category
        FOREIGN KEY (category_id)
        REFERENCES faq_categories(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_faq_questions_feature_category
        FOREIGN KEY (feature_id, category_id)
        REFERENCES faq_features(id, category_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE faq_answers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    question_id BIGINT UNSIGNED NOT NULL UNIQUE,
    answer_content LONGTEXT NOT NULL,
    content_format VARCHAR(20) NOT NULL DEFAULT 'markdown',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_faq_answers_question
        FOREIGN KEY (question_id)
        REFERENCES faq_questions(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Catatan implementasi database:**

- Kolom `has_feature_menu` bernilai 0 untuk General dan 1 untuk kategori
  lainnya.
- `feature_id` boleh NULL untuk pertanyaan General.
- Foreign key gabungan pada pertanyaan memastikan bahwa jika
  `feature_id` diisi, fitur tersebut berasal dari kategori yang sama
  dengan pertanyaannya.
- Validasi bahwa kategori General tidak boleh memiliki `feature_id`,
  sedangkan kategori lain wajib memiliki `feature_id`, tetap harus
  diterapkan pada sisi aplikasi.
- Indeks FULLTEXT digunakan untuk membantu pencarian pertanyaan dan kata
  kunci. Jika konfigurasi database tidak mendukungnya, gunakan mekanisme
  pencarian alternatif yang sesuai.
- Jawaban disimpan dalam format Markdown agar daftar langkah dan
  penekanan teks dapat ditampilkan dengan baik. Konten Markdown harus
  dirender secara aman oleh aplikasi.

## 7. SQL Data Awal Kategori

``` sql
INSERT INTO faq_categories
(id, category_name, slug, description, display_order, has_feature_menu, is_active)
VALUES
    (1, 'General', 'general', 'Informasi umum mengenai U-LET dan penggunaan website.', 1, 0, 1),
    (2, 'Akun & E-Wallet', 'akun-e-wallet', 'Panduan menghubungkan dan mengelola akun e-wallet.', 2, 1, 1),
    (3, 'QRIS & Transfer', 'qris-transfer', 'Panduan pembayaran QRIS, transfer, dan rekomendasi sumber dana.', 3, 1, 1),
    (4, 'Top Up Saldo', 'top-up-saldo', 'Panduan pengisian saldo U-LET.', 4, 1, 1),
    (5, 'Pengelolaan Keuangan', 'pengelolaan-keuangan', 'Panduan anggaran, langganan, dan pembagian tagihan.', 5, 1, 1),
    (6, 'Pembelian & Tagihan', 'pembelian-tagihan', 'Panduan pembelian produk digital dan pembayaran tagihan.', 6, 1, 1),
    (7, 'Donasi & Riwayat', 'donasi-riwayat', 'Panduan donasi pohon dan pemantauan riwayat transaksi.', 7, 1, 1);
```

## 8. SQL Data Awal Fitur

``` sql
INSERT INTO faq_features
(id, category_id, feature_name, slug, description, display_order, is_active)
VALUES
    (1, 2, 'Menghubungkan dan Mengelola E-Wallet', 'menghubungkan-mengelola-e-wallet', 'Panduan menghubungkan, memutuskan koneksi, dan mengelola akun e-wallet.', 1, 1),
    (2, 3, 'QRIS Scanner, Promo Hub, & Smart Auto-Split Engine', 'qris-scanner-promo-smart-auto-split', 'Panduan pemindaian QRIS, penggunaan promo, dan pembagian saldo dari beberapa e-wallet.', 1, 1),
    (3, 3, 'Transfer Setup & Smart AI Fund Allocation', 'transfer-setup-smart-ai-fund-allocation', 'Panduan transfer ke rekening bank atau e-wallet dengan alokasi sumber dana.', 2, 1),
    (4, 3, 'Smart AI Recommendation', 'smart-ai-recommendation', 'Informasi rekomendasi sumber dana berdasarkan saldo, biaya, promo, cashback, dan keuntungan lainnya.', 3, 1),
    (5, 4, 'Top Up', 'top-up', 'Panduan pengisian saldo U-LET melalui metode pembayaran yang tersedia.', 1, 1),
    (6, 5, 'Smart Budgeting', 'smart-budgeting', 'Panduan pembuatan anggaran dan pemantauan realisasi pengeluaran.', 1, 1),
    (7, 5, 'Subscription Reminder & Billing Tracker', 'subscription-reminder-billing-tracker', 'Panduan pencatatan langganan, kalender tagihan, dan pengingat jatuh tempo.', 2, 1),
    (8, 5, 'Split Bill', 'split-bill', 'Panduan pembuatan dan pembagian tagihan bersama.', 3, 1),
    (9, 6, 'Isi Ulang Pulsa', 'isi-ulang-pulsa', 'Panduan pembelian pulsa untuk nomor sendiri maupun nomor lain.', 1, 1),
    (10, 6, 'Isi Ulang Paket Data', 'isi-ulang-paket-data', 'Panduan pembelian paket data untuk nomor sendiri maupun nomor lain.', 2, 1),
    (11, 6, 'Top Up Game', 'top-up-game', 'Panduan pembelian voucher, mata uang, atau produk top up game.', 3, 1),
    (12, 6, 'Top Up PLN', 'top-up-pln', 'Panduan pembelian token, pembayaran pascabayar, dan layanan Non-Taglis PLN.', 4, 1),
    (13, 6, 'Pembayaran PDAM', 'pembayaran-pdam', 'Panduan pemeriksaan dan pembayaran tagihan air PDAM.', 5, 1),
    (14, 7, 'Donasi Pohon', 'donasi-pohon', 'Panduan memberikan donasi dan memantau kontribusi penghijauan.', 1, 1),
    (15, 7, 'Riwayat Transaksi Multi-Wallet', 'riwayat-transaksi-multi-wallet', 'Panduan melihat, memfilter, dan memeriksa rincian transaksi dari berbagai e-wallet.', 2, 1);
```

## 9. SQL Data Pertanyaan FAQ

Bagian ini berisi seluruh 54 pertanyaan sesuai naskah FAQ yang telah
disusun. Pertanyaan General menggunakan `feature_id = NULL`.

``` sql
INSERT INTO faq_questions
(id, category_id, feature_id, question_text, slug, keywords, display_order, is_published)
VALUES
    (1, 1, NULL, 'Apa itu U-LET?', 'apa-itu-u-let', 'U-LET Universal Wallet pengertian platform', 1, 1),
    (2, 1, NULL, 'Apa saja fitur yang tersedia di U-LET?', 'fitur-yang-tersedia-di-u-let', 'fitur layanan e-wallet QRIS transfer top up budgeting langganan split bill pulsa paket data game PLN PDAM donasi riwayat', 1, 1),
    (3, 1, NULL, 'Bagaimana cara mulai menggunakan U-LET?', 'cara-mulai-menggunakan-u-let', 'mulai menggunakan akses website halaman utama akun tertaut', 1, 1),
    (4, 1, NULL, 'Apakah U-LET dapat digunakan tanpa menghubungkan e-wallet?', 'menggunakan-u-let-tanpa-e-wallet', 'tanpa menghubungkan e-wallet fitur informasi pengelolaan keuangan transaksi', 1, 1),
    (5, 1, NULL, 'Bagaimana cara mengetahui apakah transaksi saya berhasil?', 'mengetahui-status-transaksi', 'status transaksi berhasil SUCCESS PENDING FAILED riwayat', 1, 1),
    (6, 2, 1, 'Bagaimana cara menghubungkan e-wallet ke akun U-LET?', 'cara-menghubungkan-e-wallet', 'hubungkan tautkan akun e-wallet autentikasi persetujuan akses', 1, 1),
    (7, 2, 1, 'E-wallet apa saja yang dapat dihubungkan dengan U-LET?', 'daftar-e-wallet-yang-didukung', 'penyedia e-wallet didukung integrasi daftar akun tertaut', 1, 1),
    (8, 2, 1, 'Bagaimana cara memutuskan koneksi e-wallet dari U-LET?', 'cara-memutuskan-koneksi-e-wallet', 'putus koneksi lepaskan unlink e-wallet akun tertaut', 1, 1),
    (9, 2, 1, 'Mengapa e-wallet saya tidak dapat terhubung?', 'penyebab-e-wallet-gagal-terhubung', 'gagal koneksi e-wallet autentikasi internet persetujuan akses', 1, 1),
    (10, 2, 1, 'Apa yang harus dilakukan jika koneksi e-wallet kedaluwarsa?', 'koneksi-e-wallet-kedaluwarsa', 'kedaluwarsa expired autentikasi ulang hubungkan ulang e-wallet', 1, 1),
    (11, 3, 2, 'Bagaimana cara melakukan pembayaran menggunakan QRIS di U-LET?', 'cara-bayar-qris-di-u-let', 'bayar pembayaran QRIS scan kamera galeri promo split saldo', 1, 1),
    (12, 3, 2, 'Bagaimana cara memindai QRIS menggunakan gambar dari galeri?', 'cara-scan-qris-dari-galeri', 'unggah upload gambar foto QRIS galeri perangkat', 1, 1),
    (13, 3, 2, 'Bagaimana cara melihat promo QRIS yang sedang berlangsung?', 'cara-melihat-promo-qris', 'Promo Hub promo QRIS berlangsung daftar promo ketentuan periode', 1, 1),
    (14, 3, 2, 'Bagaimana cara menggunakan rekomendasi promo otomatis?', 'cara-menggunakan-rekomendasi-promo-otomatis', 'rekomendasi promo otomatis QRIS keuntungan', 1, 1),
    (15, 3, 2, 'Apa perbedaan Smart Auto-Split dan Kustom Manual?', 'perbedaan-smart-auto-split-kustom-manual', 'Smart Auto-Split kustom manual pembagian saldo otomatis manual', 1, 1),
    (16, 3, 2, 'Bagaimana cara mengatur pembagian saldo dari beberapa e-wallet?', 'cara-mengatur-pembagian-saldo-e-wallet', 'alokasi pembagian saldo beberapa e-wallet kustom manual nominal', 1, 1),
    (17, 3, 2, 'Mengapa tombol Bayar Sekarang tidak dapat digunakan?', 'tombol-bayar-sekarang-tidak-aktif', 'tombol bayar disabled tidak aktif total alokasi nominal tagihan', 1, 1),
    (18, 3, 2, 'Bagaimana jika transaksi QRIS gagal tetapi saldo sudah terpotong?', 'qris-gagal-saldo-sudah-terpotong', 'transaksi QRIS gagal saldo terpotong refund pengembalian dana rekonsiliasi', 1, 1),
    (19, 3, 3, 'Bagaimana cara melakukan transfer melalui U-LET?', 'cara-transfer-melalui-u-let', 'transfer rekening bank e-wallet tujuan penerima nominal biaya konfirmasi', 1, 1),
    (20, 3, 3, 'Apakah transfer dapat menggunakan lebih dari satu e-wallet?', 'transfer-menggunakan-beberapa-e-wallet', 'transfer multisumber multi wallet beberapa sumber dana kombinasi saldo', 1, 1),
    (21, 3, 3, 'Mengapa nama penerima tidak muncul saat melakukan transfer?', 'nama-penerima-tidak-muncul', 'nama penerima tidak ditemukan rekening nomor telepon akun tujuan', 1, 1),
    (22, 3, 3, 'Apa arti status SUCCESS, PENDING, dan FAILED pada transfer?', 'status-transfer-success-pending-failed', 'status transfer SUCCESS PENDING FAILED berhasil menunggu gagal transaksi ganda', 1, 1),
    (23, 3, 4, 'Bagaimana cara kerja fitur Smart AI Recommendation?', 'cara-kerja-smart-ai-recommendation', 'Smart AI rekomendasi saldo biaya transaksi promo cashback keuntungan sumber dana', 1, 1),
    (24, 3, 4, 'Apakah saya harus mengikuti rekomendasi Smart AI?', 'wajib-mengikuti-rekomendasi-smart-ai', 'wajib menerima menolak rekomendasi pilihan manual kustom transaksi', 1, 1),
    (25, 3, 4, 'Mengapa Smart AI tidak memberikan rekomendasi?', 'smart-ai-tidak-memberikan-rekomendasi', 'rekomendasi tidak tersedia saldo tidak cukup sumber dana promo', 1, 1),
    (26, 4, 5, 'Bagaimana cara melakukan top up saldo U-LET?', 'cara-top-up-saldo-u-let', 'top up isi saldo pengisian metode pembayaran nominal verifikasi', 1, 1),
    (27, 4, 5, 'Apa saja metode pembayaran yang tersedia untuk top up?', 'metode-pembayaran-top-up', 'metode pembayaran top up saldo daftar metode tersedia', 1, 1),
    (28, 4, 5, 'Mengapa saldo U-LET belum bertambah setelah melakukan top up?', 'saldo-u-let-belum-bertambah-setelah-top-up', 'saldo belum masuk top up pending verifikasi konfirmasi bukti pembayaran', 1, 1),
    (29, 5, 6, 'Bagaimana cara membuat anggaran keuangan di U-LET?', 'cara-membuat-anggaran-keuangan', 'Smart Budgeting buat anggaran baru periode kategori pengeluaran', 1, 1),
    (30, 5, 6, 'Bagaimana cara U-LET menghitung penggunaan anggaran?', 'cara-menghitung-penggunaan-anggaran', 'realisasi transaksi kategori pengeluaran sisa anggaran persentase', 1, 1),
    (31, 5, 6, 'Apa fungsi notifikasi peringatan anggaran?', 'fungsi-notifikasi-peringatan-anggaran', 'notifikasi peringatan anggaran mendekati melampaui batas pengeluaran', 1, 1),
    (32, 5, 7, 'Bagaimana cara menambahkan langganan baru?', 'cara-menambahkan-langganan-baru', 'subscription reminder tambah langganan nama layanan nominal jatuh tempo', 1, 1),
    (33, 5, 7, 'Kapan U-LET mengirimkan pengingat pembayaran langganan?', 'waktu-pengingat-pembayaran-langganan', 'notifikasi reminder 7 hari 3 hari 1 hari jatuh tempo', 1, 1),
    (34, 5, 7, 'Bagaimana cara mengubah atau menghapus data langganan?', 'cara-mengubah-menghapus-langganan', 'edit ubah hapus nonaktifkan subscription reminder langganan', 1, 1),
    (35, 5, 8, 'Bagaimana cara membuat Split Bill di U-LET?', 'cara-membuat-split-bill', 'split bill buat tagihan anggota nominal pembagian struk', 1, 1),
    (36, 5, 8, 'Bagaimana sistem membagi nominal tagihan?', 'cara-sistem-membagi-nominal-tagihan', 'pembagian merata nominal anggota sisa pembulatan tagihan', 1, 1),
    (37, 5, 8, 'Apakah Split Bill dapat digunakan dengan orang yang belum memiliki akun U-LET?', 'split-bill-untuk-pengguna-belum-terdaftar', 'anggota belum terdaftar akun U-LET Split Bill', 1, 1),
    (38, 5, 8, 'Apakah pembayaran Split Bill langsung dilakukan secara otomatis?', 'pembayaran-split-bill-otomatis', 'Split Bill potong saldo otomatis pembayaran terpisah transfer', 1, 1),
    (39, 6, 9, 'Bagaimana cara membeli pulsa melalui U-LET?', 'cara-membeli-pulsa', 'isi ulang pulsa nomor telepon operator nominal konfirmasi', 1, 1),
    (40, 6, 9, 'Apakah saya dapat membeli pulsa untuk nomor orang lain?', 'membeli-pulsa-untuk-nomor-orang-lain', 'pulsa nomor sendiri nomor orang lain nomor tujuan', 1, 1),
    (41, 6, 10, 'Bagaimana cara membeli paket data melalui U-LET?', 'cara-membeli-paket-data', 'isi ulang paket data nomor telepon operator kuota masa berlaku', 1, 1),
    (42, 6, 10, 'Bagaimana cara mengetahui detail paket data sebelum membeli?', 'detail-paket-data-sebelum-membeli', 'kuota masa berlaku harga detail paket data', 1, 1),
    (43, 6, 11, 'Bagaimana cara melakukan top up game melalui U-LET?', 'cara-top-up-game', 'voucher game mata uang item game produk top up', 1, 1),
    (44, 6, 11, 'Bagaimana cara mengetahui apakah top up game berhasil?', 'mengetahui-status-top-up-game', 'status transaksi game SUCCESS PENDING FAILED', 1, 1),
    (45, 6, 12, 'Apa saja layanan PLN yang dapat dibayar melalui U-LET?', 'layanan-pln-u-let', 'PLN token prabayar pascabayar Non-Taglis', 1, 1),
    (46, 6, 12, 'Bagaimana cara melakukan pembayaran PLN?', 'cara-pembayaran-pln', 'pembayaran PLN ID Pelanggan Nomor Meter token pascabayar Non-Taglis', 1, 1),
    (47, 6, 13, 'Bagaimana cara membayar tagihan PDAM melalui U-LET?', 'cara-membayar-tagihan-pdam', 'PDAM tagihan wilayah perusahaan ID Pelanggan denda biaya admin', 1, 1),
    (48, 6, 13, 'Mengapa tagihan PDAM tidak ditemukan?', 'tagihan-pdam-tidak-ditemukan', 'PDAM tagihan tidak ditemukan wilayah ID Pelanggan', 1, 1),
    (49, 7, 14, 'Bagaimana cara berdonasi melalui fitur Donasi Pohon?', 'cara-donasi-pohon', 'donasi pohon kontribusi penghijauan transaksi halaman donasi', 1, 1),
    (50, 7, 14, 'Apakah saya dapat memantau donasi yang sudah diberikan?', 'memantau-donasi-pohon', 'pantau riwayat donasi status penyaluran mitra penghijauan', 1, 1),
    (51, 7, 15, 'Di mana saya dapat melihat seluruh riwayat transaksi U-LET?', 'melihat-riwayat-transaksi-u-let', 'menu riwayat transaksi tanggal pengeluaran merchant e-wallet', 1, 1),
    (52, 7, 15, 'Bagaimana cara memfilter riwayat transaksi berdasarkan tanggal?', 'filter-riwayat-transaksi-berdasarkan-tanggal', 'filter tanggal bottom sheet periode transaksi', 1, 1),
    (53, 7, 15, 'Informasi apa saja yang dapat dilihat pada rincian transaksi?', 'informasi-rincian-transaksi', 'detail transaksi tanggal waktu merchant nominal status sumber dana pemotongan', 1, 1),
    (54, 7, 15, 'Bagaimana cara mengetahui pembagian pemotongan saldo pada transaksi multisumber?', 'pembagian-pemotongan-saldo-transaksi-multisumber', 'rincian alokasi sumber dana beberapa e-wallet nominal pemotongan', 1, 1);
```

## 10. SQL Data Jawaban FAQ

Setiap jawaban dihubungkan dengan pertanyaan melalui `question_id`. Isi
jawaban di bawah mengikuti naskah FAQ yang disiapkan untuk U-LET.

``` sql
INSERT INTO faq_answers
(id, question_id, answer_content, content_format)
VALUES
    (1, 1, 'U-LET (Universal Wallet) merupakan platform keuangan digital yang mengintegrasikan berbagai layanan e-wallet dan fitur pengelolaan keuangan dalam satu aplikasi. U-LET membantu pengguna mengelola sumber dana, melakukan transaksi, serta memantau aktivitas keuangan secara lebih praktis melalui satu platform.', 'markdown'),
    (2, 2, 'U-LET menyediakan berbagai fitur untuk mendukung kebutuhan transaksi dan pengelolaan keuangan, antara lain:\n\n- Menghubungkan dan mengelola akun e-wallet.\n- Pembayaran QRIS dan pengelolaan promo.\n- Transfer ke rekening bank dan e-wallet.\n- Top Up saldo U-LET.\n- Rekomendasi sumber dana menggunakan Smart AI.\n- Pengelolaan anggaran melalui Smart Budgeting.\n- Pengingat tagihan dan langganan.\n- Pembagian tagihan melalui Split Bill.\n- Pembelian pulsa, paket data, dan voucher game.\n- Pembayaran tagihan PLN dan PDAM.\n- Donasi Pohon.\n- Pemantauan Riwayat Transaksi Multi-Wallet.', 'markdown'),
    (3, 3, 'Untuk mulai menggunakan U-LET, pengguna dapat masuk ke website dan mengakses halaman utama. Selanjutnya, pengguna dapat memilih fitur yang ingin digunakan. Untuk melakukan transaksi yang memerlukan sumber dana e-wallet, hubungkan akun e-wallet terlebih dahulu melalui menu Akun Tertaut.', 'markdown'),
    (4, 4, 'Beberapa fitur informasi dan pengelolaan keuangan dapat diakses tanpa menghubungkan e-wallet. Namun, untuk menggunakan layanan transaksi yang membutuhkan sumber dana dari e-wallet, pengguna perlu menghubungkan akun yang didukung oleh U-LET.', 'markdown'),
    (5, 5, 'Pengguna dapat memeriksa status transaksi melalui menu Riwayat Transaksi. Setiap transaksi akan menampilkan status operasional sesuai hasil pemrosesannya, seperti:\n\n- **SUCCESS:** Transaksi berhasil diproses.\n- **PENDING:** Transaksi masih menunggu penyelesaian atau konfirmasi.\n- **FAILED:** Transaksi gagal diproses.\n\nPastikan untuk memeriksa status transaksi sebelum mencoba melakukan pembayaran kembali.', 'markdown'),
    (6, 6, 'Ikuti langkah berikut:\n\n1. Buka halaman utama U-LET.\n2. Pilih menu Akun Tertaut.\n3. Klik tombol Hubungkan E-Wallet.\n4. Pilih penyedia e-wallet yang ingin dihubungkan.\n5. Baca dan setujui izin akses data yang diperlukan.\n6. Ikuti proses autentikasi sesuai instruksi penyedia e-wallet.\n7. Selesaikan proses verifikasi.\n8. Setelah berhasil, akun e-wallet akan muncul dalam daftar Akun Tertaut.', 'markdown'),
    (7, 7, 'Pengguna dapat menghubungkan akun e-wallet yang tersedia pada menu Akun Tertaut. Daftar penyedia e-wallet yang dapat digunakan mengikuti dukungan integrasi yang tersedia pada sistem U-LET.', 'markdown'),
    (8, 8, '1. Buka menu Akun Tertaut.\n2. Pilih akun e-wallet yang ingin dilepaskan.\n3. Pilih opsi Putuskan Koneksi.\n4. Periksa informasi pencabutan izin akses.\n5. Konfirmasi tindakan tersebut.\n6. Setelah berhasil, akun e-wallet tidak lagi terhubung dengan U-LET.', 'markdown'),
    (9, 9, 'Kegagalan koneksi dapat terjadi karena proses autentikasi tidak berhasil, persetujuan akses dibatalkan, atau terdapat kendala pada layanan penyedia e-wallet. Pastikan koneksi internet stabil dan ikuti kembali proses autentikasi sesuai instruksi yang tersedia.', 'markdown'),
    (10, 10, 'Buka menu Akun Tertaut dan periksa status koneksi e-wallet. Jika diperlukan autentikasi ulang, pilih opsi Hubungkan Ulang dan ikuti kembali proses verifikasi serta pemberian persetujuan akses data.', 'markdown'),
    (11, 11, 'Ikuti langkah berikut:\n\n1. Buka menu QRIS Scanner.\n2. Pilih pemindaian melalui kamera atau unggah gambar QRIS dari galeri.\n3. Arahkan kamera ke kode QR atau pilih gambar QRIS yang tersimpan.\n4. Tunggu hingga sistem membaca informasi merchant dan nominal pembayaran.\n5. Periksa informasi transaksi dan promo yang tersedia.\n6. Pilih Smart Auto-Split atau Kustom Manual.\n7. Periksa pembagian saldo dari setiap e-wallet.\n8. Pastikan total alokasi sesuai dengan nominal pembayaran.\n9. Konfirmasi pembayaran sesuai instruksi autentikasi.\n10. Tunggu hingga transaksi selesai dan bukti pembayaran diterbitkan.', 'markdown'),
    (12, 12, '1. Buka menu QRIS Scanner.\n2. Pilih opsi Unggah dari Galeri.\n3. Pilih gambar kode QRIS yang tersimpan di perangkat.\n4. Tunggu hingga sistem membaca kode QR.\n5. Periksa informasi merchant dan nominal pembayaran yang ditampilkan.\n6. Lanjutkan ke proses pembayaran jika seluruh informasi sudah sesuai.', 'markdown'),
    (13, 13, '1. Buka menu QRIS Scanner atau Promo Hub.\n2. Masuk ke bagian Promo QRIS.\n3. Sistem menampilkan daftar promo yang tersedia.\n4. Pilih promo untuk melihat informasi keuntungan, ketentuan, dan periode berlakunya.\n5. Periksa apakah promo dapat digunakan pada transaksi yang akan dilakukan.', 'markdown'),
    (14, 14, 'Pengguna dapat mengakses rekomendasi promo pada halaman pembayaran QRIS. Sistem akan membantu menampilkan promo yang relevan berdasarkan ketersediaan dan ketentuan promo. Pengguna dapat memeriksa rekomendasi tersebut sebelum menentukan promo yang ingin digunakan.', 'markdown'),
    (15, 15, 'Smart Auto-Split membantu menentukan kombinasi sumber dana berdasarkan saldo dan keuntungan yang tersedia. Sementara itu, Kustom Manual memungkinkan pengguna menentukan sendiri nominal pemotongan dari masing-masing e-wallet sesuai kebutuhan.', 'markdown'),
    (16, 16, '1. Pilih metode Kustom Manual pada halaman pembayaran.\n2. Tentukan e-wallet yang akan digunakan.\n3. Masukkan nominal pemotongan dari masing-masing e-wallet.\n4. Periksa total alokasi dana.\n5. Pastikan jumlah seluruh alokasi sama dengan nominal tagihan.\n6. Lanjutkan ke proses konfirmasi pembayaran.', 'markdown'),
    (17, 17, 'Tombol pembayaran dapat tidak aktif apabila total alokasi sumber dana belum sesuai dengan nominal tagihan. Periksa kembali pembagian saldo dari setiap e-wallet dan pastikan tidak terdapat kekurangan maupun kelebihan alokasi.', 'markdown'),
    (18, 18, 'Periksa terlebih dahulu status transaksi melalui Riwayat Transaksi dan akun e-wallet yang digunakan. Jika saldo sudah terpotong tetapi pembayaran belum berhasil, catat bukti transaksi dan lakukan pemeriksaan lebih lanjut melalui layanan bantuan. Proses pembatalan atau pengembalian dana mengikuti hasil rekonsiliasi dan ketentuan penyedia layanan terkait.', 'markdown'),
    (19, 19, 'Ikuti langkah berikut:\n\n1. Buka menu Transfer.\n2. Pilih jenis tujuan transfer, seperti rekening bank atau e-wallet.\n3. Masukkan informasi rekening atau akun penerima.\n4. Periksa nama dan informasi penerima.\n5. Masukkan nominal transfer.\n6. Pilih Smart AI Auto-Split atau Kustom Manual.\n7. Periksa rincian pembagian sumber dana dan biaya administrasi.\n8. Periksa kembali ringkasan transfer.\n9. Konfirmasikan transaksi sesuai instruksi autentikasi.\n10. Periksa status transfer pada Riwayat Transaksi.', 'markdown'),
    (20, 20, 'Ya. U-LET dirancang untuk mendukung transfer multisumber, yaitu menggunakan kombinasi saldo dari beberapa e-wallet yang telah terhubung. Pengguna dapat menggunakan rekomendasi Smart AI atau menentukan sendiri nominal pemotongan setiap e-wallet sesuai kebutuhan.', 'markdown'),
    (21, 21, 'Pastikan nomor rekening, nomor telepon, atau informasi akun penerima telah dimasukkan dengan benar. Jika data tidak ditemukan, periksa kembali informasi tujuan transfer sebelum melanjutkan transaksi.', 'markdown'),
    (22, 22, '- **SUCCESS:** Transfer berhasil diproses.\n- **PENDING:** Transfer masih menunggu konfirmasi atau penyelesaian dari sistem terkait.\n- **FAILED:** Transfer gagal diproses.\n\nJika status masih Pending, periksa kembali riwayat transaksi dan sumber dana sebelum mencoba mengirim ulang untuk menghindari transaksi ganda.', 'markdown'),
    (23, 23, 'Smart AI menganalisis beberapa informasi sebelum memberikan rekomendasi sumber dana, antara lain:\n\n- Saldo yang tersedia pada setiap e-wallet.\n- Biaya transaksi.\n- Promo yang sedang berlangsung.\n- Cashback dan keuntungan lainnya.\n- Kebutuhan nominal transaksi.\n\nBerdasarkan informasi tersebut, sistem memberikan rekomendasi penggunaan satu e-wallet atau kombinasi beberapa e-wallet yang dinilai paling optimal.', 'markdown'),
    (24, 24, 'Tidak. Pengguna tetap memiliki kendali atas transaksi. Anda dapat menerima rekomendasi Smart AI atau beralih ke Kustom Manual untuk menentukan sendiri sumber dana dan nominal pemotongannya. Transaksi hanya dilanjutkan setelah pengguna menyetujui rincian pembayaran.', 'markdown'),
    (25, 25, 'Rekomendasi mungkin belum tersedia apabila saldo tidak mencukupi atau tidak terdapat sumber dana maupun promo yang memenuhi kriteria transaksi. Dalam kondisi tersebut, pengguna dapat memeriksa kembali saldo yang tersedia atau menentukan sumber dana secara manual.', 'markdown'),
    (26, 26, 'Ikuti langkah berikut:\n\n1. Buka halaman utama U-LET.\n2. Pilih menu Top Up.\n3. Pilih metode pembayaran yang tersedia.\n4. Masukkan nominal pengisian saldo.\n5. Periksa kembali nominal yang dimasukkan.\n6. Tinjau rincian transaksi dan biaya jika ada.\n7. Klik Konfirmasi Pembayaran.\n8. Ikuti instruksi pembayaran yang ditampilkan.\n9. Tunggu proses verifikasi hingga saldo U-LET bertambah.', 'markdown'),
    (27, 27, 'Metode pembayaran yang dapat digunakan mengikuti pilihan yang tersedia pada halaman Top Up U-LET. Pengguna dapat memeriksa daftar metode pembayaran yang aktif sebelum melakukan pengisian saldo.', 'markdown'),
    (28, 28, 'Hal tersebut dapat terjadi karena pembayaran masih menunggu proses verifikasi atau konfirmasi dari penyedia layanan. Periksa status transaksi dan pastikan pembayaran telah diselesaikan sesuai instruksi. Jika saldo belum bertambah setelah transaksi terkonfirmasi, simpan bukti pembayaran untuk pemeriksaan lebih lanjut.', 'markdown'),
    (29, 29, '1. Buka menu Smart Budgeting.\n2. Pilih Buat Anggaran Baru.\n3. Tentukan periode anggaran.\n4. Masukkan total anggaran yang ingin digunakan.\n5. Bagi anggaran ke dalam kategori pengeluaran, seperti makanan, transportasi, dan belanja.\n6. Masukkan nominal anggaran untuk setiap kategori.\n7. Simpan pengaturan anggaran.\n8. Sistem akan menampilkan dashboard monitoring anggaran.', 'markdown'),
    (30, 30, 'U-LET mencatat transaksi yang berhasil dan mengelompokkannya secara otomatis berdasarkan kategori pengeluaran. Sistem kemudian memperbarui jumlah pengeluaran, sisa anggaran, dan persentase penggunaan anggaran sehingga pengguna dapat memantau kondisi keuangan secara berkala.', 'markdown'),
    (31, 31, 'Notifikasi membantu pengguna mengontrol pengeluaran ketika penggunaan anggaran mendekati atau melampaui batas yang telah ditentukan. Melalui informasi tersebut, pengguna dapat mengevaluasi pengeluaran dan menyesuaikan anggaran agar tetap sesuai dengan rencana keuangan.', 'markdown'),
    (32, 32, '1. Buka menu Subscription Reminder.\n2. Pilih Tambah Langganan Baru.\n3. Masukkan nama website atau layanan yang digunakan.\n4. Masukkan nominal pembayaran.\n5. Tentukan tanggal jatuh tempo.\n6. Atur waktu dan frekuensi pengingat.\n7. Simpan informasi langganan.\n\nLangganan yang berhasil disimpan akan muncul pada daftar langganan aktif.', 'markdown'),
    (33, 33, 'Pengguna dapat mengatur pengingat pada:\n\n- 7 hari sebelum jatuh tempo.\n- 3 hari sebelum jatuh tempo.\n- 1 hari sebelum jatuh tempo.\n- Hari jatuh tempo.\n\nFrekuensi notifikasi dapat diatur menjadi satu kali atau setiap hari sesuai preferensi pengguna. Pengingat dikirimkan melalui kanal notifikasi yang tersedia pada sistem U-LET.', 'markdown'),
    (34, 34, '1. Buka menu Subscription Reminder.\n2. Pilih langganan yang ingin diperbarui.\n3. Pilih opsi Edit untuk mengubah informasi.\n4. Perbarui nama layanan, nominal, tanggal jatuh tempo, atau preferensi pengingat.\n5. Simpan perubahan.\n\nUntuk menghentikan pengingat, pilih opsi Hapus atau Nonaktifkan sesuai pilihan yang tersedia.\n\nMenonaktifkan catatan di U-LET tidak otomatis membatalkan langganan pada website penyedia layanan.', 'markdown'),
    (35, 35, '1. Buka menu Split Bill.\n2. Pilih Buat Split Bill Baru.\n3. Masukkan nama tagihan dan total nominal.\n4. Tambahkan anggota yang akan terlibat.\n5. Pilih anggota melalui rekomendasi kontak atau pencarian nama/nomor HP.\n6. Periksa kembali daftar anggota.\n7. Sistem akan menghitung pembagian tagihan secara otomatis.\n8. Periksa rincian kewajiban setiap anggota.\n9. Klik Konfirmasi Split Bill.\n10. Simpan atau bagikan struk pembagian tagihan.', 'markdown'),
    (36, 36, 'U-LET menggunakan sistem pembagian nominal secara merata berdasarkan jumlah anggota yang terlibat. Jika terdapat sisa pembulatan, sistem akan menyesuaikan pembagian agar total seluruh kewajiban tetap sama dengan nominal tagihan awal.', 'markdown'),
    (37, 37, 'Berdasarkan alur Split Bill yang dirancang, anggota yang ditambahkan harus terdaftar sebagai pengguna aktif U-LET. Pengguna yang belum terdaftar tidak dapat dimasukkan ke dalam daftar anggota Split Bill.', 'markdown'),
    (38, 38, 'Fitur Split Bill berfungsi untuk menghitung pembagian tagihan dan menghasilkan struk kewajiban masing-masing anggota. Pembagian tagihan tidak secara otomatis memotong saldo anggota. Pembayaran dapat dilakukan secara terpisah melalui metode transfer yang tersedia.', 'markdown'),
    (39, 39, '1. Buka menu Isi Ulang Pulsa.\n2. Masukkan nomor telepon tujuan.\n3. Tunggu sistem mendeteksi operator seluler.\n4. Pilih nominal pulsa yang tersedia.\n5. Periksa rincian nomor, operator, dan harga.\n6. Konfirmasi pembayaran menggunakan metode autentikasi yang tersedia.\n7. Tunggu hingga transaksi selesai dan struk diterbitkan.', 'markdown'),
    (40, 40, 'Ya. U-LET memungkinkan pengguna membeli pulsa untuk nomor sendiri maupun nomor orang lain dengan memasukkan nomor telepon tujuan pada halaman Isi Ulang Pulsa. Pastikan nomor yang dimasukkan sudah benar sebelum menyelesaikan pembayaran.', 'markdown'),
    (41, 41, '1. Buka menu Isi Ulang Paket Data.\n2. Masukkan nomor telepon tujuan.\n3. Tunggu sistem mendeteksi operator seluler.\n4. Pilih paket data yang tersedia.\n5. Periksa rincian kuota, masa berlaku, dan harga.\n6. Konfirmasi pembayaran menggunakan metode autentikasi yang tersedia.\n7. Tunggu hingga transaksi selesai dan struk diterbitkan.', 'markdown'),
    (42, 42, 'Setiap pilihan paket menampilkan informasi mengenai kuota, masa berlaku, dan harga. Pastikan seluruh informasi tersebut sesuai dengan kebutuhan sebelum mengonfirmasi pembayaran.', 'markdown'),
    (43, 43, '1. Buka menu Top Up Game.\n2. Pilih game yang ingin diisi ulang.\n3. Pilih produk top up atau nominal yang tersedia.\n4. Masukkan informasi akun atau identitas game jika diminta.\n5. Periksa rincian produk dan informasi pembelian.\n6. Lanjutkan ke konfirmasi pembayaran.\n7. Tunggu hingga transaksi selesai dan struk diterbitkan.', 'markdown'),
    (44, 44, 'Pengguna dapat melihat status transaksi pada bukti pembayaran yang diterbitkan U-LET. Status transaksi ditampilkan sebagai:\n\n- **SUCCESS:** Pembelian berhasil diproses.\n- **PENDING:** Transaksi masih menunggu penyelesaian.\n- **FAILED:** Pembelian gagal diproses.\n\nPeriksa kembali status transaksi sebelum melakukan pembelian ulang.', 'markdown'),
    (45, 45, 'U-LET menyediakan tiga pilihan layanan PLN:\n\n- **Token:** Pembelian token listrik prabayar.\n- **Pascabayar:** Pembayaran tagihan listrik bulanan.\n- **Non-Taglis:** Pembayaran layanan Non-Tagihan Listrik.', 'markdown'),
    (46, 46, '1. Buka menu Pembayaran PLN.\n2. Pilih jenis layanan Token, Pascabayar, atau Non-Taglis.\n3. Masukkan ID Pelanggan atau Nomor Meter.\n4. Periksa informasi transaksi yang ditampilkan.\n5. Periksa nominal pembayaran dan biaya administrasi jika ada.\n6. Konfirmasi pembayaran.\n7. Tunggu hingga transaksi berhasil diproses.\n8. Simpan bukti transaksi.\n\nUntuk pembelian token, nomor token atau Stroom Token akan diterbitkan setelah transaksi berhasil diproses.', 'markdown'),
    (47, 47, '1. Buka menu Pembayaran PDAM.\n2. Pilih wilayah atau perusahaan PDAM.\n3. Masukkan ID Pelanggan.\n4. Pilih Periksa Tagihan.\n5. Periksa informasi tagihan yang ditampilkan.\n6. Periksa nominal tagihan, denda jika ada, dan biaya administrasi.\n7. Konfirmasi pembayaran.\n8. Tunggu hingga transaksi selesai dan bukti pembayaran diterbitkan.', 'markdown'),
    (48, 48, 'Pastikan wilayah atau perusahaan PDAM yang dipilih sudah benar dan ID Pelanggan yang dimasukkan sesuai dengan data pelanggan. Jika informasi tetap tidak ditemukan, periksa kembali data pelanggan atau hubungi penyedia layanan PDAM terkait.', 'markdown'),
    (49, 49, 'U-LET menyediakan dua cara untuk berkontribusi:\n\n1. Memberikan donasi dengan nominal tertentu saat melakukan transaksi.\n2. Mengakses halaman Donasi Pohon secara langsung.\n\nPilih nominal kontribusi yang ingin diberikan dan ikuti proses konfirmasi donasi pada website U-LET.', 'markdown'),
    (50, 50, 'Ya. Kontribusi donasi dirancang untuk tercatat dalam sistem sehingga pengguna dapat memantau riwayat donasi, status penyaluran, dan rekam jejak kontribusi melalui mitra penghijauan resmi.', 'markdown'),
    (51, 51, 'Buka menu Riwayat Transaksi untuk melihat catatan transaksi yang dikelompokkan berdasarkan tanggal. Melalui menu ini, pengguna dapat memantau aktivitas transaksi, pengeluaran, dan penggunaan berbagai sumber dana yang terhubung dengan U-LET.', 'markdown'),
    (52, 52, '1. Buka menu Riwayat Transaksi.\n2. Pilih tombol Filter Tanggal.\n3. Sistem akan menampilkan Bottom Sheet Filter.\n4. Tentukan tanggal atau periode transaksi yang ingin dilihat.\n5. Terapkan filter.\n6. Sistem akan menampilkan transaksi sesuai periode yang dipilih.', 'markdown'),
    (53, 53, 'Pengguna dapat melihat informasi transaksi secara lebih mendalam, termasuk:\n\n- Tanggal dan waktu transaksi.\n- Nama merchant atau tujuan pembayaran.\n- Nominal transaksi.\n- Status transaksi.\n- Sumber dana yang digunakan.\n- Rincian pembagian pemotongan dari beberapa e-wallet.\n\nInformasi tersebut membantu pengguna memahami penggunaan saldo dari berbagai sumber dana dalam satu transaksi.', 'markdown'),
    (54, 54, 'Pilih salah satu transaksi pada menu Riwayat Transaksi untuk membuka rincian pembayaran. Informasi pembagian pemotongan dari masing-masing e-wallet dapat digunakan untuk mengetahui nominal yang diambil dari setiap sumber dana.', 'markdown');
```

## 11. Ringkasan Jumlah Data FAQ

| Kategori             | Jumlah pertanyaan |
|----------------------|------------------:|
| General              |                 5 |
| Akun & E-Wallet      |                 5 |
| QRIS & Transfer      |                15 |
| Top Up Saldo         |                 3 |
| Pengelolaan Keuangan |                10 |
| Pembelian & Tagihan  |                10 |
| Donasi & Riwayat     |                 6 |
| **Total**            |            **54** |

| Komponen      | Jumlah |
|---------------|-------:|
| Kategori      |      7 |
| Pilihan fitur |     15 |
| Pertanyaan    |     54 |
| Jawaban       |     54 |
| Tabel utama   |      4 |

## 12. Contoh Query Pengambilan Data

### 12.1 Menampilkan seluruh kategori aktif

``` sql
SELECT
    id,
    category_name,
    slug,
    description,
    has_feature_menu
FROM faq_categories
WHERE is_active = 1
ORDER BY display_order ASC;
```

### 12.2 Menampilkan fitur berdasarkan kategori

Contoh untuk kategori QRIS & Transfer:

``` sql
SELECT
    f.id,
    f.feature_name,
    f.slug,
    f.description
FROM faq_features f
JOIN faq_categories c ON c.id = f.category_id
WHERE c.slug = 'qris-transfer'
  AND c.is_active = 1
  AND f.is_active = 1
ORDER BY f.display_order ASC;
```

### 12.3 Menampilkan pertanyaan General beserta jawaban

``` sql
SELECT
    q.id AS question_id,
    q.question_text,
    a.answer_content,
    a.content_format
FROM faq_questions q
JOIN faq_categories c ON c.id = q.category_id
JOIN faq_answers a ON a.question_id = q.id
WHERE c.slug = 'general'
  AND q.feature_id IS NULL
  AND q.is_published = 1
  AND c.is_active = 1
ORDER BY q.display_order ASC;
```

### 12.4 Menampilkan pertanyaan berdasarkan fitur

Contoh untuk QRIS Scanner, Promo Hub, & Smart Auto-Split Engine:

``` sql
SELECT
    f.feature_name,
    q.id AS question_id,
    q.question_text,
    a.answer_content,
    a.content_format
FROM faq_questions q
JOIN faq_features f ON f.id = q.feature_id
JOIN faq_categories c ON c.id = q.category_id
JOIN faq_answers a ON a.question_id = q.id
WHERE f.slug = 'qris-scanner-promo-smart-auto-split'
  AND f.is_active = 1
  AND c.is_active = 1
  AND q.is_published = 1
ORDER BY q.display_order ASC;
```

### 12.5 Mencari pertanyaan berdasarkan kata kunci

Contoh pencarian menggunakan FULLTEXT:

``` sql
SELECT
    q.id,
    q.question_text,
    q.slug AS question_slug,
    c.category_name,
    c.slug AS category_slug,
    f.feature_name,
    f.slug AS feature_slug,
    MATCH(q.question_text, q.keywords)
        AGAINST ('pembayaran QRIS' IN NATURAL LANGUAGE MODE) AS relevance
FROM faq_questions q
JOIN faq_categories c ON c.id = q.category_id
LEFT JOIN faq_features f ON f.id = q.feature_id
JOIN faq_answers a ON a.question_id = q.id
WHERE q.is_published = 1
  AND c.is_active = 1
  AND (f.id IS NULL OR f.is_active = 1)
  AND MATCH(q.question_text, q.keywords)
      AGAINST ('pembayaran QRIS' IN NATURAL LANGUAGE MODE)
ORDER BY relevance DESC, c.display_order ASC, q.display_order ASC;
```

### 12.6 Mengambil satu pertanyaan berdasarkan slug

``` sql
SELECT
    q.id,
    q.question_text,
    a.answer_content,
    a.content_format,
    c.category_name,
    c.slug AS category_slug,
    f.feature_name,
    f.slug AS feature_slug
FROM faq_questions q
JOIN faq_categories c ON c.id = q.category_id
JOIN faq_answers a ON a.question_id = q.id
LEFT JOIN faq_features f ON f.id = q.feature_id
WHERE q.slug = 'cara-bayar-qris-di-u-let'
  AND q.is_published = 1
  AND c.is_active = 1
  AND (f.id IS NULL OR f.is_active = 1)
LIMIT 1;
```

## 13. Aturan Validasi dan Integritas Data

1.  Nama kategori, nama fitur, pertanyaan, dan jawaban tidak boleh
    kosong.
2.  Slug kategori, fitur, dan pertanyaan harus unik.
3.  Setiap fitur harus terhubung dengan satu kategori.
4.  Setiap pertanyaan harus terhubung dengan satu kategori.
5.  Pertanyaan General harus memiliki `feature_id = NULL`.
6.  Pertanyaan pada kategori selain General harus memiliki `feature_id`
    yang sesuai.
7.  Kategori pertanyaan harus sama dengan kategori induk fitur.
8.  Setiap pertanyaan yang dipublikasikan harus memiliki satu jawaban.
9.  Kategori dan fitur yang tidak aktif tidak boleh muncul di halaman
    pengguna.
10. Pertanyaan yang belum dipublikasikan tidak boleh muncul di halaman
    FAQ maupun hasil pencarian.
11. Urutan tampilan mengikuti `display_order`.
12. Penghapusan kategori atau fitur yang masih memiliki pertanyaan harus
    dibatasi agar relasi data tidak rusak.
13. Konten jawaban yang menggunakan Markdown harus disanitasi sebelum
    ditampilkan pada website.

## 14. Alur Pengambilan Data oleh Website

| Aksi pengguna                   | Data yang diambil                                                                                     |
|---------------------------------|-------------------------------------------------------------------------------------------------------|
| Membuka halaman FAQ             | Kategori aktif dari `faq_categories`.                                                                 |
| Memilih General                 | Pertanyaan General dan jawaban dari `faq_questions` serta `faq_answers`, dengan `feature_id IS NULL`. |
| Memilih kategori selain General | Fitur aktif dari `faq_features` berdasarkan `category_id`.                                            |
| Memilih fitur                   | Pertanyaan dan jawaban berdasarkan `feature_id` yang dipilih.                                         |
| Membuka accordion               | Jawaban berdasarkan `question_id`.                                                                    |
| Menggunakan pencarian           | Pertanyaan yang dipublikasikan, kata kunci, kategori, dan fitur asal.                                 |
| Membuka hasil pencarian         | Detail pertanyaan dan jawaban berdasarkan slug atau ID pertanyaan.                                    |

## 15. Ketentuan Implementasi untuk Vibe Coding

1.  Gunakan empat tabel utama sebagaimana dijelaskan pada dokumen ini,
    kecuali struktur database utama proyek mengharuskan penyesuaian.
2.  Jangan membuat ulang tabel transaksi, e-wallet, saldo, atau pengguna
    yang sudah tersedia pada database utama.
3.  Jangan menampilkan kode identifikasi User Story pada antarmuka
    website.
4.  Gunakan nama kategori, nama fitur, pertanyaan, dan jawaban yang
    telah disediakan.
5.  General harus mengambil pertanyaan dengan `feature_id = NULL` dan
    langsung menampilkannya tanpa submenu.
6.  Kategori selain General harus mengambil fitur terlebih dahulu
    sebelum menampilkan pertanyaan.
7.  Jawaban harus diambil berdasarkan pertanyaan yang dipilih dan
    ditampilkan dalam accordion.
8.  Gunakan `is_active` dan `is_published` untuk mengendalikan konten
    yang tampil.
9.  Jangan mengubah isi naskah pertanyaan dan jawaban tanpa persetujuan
    pemilik proyek.
10. Pastikan pencarian, urutan tampilan, navigasi kategori, dan relasi
    data berjalan sesuai user flow FAQ.

## 16. Catatan Verifikasi Sebelum Produksi

Naskah FAQ memuat beberapa rincian operasional seperti kanal
autentikasi, waktu pengingat, metode pembayaran, status transaksi, dan
perilaku pengembalian dana. Sebelum konten dipublikasikan, pastikan
rincian tersebut sesuai dengan fitur yang benar-benar tersedia dan alur
transaksi yang diimplementasikan pada U-LET.

Database ini merupakan rancangan konten FAQ dan tidak menjalankan
transaksi keuangan. Proses transaksi tetap harus ditangani oleh modul
transaksi dan integrasi penyedia layanan yang sesuai.
