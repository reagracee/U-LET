# **Wireframe - Air PDAM**

\-----



### **Main Layout (Type: Modal / Overlay)**

* Menu Air PDAM dibuka melalui layanan **Air PDAM** pada Dashboard.
* Dashboard tetap menjadi latar belakang proses pembayaran PDAM. Seluruh latar Dashboard diberi efek redup dan blur agar fokus pengguna berada pada panel Air PDAM.
* Panel Air PDAM ditampilkan di tengah viewport desktop.
* Pada layar mobile, panel menyesuaikan lebar viewport.
* Struktur panel:

  * **Header (Type: Stay at Top / Non-Scroll):** tombol Kembali, judul `PDAM`, dan tombol X.
  * **Content (Type: Scroll):** isi tahap pembayaran PDAM yang sedang aktif.
  * **Footer (Type: Stay at Bottom / Non-Scroll):** tombol tindakan sesuai tahap pembayaran.
* Tidak menggunakan stepper atau progress indicator. Perpindahan tahap ditunjukkan melalui pergantian isi Content.
* Seluruh proses pembayaran PDAM berlangsung di dalam satu modal. Tidak membuat halaman transaksi terpisah.



\-----

### **Header Air PDAM (Type: Stay at Top / Non-Scroll)**

* Header menggunakan tiga area horizontal dengan alignment vertikal yang konsisten.
* **Sisi kiri:**

  * Tombol **Kembali** dengan icon panah kiri.
  * Ditampilkan pada tahap Informasi Pelanggan, Rincian Tagihan, Pilih Sumber Dana, Ringkasan Transaksi, dan Konfirmasi PIN.
  * Tidak ditampilkan pada tahap Pilih PDAM maupun seluruh hasil transaksi.
* **Bagian tengah:**

  * Judul menu: `PDAM`.
  * Judul tetap tepat berada di tengah header, tidak bergeser mengikuti lebar tombol Kembali.
* **Sisi kanan:**

  * Tombol **X** dengan icon close.
  * Posisi dan ukuran tombol konsisten pada seluruh tahap.
* Perilaku tombol Kembali:

  * Informasi Pelanggan → kembali ke Pilih PDAM.
  * Rincian Tagihan → kembali ke Informasi Pelanggan.
  * Pilih Sumber Dana → kembali ke Rincian Tagihan.
  * Ringkasan Transaksi → kembali ke Pilih Sumber Dana.
  * Konfirmasi PIN → kembali ke Ringkasan Transaksi.
  * Data transaksi dan pilihan sumber dana tetap dipertahankan ketika kembali antar tahap Rincian Tagihan, Pilih Sumber Dana, Ringkasan Transaksi, dan Konfirmasi PIN.
  * Ketika kembali dari Konfirmasi PIN, enam digit PIN dikosongkan.
  * Ketika kembali ke Pilih PDAM lalu memilih provinsi, inquiry pelanggan dimulai ulang dan ID Pelanggan serta data inquiry sebelumnya dikosongkan.



\-----

### **Step 1: Pilih PDAM**

##### **Header:**

* Judul: `PDAM`.
* Tombol Kembali tidak ditampilkan.
* Tombol X tetap berada di sisi kanan.



##### **Content — Pilih Wilayah PDAM:**

* Judul section: `Pilih PDAM`.
* Satu search field ditampilkan di bawah judul section.
* Search field:

  * Icon kaca pembesar berada di sisi kiri input.
  * Placeholder: `Cari provinsi`.
  * Input berupa teks dan mendukung pencarian langsung saat pengguna mengetik.
  * Nilai awal input kosong.
