# **Wireframe - News \& Insight**

\-----



### **Sidebar (Type: Stay / Non-Scroll)**

##### **Upper Part:**

* Brand Logo U-LET.
* Caption kelompok menu: `WORKSPACE`.
* Menu Dashboard.
* Menu Akun Tertaut.
* Menu Smart Budgeting.
* Menu Riwayat Transaksi.
* Menu Subscription Reminder.

  * Badge jumlah reminder aktif apabila tersedia.
* Menu News \& Insight (**Active**).
* Menu FAQ.



##### **Bottom Part:**

* Card bantuan:

  * Judul: `Butuh bantuan?`
  * Deskripsi: `Temukan jawaban dan panduan penggunaan U-LET.`
  * Tombol: `Buka pusat bantuan ↗`.
* Caption kelompok menu: `PREFERENSI`.
* Menu Pengaturan.
* Menu Pusat Bantuan.



\-----

### **Header (Type: Stay at Top / Non-Scroll)**

##### **Sisi Kiri:**

* Tombol **Kembali ke Dashboard**.
* Breadcrumb: `Workspace / News \& Insight`.

  * `Workspace` menggunakan warna muted.
  * `News \& Insight` menggunakan warna teks utama dan bobot font lebih tegas.

##### 

##### **Sisi Kanan:**

* Tombol Notifikasi:

  * Ikon bell outline.
  * Titik indikator notifikasi di sudut kanan atas ikon apabila terdapat notifikasi baru.
* Menu User Profile:

  * Avatar berbentuk kotak membulat dengan inisial nama pengguna.
  * Nama pengguna.
  * Status akun, contoh: `Akun terverifikasi`.
  * Chevron kecil di sisi kanan.

##### 

##### **Header Layout \& State:**

* Header berada di bagian paling atas area kerja, dimulai setelah sidebar.
* Latar putih / sangat terang dengan garis pemisah bawah yang tipis.
* Tombol kembali berada di sisi kiri sebelum breadcrumb.
* Notifikasi dan profile chip sejajar di sisi kanan dengan jarak yang konsisten.
* Header tetap terlihat ketika content di-scroll. Header tidak ikut menjadi bagian dari area scroll content.
* Hover tombol Notifikasi dan User Profile menampilkan perubahan latar / border yang lembut. Active / pressed state menggunakan perubahan skala kecil atau warna yang singkat.



\-----

### **Content - News \& Insight (Type: Scroll)**

##### **Page Layout:**

* Area content dimulai tepat di bawah header dan menjadi satu-satunya area scroll vertikal halaman.
* Scrollbar berada di sisi paling kanan viewport, tetapi seluruh track dan thumb hanya berada pada area content di bawah header. Scrollbar tidak boleh melintasi atau menutupi header.
* Urutan content: Trending Now → Search Bar → List Artikel → Footer.



\-----

### **Section 1: Trending Now (Full Width / Featured Carousel)**

##### **Struktur Carousel:**

* Carousel memenuhi lebar content.
* Tampilkan 4 artikel trending. Satu slide menampilkan satu artikel secara penuh pada satu waktu.
* Stage carousel menggunakan sudut membulat besar, background fallback deep teal, dan shadow lembut.
* Setiap slide menggunakan foto artikel sebagai background full-bleed dengan `object-fit: cover`.
* Tambahkan gradient overlay gelap dari sisi kiri ke kanan dan sedikit gradient di bagian bawah agar seluruh teks putih tetap terbaca pada foto terang maupun gelap.



##### **Overlay Judul Carousel:**

* Label `Trending Now` ditempatkan sebagai overlay pada bagian kiri atas stage carousel.
* Overlay judul berada di luar track slide, sehingga posisinya tetap sama dan tidak ikut bergeser ketika slide berganti.
* Overlay tetap berada di atas foto selama carousel berpindah slide.
* Gunakan latar semi-transparan / blur tipis atau treatment kontras yang sesuai agar label terbaca tanpa menutupi fokus foto.



##### **Konten Setiap Slide:**

