# **Wireframe - Isi Ulang Paket Data**

\-----



### **Main Layout (Type: Modal / Overlay di atas Dashboard)**

* Menu Isi Ulang Paket Data dibuka melalui layanan **Paket Data** pada Dashboard.
* Dashboard tetap terlihat sebagai latar belakang modal.
* Seluruh latar Dashboard diberi efek redup dan blur agar fokus utama berada pada panel Isi Paket Data.
* Area latar Dashboard tidak menerima klik atau interaksi selama modal aktif.
* Panel Isi Paket Data ditampilkan di tengah viewport.
* Pada layar mobile, panel menyesuaikan lebar dan tinggi viewport yang tersedia. Gunakan tinggi layar dinamis serta safe area bagian bawah agar footer tidak tertutup area sistem perangkat.
* Struktur panel terdiri dari tiga area:

  * **Header (Type: Stay at Top / Non-Scroll):** tombol Kembali, judul menu, dan tombol X.
  * **Content (Type: Scroll):** isi tahap transaksi yang sedang aktif.
  * **Footer (Type: Stay at Bottom / Non-Scroll):** CTA sesuai tahap transaksi.
* Seluruh proses pembelian paket data berada di dalam modal yang sama. Jangan membuat halaman transaksi terpisah.



\-----

### **Header Isi Paket Data (Type: Stay at Top / Non-Scroll)**

* Header menggunakan tiga area horizontal dengan alignment vertikal konsisten:

  * **Sisi kiri:** tombol `Kembali` dengan icon panah kiri.
  * **Bagian tengah:** judul `Isi Paket Data`, tepat di tengah panel.
  * **Sisi kanan:** tombol `X` dengan icon close.
* Judul harus tetap berada tepat di tengah header, tidak bergeser mengikuti lebar tombol Kembali.
* Tombol Kembali:

  * Tidak ditampilkan pada tahap Detail Isi Paket Data.
  * Ditampilkan pada tahap Pemilihan Sumber Dana, Ringkasan Transaksi, dan Konfirmasi PIN.
  * Tidak ditampilkan pada seluruh state hasil transaksi.
  * Pemilihan Sumber Dana → kembali ke Detail Isi Paket Data.
  * Ringkasan Transaksi → kembali ke Pemilihan Sumber Dana.
  * Konfirmasi PIN → kembali ke Ringkasan Transaksi.
  * Data nomor tujuan, operator, paket, dan sumber dana yang sudah dipilih tetap dipertahankan ketika kembali ke tahap sebelumnya.
  * Input PIN parsial dikosongkan ketika pengguna kembali dari tahap Konfirmasi PIN.
* Tombol X tetap berada di sisi kanan pada seluruh tahap dengan ukuran dan posisi yang konsisten.



\-----

### **Step 1: Detail Isi Paket Data**

##### **Section 1: Nomor Telepon Tujuan (Full Width)**

* Judul section: `Nomor Telepon Tujuan`.
* Tampilkan satu field input di dalam card berpermukaan putih, border tipis, dan radius membulat.
* Label field: `Nomor Telepon`.
* Struktur input:

  * Icon telepon berada di sisi kiri field.
  * Input nomor telepon berada di area tengah.
  * Tombol `Nomor Saya` berada di sisi kanan, masih dalam satu area kontrol input.
  * Placeholder: `+62 812 xxxx xxxx`.
  * Gunakan input bertipe telepon dengan numeric keypad pada perangkat mobile.
  * State awal input harus **kosong**. Jangan mengisi nomor akun secara otomatis saat modal pertama kali dibuka.
  * Tombol `Nomor Saya` tetap terlihat ketika input kosong. Klik tombol mengisi nomor telepon pengguna yang tersimpan pada profil.
* Format nomor yang diterima:

  * Nomor lokal: `08xxxxxxxxxx`.
  * Nomor internasional: `+62xxxxxxxxxx`.
  * Nomor dengan awalan: `62xxxxxxxxxx`.
  * Nomor dengan awalan: `0062xxxxxxxxxx`.
