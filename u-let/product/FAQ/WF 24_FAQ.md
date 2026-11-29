# **Wireframe - FAQ**

\-----



### **Sidebar (Type: Stay/Non-Scroll)**

##### **Upper Part:**

* Brand Logo (U-LET)
* Caption / kelompok menu
* Menu Dashboard
* Menu Akun Tertaut
* Menu Smart Budgeting
* Menu Riwayat Transaksi
* Menu Subscription Reminder
* Menu News \& Insight
* Menu FAQ (**Active**)



##### **Bottom Part:**

* Card bantuan
* Caption / kelompok menu
* Menu Pengaturan
* Menu Pusat Bantuan



*Catatan: Pada halaman FAQ, hanya menu FAQ yang ditandai aktif. Sidebar tidak ikut bergulir ketika content di-scroll.*



\-----

### **Header (Type: Stay at Top/Non-Scroll)**

* Tombol **Kembali** (Pojok kiri atas, kembali ke Dashboard)
* Menu Notifikasi (Pojok kanan atas)
* Menu User Profile (Pojok kanan atas, di sebelah kiri menu Notifikasi)



*Catatan: Header tetap berada di atas ketika area content di-scroll.*



\-----

### **Content - FAQ (Type: Scroll)**

##### **Section 1: Hero FAQ / Help Center (Full Width)**

* Eyebrow: `U-LET HELP CENTER`
* Headline: `Ada yang ingin kamu ketahui?`
* Deskripsi: `Temukan jawaban dari pertanyaan yang tersedia, atau cari topik yang sedang kamu butuhkan.`
* Ilustrasi di sisi kanan:

  * Elemen dekoratif bertema bantuan / tanda tanya.
  * Label visual `FAQ` dan `Frequently Asked Questions`.
* Search Bar:

  * Icon kaca pembesar di sisi kiri input.
  * Placeholder: `Cari pertanyaan...`
  * Pencarian dilakukan pada judul pertanyaan dan isi jawaban.



##### **Section 2: Toolbar FAQ / Browse Topics**

* Eyebrow: `BROWSE TOPICS`
* Judul: `Pertanyaan yang sering diajukan`
* Subjudul: `Pilih pertanyaan untuk melihat jawabannya.`



##### **Section 3: Filter Kategori dan Jumlah FAQ (Full Width)**

* Tombol **Filter Kategori** berbentuk icon filter.
* Ketika tombol filter diklik, tampil floating menu berisi pilihan kategori beserta jumlah pertanyaan pada kategori tersebut.
* Kategori aktif ditandai secara visual pada dropdown.
* Badge jumlah FAQ diletakkan di sisi kanan baris filter, menggunakan format uppercase seperti `6 PERTANYAAN`.
* Jumlah total dan jumlah per kategori dihitung otomatis berdasarkan FAQ yang tersedia.
* Jumlah pada badge total mengikuti total FAQ.



##### **Section 4: Daftar FAQ (Full Width / One Column)**

* Daftar pertanyaan disusun satu kolom dari atas ke bawah.
* Setiap kategori memiliki heading dan deskripsi singkat.



**Format Kategori:**

* Judul kategori.
* Deskripsi.
* Daftar FAQ.
* Tag kategori pada setiap pertanyaan.



##### **Struktur Card Pertanyaan FAQ (Accordion)**

* Card pertanyaan memenuhi lebar area daftar FAQ.
* Elemen pada baris pertanyaan:

  * Teks pertanyaan (bagian utama / sisi kiri).
  * Tag kategori (di sebelah kanan teks, sebelum icon chevron).
  * Icon chevron untuk menandakan accordion.
* Tampilan baris pertanyaan dibuat compact / sleek, dengan ukuran font pertanyaan yang mudah dibaca dan padding vertikal yang tipis.
* Ketika card pertanyaan diklik:

  * Card membuka area jawaban di bawah baris pertanyaan.
  * Icon chevron berubah arah / status.
  * Klik kembali menutup area jawaban.
  * Setiap pertanyaan dapat dibuka atau ditutup secara independen.
* Area jawaban berada dalam panel yang sama, di bawah baris pertanyaan, dengan pemisah visual yang halus.
* Jawaban menggunakan ukuran font lebih kecil daripada pertanyaan, tetapi tetap nyaman dibaca.



##### **Empty State (Ketika Tidak Ada Hasil)**

* Ditampilkan apabila pencarian atau kategori tidak menghasilkan pertanyaan yang cocok.
* Icon bantuan / pencarian.
* Judul: `Belum ada pertanyaan yang cocok`.
* Deskripsi: `Coba kata kunci lain atau pilih kategori berbeda.`



\-----

### **Catatan Layout \& Scroll**

* Sidebar bersifat **Stay / Non-Scroll**.
* Header bersifat **Stay at Top / Non-Scroll**.
* Hanya area content FAQ yang melakukan scroll.
* Urutan content: Hero FAQ / Help Center → Toolbar FAQ → Filter Kategori \& Count → Daftar FAQ (General → Template) → Empty State (jika diperlukan) → Footer FAQ.
* Daftar FAQ ditampilkan dalam satu kolom / full width, bukan dua kolom.
* Tampilan harus responsif untuk desktop dan mobile.