* Kicker kategori artikel, contoh `U-LET UPDATE`, `FINANCIAL INSIGHT`, `SECURITY NOTES`, atau `SMART HABIT`.
* Judul berita dengan ukuran besar, tegas, dan line-height rapat. Batasi lebar teks agar tidak memenuhi seluruh foto.
* Ringkasan singkat di bawah judul, maksimal sekitar 2–3 baris.
* CTA visual `Baca berita` dengan ikon panah.
* Seluruh area slide menjadi satu hitbox untuk membuka modal artikel yang sedang tampil. Klik pada foto, judul, ringkasan, maupun area kosong slide harus membuka artikel yang sama.
* Tombol chevron dan dot pagination merupakan kontrol terpisah; klik pada kontrol tersebut tidak boleh memicu pembukaan modal.



##### **Kontrol Carousel:**

* Chevron kiri dan kanan diletakkan sebagai overlay di sisi kiri dan kanan foto, sejajar vertikal di tengah stage.
* Tombol chevron berbentuk lingkaran, transparan, memiliki border tipis dan backdrop blur ringan. Jangan gunakan warna solid yang terlalu dominan pada kondisi normal.
* Hover mengubah transparansi / warna secara halus. Active state cukup menggunakan perubahan skala kecil; hindari animasi bergetar, berulang, atau wiggly.
* Area klik chevron harus cukup besar dan responsif. Klik harus langsung berpindah satu slide tanpa jeda buatan.
* Dot pagination ditempatkan di tengah, tepat di bawah stage carousel.
* Satu dot mewakili satu artikel trending. Dot aktif memiliki lebar lebih panjang dan warna hijau; dot lain berbentuk titik kecil berwarna muted.
* Klik dot memindahkan carousel langsung ke slide yang sesuai.
* Perpindahan slide menggunakan transisi horizontal yang smooth dan konsisten.
* Carousel berjalan otomatis setiap 6 detik.
* Setelah slide keempat, carousel kembali ke slide pertama secara seamless dan terus berulang.
* Carousel juga mendukung navigasi manual menggunakan chevron, dot, tombol panah keyboard, dan swipe horizontal pada perangkat touch.
* Autoplay berhenti sementara ketika pointer berada di atas carousel, ketika carousel sedang menerima fokus keyboard, ketika modal artikel terbuka, atau ketika tab browser tidak aktif. Autoplay dilanjutkan kembali ketika kondisi tersebut berakhir.
* Jika perangkat mengaktifkan preferensi `reduced motion`, hentikan autoplay dan kurangi transisi gerak.
* Status slide aktif harus selalu sinkron dengan dot pagination dan status aksesibilitas. Slide yang tidak aktif tidak boleh menerima fokus keyboard atau membuka modal.



##### **Data Artikel Trending (Dummy Awal):**

1. `U-LET hadirkan cara baru menggabungkan buying power dari berbagai e-wallet`

   * Kategori: `U-LET UPDATE`.
   * Ringkasan: Penggabungan kontribusi beberapa sumber dana dalam satu transaksi.
2. `Cashless bukan berarti kehilangan kendali atas pengeluaran`

   * Kategori: `FINANCIAL INSIGHT`.
   * Ringkasan: Mengenali kebiasaan transaksi dan memahami pola pengeluaran.
3. `Periksa izin akses akun sebelum menautkan layanan keuangan`

   * Kategori: `SECURITY NOTES`.
   * Ringkasan: Mengenali permintaan akses dan menjaga keamanan akun digital.
4. `Langganan digital menumpuk? Saatnya audit pengeluaran rutin`

   * Kategori: `SMART HABIT`.
   * Ringkasan: Mencatat layanan, tanggal perpanjangan, dan total biaya rutin.



\-----

### **Section 2: Search Bar (Full Width)**

* Search bar memenuhi lebar content.
* Letakkan setelah carousel dan dot pagination dengan jarak vertikal yang cukup agar terpisah jelas dari Trending Now.
* Jarak antara search bar dan list artikel dibuat lebih rapat dibanding jarak antara carousel dan search bar.
* Search bar berbentuk horizontal.
* Gunakan background putih, border tipis, serta shadow yang sangat halus.
* Icon kaca pembesar berada di sisi kiri input.
* Placeholder: `Cari berita atau artikel...`.
* Pencarian dilakukan secara langsung ketika pengguna mengetik; tidak memerlukan tombol submit.
* Tombol clear berbentuk lingkaran kecil dengan ikon `X` muncul di sisi kanan hanya ketika input berisi teks.
* Ketika input mendapat fokus, tampilkan border hijau lembut dan focus ring tipis.
* Pencarian mencocokkan judul, ringkasan, kategori, tipe konten, dan isi artikel.
* Ketika input kosong, list menampilkan tiga artikel pilihan pada bagian `List Artikel`.
* Ketika pengguna mengetik kata kunci, hasil pencarian mencakup seluruh data artikel yang tersedia, termasuk artikel trending dan artikel pilihan.
* Search bar tidak mengubah slide yang sedang aktif pada carousel.



