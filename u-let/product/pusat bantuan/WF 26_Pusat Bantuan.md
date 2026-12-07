# **Wireframe - Pusat Bantuan**

\-----



### **Sidebar (Type: Stay / Non-Scroll)**

##### **Upper Part:**

* Brand Logo (U-LET).
* Label kelompok menu: `WORKSPACE`.
* Menu Dashboard.
* Menu Akun Tertaut.
* Menu Smart Budgeting.
* Menu Riwayat Transaksi.
* Menu Subscription Reminder:
* Menu News \& Insight.
* Menu FAQ.

##### **Bottom Part:**

* Card bantuan:

  * Judul: `Butuh bantuan?`.
  * Deskripsi: `Temukan jawaban dan panduan penggunaan U-LET.`.
  * Tombol: `Buka pusat bantuan ↗`.
* Label kelompok menu: `PREFERENSI`.
* Menu Pengaturan.
* Menu **Pusat Bantuan (Active)**.



\-----

### **Header (Type: Topbar / Stay at Top)**

##### **Sisi Kiri:**

* Tombol **Dashboard** dengan ikon panah kembali.
* Breadcrumb: `Workspace / Pusat Bantuan`.

##### **Sisi Kanan:**

* Menu Notifikasi:

  * Ikon lonceng.
  * Indikator titik notifikasi apabila terdapat notifikasi aktif.
* Menu User Profile:

  * Avatar berupa inisial nama pengguna.
  * Nama lengkap pengguna, contoh: `Faza Aghniya Nafisah`.
  * Status akun, contoh: `Akun terverifikasi`.
  * Ikon chevron dropdown.



\-----

### **Content - Pusat Bantuan (Type: Scroll)**

##### **Page Heading:**

* Eyebrow: `WE'RE HERE TO HELP`.
* Judul: `Pusat Bantuan`.
* Deskripsi: `Temukan panduan atau sampaikan kendala yang kamu alami. Kami siap bantu.`.



##### **Section 1: Area Bantuan Utama (Two Columns)**

* Dua card utama ditampilkan berdampingan pada desktop.
* Kolom kiri berisi form untuk menghubungi tim U-LET.
* Kolom kanan berisi kartu panduan FAQ.
* Kedua card memiliki tinggi visual yang seimbang dan menggunakan padding internal yang konsisten.

**Kolom Kiri: Form Hubungi Tim U-LET**

* Card menggunakan latar putih, border tipis, dan sudut membulat.
* Header card:

  * Icon bantuan / pesan di dalam tile persegi dengan latar hijau muda.
  * Kicker: `BANTUAN U-LET`.
  * Judul: `Hubungi Tim U-LET`.
  * Deskripsi: `Ceritakan kendalamu agar tim kami dapat memahami hal yang perlu dibantu.`.
* Form disusun secara vertikal dengan jarak yang konsisten antar-field.

**Field 1: Kategori Kendala**

* Label: `Kategori kendala`.
* Menggunakan dropdown / select.
* Placeholder awal: `Pilih kategori kendala`.
* Opsi kategori:

  * `Akun Pengguna`.
  * `Akun Tertaut`.
  * `Saldo \& Transaksi`.
  * `Fitur \& Layanan`.
  * `Verifikasi Identitas`.
  * `Keamanan \& Privasi`.
  * `Lainnya`.
* Field wajib diisi.
* Icon chevron mengarah ke bawah pada sisi kanan dropdown.

**Field 2: Reference ID (Opsional)**

* Label: `Reference ID (opsional)`.
* Menggunakan text input satu baris.
* Placeholder: `Contoh: ULET-TRX-001`.
* Maksimal 40 karakter.
* Keterangan di bawah input: `Tambahkan jika kendala berkaitan dengan transaksi.`.
* Field bersifat opsional dan tidak memengaruhi validasi wajib form.

**Field 3: Deskripsi Kendala**