* Normalisasi nomor:

  * Hilangkan spasi, tanda `+`, tanda hubung, dan karakter non-digit sebelum validasi.
  * Ubah awalan `+62`, `62`, atau `0062` menjadi awalan lokal `0`.
  * Apabila nomor dimasukkan mulai dari `8`, tambahkan `0` di depannya.
  * Nomor valid setelah normalisasi memiliki 10–13 digit dan diawali `08`.
  * Ketika input kehilangan fokus, tampilkan nomor dalam format internasional `+62` dengan pemisah digit yang mudah dibaca.
* Status deteksi operator ditampilkan tepat di bawah field nomor telepon dalam satu panel ringkas. Panel memuat icon/logo provider di sisi kiri, nama dan status di bagian tengah, serta indikator verifikasi pada sisi kanan jika operator berhasil dikenali.

##### **Status Deteksi Operator**

**Kondisi awal — Nomor kosong:**

* Gunakan icon SIM / telepon generik.
* Judul: `Operator akan terdeteksi otomatis`.
* Keterangan: `Masukkan nomor telepon tujuan`.
* Gunakan warna netral dan latar lembut.

**Nomor belum valid:**

* Ditampilkan ketika pengguna sudah mengisi nomor tetapi format atau panjang digit belum memenuhi ketentuan.
* Judul: `Nomor belum valid`.
* Keterangan: `Periksa kembali nomor telepon`.
* Gunakan warna status error.

**Operator tidak didukung:**

* Ditampilkan ketika nomor memenuhi panjang dan format yang valid, tetapi prefix tidak cocok dengan provider yang tersedia.
* Judul: `Operator tidak didukung`.
* Keterangan: `Nomor ini belum dapat dikenali`.
* Gunakan warna status error.

**Operator terdeteksi:**

* Tampilkan logo provider pada tile operator.
* Tampilkan nama operator dan keterangan `Operator terdeteksi`.
* Tampilkan icon centang dan label `Terverifikasi` pada sisi kanan.
* Deteksi dilakukan berdasarkan empat digit pertama dari nomor lokal yang sudah dinormalisasi.
* Provider dan prefix yang dikenali:

|Operator|Prefix yang dikenali|
|-|-|
|Telkomsel|`0811`, `0812`, `0813`, `0821`, `0822`, `0823`, `0851`, `0852`, `0853`|
|XL|`0817`, `0818`, `0819`, `0859`, `0877`, `0878`|
|AXIS|`0831`, `0832`, `0833`, `0838`|
|Indosat|`0814`, `0815`, `0816`, `0855`, `0856`, `0857`, `0858`|
|Tri|`0895`, `0896`, `0897`, `0898`, `0899`|
|Smartfren|`0881`, `0889`|

* Status operator berubah otomatis mengikuti nomor telepon yang sedang dimasukkan.
* Jika operator berubah setelah pengguna memilih paket, hapus pilihan paket sebelumnya dan perbarui katalog sesuai operator yang baru dikenali.



##### **Section 2: Pilih Paket Data (Full Width)**

* Judul section: `Pilih Paket Data`.
* Section berada di bawah card Nomor Telepon Tujuan dengan jarak vertikal yang konsisten.
* Jika operator sudah terdeteksi, tampilkan nama operator dalam chip kecil di sisi kanan judul section.
* Sebelum operator berhasil dikenali, jangan tampilkan katalog paket. Tampilkan empty state dalam panel dengan border putus-putus:

  * Nomor kosong atau belum valid: `Masukkan nomor telepon untuk melihat paket data yang tersedia.`
  * Nomor valid tetapi operator tidak didukung: `Operator nomor tujuan belum didukung.`
* Setelah operator dikenali, tampilkan enam card paket data.
* Susunan card:

  * Desktop dan tablet lebar: dua kolom dengan lebar yang sama.
  * Mobile: satu kolom.
* Setiap card paket menampilkan:

  * Chip jenis paket pada bagian atas: `INTERNET` atau `COMBO`.
  * Nama paket.
  * Kuota sebagai informasi utama dengan ukuran teks paling menonjol.
  * Rincian kuota atau fasilitas di bawah kuota.
  * Masa berlaku di bagian bawah dengan icon jam.
  * Harga paket di bagian bawah sebagai nominal Rupiah.
