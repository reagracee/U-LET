# **Wireframe - Top Up**

\-----



### **Main Layout (Type: Modal / Overlay di atas Dashboard)**

* Menu Top Up dibuka dari akses Top Up pada Dashboard.
* Dashboard tetap menjadi latar belakang halaman Top Up.
* Panel Top Up ditampilkan sebagai modal di tengah layar desktop.
* Pada layar mobile, panel Top Up menyesuaikan lebar layar dan menggunakan tinggi area layar yang tersedia.
* Struktur panel Top Up:

  * **Header (Type: Stay at Top / Non-Scroll):** judul dan navigasi tahap transaksi.
  * **Content (Type: Scroll):** isi setiap tahap Top Up.
  * **Footer / Action Area:** tombol tindakan sesuai tahap transaksi.



\-----

### **Header Top Up (Type: Stay at Top / Non-Scroll)**

* Judul **Top Up** berada di tengah header.
* Tombol **Kembali** (Pojok kiri atas):

  * Tidak ditampilkan pada halaman Detail Top Up dan halaman hasil transaksi.
  * Ditampilkan pada halaman Pemilihan Sumber Dana, Ringkasan Transaksi, dan Konfirmasi PIN.
  * Mengembalikan pengguna ke tahap sebelumnya tanpa menghapus data yang sudah diisi.
* Tombol **X** (Pojok kanan atas):



\-----

### **Step 1: Detail Top Up**

##### **Header:**

* Judul: `Top Up`.
* Tombol Kembali tidak ditampilkan.
* Tombol X tetap ditampilkan.



##### **Section 1: Wallet Tujuan U-LET (Full Width):**

* Card wallet tujuan ditampilkan pada bagian paling atas content.
* Informasi di sisi kiri:

  * Icon U-LET menggunakan `U-LET\_Brand Icon.png` dalam wadah icon rasio 1:1.
  * Nama wallet: `U-LET`.
* Informasi di sisi kanan:

  * Label: `Saldo saat ini`.
  * Nominal saldo U-LET pengguna.
* Nominal saldo ditampilkan sejajar secara vertikal dengan identitas wallet U-LET.



##### **Section 2: Form Nominal Top Up (Full Width):**

* Hanya menampilkan satu field, yaitu **Nominal Top Up**.
* Input nominal menggunakan prefix `Rp`.
* Input angka.
* Placeholder contoh: `50000`.
* Keterangan: `Masukkan nominal yang ingin kamu tambahkan ke saldo U-LET.`



##### **Footer:**

* Tombol sekunder: `Batal`.
* Tombol utama: `Pilih Sumber Pembayaran`.
* Tombol utama aktif setelah nominal Top Up valid.
* Klik tombol utama menyimpan nominal dan membuka tahap Pemilihan Sumber Dana.



##### **Validasi Nominal Top Up:**

* Nominal wajib diisi.
* Nominal harus berupa angka dan lebih dari Rp0.
* Apabila nominal kosong atau tidak valid, tampilkan pesan validasi dan arahkan fokus ke field Nominal Top Up.



\-----

### **Step 2: Pemilihan Sumber Dana**

##### **Header:**

* Tombol Kembali (Kembali ke Detail Top Up).
* Judul `Top Up` di tengah.
* Tombol X di sisi kanan.



##### **Content — Pemilihan Metode Pembayaran:**

* Dua card pilihan metode ditampilkan sejajar:

  * **Pilih Sumber Dana** — menggunakan satu sumber eksternal untuk membayar seluruh nominal Top Up.
  * **Atur Multi-Payment** — menggabungkan beberapa sumber dana eksternal untuk memenuhi satu nominal Top Up.
* Metode yang sedang aktif ditandai dengan tampilan card aktif.
* Pengguna dapat berpindah metode tanpa kembali ke Detail Top Up; nominal Top Up tetap dipertahankan.



##### **Step 2A: Pilih Sumber Dana (Single Source)**

* Judul section: `Pilih Sumber Dana`.
* Keterangan: `Pilih satu sumber eksternal untuk mengisi saldo U-LET.`
* Daftar sumber dana ditampilkan dalam bentuk card / row vertikal.
* List card sumber dana yang tersedia.
* **U-LET tidak ditampilkan sebagai sumber pembayaran Top Up.**
* Setiap card menampilkan:

  * Logo provider dengan wadah icon rasio 1:1.
  * Nama penyedia.
  * Saldo tersedia.
  * Radio / lingkaran pilihan pada sisi paling kanan.
* Posisi saldo berada di sebelah kiri radio pilihan.
* Hanya satu sumber dana yang dapat dipilih.
* Seluruh nominal Top Up dibebankan pada sumber dana terpilih.
* Saldo sumber dana harus mencukupi nominal Top Up.



##### **Footer Single Source:**

