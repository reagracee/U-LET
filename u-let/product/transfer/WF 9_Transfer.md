# **Wireframe - Transfer**

\-----



### **Main Layout (Type: Modal / Overlay di atas Dashboard)**

* Menu Transfer dibuka dari akses Transfer pada Dashboard.
* Dashboard tetap menjadi latar belakang halaman Transfer.
* Panel Transfer ditampilkan sebagai modal di tengah layar desktop.
* Struktur panel Transfer:

  * **Header (Type: Stay at Top / Non-Scroll):** judul dan navigasi tahap transaksi.
  * **Content (Type: Scroll):** isi setiap tahap Transfer.
  * **Footer / Action Area:** tombol tindakan sesuai tahap transaksi.



\-----

### **Header Transfer (Type: Stay at Top / Non-Scroll)**

* Tombol **Kembali** (Pojok kiri atas):

  * Ditampilkan pada halaman Detail Transfer, Pemilihan Sumber Dana, Ringkasan Transaksi, dan PIN.
  * Tidak ditampilkan pada halaman Pilih Tujuan dan halaman hasil transaksi.
  * Mengembalikan pengguna ke tahap sebelumnya tanpa menghapus data yang sudah diisi.
* Judul **Transfer** (Tengah Header).
* Tombol **X** (Pojok kanan atas):



\-----

### **Step 1: Pilih Tujuan Transfer**

##### **Header:**

* Judul: `Transfer`.
* Tombol Kembali tidak ditampilkan.
* Tombol X tetap ditampilkan.



##### **Content — Pilihan Tujuan (Three Cards):**

Tiga card tujuan ditampilkan sejajar.



**Card 1: Transfer Bank**

* Icon Bank.
* Nama: `Transfer Bank`.
* Deskripsi: `Kirim dana ke rekening bank tujuan.`
* Klik card membuka halaman Detail Transfer Bank.



**Card 2: Transfer E-Wallet**

* Icon Wallet.
* Nama: `Transfer E-Wallet`.
* Deskripsi: `Kirim dana ke nomor telepon tujuan.`
* Klik card membuka halaman Detail Transfer E-Wallet.



**Card 3: Antar U-LET**

* Logo Icon U-LET.
* Nama: `Antar U-LET`.
* Deskripsi: `Kirim saldo ke sesama pengguna U-LET.`
* Klik card membuka halaman Detail Antar U-LET.



##### **Footer:**

* Tidak ada tombol tindakan pada tahap ini.



\-----

### **Step 2: Detail Transfer**

##### **Header:**

* Tombol Kembali (Kembali ke Pilih Tujuan Transfer).
* Judul `Transfer` di tengah.
* Tombol X di sisi kanan.



##### **Form Detail Transfer Bank:**

* **Bank tujuan**

  * Dropdown pilihan bank.
  * Placeholder: `Pilih bank tujuan`.
* **Nomor rekening tujuan**

  * Input angka.
  * Panjang nomor: 10–20 digit.
  * Placeholder: `Masukkan nomor rekening`.
* **Nominal transfer**

  * Input angka dengan prefix `Rp`.
  * Placeholder contoh: `50000`.
  * Tidak ada batas minimum nominal transaksi; nominal harus lebih dari Rp0.
* **Kategori Transaksi**

  * Dropdown pilihan kategori.
  * Pilihan:

    * Kebutuhan Pokok
    * Tagihan
    * Kesehatan
    * Perawatan Diri
    * Transportasi
    * Gaya Hidup \& Hiburan
    * Kewajiban Finansial
    * Sosial \& Keluarga
    * Lainnya
* **Keterangan**

  * Input teks.
  * Opsional.
  * Maksimal 70 karakter.
  * Placeholder: `Tambahkan catatan pribadi`.



##### **Form Detail Transfer E-Wallet:**

* **E-Wallet tujuan**

  * Dropdown pilihan penyedia E-Wallet.
  * Placeholder: `Pilih e-wallet tujuan`.
* **Nomor telepon tujuan**

  * Input angka.
  * Panjang nomor: 10–13 digit.
  * Placeholder: `Masukkan nomor telepon tujuan`.