* Ketika input berisi kata kunci, tampilkan dropdown / floating popover yang berisi hasil provinsi:

  * Popover hanya menampilkan nama provinsi, tanpa nama ibu kota, kelompok pulau, badge, atau keterangan tambahan.
  * Setiap provinsi ditampilkan sebagai satu baris pilihan dengan alignment rata kiri.
  * Hasil pencarian difilter secara langsung berdasarkan nama provinsi dan variasi penulisan nama yang dikenali.
  * Popover memiliki scroll vertikal apabila jumlah hasil melebihi tinggi area yang tersedia, mengikuti ruang viewport.
  * Popover mengikuti lebar search field dan dapat muncul di bawah atau di atas search field sesuai ruang viewport.
  * Popover menggunakan floating layer di atas modal; keberadaannya tidak mengubah tinggi modal maupun menggeser content lain.
  * Klik di luar popover atau menekan Escape menutup popover tanpa mengubah tahap pembayaran.
* Apabila tidak ada hasil yang cocok, tampilkan empty state: `Provinsi tidak ditemukan.`
* Daftar provinsi yang tersedia:

  * Aceh
  * Sumatera Utara
  * Sumatera Barat
  * Riau
  * Jambi
  * Sumatera Selatan
  * Bengkulu
  * Lampung
  * Kepulauan Bangka Belitung
  * Kepulauan Riau
  * Daerah Khusus Jakarta
  * Jawa Barat
  * Banten
  * Jawa Tengah
  * Daerah Istimewa Yogyakarta
  * Jawa Timur
  * Bali
  * Nusa Tenggara Barat
  * Nusa Tenggara Timur
  * Kalimantan Barat
  * Kalimantan Tengah
  * Kalimantan Selatan
  * Kalimantan Timur
  * Kalimantan Utara
  * Sulawesi Utara
  * Gorontalo
  * Sulawesi Tengah
  * Sulawesi Barat
  * Sulawesi Selatan
  * Sulawesi Tenggara
  * Maluku
  * Maluku Utara
  * Papua
  * Papua Barat
  * Papua Selatan
  * Papua Tengah
  * Papua Pegunungan
  * Papua Barat Daya
* Klik salah satu nama provinsi menyimpan wilayah pilihan dan membuka tahap Informasi Pelanggan.
* Saat kembali dari tahap Informasi Pelanggan menggunakan tombol Kembali, search field menampilkan kembali nama provinsi yang telah dipilih. Pilihan wilayah tetap tersimpan sampai pengguna memilih wilayah lain.
* Tidak ada tombol tindakan pada Footer tahap ini.



\-----

### **Step 2: Informasi Pelanggan**

##### **Header:**

* Tombol Kembali (kembali ke Pilih PDAM).
* Judul `PDAM` di tengah.
* Tombol X di sisi kanan.



##### **Content — Wilayah dan ID Pelanggan:**

* **Bar Wilayah PDAM** ditempatkan di bagian paling atas Content:

  * Label: `Wilayah PDAM`.
  * Nilai: nama provinsi yang dipilih pada tahap sebelumnya.
  * Tombol **Ubah** berada di sisi kanan baris.
  * Klik Ubah membuka kembali tahap Pilih PDAM dan mengosongkan ID Pelanggan serta data inquiry sebelumnya.
* Judul section: `Informasi Pelanggan`.
* Satu card form berisi field **ID Pelanggan**:

  * Label: `ID Pelanggan`.
  * Input hanya menerima angka.
  * Maksimal 10 digit.
  * Placeholder: `Masukkan 10 digit ID Pelanggan`.
  * Nilai awal input kosong setiap kali pengguna pertama kali memasuki tahap ini setelah memilih provinsi.
  * Gunakan keyboard numerik pada perangkat mobile.
* Tampilkan feedback validasi tepat di bawah input:

  * Input kosong: tidak menampilkan pesan tambahan.
  * Jumlah digit belum mencapai 10: `Masukkan {{jumlah digit yang tersisa}} angka lagi.`
  * Saat inquiry berlangsung: tampilkan indikator loading dan teks `Memeriksa ID Pelanggan...`.
  * ID tidak cocok: `ID Pelanggan tidak sesuai dengan 10 angka terakhir nomor HP terdaftar.`
  * Data pelanggan tidak ditemukan: `Data pelanggan tidak ditemukan. Periksa kembali ID Pelanggan.`
  * Tagihan sudah lunas: `Tagihan untuk ID Pelanggan ini sudah lunas.`
  * ID yang cocok tidak memerlukan pesan sukses tambahan di bawah input.