* Data katalog awal:

|Jenis|Nama Paket|Kuota|Rincian|Masa Berlaku|Harga|
|-|-|-:|-|-|-:|
|INTERNET|Paket Harian|2 GB|Kuota utama · 24 jam|1 hari|Rp10.000|
|INTERNET|Paket Mingguan|5 GB|Kuota utama · 24 jam|7 hari|Rp22.000|
|INTERNET|Paket Bulanan Lite|10 GB|Kuota utama · 24 jam|30 hari|Rp35.000|
|INTERNET|Paket Bulanan Plus|20 GB|Kuota utama · 24 jam|30 hari|Rp55.000|
|INTERNET|Paket Bulanan Max|35 GB|Kuota utama · 24 jam|30 hari|Rp75.000|
|COMBO|Paket Combo|15 GB|Kuota utama + 50 menit telepon|30 hari|Rp65.000|

* Semua card paket menggunakan tinggi dan struktur informasi yang konsisten.
* Card yang belum dipilih menggunakan border netral dan latar putih.
* Card yang dipilih menggunakan border hijau, latar hijau sangat lembut, serta icon centang pada pojok kanan atas.
* Hanya satu paket dapat dipilih dalam satu transaksi. Memilih card lain menggantikan pilihan sebelumnya.
* Hover menampilkan perubahan border, shadow lembut, dan sedikit gerakan naik. Pressed menampilkan efek scale singkat.
* Ketika nomor tujuan berubah tetapi operator tetap sama, pertahankan pilihan paket yang masih tersedia. Jika operator berubah atau nomor tidak lagi valid, kosongkan pilihan paket.



##### **Footer Step 1**

* Satu tombol utama `Lanjutkan` memenuhi lebar area action.
* Tombol aktif hanya ketika:

  * Nomor telepon valid.
  * Operator berhasil dikenali.
  * Satu paket data sudah dipilih.
* Klik Lanjutkan menyimpan nomor telepon, operator, dan paket terpilih, kemudian membuka tahap Pemilihan Sumber Dana.



##### **Validasi Detail Isi Paket Data**

* Nomor telepon wajib diisi dan memenuhi format serta panjang digit yang ditentukan.
* Operator wajib termasuk dalam daftar provider yang didukung.
* Paket data wajib dipilih.
* Jika nomor berubah, jalankan kembali validasi dan deteksi operator secara otomatis.
* Jika validasi gagal, tampilkan pesan ringkas pada area input atau section terkait. Pertahankan input yang masih valid dan jangan menampilkan katalog paket untuk nomor yang belum memenuhi ketentuan.



\-----

### **Step 2: Pemilihan Sumber Dana**

##### **Content — Pilih Sumber Dana (Single Source)**

* Judul section: `Pilih Sumber Dana`.
* Tampilkan card Total Pembayaran di bawah judul section:

  * Label: `Total Pembayaran`.
  * Nilai total pembayaran ditampilkan sebagai nominal Rupiah dengan ukuran besar.
  * Gunakan latar hijau sekunder `#009339` dengan teks putih.
* Di bawah card Total Pembayaran, tampilkan daftar sumber dana secara vertikal dalam bentuk row card.
* Sumber dana yang tersedia:

  * U-LET.
  * GoPay.
  * OVO.
  * DANA.
  * ShopeePay.
* Setiap row sumber dana menampilkan:

  * Logo provider pada tile persegi rasio 1:1.
  * Nama penyedia.
  * Saldo tersedia pada sisi kanan sebelum radio pilihan.
  * Radio / lingkaran pilihan di sisi paling kanan.
* Logo menggunakan gambar provider yang proporsional, `object-fit: contain`, tanpa terpotong atau terdistorsi. Gunakan logo icon U-LET untuk sumber dana U-LET.
* Hanya satu sumber dana yang dapat dipilih untuk membayar seluruh transaksi.
* Sumber dana terpilih harus memiliki saldo yang sama dengan atau lebih besar daripada Total Pembayaran.
* Jika saldo tidak mencukupi:

  * Tampilkan row dengan emphasis lebih rendah.
  * Tampilkan saldo sebagai informasi.
  * Nonaktifkan pilihan radio pada row tersebut.