* Label: `Deskripsi kendala`.
* Menggunakan textarea multi-baris.
* Placeholder: `Jelaskan apa yang terjadi dan langkah yang sudah kamu coba...`.
* Keterangan di bawah textarea: `Jelaskan kendalamu dengan singkat dan jelas.`.
* Counter karakter berada pada sisi kanan baris keterangan dengan format awal `0/1000`.
* Counter bertambah atau berkurang secara langsung mengikuti jumlah karakter yang diketik.
* Minimal 10 karakter dan maksimal 1.000 karakter.
* Field wajib diisi.

**Call-to-Action Form:**

* Tombol utama memenuhi lebar card.
* Label tombol: `Kirim laporan demo`.
* Tambahkan icon kirim / panah pada tombol.
* Tombol dapat digunakan setelah Kategori Kendala terpilih dan Deskripsi Kendala memenuhi batas minimal 10 karakter serta tidak melebihi 1.000 karakter.



**Kolom Kanan: Kartu Panduan FAQ**

* Card menggunakan latar hijau U-LET yang dominan (`#009339`) dengan teks putih.
* Tambahkan dekorasi lingkaran outline berukuran besar pada area kanan atas dan aksen cahaya hijau lembut di bagian bawah. Dekorasi tetap berada di belakang konten.
* Struktur card:

  **Topline:**

  * Icon bantuan / FAQ pada tile persegi berwarna lime di sisi kiri.
  * Badge berbentuk pill di sisi kanan dengan teks `PANDUAN U-LET`.

  **Main Copy:**

  * Overline: `BANTUAN DALAM GENGGAMAN`.
  * Headline: `Jawaban yang kamu cari, ada di sini.`.
  * Deskripsi: `Kenali cara kerja U-LET dan temukan panduan praktis untuk mengelola sumber dana serta transaksi dengan lebih tenang.`.

  **Insight Cards (Two Columns):**

  * Dua card informasi kecil ditampilkan sejajar di bawah deskripsi.
  * Masing-masing menggunakan latar hijau sangat muda, border tipis, dan sudut membulat.

  **Insight Card 1: Cara Kerja U-LET**

  * Icon keamanan / dompet.
  * Kicker: `CARA KERJA U-LET`.
  * Judul: `Dana tetap di akun asal`.
  * Deskripsi: `U-LET membantu mengatur pembayaran tanpa menampung saldo sebagai dana perantara.`.

  **Insight Card 2: Saat Melapor**

  * Icon dokumen / tanda pengenal transaksi.
  * Kicker: `SAAT MELAPOR`.
  * Judul: `Sertakan Reference ID`.
  * Deskripsi: `Tambahkan ID transaksi jika kendala yang kamu alami berkaitan dengan pembayaran.`.

  **Call-to-Action:**

  * Tombol utama memenuhi lebar bagian bawah card.
  * Label: `Jelajahi FAQ Lengkap`.
  * Gunakan latar lime dengan teks hijau gelap.
  * Icon panah berada di dalam tile kecil pada sisi kanan tombol.
  * Klik membuka halaman FAQ.



##### **Section 2: Informasi Call Center (Full Width)**

* Card informasi memenuhi lebar area content dan diletakkan di bawah Section 1.
* Gunakan latar gradasi biru-teal U-LET, dengan sudut membulat dan dekorasi lingkaran outline transparan di area kanan.
* Susunan desktop terdiri dari area teks di sisi kiri dan ilustrasi bantuan di sisi kanan.
* Area teks:

  * Eyebrow: `SUPPORT INSIGHT · CALL CENTER`.
  * Judul: `Butuh bantuan secara langsung?`.
  * Deskripsi: `Untuk kendala yang perlu dibahas lebih lanjut, tim call center U-LET dapat menjadi jalur pendampingan agar kamu mendapat bantuan yang tepat.`.
  * Keterangan tambahan dengan icon kecil: `Dukungan untuk kendala yang membutuhkan perhatian lebih`.