* **Card Informasi ID Pelanggan** ditampilkan terpisah di bawah card form, bukan sebagai bagian dari card input:

  * Icon informasi di sisi kiri.
  * Judul: `ID Pelanggan mengikuti nomor HP terdaftar`.
  * Deskripsi: `Gunakan 10 angka terakhir dari nomor telepon akun U-LET kamu.`
  * Baris referensi nomor telepon:

    * Label: `Nomor HP terdaftar`.
    * Nilai diambil dari profil pengguna yang sedang login.
    * Contoh tampilan nomor: `+62 812 9199 8087`.
* ID Pelanggan harus sama dengan 10 angka terakhir nomor HP terdaftar setelah nomor dinormalisasi menjadi digit saja. Untuk contoh nomor di atas, ID Pelanggan adalah `1291998087`.
* Tombol **Cek Tagihan** berada pada Footer dan memenuhi lebar area action.
* Tombol Cek Tagihan aktif setelah input berisi 10 digit. Klik tombol menjalankan pemeriksaan ID Pelanggan dan menampilkan loading pada tombol selama proses berlangsung.
* Jika inquiry berhasil, simpan data pelanggan dan tagihan, lalu lanjutkan ke tahap Rincian Tagihan. Jika inquiry gagal, tetap tampilkan tahap ini dan pertahankan nilai ID Pelanggan agar dapat diperbaiki.



\-----

### **Step 3: Rincian Tagihan**

##### **Header:**

* Tombol Kembali (kembali ke Informasi Pelanggan).
* Judul `PDAM` di tengah.
* Tombol X di sisi kanan.



##### **Content — Data Pelanggan:**

* Judul section: `Rincian Tagihan`.
* Tampilkan card **Data Pelanggan** di bagian atas:

  * Icon user berada di dalam avatar berbentuk lingkaran dengan aksen hijau.
  * Nama lengkap pelanggan sebagai informasi utama.
  * Badge golongan / tarif pelanggan, contoh: `Rumah Tangga 3`.
  * Informasi ID Pelanggan.
  * Informasi Alamat.
* Data pelanggan diisi dari hasil inquiry ID Pelanggan. Jangan meminta pengguna mengisi ulang nama, alamat, atau golongan pelanggan secara manual.



##### **Card Rincian Tagihan PDAM:**

* Tampilkan satu card tagihan di bawah card Data Pelanggan.
* Header card:

  * Label kecil: `PERIODE TAGIHAN`.
  * Periode tagihan, contoh: `November 2026`.
  * Badge status tagihan: `Belum Lunas`.
* Rincian tagihan disusun dalam baris label di sisi kiri dan nilai di sisi kanan:

  * Nama Pelanggan.
  * ID Pelanggan.
  * Alamat.
  * Golongan.
  * Pemakaian Air.
  * Tagihan Air.
  * Denda Keterlambatan.
  * Biaya Administrasi.
* Baris **Total Tagihan PDAM** ditempatkan pada bagian bawah card sebagai total yang paling menonjol.
* Contoh data tagihan:

  * Golongan: `Rumah Tangga 3`.
  * Pemakaian Air: `24 m³`.
  * Tagihan Air: `Rp128.500`.
  * Denda Keterlambatan: `Rp5.000`.
  * Biaya Administrasi: `Rp2.500`.
  * Total Tagihan PDAM: `Rp136.000`.
* Total pembayaran dihitung dari Tagihan Air + Denda Keterlambatan + Biaya Administrasi.
* Format nominal menggunakan Rupiah dengan pemisah ribuan lokal Indonesia.
* Tombol utama **Bayar Tagihan** berada pada Footer dan memenuhi lebar area action.
* Klik Bayar Tagihan membuka tahap Pilih Sumber Dana dengan nominal total yang sama seperti Total Tagihan PDAM.