* **Nominal transfer**

  * Input angka dengan prefix `Rp`.
  * Tidak ada batas minimum nominal transaksi; nominal harus lebih dari Rp0.
* **Kategori Transaksi**

  * Dropdown dengan pilihan kategori yang sama seperti Transfer Bank.
* **Keterangan**

  * Input teks opsional, maksimal 70 karakter.



##### **Form Detail Antar U-LET:**

* **Nomor telepon / ID U-LET**

  * Input angka.
  * Panjang nomor: 10–13 digit.
  * Placeholder: `Masukkan nomor telepon / ID tujuan`.
* **Nominal transfer**

  * Input angka dengan prefix `Rp`.
  * Tidak ada batas minimum nominal transaksi; nominal harus lebih dari Rp0.
* **Kategori Transaksi**

  * Dropdown dengan pilihan kategori yang sama seperti Transfer Bank.
* **Keterangan**

  * Input teks opsional, maksimal 70 karakter.
* **Info sumber dana:**

  * Keterangan bahwa transfer Antar U-LET otomatis menggunakan saldo U-LET.
  * Tidak tersedia pilihan sumber dana lain atau Multi-Payment.
  * Nominal transfer tidak boleh melebihi saldo U-LET.



##### **Pilihan Metode Sumber Dana (Khusus Transfer Bank \& E-Wallet):**

Diletakkan setelah seluruh field form detail.

* **Pilih Sumber Dana**

  * Icon Wallet.
  * Keterangan: memilih satu sumber dana untuk membayar seluruh nominal transaksi.
  * Klik membuka halaman Pilih Sumber Dana.
* **Multi-Payment**

  * Icon Transfer / Send.
  * Keterangan: menggabungkan beberapa sumber dana untuk memenuhi satu nominal transaksi.
  * Klik membuka halaman Atur Multi-Payment.



##### **Call-to-Action Antar U-LET:**

* Tombol utama: `Lanjutkan`.
* Diletakkan pada area Footer.
* Klik akan memvalidasi detail transaksi dan saldo U-LET, kemudian membuka Ringkasan Transaksi.



##### **Validasi Detail:**

* Penyedia tujuan wajib dipilih untuk Transfer Bank dan Transfer E-Wallet.
* Nomor tujuan wajib diisi dengan digit sesuai rentang yang ditentukan.
* Nominal transfer wajib lebih dari Rp0.
* Kategori Transaksi wajib dipilih.
* Keterangan bersifat opsional.
* Apabila validasi gagal, tampilkan pesan kesalahan dan arahkan fokus ke field yang perlu diperbaiki.



\-----

### **Step 3A: Pilih Sumber Dana (Single Source)**

##### **Header:**