* State row sumber dana:

  * Default: belum ada row dipilih.
  * Selected: border hijau, latar hijau sangat lembut, dan radio terisi hijau dengan titik putih di tengah.
  * Hover: border dan shadow berubah secara halus tanpa mengubah status pilihan.
* Tidak ada Multi-Payment, pembagian nominal, input alokasi, atau tombol Bagi Rata pada menu ini.
* Pilihan sumber dana dipertahankan ketika pengguna kembali dari Ringkasan Transaksi.



##### **Footer Step 2**

* Dua tombol disusun sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Lanjutkan`.
* Tombol Lanjutkan aktif setelah satu sumber dana dipilih dan saldo sumber tersebut mencukupi Total Pembayaran.
* Klik Lanjutkan membuka tahap Ringkasan Transaksi.



\-----

### **Step 3: Ringkasan Transaksi**

##### **Content**

* Judul section: `Ringkasan Transaksi`.
* Card ringkasan nominal:

  * Label: `Total Pembayaran`.
  * Nominal total pembayaran ditampilkan dengan ukuran besar.
  * Tanggal dan waktu transaksi ditampilkan tepat di bawah nominal menggunakan format lokal Indonesia.
* Card detail transaksi menggunakan susunan satu kolom dengan label di sisi kiri dan nilai di sisi kanan.
* Urutan informasi wajib:

  1. **Jenis Transaksi:** `Isi Ulang Paket Data`.
  2. **Operator:** nama operator yang terdeteksi.
  3. **Nomor Tujuan:** nomor telepon yang sudah diformat.
  4. **Kategori Transaksi:** `Tagihan`.
  5. **Nama Paket:** nama paket yang dipilih.
  6. **Rincian Paket:** rincian kuota atau fasilitas.
  7. **Kuota:** besaran kuota paket.
  8. **Masa Berlaku:** masa berlaku paket.
  9. **Harga Paket:** harga dasar paket data.
  10. **Biaya Admin:** biaya administrasi.
  11. **Total Pembayaran:** hasil penjumlahan Harga Paket dan Biaya Admin.
  12. **Sumber Dana:** satu sumber dana yang dipilih.
* Nilai awal Biaya Admin pada prototype adalah `Rp0`. Struktur perhitungan tetap memisahkan Harga Paket, Biaya Admin, dan Total Pembayaran agar nilai biaya dapat diperbarui apabila diperlukan.
* Total Pembayaran = Harga Paket + Biaya Admin.
* Baris Total Pembayaran menggunakan teks hijau dengan bobot font lebih tegas.
* Latar highlight pada baris Total Pembayaran harus membentang sepanjang satu baris penuh hingga kedua sisi dalam card. Highlight boleh melebar keluar dari padding internal card sehingga seluruh baris terlihat menjadi satu bidang yang utuh.
* Baris Sumber Dana berada setelah baris Total Pembayaran dan hanya menampilkan nama penyedia terpilih.
* Gunakan garis pemisah yang halus antarbaris. Pastikan nomor telepon, nama paket, dan nilai lain yang panjang dapat melakukan wrapping tanpa memperlebar card atau menyebabkan horizontal overflow.



##### **Footer Step 3**

* Dua tombol disusun sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Konfirmasi Pembayaran`.
* Klik Konfirmasi Pembayaran membuka tahap Konfirmasi PIN.



\-----

### **Step 4: Konfirmasi PIN**

##### **Content**