\-----

### **Step 4: Pilih Sumber Dana**

##### **Header:**

* Tombol Kembali (kembali ke Rincian Tagihan).
* Judul `PDAM` di tengah.
* Tombol X di sisi kanan.



##### **Content — Ringkasan Pembayaran dan Sumber Dana:**

* Judul section: `Pilih Sumber Dana`.
* Card **Total Pembayaran** ditampilkan tepat di bawah judul section:

  * Label: `Total Pembayaran`.
  * Nominal total tagihan PDAM ditampilkan dengan ukuran besar.
  * Gunakan latar hijau sekunder `#009339` dan teks putih.
* Daftar sumber dana disusun vertikal dalam bentuk row card, menyesuaikan Akun tertaut.
* Setiap row sumber dana menampilkan:

  * Logo provider di dalam tile persegi dengan rasio 1:1. Gunakan gambar `contain` agar logo tidak terpotong atau terdistorsi.
  * Nama penyedia sebagai informasi utama.
  * Identitas akun / keterangan akun di bawah nama penyedia.
  * Saldo tersedia pada sisi kanan sebelum pilihan radio.
  * Radio / lingkaran pilihan pada sisi paling kanan.
* Hanya satu sumber dana yang dapat dipilih untuk membayar seluruh Total Pembayaran.
* State sumber dana:

  * Default: semua row belum dipilih.
  * Selected: border hijau, latar hijau sangat lembut, dan radio terisi hijau dengan titik putih di tengah.
  * Saldo tidak mencukupi: tampilkan keterangan `Saldo belum mencukupi` pada row terkait dan jangan izinkan sumber tersebut dipilih.
* Pilihan sumber dana harus memiliki saldo tersedia minimal sebesar Total Pembayaran.
* Pilihan sumber dana tetap tersimpan ketika pengguna kembali dari Ringkasan Transaksi.
* Tombol utama **Lanjutkan** berada pada Footer dan memenuhi lebar area action.
* Klik Lanjutkan membuka Ringkasan Transaksi setelah satu sumber dana dengan saldo mencukupi dipilih.



\-----

### **Step 5: Ringkasan Transaksi**

##### **Header:**

* Tombol Kembali (kembali ke Pilih Sumber Dana).
* Judul `PDAM` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Ringkasan Transaksi`.
* **Card Total Pembayaran:**

  * Label: `Total Pembayaran`.
  * Nominal total tagihan PDAM ditampilkan dengan ukuran besar.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal menggunakan format lokal Indonesia dan zona waktu WIB.
* **Card Detail Transaksi:**

  * Detail ditampilkan dalam satu kolom dengan label di sisi kiri dan nilai di sisi kanan.
  * Urutan informasi:

    1. **Jenis Transaksi:** `PDAM`.
    2. **Kategori Transaksi:** `Tagihan`.
    3. **Nama Pelanggan:** nama pelanggan hasil inquiry.
    4. **ID Pelanggan:** ID Pelanggan yang telah diverifikasi.
    5. **Wilayah PDAM:** provinsi yang dipilih.
    6. **Alamat:** alamat pelanggan dari hasil inquiry.
    7. **Golongan Pelanggan:** golongan / tarif pelanggan.
    8. **Periode Tagihan:** periode tagihan PDAM.
    9. **Pemakaian Air:** pemakaian air dalam m³.
    10. **Tagihan Air:** nominal tagihan air.
    11. **Denda Keterlambatan:** nominal denda.
    12. **Biaya Administrasi:** nominal biaya administrasi.
    13. **Total Pembayaran:** total akhir yang dibayarkan.
    14. **Sumber Dana:** nama sumber dana terpilih.
* Baris Total Pembayaran diberi emphasis visual lebih kuat daripada baris detail lainnya.
* Baris Sumber Dana menampilkan satu nama penyedia yang dipilih pada tahap sebelumnya.
* Gunakan pemisah halus antarbaris. Nilai yang panjang dapat melakukan wrapping tanpa membuat card melebar atau menyebabkan horizontal overflow.
* Tombol utama **Konfirmasi Pembayaran** berada pada Footer dan memenuhi lebar area action.
* Klik Konfirmasi Pembayaran membuka tahap Konfirmasi PIN.



\-----

### **Step 6: Konfirmasi PIN**

##### **Header:**

* Tombol Kembali (kembali ke Ringkasan Transaksi).
* Judul `PDAM` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Seluruh konten PIN disusun dalam satu kolom dan dipusatkan secara horizontal.
* Icon gembok berada di bagian atas.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui pembayaran sebesar {{total pembayaran}}.`
* Indikator PIN terdiri dari enam titik yang tersusun horizontal:

  * Titik berubah menjadi terisi setiap kali satu digit dimasukkan.
  * Digit PIN tidak ditampilkan sebagai teks.
