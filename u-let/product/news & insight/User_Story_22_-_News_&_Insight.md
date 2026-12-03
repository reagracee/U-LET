# US-22 — News & Insight (Financial Information & Education)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** mengakses berita terkini, *financial insight*, dan artikel edukasi keuangan melalui pratinjau di Dashboard maupun halaman khusus Berita Terkini, serta membaca detail artikel melalui jendela pop-up/modal yang dapat digulir (*scroll*),  
> **Agar** saya dapat memperoleh informasi, memperluas pemahaman finansial, dan membangun kebiasaan pengelolaan keuangan yang lebih bijak tanpa mengganggu alur navigasi website.

**Output:** Pratinjau informasi tersaji di bagian bawah Dashboard, halaman Berita Terkini memuat kategori *Trending Now* dan *Artikel Pilihan*, serta pembacaan konten artikel dilakukan melalui modal/pop-up mandiri tanpa meninggalkan konteks halaman sebelumnya.

---

## 2. Deskripsi Fitur & Fungsionalitas

Fitur News & Insight merupakan sarana penyediaan informasi, kabar pembaruan U-LET, keamanan transaksi digital, dan edukasi literasi finansial yang terintegrasi ke dalam website U-LET melalui dua titik akses utama:

### A. Pratinjau News & Insight pada Dashboard
* **Posisi & Akses:** Ditempatkan pada bagian paling bawah halaman utama Dashboard U-LET sehingga dapat diakses dengan menggulir halaman ke bawah tanpa mengganggu fokus transaksi utama.
* **Konten Pratinjau:** Menampilkan bagian *Insight & Kabar Terkini* beserta deskripsi singkat, kartu pratinjau artikel pilihan (judul dan ringkasan), tombol baca langsung (`Baca berita` / `Baca artikel`), serta tombol navigasi `Lihat Semua Artikel` untuk menuju halaman Berita Terkini.

### B. Halaman Utama Berita Terkini
Halaman khusus untuk menjelajahi seluruh publikasi berita dan edukasi finansial yang dilengkapi navigasi *breadcrumb* (`Dashboard > Workspace > Berita Terkini`), label kategori (`U-LET Journal`), serta terdiri atas dua bagian utama:
1. **Trending Now (Yang Sedang Ramai Dibaca):**
   * Menyajikan daftar berita terkini dan topik terpopuler dalam daftar bergulir horizontal (*carousel*) dengan navigasi sebelumnya (`‹`) dan berikutnya (`›`).
   * Mencakup kategori konten: *U-Let Update*, *Financial Insight*, *Security Notes*, dan *Smart Habit / Financial Tips*.
   * Setiap kartu menampilkan label kategori, judul artikel, deskripsi singkat, dan tombol `Baca berita`.
2. **Read & Learn (Artikel Pilihan):**
   * Menyajikan kumpulan artikel edukatif terkurasi (seperti *Financial Basics*, *Smart Habit*, dan *Subscription Audit*).
   * Setiap kartu memuat label kategori, jenis konten, estimasi waktu baca, judul artikel, deskripsi singkat, dan tombol `Baca artikel`.

### C. Jendela Pop-Up / Modal Baca Artikel
* **Konteks Halaman Terjaga:** Ketika pengguna memilih `Baca berita` atau `Baca artikel` baik dari pratinjau Dashboard maupun halaman Berita Terkini, sistem menampilkan isi lengkap artikel di dalam jendela pop-up/modal di atas halaman aktif tanpa mengarahkan pengguna ke halaman baru.
* **Kontrol Gulir & Penutupan:** Area isi artikel mendukung pengguliran vertikal independen apabila panjang konten melebihi tinggi modal tanpa menggeser halaman di belakangnya. Tersedia tombol `Tutup artikel` di bagian bawah modal untuk menutup bacaan dan mengembalikan pengguna ke posisi gulir halaman sebelumnya.

### D. Pintasan Akses Cepat QRIS
* Selama pengguna menjelajahi halaman Berita Terkini, pintasan akses cepat menuju pemindai QRIS (`SCAN QRIS`) tetap tersedia untuk menjaga konsistensi navigasi transaksi di seluruh website U-LET.

---

## 3. Alur Penggunaan Fitur (Main Flow & Scenarios)

### A. Membaca melalui Pratinjau Dashboard
1. Pengguna membuka halaman Dashboard U-LET dan menggulir ke bagian paling bawah menuju bagian *Insight & Kabar Terkini*.
2. Pengguna melihat pratinjau artikel dan memilih tombol `Baca berita` atau `Baca artikel`.
3. Sistem memuat dan menampilkan konten lengkap artikel dalam jendela pop-up/modal.
4. Pengguna menggulir isi artikel hingga selesai dan menekan tombol `Tutup artikel`.
5. Sistem menutup modal dan mengembalikan fokus ke posisi pratinjau di Dashboard.