* Seluruh konten PIN berada dalam satu kolom dan dipusatkan secara horizontal.
* Tampilkan icon gembok di bagian atas.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui pembelian paket data sebesar {{total pembayaran}}.`
* Indikator PIN terdiri dari enam titik horizontal.

  * Satu titik berubah menjadi terisi setiap kali satu digit dimasukkan.
  * Digit PIN tidak pernah ditampilkan sebagai teks.
* Counter jumlah digit ditampilkan di bawah indikator, contoh `3/6 digit`.
* Numeric keypad ditampilkan dalam grid tiga kolom:

  * Baris 1: `1`, `2`, `3`.
  * Baris 2: `4`, `5`, `6`.
  * Baris 3: `7`, `8`, `9`.
  * Baris 4: `C`, `0`, `⌫`.
* Tombol `C` menghapus seluruh digit PIN. Tombol `⌫` menghapus satu digit terakhir.
* Tombol keypad menggunakan bentuk card kecil dengan radius membulat dan border halus. Berikan state hover, focus, serta pressed yang konsisten.
* Sediakan kontrol simulasi pada area bawah keypad:

  * Checkbox `Simulasikan status Pending`.
  * Checkbox `Simulasikan transaksi Gagal`.
  * Ketika simulasi Gagal dipilih, tampilkan checkbox tambahan `Simulasikan saldo sempat terdebit`.
  * Simulasi Pending dan Gagal saling eksklusif.
* Keterangan PIN demo: `123456`.
* Jika PIN tidak sesuai, tampilkan pesan validasi singkat, kosongkan enam indikator, dan minta pengguna memasukkan PIN kembali.



##### **Footer Step 4**

* Dua tombol disusun sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Konfirmasi`.
* Tombol Konfirmasi aktif setelah enam digit PIN dimasukkan.
* Setelah PIN valid, tampilkan salah satu state hasil transaksi: SUCCESS, PENDING, atau FAILED.



\-----

### **Step 5A: Pembelian Paket Data Berhasil (SUCCESS)**

##### **Content — Receipt / Bukti Isi Ulang Paket Data**

* Tampilkan satu card receipt dengan lebar terbatas dan posisi di tengah area Content.
* Receipt menggunakan permukaan putih, border tipis, sudut membulat, dan shadow lembut.
* Bagian atas receipt:

  * Logo full resmi U-LET pada panel putih kecil dengan ukuran proporsional.
  * Caption: `BUKTI ISI ULANG PAKET DATA`.
* Indikator status berhasil berupa icon centang.
* Judul: `Pembelian Paket Data Berhasil`.
* Total Pembayaran ditampilkan dengan ukuran besar dan warna hijau.
* Tanggal dan waktu transaksi ditampilkan tepat di bawah nominal menggunakan format lokal Indonesia.
* Tampilkan keterangan: `Paket data berhasil dikirim ke nomor tujuan.`
* Garis pemisah mendatar memisahkan area status dan detail transaksi.
* Detail transaksi menggunakan urutan dan nilai yang sama dengan Ringkasan Transaksi:

  * Jenis Transaksi.
  * Operator.
  * Nomor Tujuan.
  * Kategori Transaksi.
  * Nama Paket.
  * Rincian Paket.
  * Kuota.
  * Masa Berlaku.
  * Harga Paket.
  * Biaya Admin.
  * Total Pembayaran.
  * Sumber Dana.
* Bagian bawah receipt menampilkan:

  * Ucapan `Terima kasih telah menggunakan U-LET`.
  * Nomor referensi transaksi unik.



##### **Footer Step 5A**

* Dua tombol ditampilkan dalam satu baris:

  * Tombol utama `Selesai` memenuhi sisa lebar footer.
  * Tombol `Download` berupa tombol icon persegi dengan rasio 1:1.
* Tinggi tombol Selesai dan Download harus sama.
* Tombol Download menggunakan icon unduh dan menghasilkan file bukti transaksi berformat PNG.
* Tombol Selesai mengembalikan modal ke Detail Isi Paket Data dan mengosongkan seluruh data transaksi, termasuk nomor telepon, pilihan paket, sumber dana, PIN, serta status simulasi.



\-----

### **Step 5B: Transaksi Sedang Diproses (PENDING)**

##### **Content — Receipt / Status Transaksi**

* Gunakan struktur receipt yang sama dengan state SUCCESS.
* Indikator status menggunakan icon jam / proses dengan warna status kuning atau amber yang lembut.
* Judul: `Transaksi Sedang Diproses`.
* Tampilkan keterangan: `Menunggu konfirmasi dari operator. Perbarui status untuk memeriksa hasil transaksi.`
* Total Pembayaran, tanggal dan waktu, seluruh detail transaksi, serta nomor referensi tetap ditampilkan.
* Bagian bawah receipt menampilkan status `Pending` dan nomor referensi transaksi.
* Nomor referensi tidak berubah ketika status diperiksa ulang.