* Tombol sekunder: `Kembali` (kembali ke Detail Top Up).
* Tombol utama: `Lanjutkan`.
* Tombol Lanjutkan aktif setelah satu sumber dana dipilih dan saldo sumber mencukupi.
* Klik Lanjutkan membuka Ringkasan Transaksi.



##### **Step 2B: Atur Multi-Payment**

* Judul: `Atur Multi-Payment`.
* Ringkasan nominal Top Up pada bagian atas:

  * Label: `Nominal Top Up`.
  * Nilai nominal sesuai input pada Detail Top Up.
* Tombol **Bagi Rata**:

  * Membagi nominal Top Up secara rata ke seluruh sumber dana yang dicentang.
  * Apabila nominal tidak dapat dibagi ke seluruh sumber terpilih atau hasil pembagian menyebabkan saldo salah satu sumber tidak mencukupi, pembagian tidak diterapkan dan pengguna menerima pesan informasi.
* Daftar card sumber dana.
* **U-LET tidak ditampilkan dan tidak dapat dipilih sebagai sumber dana Multi-Payment.**
* Setiap card menampilkan:

  * Logo provider dalam wadah icon rasio 1:1.
  * Nama penyedia sebagai informasi utama.
  * Input nominal alokasi dengan prefix `Rp`.
  * Checkbox untuk memilih / mengeluarkan sumber dana dari Multi-Payment.
  * Angka saldo sumber dana pada bagian bawah card.
* Angka saldo yang ditampilkan merupakan saldo berjalan setelah dikurangi nominal alokasi saat ini:

  * Nilainya otomatis berubah saat nominal alokasi diubah.
  * Angka dapat menjadi negatif dan berubah warna merah apabila alokasi melebihi saldo sumber.
  * Apabila ada saldo sumber yang negatif, transaksi tidak dapat dilanjutkan.



##### **Ringkasan Alokasi Multi-Payment:**

* **Total alokasi:** jumlah nominal dari seluruh sumber yang dipilih.
* **Nominal dibutuhkan:** nominal Top Up.
* **Sisa / kelebihan:** selisih antara nominal dibutuhkan dan total alokasi.
* Pesan status alokasi:

  * Nominal alokasi sudah sesuai dan siap ditinjau.
  * Nominal masih kurang dan perlu dialokasikan.
  * Total alokasi melebihi nominal Top Up.
  * Saldo sumber dana tidak mencukupi.



##### **Validasi Multi-Payment:**

* Minimal satu sumber dana eksternal harus dipilih.
* Setiap sumber yang dipilih harus memiliki nominal alokasi lebih dari Rp0.
* Saldo berjalan pada setiap sumber yang dipilih tidak boleh negatif.
* Total alokasi harus sama persis dengan nominal Top Up.
* Tidak ada batas minimum nominal transaksi maupun minimum nominal alokasi selain nominal harus lebih dari Rp0.
* Tombol Lanjutkan hanya aktif apabila seluruh kondisi validasi terpenuhi.



##### **Footer Multi-Payment:**

* Tombol sekunder: `Kembali` (kembali ke Detail Top Up).
* Tombol utama: `Lanjutkan`.
* Klik Lanjutkan membuka Ringkasan Transaksi apabila alokasi telah valid.



\-----

### **Step 3: Ringkasan Transaksi**

##### **Header:**

* Tombol Kembali:

  * Kembali ke tahap Pemilihan Sumber Dana.
  * Metode Single Source / Multi-Payment dan alokasi sebelumnya tetap tersimpan.
* Judul `Top Up` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul: `Ringkasan Transaksi`.
* **Card Nominal Transaksi:**

  * Label: `Nominal transaksi`.
  * Nominal total Top Up ditampilkan dengan ukuran menonjol.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal.
* **Card Detail Transaksi:**

  * Jenis Transaksi: otomatis `Top Up U-LET`.
  * Tujuan: otomatis `U-LET`.
  * Nomor telepon / ID U-LET: otomatis menggunakan nomor telepon user.
  * Kategori Transaksi: otomatis `Lainnya`.
  * Keterangan: `-` / tidak ada keterangan.
  * Sumber Dana.
* Bagian Sumber Dana:

  * **Single Source:** hanya menampilkan nama sumber dana terpilih.
  * **Multi-Payment:** menampilkan daftar nama sumber dana dan nominal alokasi masing-masing.
  * Daftar sumber dana dibuat lebih indent dibandingkan label / informasi utama lainnya.
  * Tidak ada sumber dana U-LET pada kedua metode pembayaran.



##### **Footer:**

* Tombol sekunder: `Kembali`.
* Tombol utama: `Lanjutkan`.
* Klik Lanjutkan membuka halaman Konfirmasi PIN.



\-----

### **Step 4: Konfirmasi PIN**

##### **Header:**