\-----

### **Section 3: List Artikel (Full Width / One Column)**

##### **Header dan Jumlah Artikel:**

* Jangan tampilkan eyebrow, heading, atau deskripsi tambahan pada section ini.
* Pertahankan badge jumlah artikel di bagian atas list, rata kiri atau kanan sesuai komposisi toolbar. Gunakan format uppercase, contoh `03 ARTIKEL`.
* Jumlah pada badge diperbarui otomatis berdasarkan jumlah hasil yang sedang ditampilkan.
* Beri jarak yang cukup dari search bar agar section list terbaca sebagai area tersendiri, tetapi jangan membuat ruang kosong terlalu besar.



##### **Daftar Artikel:**

* Artikel disusun dalam satu kolom vertikal dan setiap card memenuhi lebar content.
* Jarak antar-card konsisten.
* Card menggunakan background putih, border tipis, dan shadow lembut.
* Setiap card memiliki dua area utama:

  * Foto artikel di sisi kiri.
  * Area informasi di sisi kanan.
* Foto menggunakan `object-fit: cover`, memenuhi seluruh frame gambar, dan memiliki fallback visual apabila gambar gagal dimuat.
* Area informasi menampilkan urutan berikut:

  * Metadata: kategori, tipe konten, dan estimasi waktu baca. Pisahkan metadata menggunakan titik kecil.
  * Judul artikel dengan font tegas dan ukuran lebih besar dari ringkasan.
  * Ringkasan pendek sekitar 1–3 baris.
  * Petunjuk `Baca artikel` dengan ikon panah.
* Seluruh permukaan card menjadi satu hitbox untuk membuka modal artikel yang bersangkutan. Klik foto, metadata, judul, ringkasan, atau area kosong card menghasilkan aksi yang sama.
* Card memiliki hover state berupa sedikit elevasi, border yang lebih tegas, shadow sedikit lebih kuat, dan zoom foto yang sangat halus.
* Active / pressed state memberikan respons klik yang singkat tanpa menggeser layout secara berlebihan.



##### **Artikel Pilihan yang Ditampilkan Saat Search Kosong:**

1. `Memahami perbedaan saldo total dan saldo per akun`

   * Kategori: `FINANCIAL BASICS`.
   * Tipe: `Dasar keuangan`.
   * Estimasi baca: `5 menit baca`.
2. `Atur sumber dana dengan prioritas dan saldo minimum`

   * Kategori: `SMART HABIT`.
   * Tipe: `Tips praktis`.
   * Estimasi baca: `4 menit baca`.
3. `Audit langganan digital setiap bulan`

   * Kategori: `SUBSCRIPTION CHECKLIST`.
   * Tipe: `Checklist`.
   * Estimasi baca: `3 menit baca`.



##### **Empty State Pencarian:**

* Tampilkan ketika kata kunci tidak cocok dengan artikel mana pun.
* Sembunyikan daftar card dan tampilkan panel empty state di area list.
* Icon pencarian / artikel berada di tengah bagian atas panel.
* Judul: `Belum ada artikel yang cocok`.
* Deskripsi: `Coba gunakan kata kunci lain atau periksa kembali ejaan pencarianmu.`
* Tombol `Hapus pencarian` mengosongkan input dan mengembalikan tiga artikel pilihan.



\-----

### **Modal: Detail Artikel (Overlay)**

##### **Backdrop \& Container:**

* Modal terbuka di tengah viewport dengan backdrop gelap semi-transparan dan blur ringan.
* Tinggi maksimum sekitar 90% tinggi viewport. Modal memiliki layout kolom dengan area isi yang dapat di-scroll secara independen.
* Background modal putih, dan shadow kuat namun halus.
* Ketika modal terbuka, scroll pada halaman di belakang modal dikunci. Scroll hanya berlaku pada isi modal.
* Posisi scroll halaman harus dikembalikan ke posisi sebelumnya setelah modal ditutup.