##### **Footer Step 5B**

* Satu tombol utama `Perbarui Status` memenuhi lebar footer.
* Klik Perbarui Status memeriksa transaksi yang sama berdasarkan nomor referensi yang sudah terbentuk. Jangan membuat transaksi pembelian atau nomor referensi baru.
* Jika transaksi dikonfirmasi berhasil, ubah tampilan menjadi state SUCCESS dengan detail transaksi dan nomor referensi yang sama.
* Tidak menampilkan tombol Download pada state Pending.



\-----

### **Step 5C: Pembelian Paket Data Belum Berhasil (FAILED)**

##### **Content — Receipt / Status Transaksi**

* Gunakan card receipt dan urutan rincian yang sama dengan state SUCCESS.
* Indikator status menggunakan icon gagal dengan warna merah.
* Judul: `Pembelian Paket Data Belum Berhasil`.
* Total Pembayaran diberi penekanan warna status gagal.
* Seluruh detail transaksi tetap ditampilkan agar pengguna dapat memeriksa rincian pembelian.
* Keterangan status disesuaikan dengan hasil pendebitan:

  * `Saldo tidak terpotong.` apabila sumber dana tidak pernah didebit.
  * `Dana telah dikembalikan ke sumber dana.` apabila saldo sempat terdebit lalu dikembalikan melalui proses refund.
* Bagian bawah receipt menampilkan status gagal dan nomor referensi transaksi.



##### **Footer Step 5C**

* Satu tombol utama `Coba Lagi` memenuhi lebar footer.
* Tombol Download tidak ditampilkan pada state FAILED.
* Klik Coba Lagi mengembalikan pengguna ke Detail Isi Paket Data.
* Nomor telepon tetap dipertahankan agar pengguna tidak perlu memasukkannya kembali.
* Pilihan paket, sumber dana, PIN, status transaksi, dan kontrol simulasi dikosongkan.



\-----

### **Catatan Interaksi dan State**

* **Nomor Telepon:** input awal kosong. Tombol Nomor Saya mengisi nomor telepon akun yang tersimpan pada profil. Pengguna tetap dapat mengganti nomor secara manual.
* **Deteksi Operator:** jalankan validasi dan deteksi berdasarkan prefix secara otomatis ketika nilai nomor berubah. Operator yang terdeteksi menentukan ketersediaan katalog paket.
* **Pergantian Operator:** jika nomor berubah ke operator berbeda, hapus paket yang sedang dipilih sebelum memperbarui katalog.
* **Pemilihan Paket:** hanya satu card paket yang dapat aktif dalam satu transaksi. Harga, nama, rincian kuota, dan masa berlaku yang dipilih harus selalu sinkron pada Ringkasan Transaksi dan Receipt.
* **Sumber Dana:** hanya satu sumber dana yang dapat digunakan. Total pembayaran dibebankan seluruhnya pada sumber terpilih. Sumber dengan saldo kurang dari total pembayaran tidak dapat dipilih.
* **Navigasi Kembali:** data pada tahap sebelumnya dipertahankan. PIN parsial dihapus saat kembali dari layar PIN.
* **PIN:** enam digit wajib dimasukkan sebelum konfirmasi. PIN yang salah mengosongkan indikator dan menampilkan validasi.
* **SUCCESS:** saldo sumber dana berkurang sesuai Total Pembayaran dan receipt menyediakan unduhan PNG.
* **PENDING:** transaksi tetap menggunakan nomor referensi yang sama. Pemeriksaan status tidak boleh memicu pembelian kedua.
* **FAILED:** transaksi dibatalkan. Jika saldo sempat terdebit, tampilkan status pengembalian dana setelah proses rekonsiliasi.
* **Coba Lagi:** mempertahankan nomor telepon, tetapi menghapus pilihan paket dan sumber dana agar pengguna memilih ulang.
* **Selesai:** mengembalikan modal ke state awal dengan seluruh field dan pilihan dikosongkan.
* Seluruh nominal menggunakan format Rupiah lokal Indonesia tanpa pecahan desimal. Tanggal dan waktu menggunakan format lokal Indonesia.

