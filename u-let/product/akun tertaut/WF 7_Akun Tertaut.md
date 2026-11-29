# **Wireframe - Akun Tertaut**

\-----


### **Sidebar (Type: Stay/Non-Scroll)**

##### **Upper Part:**

* Brand Logo (U-LET)
* Menu Dashboard
* Menu **Akun Tertaut** (Active)
* Menu Smart Budgeting
* Menu Riwayat Transaksi
* Menu Subscription Reminder (Dengan badge jumlah notifikasi, apabila ada)
* Menu News \& Insight
* Menu FAQ



##### **Bottom Part:**

* Card bantuan
* Menu Pengaturan
* Menu Pusat Bantuan



*Catatan: Menu Akun Tertaut ditandai aktif.*



\-----

### **Header - Akun Tertaut (Type: Stay at Top/Non-Scroll):**

##### **Sisi Kiri:**

* Tombol **Dashboard** dengan ikon panah kembali.
* Tombol Dashboard berfungsi sebagai shortcut kembali ke halaman Dashboard.



##### **Sisi Kanan:**

* Menu Notifikasi (Sebelah kiri User Profile).
* Menu User Profile



\-----

### **Content - Akun Tertaut (Type: Scroll):**

##### **Page Heading:**

* Eyebrow
* Judul
* Deskripsi



##### **Section 1: Total Likuiditas Teragregasi (Full Width):**

* Card total likuiditas memenuhi lebar area content.
* Informasi utama pada bagian atas card:

  * Label
  * Total saldo dari seluruh akun yang terhubung.
  * Keterangan
  * Tombol ikon mata untuk menyembunyikan / menampilkan nominal saldo



* **3 metric card** yang ditampilkan sejajar (Di bagian bawah informasi total saldo):

  **Kolom 1: Akun Aktif**

  * Jumlah seluruh akun yang berhasil terhubung.

  **Kolom 2: Terakhir Sinkron**

* Waktu sinkronisasi paling baru dari sumber dana yang terhubung.



*Ketentuan interaksi:*

* Tombol ikon mata mengubah nominal saldo menjadi karakter tersembunyi dan sebaliknya.
* Kedua metric card bersifat informatif dan tidak memiliki aksi klik.



##### **Section 2: Semua Sumber Dana (Full Width):**

* Header section berada di atas grid sumber dana.
* Sisi kiri:

  * Judul
  * Deskripsi
* Sisi kanan:

  * Badge jumlah akun berstatus terhubung



###### **Aksi Pengaturan Prioritas:**

* Tombol **Atur prioritas sumber dana** ditampilkan memanjang memenuhi lebar area content, tepat di bawah header section.
* Ikon pengaturan urutan sumber dana berada di sisi kiri.
* Teks pendamping
* Ikon panah berada di sisi kanan.



###### **Grid Sumber Dana (Two Columns):**

* Seluruh card sumber dana ditampilkan dalam grid dua kolom.
* Card **Tambah Sumber Dana** ditempatkan pada posisi pertama grid.
* Card akun yang sudah terhubung ditampilkan setelah card Tambah Sumber Dana.
* Setiap card akun memiliki informasi dan elemen berikut:

  * **Identitas akun (Sisi kiri atas):**

    * Logo resmi penyedia / brand icon dalam bentuk tile persegi.
    * Nama penyedia atau akun.
    * Nomor akun yang disamarkan atau identitas akun
    * Jenis akun, contoh: `E-Wallet` atau `Bank`
  * **Status koneksi:**

    * Badge `Terhubung` dengan indikator titik.
    * Diletakkan pada bagian pojok kanan atas card.
  * **Saldo akun:**

    * Nominal saldo dari akun terkait.
    * Mengikuti pengaturan tampil/sembunyi saldo pada Section 1.
  * **Status sinkronisasi:**

    * Chip informasi dengan ikon sinkronisasi.
    * Label `Sinkron` dan waktu pembaruan, contoh: `Baru saja`, `2 menit lalu`, atau `5 menit lalu`.
  * **Persentase dari total likuiditas:**

    * Donut chart berada di sisi kanan card.
    * Bagian tengah donut menampilkan persentase kontribusi akun terhadap total likuiditas.
    * Persentase dihitung secara dinamis berdasarkan saldo akun dibandingkan total saldo seluruh akun tertaut.