* Tombol Kembali (Kembali ke Ringkasan Transaksi).
* Judul `Top Up` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Icon kunci di bagian atas dan berada di tengah.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui transaksi sebesar {{nominal Top Up}}.`
* Input PIN enam digit ditampilkan dalam bentuk enam titik / indikator.
* Counter jumlah digit yang sudah dimasukkan (contoh: `3/6 digit`).
* Numeric keypad ditampilkan di tengah:

  * Baris 1: 1, 2, 3.
  * Baris 2: 4, 5, 6.
  * Baris 3: 7, 8, 9.
  * Baris 4: Hapus semua, 0, Hapus satu digit.
* Checkbox `Simulasikan satu sumber gagal (rollback)` tersedia sebagai kontrol simulasi pengujian pada prototype, bukan elemen antarmuka transaksi untuk pengguna pada produk final.
* Keterangan PIN demo: `123456`.



##### **Footer:**

* Tombol sekunder: `Kembali` (kembali ke Ringkasan Transaksi).
* Tombol utama: `Konfirmasi`.
* Tombol Konfirmasi aktif setelah enam digit PIN dimasukkan.
* PIN yang tidak sesuai menampilkan pesan kesalahan dan meminta pengguna memasukkan ulang PIN.
* Jika simulasi kegagalan diaktifkan, hasil transaksi menampilkan status belum berhasil / rollback.



\-----

### **Step 5A: Top Up Berhasil**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Top Up` di tengah.
* Tombol X tetap ditampilkan (hanya feedback klik pada prototype).



##### **Content — Receipt / Bukti Top Up:**

* Receipt ditampilkan dalam satu card dengan lebar terbatas dan berada di tengah area konten.
* Bagian atas receipt:

  * Logo full resmi `U-LET\_Brand Logo.png` pada panel putih kecil dengan sudut membulat.
  * Tulisan `BUKTI TOP UP` berada di bawah logo sebagai elemen terpisah.
* Indikator status berhasil berupa icon centang di tengah.
* Judul: `Top Up berhasil`.
* Nominal Top Up ditampilkan dengan ukuran besar.
* Tanggal dan waktu transaksi ditampilkan di bawah nominal.
* Garis pemisah.
* Rincian transaksi menggunakan informasi yang sama seperti Ringkasan Transaksi:

  * Jenis Transaksi: `Top Up U-LET`.
  * Tujuan: `U-LET`.
  * Nomor telepon / ID U-LET pengguna.
  * Kategori Transaksi: `Lainnya`.
  * Keterangan: `-`.
  * Sumber Dana beserta nominal setiap sumber jika menggunakan Multi-Payment.
* Daftar sumber dana dibuat lebih indent daripada label Sumber Dana.
* Bagian bawah receipt:

  * Ucapan terima kasih telah menggunakan U-LET.
  * Nomor referensi transaksi.



##### **Footer:**

* Tiga tombol ditampilkan dalam satu baris:

  * `Tutup`.
  * `Top Up Lagi`.
  * `Download` (icon unduh).
* Ketiga tombol memiliki tinggi yang sama dan seluruhnya berada di dalam section.
* Tombol Download berbentuk persegi dengan rasio 1:1.
* Klik Download menghasilkan file bukti Top Up berformat PNG.
* Klik Top Up Lagi mengembalikan pengguna ke halaman Detail Top Up dengan form dan pilihan sumber dana dikosongkan.



\-----

### **Step 5B: Top Up Belum Berhasil**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Top Up` di tengah.
* Tombol X tetap ditampilkan (hanya feedback klik pada prototype).



##### **Content — Receipt / Status Top Up:**

* Receipt menggunakan struktur visual yang sama dengan halaman Top Up Berhasil.
* Indikator status menggunakan icon / penanda gagal.
* Judul: `Top Up belum berhasil`.
* Nominal Top Up ditampilkan dengan penanda warna status gagal.
* Rincian transaksi tetap ditampilkan agar pengguna dapat memeriksa detail transaksi.
* Status bagian bawah: `Tidak berhasil`.



##### **Footer:**

* Tombol `Tutup`.
* Tombol `Top Up Lagi`.
* Tombol Download tidak ditampilkan pada status gagal.
* Klik Top Up Lagi mengembalikan pengguna ke Detail Top Up dan mengosongkan data transaksi sebelumnya.



\-----

### **Alur Navigasi Top Up**

* **Single Source:** Detail Top Up → Pilih Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → Top Up Berhasil / Belum Berhasil.
* **Multi-Payment:** Detail Top Up → Atur Multi-Payment → Ringkasan Transaksi → Konfirmasi PIN → Top Up Berhasil / Belum Berhasil.
* Pengguna dapat berpindah antara metode Single Source dan Multi-Payment pada halaman Pemilihan Sumber Dana tanpa mengulang input nominal.