* Tombol Kembali (Kembali ke Detail Transfer).
* Judul `Transfer` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Pilih Sumber Dana`.
* Daftar sumber dana ditampilkan dalam bentuk card / row.
* Setiap card menampilkan:

  * Logo provider dengan wadah icon rasio 1:1.
  * Nama penyedia.
  * Saldo tersedia.
  * Radio / lingkaran pilihan pada sisi paling kanan.
* Posisi saldo berada di sebelah kiri radio pilihan.
* Hanya satu sumber dana yang dapat dipilih.
* Ketika dipilih, seluruh nominal transaksi akan dibebankan ke sumber dana tersebut.
* Saldo sumber dana harus mencukupi nominal transaksi.



##### **Footer:**

* Tombol sekunder: `Kembali`.
* Tombol utama: `Lanjutkan`.
* Tombol Lanjutkan aktif setelah satu sumber dana dipilih dan saldonya mencukupi.
* Klik Lanjutkan membuka Ringkasan Transaksi.



\-----

### **Step 3B: Atur Multi-Payment**

##### **Header:**

* Tombol Kembali (Kembali ke Detail Transfer).
* Judul `Transfer` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul: `Atur Multi-Payment`.
* Ringkasan nominal transaksi pada bagian atas:

  * Label: `Nominal transfer`.
  * Nilai nominal yang dimasukkan pada halaman Detail Transfer.
* Tombol **Bagi Rata**:

  * Membagi nominal transaksi secara rata ke seluruh sumber dana yang dicentang.
  * Apabila hasil pembagian menyebabkan saldo salah satu sumber tidak mencukupi, pembagian tidak diterapkan dan pengguna menerima pesan informasi.
* Setiap card menampilkan:

  * Logo provider dalam wadah icon rasio 1:1.
  * Nama penyedia sebagai informasi utama.
  * Input nominal alokasi dengan prefix `Rp`.
  * Checkbox untuk memilih / mengeluarkan sumber dana dari Multi-Payment.
  * Angka saldo sumber pembayaran yang tampil di bagian bawah card.
* Angka saldo yang ditampilkan merupakan saldo berjalan setelah dikurangi nominal alokasi saat ini.

  * Nilainya otomatis berubah saat nominal alokasi diubah.
  * Angka dapat menjadi negatif dan berubah warna merah apabila alokasi melebihi saldo sumber.
* Sumber dana U-LET dapat digunakan sebagai salah satu sumber pada Multi-Payment untuk Transfer Bank dan E-Wallet.



##### **Ringkasan Alokasi:**

* **Total alokasi:** total nominal dari semua sumber yang dipilih.
* **Nominal dibutuhkan:** nominal total transaksi.
* **Sisa / kelebihan:** selisih antara nominal dibutuhkan dan total alokasi.



##### **Validasi Multi-Payment:**

* Minimal satu sumber dana harus dipilih.
* Setiap sumber yang dipilih harus memiliki nominal alokasi lebih dari Rp0.
* Saldo berjalan setiap sumber tidak boleh negatif untuk dapat melanjutkan transaksi.
* Total alokasi harus sama persis dengan nominal transaksi.
* Tombol Lanjutkan hanya aktif apabila seluruh kondisi validasi terpenuhi.



##### **Footer:**

* Tombol sekunder: `Kembali`.
* Tombol utama: `Lanjutkan`.
* Klik Lanjutkan membuka Ringkasan Transaksi apabila alokasi telah valid.



\-----

### **Step 4: Ringkasan Transaksi**

##### **Header:**

* Tombol Kembali:

  * Untuk Transfer Bank dan Transfer E-Wallet: kembali ke halaman pemilihan sumber dana yang digunakan.
  * Untuk Antar U-LET: kembali ke Detail Antar U-LET.
* Judul `Transfer` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul: `Ringkasan Transaksi`.
* **Card Nominal Transaksi:**

  * Label: `Nominal transaksi`.
  * Nominal total transfer ditampilkan dengan ukuran menonjol.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal.
* **Card Detail Transaksi:**

  * Jenis Transaksi.
  * Tujuan.
  * Nomor rekening / nomor telepon / ID tujuan.
  * Kategori Transaksi.
  * Keterangan.
  * Sumber Dana.
* Bagian Sumber Dana:

  * Single Source: hanya menampilkan nama sumber dana terpilih.
  * Multi-Payment: daftar nama sumber dana dan nominal alokasi masing-masing.
  * Daftar sumber dana dibuat lebih indent dibandingkan label / informasi utama lainnya.



##### **Footer:**

* Tombol sekunder: `Kembali`.
* Tombol utama: `Lanjutkan`.
* Klik Lanjutkan membuka halaman Konfirmasi PIN.



\-----

### **Step 5: Konfirmasi PIN**

##### **Header:**

* Tombol Kembali (Kembali ke Ringkasan Transaksi).
* Judul `Transfer` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Icon kunci di bagian atas dan berada di tengah.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui transaksi sebesar {{nominal transaksi}}.`
* Input PIN enam digit dalam bentuk enam titik / indikator.
* Counter jumlah digit yang sudah dimasukkan (contoh: `3/6 digit`).
* Numeric keypad ditampilkan di tengah:

  * Baris 1: 1, 2, 3.
  * Baris 2: 4, 5, 6.
  * Baris 3: 7, 8, 9.
  * Baris 4: Hapus semua, 0, Hapus satu digit.



##### **Footer:**