### B. Menjelajahi Halaman Berita Terkini
1. Pengguna menekan tombol `Lihat Semua Artikel` pada bagian pratinjau Dashboard.
2. Sistem mengarahkan pengguna ke halaman `Berita Terkini` yang memuat bagian *Trending Now* dan *Artikel Pilihan*.
3. Pengguna dapat menggeser daftar horizontal *Trending Now* atau menggulir ke bawah untuk melihat daftar *Artikel Pilihan*.
4. Pengguna menekan tombol `Baca berita` atau `Baca artikel` pada kartu yang diinginkan.
5. Sistem menampilkan isi artikel dalam jendela pop-up/modal dengan area gulir independen.
6. Setelah selesai membaca, pengguna menekan tombol `Tutup artikel`, dan sistem menutup modal sambil mempertahankan posisi gulir halaman Berita Terkini.

---

## 4. Ketentuan Sistem & Aturan Bisnis (Business Rules)
* **BR-01:** Bagian News & Insight pada Dashboard hanya berfungsi sebagai pratinjau ringkas di bagian paling bawah halaman dan bukan merupakan halaman daftar artikel penuh.
* **BR-02:** Tombol `Lihat Semua Artikel` berfungsi sebagai jalur navigasi utama dari Dashboard menuju halaman penuh `Berita Terkini`.
* **BR-03:** Halaman `Berita Terkini` wajib memuat dua bagian konten utama, yaitu *Trending Now* dan *Artikel Pilihan*.
* **BR-04:** Seluruh pembukaan detail berita maupun artikel edukasi wajib ditampilkan melalui jendela pop-up/modal di atas halaman aktif tanpa melakukan perpindahan halaman penuh (*full-page redirect*).
* **BR-05:** Area konten di dalam modal wajib mendukung pengguliran vertikal secara independen untuk mengakomodasi panjang artikel yang bervariasi tanpa menggeser halaman latar belakang.
* **BR-06:** Menutup modal artikel wajib mengembalikan pengguna ke halaman asal dengan posisi gulir yang tetap dipertahankan.
* **BR-07:** Seluruh konten yang ditampilkan wajib bersumber dari data publikasi resmi yang dikelola oleh administrator konten U-LET.
* **BR-08:** Apabila artikel gagal dimuat karena gangguan jaringan atau data tidak tersedia, sistem wajib menampilkan pesan informasi kegagalan pemuatan konten dan opsi untuk menutup modal atau mencoba kembali.

---

## 5. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menampilkan bagian pratinjau *Insight & Kabar Terkini* pada bagian paling bawah halaman Dashboard.
* **AC-02:** Pengguna dapat membaca pratinjau artikel langsung melalui modal dari Dashboard maupun menekan tombol `Lihat Semua Artikel` untuk masuk ke halaman `Berita Terkini`.
* **AC-03:** Halaman `Berita Terkini` menampilkan navigasi *breadcrumb*, judul halaman, dan dua bagian utama yaitu *Trending Now* dan *Artikel Pilihan*.
* **AC-04:** Bagian *Trending Now* menampilkan artikel dalam daftar horizontal yang dapat digeser atau dinavigasi menggunakan tombol sebelumnya dan berikutnya.
* **AC-05:** Bagian *Artikel Pilihan* menampilkan daftar artikel edukasi lengkap dengan kategori, jenis konten, estimasi waktu baca, judul, dan ringkasan.
* **AC-06:** Memilih tombol `Baca berita` atau `Baca artikel` membuka jendela pop-up/modal yang menampilkan judul, kategori, dan isi lengkap artikel.
* **AC-07:** Isi artikel di dalam modal dapat digulir secara vertikal secara independen tanpa menggeser halaman utama di belakangnya.
* **AC-08:** Sistem menyediakan tombol `Tutup artikel` di bagian bawah modal yang menutup modal dan mengembalikan pengguna ke posisi halaman sebelumnya.
* **AC-09:** Pintasan akses cepat pemindai QRIS tetap tersedia dan dapat diakses selama pengguna berada di halaman `Berita Terkini`.
* **AC-10:** Sistem menangani kegagalan pemuatan artikel dengan menampilkan pesan pemberitahuan yang jelas tanpa merusak tampilan halaman.

---

## 6. Kebutuhan Data (Data Requirements)
* `article_id`: Identifier unik publikasi berita atau artikel.
* `section_type`: Penempatan bagian konten (`TRENDING_NOW`, `FEATURED_ARTICLE`, `DASHBOARD_PREVIEW`).
* `category_label`: Kategori konten (`U-LET_UPDATE`, `FINANCIAL_INSIGHT`, `SECURITY_NOTES`, `SMART_HABIT`, `FINANCIAL_BASICS`, `SUBSCRIPTION`).
* `content_type`: Jenis bacaan (misal: *Berita*, *Dasar Keuangan*, *Tips Praktis*, *Checklist*).
* `estimated_read_time`: Estimasi durasi baca dalam menit.
* `title`: Judul lengkap berita atau artikel.
* `short_summary`: Ringkasan singkat yang ditampilkan pada kartu pratinjau.
* `full_body_content`: Isi teks lengkap artikel yang dimuat di dalam modal bacaan.
* `published_at`: Tanggal dan waktu publikasi konten dari CMS.