##### **Bagian Atas Modal: Cover Image:**

* Foto artikel menjadi bagian paling atas modal dan memenuhi lebar container.
* Foto menggunakan `object-fit: cover`.
* Tambahkan label overlay `U-LET JOURNAL` di area kiri bawah foto.
* Tombol close berbentuk lingkaran dengan ikon `X` berada di pojok kanan atas cover, menggunakan background semi-transparan agar tetap terlihat pada seluruh foto.



##### **Konten Artikel:**

* Judul artikel ditempatkan tepat di bawah cover, menggunakan ukuran besar, bobot tegas, dan line-height yang nyaman dibaca.
* Tag kategori ditampilkan di bawah judul dalam bentuk pill / badge berwarna hijau lembut.
* Estimasi waktu baca ditampilkan di samping tag kategori.
* Baris penulis berada di bawah metadata:

  * Avatar inisial penulis.
  * Nama penulis, contoh `Admin U-LET`, `Developer U-LET`, atau `Staff U-LET`.
  * Label organisasi: `Tim Editorial U-LET`.
  * Tanggal publikasi / tanggal dummy di sisi kanan baris.
* Tanggal mengikuti tanggal saat ini dan diformat dalam Bahasa Indonesia, lengkap dengan hari, tanggal, bulan, dan tahun.
* Tampilkan note khusus dengan teks:

  * **`Konten dummy.`** Artikel ini hanya contoh tampilan untuk kebutuhan prototype dan bukan publikasi resmi.
* Isi artikel menggunakan minimal tiga paragraf Lorem Ipsum. Paragraf dibuat cukup panjang agar area scroll modal terlihat realistis.
* Jarak antar-paragraf cukup untuk membedakan blok bacaan. Gunakan line-height sekitar 1.8 dan lebar teks yang nyaman dibaca.
* Tampilkan kredit foto / sumber ilustrasi di bagian akhir isi artikel dengan ukuran kecil dan warna muted.



##### **Footer Modal:**

* Footer berada di bagian bawah modal dan tidak ikut tergulir bersama isi artikel.
* Footer memiliki garis pemisah tipis di bagian atas.
* Tombol `Tutup artikel` memenuhi lebar area footer.
* Berikan padding yang cukup agar tombol nyaman dijangkau.



\-----

### **Catatan Interaksi Umum**

* **Carousel:** berpindah satu slide melalui chevron; dot memindahkan langsung ke slide yang dipilih. Carousel melakukan loop tanpa berhenti setelah slide terakhir dan berganti otomatis setiap 6 detik.
* **Hitbox Trending:** klik pada bagian mana pun dari slide aktif membuka modal dengan data artikel slide tersebut. Kontrol chevron dan dot tetap menjalankan fungsi navigasinya masing-masing dan tidak membuka modal.
* **Search:** filter dijalankan secara real-time. Pencarian meliputi judul, ringkasan, kategori, jenis konten, dan body artikel. Count mengikuti hasil yang sedang tampil. Tombol clear dan `Hapus pencarian` mengembalikan list default.
* **List Artikel:** klik di mana pun pada card membuka modal artikel yang sama, bukan hanya pada teks `Baca artikel`.
* **Modal:** tombol X di cover, tombol `Tutup artikel`, backdrop, dan tombol Escape menutup modal. Setelah modal ditutup, posisi scroll halaman dan fokus keyboard dikembalikan ke pemicu sebelumnya.
* **Autoplay:** dihentikan sementara selama modal terbuka, pointer berada di area carousel, carousel mendapat fokus keyboard, atau tab browser tidak aktif. Autoplay dilanjutkan kembali setelah kondisi tersebut selesai.
* **Keyboard:** chevron dapat diakses dengan Tab dan Enter / Space. Tombol panah kiri/kanan dapat digunakan untuk mengganti slide ketika fokus tidak sedang berada pada input. Modal memiliki focus trap sederhana; fokus tidak keluar dari tombol kontrol modal selama modal terbuka.
* **Image fallback:** jika foto gagal dimuat, pertahankan rasio dan ukuran frame. Tampilkan background gradient / ilustrasi dekoratif abstrak agar layout tidak runtuh dan teks tetap terbaca.
* **Tanggal:** tanggal pada modal diperbarui otomatis berdasarkan tanggal perangkat saat artikel dibuka.