* **Tombol Kelola:**

  * Berbentuk seperempat lingkaran di pojok kanan bawah card.
  * Memuat ikon panah.
  * Klik membuka modal Kelola Sumber Dana untuk akun terkait.
* **Card Tambah Sumber Dana:**

  * Berada di posisi pertama grid.
  * Menggunakan border putus-putus.
  * Ikon plus di bagian atas.
  * Judul.
  * Deskripsi
  * Teks aksi
  * Seluruh area card dapat diklik.
  * Klik membuka modal pemilihan penyedia.
* U-LET ikut ditampilkan sebagai salah satu sumber dana pada grid.
* Jumlah akun aktif, total e-wallet, nominal saldo, persentase donut, dan waktu sinkronisasi mengikuti data akun yang terhubung.
* Apabila belum ada akun yang terhubung, grid hanya menampilkan U-LET.



##### **Section 3: Informasi Keamanan dan Sumber Dana (Full Width):**

* Card informasi diletakkan di bawah grid sumber dana.
* Ikon keamanan/perisai berada di sisi kiri.



\-----

### **Modal 1: Tambah Sumber Dana / Pilih Penyedia (Overlay):**

* Muncul ketika pengguna menekan card **Tambah Sumber Dana**.
* Latar belakang halaman utama dibuat redup/blur.
* Modal berada di tengah layar.



##### **Header Modal:**

* Eyebrow.
* Judul.
* Deskripsi.
* Tombol tutup (X) pada pojok kanan atas.



##### **Daftar Penyedia:**

* Daftar penyedia ditampilkan secara vertikal.
* Setiap pilihan penyedia berisi:

  * Logo penyedia.
  * Nama penyedia.
  * Jenis akun.
  * Keterangan aksi.
  * Ikon panah di sisi kanan.
* Penyedia yang sudah terhubung tidak ditampilkan pada daftar pilihan.
* Akun yang sebelumnya dicabut aksesnya dapat ditampilkan kembali.
* Daftar penyedia dapat memuat penyedia lain yang tersedia.



##### **Catatan Persetujuan:**

* Informasi bahwa akun baru ditambahkan setelah pengguna memberikan persetujuan eksplisit.



*Ketentuan interaksi:*

* Klik salah satu penyedia membuka Modal 2: Otorisasi Penyedia.
* Tombol X menutup modal dan mengembalikan pengguna ke halaman Akun Tertaut.
* Klik di luar area modal menutup modal.



\-----

### **Modal 2: Otorisasi Penyedia (Overlay):**

* Muncul setelah pengguna memilih salah satu penyedia dari Modal 1.
* Modal menggunakan latar belakang halaman yang redup/blur.



##### **Header Modal:**

* Eyebrow
* Judul dinamis:

  * `Hubungkan \[Nama Penyedia]`
* Deskripsi mengenai persetujuan untuk mengizinkan U-LET menampilkan ringkasan informasi akun penyedia terkait.
* Tombol tutup (X) pada pojok kanan atas.



##### **Ringkasan Penyedia:**

* Logo penyedia.
* Nama penyedia.
* Nomor / identitas akun yang disamarkan.
* Jenis akun.
* Badge status: `Belum terhubung`.



##### **Akun Penyedia:**

* Input nomor rekening/nomor telepon:

  * Untuk penyedia Bank:

    * Label input: Nomor rekening.
    * Placeholder: Masukkan nomor rekening.
    * Keterangan: Masukkan 10–20 digit nomor rekening. Hanya angka yang dapat dimasukkan.
    * Panjang input dibatasi maksimal 20 digit.
    * Nomor harus memiliki minimal 10 digit agar dapat diverifikasi.
  * Untuk penyedia E-Wallet:

    * Label input: Nomor telepon.
    * Placeholder: Masukkan nomor telepon terdaftar.
    * Keterangan: Masukkan 10–13 digit nomor telepon yang terdaftar pada akun. Hanya angka yang dapat dimasukkan.
    * Panjang input dibatasi maksimal 13 digit.
    * Nomor harus memiliki minimal 10 digit agar dapat diverifikasi.



##### **Verifikasi Nomor Rekening/Telepon:**

* Berupa satu tombol verifikasi (full width).
* Label tombol mengikuti jenis penyedia:

  * Bank: Verifikasi rekening.
  * E-Wallet: Verifikasi nomor telepon.