* Counter jumlah digit ditampilkan di bawah indikator, contoh `3/6 digit`.
* Numeric keypad menggunakan grid tiga kolom:

  * Baris 1: `1`, `2`, `3`.
  * Baris 2: `4`, `5`, `6`.
  * Baris 3: `7`, `8`, `9`.
  * Baris 4: `Hapus semua`, `0`, `Hapus satu digit`.
* Tombol keypad berbentuk card kecil dengan sudut membulat, border halus, dan state hover / pressed.
* PIN yang salah menampilkan pesan error `PIN tidak sesuai. Silakan coba kembali.`, mengosongkan indikator enam digit, dan meminta pengguna memasukkan PIN kembali.
* **Panel Simulasi Hasil Transaksi** ditampilkan di bawah keypad untuk menguji variasi hasil transaksi:

  * Checkbox `Simulasikan status Pending`.
  * Checkbox `Simulasikan transaksi Gagal`.
  * Kedua opsi simulasi bersifat saling eksklusif.
* Keterangan PIN demo pada mockup: `123456`.
* Tombol utama **Konfirmasi** berada pada Footer dan memenuhi lebar area action.
* Klik Konfirmasi memvalidasi PIN dan sumber dana, kemudian menampilkan salah satu state hasil: Berhasil, Sedang Diproses, atau Belum Berhasil.



\-----

### **Step 7A: Pembayaran PDAM Berhasil (SUCCESS)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `PDAM` tetap berada di tengah.
* Tombol X tetap berada di sisi kanan.



##### **Content — Receipt / Bukti Pembayaran PDAM:**

* Receipt ditampilkan dalam satu card dengan lebar terbatas dan berada di tengah area Content.
* Receipt menggunakan permukaan putih, border tipis, sudut membulat, dan shadow lembut.
* Bagian atas receipt:

  * Logo full resmi U-LET pada panel putih kecil dengan ukuran proporsional.
  * Caption: `BUKTI PEMBAYARAN PDAM`.
* Indikator status berhasil berupa icon centang di tengah.
* Judul: `Pembayaran PDAM Berhasil`.
* Total pembayaran ditampilkan dengan ukuran besar.
* Tanggal dan waktu transaksi ditampilkan tepat di bawah nominal menggunakan format lokal Indonesia dan WIB.
* Garis pemisah mendatar memisahkan status transaksi dari detail transaksi.
* Bagian Detail Transaksi menampilkan urutan informasi yang sama dengan Ringkasan Transaksi, termasuk Sumber Dana.
* Bagian bawah receipt menampilkan:

  * Ucapan: `Terima kasih telah menggunakan U-LET`.
  * Nomor referensi transaksi dengan format identitas transaksi PDAM yang unik.
* Nomor referensi transaksi tetap menjadi identitas pembayaran pada receipt dan riwayat status transaksi.



##### **Footer Step 7A:**