* Tombol sekunder: `Kembali`.
* Tombol utama: `Konfirmasi`.
* Tombol Konfirmasi aktif setelah enam digit PIN dimasukkan.
* PIN yang tidak sesuai menampilkan pesan kesalahan dan meminta pengguna memasukkan ulang PIN.



##### **Catatan Prototype:**

* Prototype menyediakan PIN demo `123456`.
* Checkbox `Simulasikan satu sumber gagal (rollback)` merupakan kontrol simulasi pengujian, bukan elemen antarmuka transaksi untuk pengguna pada produk final.



\-----

### **Step 6A: Transaksi Berhasil**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Transfer` di tengah.
* Tombol X tetap ditampilkan (hanya feedback klik pada prototype).



##### **Content — Receipt / Bukti Transfer:**

* Receipt ditampilkan dalam satu card dengan lebar terbatas dan berada di tengah area konten.
* Bagian atas receipt:

  * Logo full resmi `U-LET\_Brand Logo.png` pada panel putih kecil dengan sudut membulat.
  * Tulisan `BUKTI TRANSFER` berada di bawah logo sebagai elemen terpisah.
* Indikator status berhasil berupa icon centang di tengah.
* Judul: `Transfer berhasil`.
* Nominal transfer ditampilkan dengan ukuran besar.
* Tanggal dan waktu transaksi ditampilkan di bawah nominal.
* Garis pemisah.
* Rincian transaksi dengan informasi yang sama seperti Ringkasan Transaksi:

  * Jenis Transaksi.
  * Tujuan.
  * Nomor rekening / nomor telepon / ID tujuan.
  * Kategori Transaksi.
  * Keterangan.
  * Sumber Dana beserta nominal setiap sumber jika menggunakan Multi-Payment.
* Daftar sumber dana dibuat lebih indent daripada label Sumber Dana.
* Bagian bawah receipt:

  * Ucapan terima kasih telah menggunakan U-LET.
  * Nomor referensi transaksi.



##### **Footer:**

* Tiga tombol ditampilkan dalam satu baris:

  * `Tutup`.
  * `Transfer Lain`.
  * `Download` (icon unduh).
* Ketiga tombol memiliki tinggi yang sama dan seluruhnya berada di dalam section.
* Lebar tombol Tutup dan Transfer Lain sama.
* Tombol Download berbentuk persegi dengan rasio 1:1.
* Klik Download menghasilkan file bukti transfer berformat PNG.
* Klik Transfer Lain mengembalikan pengguna ke tahap Pilih Tujuan Transfer dengan form dikosongkan.
* Tombol Tutup saat ini hanya memberikan feedback klik pada prototype.



\-----

### **Step 6B: Transaksi Belum Berhasil**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Transfer` di tengah.
* Tombol X tetap ditampilkan (hanya feedback klik pada prototype).



##### **Content — Receipt / Status Transaksi:**

* Receipt menggunakan struktur visual yang sama dengan halaman Transaksi Berhasil.
* Indikator status menggunakan icon / penanda gagal.
* Judul: `Transfer belum berhasil`.
* Nominal transaksi ditampilkan dengan penanda warna status gagal.
* Rincian transaksi tetap ditampilkan agar pengguna dapat memeriksa transaksi yang gagal.
* Status bagian bawah: `Tidak berhasil`.



##### **Footer:**

* Tombol `Tutup`.
* Tombol `Transfer Lain`.
* Tombol Download tidak ditampilkan pada status gagal.



\-----

### **Alur Navigasi Transfer**

* **Transfer Bank:** Pilih Tujuan → Detail Transfer Bank → Pilih Sumber Dana *atau* Atur Multi-Payment → Ringkasan Transaksi → Konfirmasi PIN → Transaksi Berhasil / Belum Berhasil.
* **Transfer E-Wallet:** Pilih Tujuan → Detail Transfer E-Wallet → Pilih Sumber Dana *atau* Atur Multi-Payment → Ringkasan Transaksi → Konfirmasi PIN → Transaksi Berhasil / Belum Berhasil.
* **Antar U-LET:** Pilih Tujuan → Detail Antar U-LET → Ringkasan Transaksi → Konfirmasi PIN → Transaksi Berhasil / Belum Berhasil.