* Ketika tombol diklik:

  * Sistem memeriksa apakah nomor sudah diisi dan memenuhi batas minimal digit.
  * Apabila nomor kosong atau jumlah digit belum memenuhi ketentuan, tampilkan notifikasi/toast kesalahan dan proses verifikasi tidak dimulai.
  * Apabila jumlah digit sudah memenuhi ketentuan, tombol menampilkan loading dengan spinner dan teks proses yang sesuai jenis penyedia:

    * Bank: Memverifikasi rekening....
    * E-Wallet: Memverifikasi nomor telepon....
* Setelah simulasi selesai, tombol berubah menjadi status berhasil dengan ikon centang:

  * Bank: Rekening terverifikasi.
  * E-Wallet: Nomor terverifikasi.
* Status berhasil ditampilkan sebagai tombol/indikator hijau dan tidak dapat diklik ulang selama nomor tidak berubah.



##### **Persetujuan Akses:**

* Checkbox persetujuan pengguna untuk menghubungkan akun dan membagikan data yang diperlukan kepada U-LET sesuai izin penyedia.
* Checkbox baru dapat diaktifkan setelah status `Rekening terverifikasi` atau `Nomor terverifikasi` berhasil diperoleh.
* Catatan bahwa izin akses dapat ditinjau dan dicabut melalui menu Kelola Sumber Dana.



##### **Call-to-Action:**

* Tombol sekunder: `Batal`.
* Tombol utama: `Setujui \& hubungkan`.
* Tombol utama dalam keadaan disabled sebelum checkbox persetujuan dicentang.



\-----

### **Modal 3: Kelola Sumber Dana (Overlay):**

* Latar belakang halaman utama dibuat redup/blur.
* Isi modal menyesuaikan akun yang dipilih.



##### **Header Modal:**

* Eyebrow
* Judul dinamis: `Kelola \[Nama Penyedia]`.
* Deskripsi singkat mengenai pemeriksaan informasi sumber dana dan status sinkronisasi, serta opsi untuk mencabut akses.
* Tombol tutup (X) pada pojok kanan atas.



##### **Ringkasan Akun:**

* Logo penyedia.
* Nama penyedia.
* Nomor / identitas akun yang disamarkan.
* Jenis akun.
* Badge status: `Terhubung`.



##### **Informasi Akun:**

* Baris informasi `Saldo tersinkron` dengan nominal saldo akun.
* Baris informasi `Sinkron terakhir` dengan waktu pembaruan terakhir.



##### **Call-to-Action:**

* Tombol sekunder: `Tutup`.
* Tombol berbahaya: `Cabut akses` (hanya untuk akun selain U-LET).



*Ketentuan khusus akun U-LET:*

* Untuk akun U-LET, tombol `Cabut akses` tidak ditampilkan.
* Tampilkan catatan bahwa dompet U-LET merupakan sumber dana internal pada tampilan ini dan tidak dapat dicabut dari daftar.



*Ketentuan interaksi:*

* Klik `Tutup` atau X menutup modal.
* Klik `Cabut akses` membuka Modal 4: Konfirmasi Cabut Akses.



\-----

### **Modal 4: Konfirmasi Cabut Akses (Overlay):**

* Menampilkan ikon peringatan.
* Tombol kembali / X untuk kembali ke Modal 3: Kelola Sumber Dana.



##### **Header dan Informasi Konfirmasi:**

* Eyebrow
* Judul dinamis: `Cabut akses \[Nama Penyedia]?`.
* Deskripsi menjelaskan bahwa akun akan dihapus dari daftar sumber dana U-LET, tetapi saldo pada penyedia asal tidak berubah.
* Tambahkan informasi bahwa akun dapat ditautkan kembali.



##### **Call-to-Action:**

* Tombol sekunder: `Batal`.
* Tombol utama berstatus berbahaya: `Ya, cabut akses`.



*Ketentuan interaksi:*

* Klik `Batal` atau tombol kembali mengembalikan pengguna ke Modal 3 tanpa mengubah status akun.
* Klik `Ya, cabut akses` menghapus akun dari daftar sumber dana yang terhubung, memperbarui total likuiditas dan jumlah akun aktif, lalu menampilkan toast konfirmasi.
* Akun yang dicabut dapat ditautkan kembali melalui Modal 1.