* Area visual sisi kanan:

  * Icon headset / customer service di dalam tile persegi membulat.
  * Tile menggunakan gradasi hijau muda dan biru muda.
  * Tambahkan dua lingkaran outline konsentris di belakang tile sebagai dekorasi.
* Pertahankan banner sebagai card informatif dengan hierarki teks yang jelas. Jangan menambahkan nomor telepon, jam operasional, atau tombol kontak yang tidak tercantum pada konten halaman.



\-----

### **Modal: Konfirmasi Laporan (Overlay)**

* Modal muncul di tengah viewport setelah pengguna mengirim form dengan field wajib yang valid.
* Gunakan backdrop gelap transparan dengan efek blur pada halaman di belakangnya.
* Panel modal berwarna putih, lebar maksimum sekitar 480 px, sudut membulat, dan shadow lembut.
* Konten modal disusun secara vertikal.

##### **Content Modal:**

* Icon konfirmasi / bantuan berada di dalam tile persegi membulat dengan latar hijau muda.
* Eyebrow: `LAPORAN DEMO`.
* Judul: `Maaf atas ketidaknyamananmu.`.
* Deskripsi: `Laporan demo kamu akan diproses paling lama 1 minggu setelah pengiriman. Kami mohon maaf atas ketidaknyamanan yang kamu alami. Terima kasih sudah menyampaikan kendalamu kepada tim U-LET.`.
* Beri penekanan visual pada teks `1 minggu setelah pengiriman`.

##### **Footer Modal:**

* Satu tombol utama memenuhi lebar area footer.
* Label tombol: `Saya mengerti!`.

*Catatan: Modal tidak menggunakan tombol X. Konten modal tidak memiliki area scroll internal. Ketika modal terbuka, scroll halaman di belakangnya dikunci.*



\-----

### **Catatan Interaksi**

* **Kategori Kendala:** pengguna memilih satu kategori dari dropdown. Nilai kategori diperlukan sebelum laporan dapat dikirim.
* **Reference ID:** field bersifat opsional. Pengguna dapat mengosongkannya apabila kendala tidak berkaitan dengan transaksi.
* **Deskripsi Kendala:** validasi menggunakan panjang teks setelah spasi di awal dan akhir diabaikan. Minimal 10 karakter dan maksimal 1.000 karakter.
* **Character Counter:** angka counter diperbarui secara real-time ketika pengguna mengetik atau menghapus teks.
* **Validasi Form:**

  * Jika kategori belum dipilih, tampilkan pesan `Silakan pilih kategori kendala.` di bawah field kategori.
  * Jika deskripsi belum memenuhi minimal 10 karakter, tampilkan pesan `Jelaskan kendala minimal 10 karakter.` di bawah field deskripsi.
  * Field yang tidak valid menggunakan label, border, dan feedback berwarna merah.
  * Jika lebih dari satu field wajib belum valid, tampilkan feedback ringkas yang menyebutkan field yang perlu dilengkapi.
  * Fokus diarahkan ke field tidak valid pertama dan area form bergulir agar field tersebut terlihat.
  * Pesan validasi diperbarui ketika pengguna mengubah nilai field.
* **Kirim Laporan:** setelah kategori dan deskripsi valid, klik `Kirim laporan demo` membuka Modal Konfirmasi Laporan.
* **Modal Konfirmasi Laporan:** klik `Saya mengerti!` menutup modal, mengembalikan posisi scroll halaman, mengosongkan seluruh field form, dan mengatur ulang counter ke `0/1000`.
* **Jelajahi FAQ Lengkap:** membuka halaman FAQ.
* **Tombol Dashboard:** kembali ke Dashboard.
* **Menu Sidebar:** setiap menu mengarah ke halaman sesuai nama menu; Pusat Bantuan tetap ditandai aktif pada halaman ini.