* Dua tombol ditampilkan dalam satu baris:

  * Tombol utama **Selesai** memenuhi sisa lebar footer.
  * Tombol **Download** berupa tombol icon berbentuk persegi dengan rasio 1:1.
* Tinggi tombol Selesai dan Download harus sama.
* Tombol Download menggunakan icon unduh dan menghasilkan file bukti pembayaran berformat PNG.
* Klik Selesai mengembalikan modal ke tahap Pilih PDAM dengan seluruh data transaksi sebelumnya dikosongkan.



\-----

### **Step 7B: Pembayaran PDAM Sedang Diproses (PENDING)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `PDAM` tetap berada di tengah.
* Tombol X tetap berada di sisi kanan.



##### **Content — Receipt / Status Transaksi:**

* Gunakan card receipt dan urutan detail transaksi yang sama dengan state SUCCESS.
* Indikator status menggunakan icon jam / proses dengan warna status pending.
* Judul: `Transaksi Sedang Diproses`.
* Keterangan: `Menunggu konfirmasi dari penyedia layanan PDAM.`
* Total pembayaran, tanggal/waktu, seluruh detail transaksi, dan nomor referensi tetap ditampilkan.
* Bagian bawah receipt menampilkan status `Status transaksi · Pending` bersama nomor referensi transaksi.
* Nomor referensi harus tetap sama ketika status transaksi diperiksa ulang.



##### **Footer Step 7B:**

* Satu tombol utama memenuhi lebar footer: **Perbarui Status**.
* Klik Perbarui Status memeriksa status transaksi yang sama, bukan membuat transaksi pembayaran baru.
* Setelah transaksi terkonfirmasi berhasil, ubah tampilan ke state SUCCESS dengan total pembayaran, detail, tanggal/waktu, dan nomor referensi yang sama.



\-----

### **Step 7C: Pembayaran PDAM Belum Berhasil (FAILED)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `PDAM` tetap berada di tengah.
* Tombol X tetap berada di sisi kanan.



##### **Content — Receipt / Status Transaksi:**

* Gunakan card receipt dan urutan detail transaksi yang sama dengan state SUCCESS.
* Indikator status menggunakan icon gagal dengan warna status error.
* Judul: `Pembayaran PDAM Belum Berhasil`.
* Total pembayaran menggunakan emphasis warna status gagal.
* Seluruh detail transaksi tetap ditampilkan agar pengguna dapat memeriksa rincian pembayaran.
* Keterangan status menyesuaikan hasil pemrosesan:

  * `Transaksi tidak berhasil diproses. Tidak ada saldo yang terpotong.` apabila sumber dana tidak pernah didebit.
  * `Transaksi gagal diproses. Dana yang sempat terdebit telah dipulihkan melalui rekonsiliasi.` apabila saldo sempat terdebit lalu dikembalikan.
* Bagian bawah receipt menampilkan status `Status transaksi · Gagal` bersama nomor referensi transaksi.



##### **Footer Step 7C:**

* Satu tombol utama memenuhi lebar footer: **Coba Lagi**.
* Klik Coba Lagi mengembalikan pengguna ke tahap Konfirmasi PIN.
* Data pelanggan, rincian tagihan, dan pilihan sumber dana tetap dipertahankan.
* Input PIN dikosongkan dan status percobaan sebelumnya direset sebelum pengguna mengonfirmasi kembali.
* Tombol Download tidak ditampilkan pada status gagal.



\-----

### **Alur Navigasi Air PDAM**

* **Pembayaran berhasil:** Pilih PDAM → Informasi Pelanggan → Rincian Tagihan → Pilih Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → SUCCESS → Selesai / Download.
* **Pembayaran pending:** Pilih PDAM → Informasi Pelanggan → Rincian Tagihan → Pilih Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → PENDING → Perbarui Status → SUCCESS setelah terkonfirmasi.
* **Pembayaran gagal:** Pilih PDAM → Informasi Pelanggan → Rincian Tagihan → Pilih Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → FAILED → Coba Lagi → Konfirmasi PIN.

