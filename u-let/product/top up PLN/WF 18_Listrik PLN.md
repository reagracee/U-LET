# **Wireframe - Listrik PLN**

\-----



### **Main Layout (Type: Modal / Overlay di atas Dashboard)**

* Menu Listrik PLN dibuka dari shortcut **Listrik PLN** pada Section Layanan U-LET di Dashboard.
* Dashboard tetap menjadi background selama seluruh proses pembayaran. Seluruh background Dashboard diberi efek redup dan blur.
* Modal berada di tengah viewport pada desktop.
* Tinggi modal menyesuaikan panjang konten pada setiap tahap. Hindari ruang kosong berlebihan di bawah konten. Apabila isi tahap melebihi tinggi maksimum modal, hanya area Content yang melakukan scroll vertikal.
* Pada layar mobile, modal memenuhi lebar viewport dan menyesuaikan tinggi layar.
* Struktur modal terdiri dari tiga area:

  * **Header (Stay at Top / Non-Scroll):** tombol Kembali, judul menu, dan tombol X.
  * **Content (Scroll):** konten tahap transaksi yang sedang aktif.
  * **Footer (Stay at Bottom / Non-Scroll):** satu CTA utama untuk setiap tahap, kecuali tahap berhasil yang memiliki CTA Selesai dan Download.
* Seluruh proses Listrik PLN, mulai dari pemilihan layanan hingga receipt, tetap berlangsung di dalam modal. Tidak membuat halaman transaksi terpisah.



\-----

### **Header Listrik PLN (Type: Stay at Top / Non-Scroll)**

* Header menggunakan tiga area horizontal dengan alignment vertikal konsisten.
* **Sisi kiri:**

  * Tombol **Kembali** dengan icon panah kiri.
  * Ditampilkan setelah pengguna meninggalkan tahap Pilih Layanan PLN, kecuali pada seluruh hasil transaksi.
  * Pada tahap Pilih Layanan PLN dan seluruh hasil transaksi, gunakan spacer dengan lebar yang sama agar judul tetap tepat di tengah.
* **Bagian tengah:**

  * Judul menu: `Top Up PLN`.
  * Judul selalu berada tepat di tengah header, tidak bergeser mengikuti lebar tombol Kembali.
* **Sisi kanan:**

  * Tombol **X** dengan icon close.
  * Posisi dan ukuran tombol konsisten pada seluruh tahap.
* Perilaku tombol Kembali:

  * Informasi Pelanggan / Nomor Registrasi → kembali ke Pilih Layanan PLN.
  * Pilih Nominal Token → kembali ke Informasi Pelanggan Prabayar.
  * Rincian Tagihan Pascabayar → kembali ke Informasi Pelanggan Pascabayar.
  * Rincian Tagihan Non-Taglis → kembali ke Informasi Pelanggan Non-Taglis.
  * Pilih Sumber Dana → kembali ke tahap rincian sesuai layanan yang dipilih.
  * Ringkasan Transaksi → kembali ke Pilih Sumber Dana.
  * Konfirmasi PIN → kembali ke Ringkasan Transaksi.
* Data input dan pilihan pada tahap sebelumnya tetap tersimpan ketika pengguna kembali ke tahap tersebut. Saat kembali dari Konfirmasi PIN, kosongkan input PIN dan pesan error PIN.



\-----

### **Step 1: Pilih Layanan PLN**

##### **Header:**

* Judul: `Top Up PLN`.
* Tombol Kembali tidak ditampilkan.
* Tombol X tetap ditampilkan.

##### **Content — Pilihan Layanan (Three Cards):**

* Judul section: `Pilih Layanan PLN`.
* Tambahkan aksen icon petir di sisi kanan judul section.
* Tampilkan tiga card layanan.
* Konten utama setiap card dipusatkan secara horizontal dan vertikal. Gunakan komposisi icon, label kategori, nama layanan, dan deskripsi.

**Card 1: Prabayar**

* Kicker: `TOKEN LISTRIK`.
* Icon: petir (*bolt*) dalam tile persegi dengan sudut membulat.
* Nama layanan: `Prabayar`.
* Deskripsi: `Beli Stroom Token untuk mengisi meter prabayar.`
* Arah visual: aksen hijau muda.

**Card 2: Pascabayar**

* Kicker: `TAGIHAN BULANAN`.
* Icon: dokumen / file dalam tile persegi dengan sudut membulat.
* Nama layanan: `Pascabayar`.
* Deskripsi: `Cek rincian pemakaian dan bayar tagihan listrik.`
* Arah visual: aksen biru-teal.

**Card 3: Non-Taglis**

* Kicker: `LAYANAN PLN`.
* Icon: meter listrik dalam tile persegi dengan sudut membulat.
* Nama layanan: `Non-Taglis`.
* Deskripsi: `Bayar penyambungan, perubahan daya, dan layanan lain.`
* Arah visual: aksen teal-hijau.

**Style Card Layanan:**

* Gunakan permukaan bergradasi sangat lembut dengan variasi warna sesuai jenis layanan.
* Letakkan pola lingkaran outline berukuran besar di area kanan atas card sebagai dekorasi latar. Tambahkan titik aksen kecil pada area kiri bawah.
* Icon utama dibuat dominan di dalam tile dengan warna latar yang senada dengan kategori layanan.
* State hover: border lebih tegas, shadow bertambah lembut, dan card bergerak sedikit ke atas.
* State pressed: card mengecil sesaat.
* State selected: gunakan border hijau dan penanda centang kecil pada pojok kanan atas.
* Jaga dekorasi tetap berada di belakang konten dan tidak mengganggu keterbacaan.

##### **Info Note:**

* Tampilkan satu bar informasi di bawah ketiga card.
* Icon: gembok.
* Teks: `Pembayaran diproses dengan konfirmasi dan PIN U-LET.`
* Tambahkan aksen dekoratif kecil di sisi kanan.

##### **Footer:**

* Tidak ada tombol tindakan pada tahap ini.
* Klik salah satu card langsung membuka tahap input yang sesuai:

  * Prabayar → Informasi Pelanggan Prabayar.
  * Pascabayar → Informasi Pelanggan Pascabayar.
  * Non-Taglis → Informasi Pelanggan Non-Taglis.
* Pemilihan layanan mengosongkan data transaksi dari pilihan sebelumnya sebelum memulai cabang layanan baru.



\-----

### **Step 2A: Informasi Pelanggan Prabayar**

##### **Header:**

* Tombol Kembali (kembali ke Pilih Layanan PLN).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Informasi Pelanggan`.
* Tampilkan satu card form full width dengan permukaan putih, border tipis, dan sudut membulat.
* Di dalam card, tampilkan satu field input:

  * Label: `IDPEL atau Nomor Meter`.
  * Placeholder: `IDPEL 12 digit atau Nomor Meter 11 digit`.
  * Input menerima angka saja.
  * Gunakan keyboard numerik pada perangkat mobile.
  * Maksimal 12 digit.
  * Nilai awal kosong.
* Validasi nomor:

  * IDPEL harus terdiri dari 12 digit.
  * Nomor Meter harus terdiri dari 11 digit.
  * Nomor harus cocok dengan data pelanggan yang tersedia pada prototype.
  * Input yang tidak dikenali menampilkan error tepat di bawah field: `Nomor pelanggan tidak dikenali. Periksa kembali nomor yang dimasukkan.`
  * Apabila panjang IDPEL tidak sesuai, tampilkan pesan validasi yang menjelaskan bahwa IDPEL harus terdiri dari 12 digit.
* Jangan menampilkan kartu preview Data Pelanggan pada tahap input ini.



##### **Footer:**

* Satu tombol utama full width: `Lanjutkan`.
* Tombol aktif setelah nomor pelanggan valid dan ditemukan pada data pelanggan.
* Klik Lanjutkan membuka **Step 3A: Pilih Nominal Token**.



\-----

### **Step 2B: Informasi Pelanggan Pascabayar**

##### **Header:**

* Tombol Kembali (kembali ke Pilih Layanan PLN).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Informasi Pelanggan`.
* Tampilkan satu card form full width dengan permukaan putih, border tipis, dan sudut membulat.
* Di dalam card, tampilkan satu field input:

  * Label: `IDPEL`.
  * Placeholder: `Masukkan 12 digit IDPEL`.
  * Input menerima angka saja dan menggunakan keyboard numerik pada perangkat mobile.
  * Panjang IDPEL tepat 12 digit.
  * Nilai awal kosong.
* Validasi IDPEL menggunakan data pelanggan yang tersedia pada prototype.
* Tampilkan pesan error tepat di bawah field ketika IDPEL tidak valid atau tidak ditemukan: `Nomor pelanggan tidak dikenali. Periksa kembali nomor yang dimasukkan.`
* Jangan menampilkan kartu preview Data Pelanggan pada tahap input ini.



##### **Footer:**

* Satu tombol utama full width: `Lanjutkan`.
* Tombol aktif setelah IDPEL valid dan data pelanggan ditemukan.
* Klik Lanjutkan membuka **Step 3B: Rincian Tagihan Pascabayar**.



\-----

### **Step 2C: Informasi Pelanggan Non-Taglis**

##### **Header:**

* Tombol Kembali (kembali ke Pilih Layanan PLN).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Informasi Pelanggan`.
* Tampilkan card form full width dengan satu field input:

  * Label: `Nomor Registrasi`.
  * Placeholder: `Masukkan nomor registrasi`.
  * Nilai awal kosong.
  * Terima karakter huruf, angka, dan tanda hubung (`-`).
  * Ubah huruf menjadi uppercase secara otomatis.
  * Panjang maksimum 32 karakter.
* Jika nomor registrasi tidak ditemukan, tampilkan error tepat di bawah input: `Nomor registrasi tidak dikenali. Periksa kembali nomor yang dimasukkan.`
* **Jangan tampilkan kartu preview Data Pelanggan pada tahap ini.**
* Di bawah card input, tampilkan card terpisah berjudul `Contoh Nomor Registrasi`.
* Card contoh tidak digabungkan dengan card input.
* Daftar contoh menggunakan dua kolom pada desktop dan satu kolom pada mobile. Setiap item menampilkan nama layanan di sisi kiri dan nomor registrasi di sisi kanan.

**Daftar Contoh Nomor Registrasi:**

|Jenis Layanan|Nomor Registrasi|
|-|-|
|Perubahan Daya|`NT-PLN-2026-001`|
|Penyambungan Baru|`NT-PLN-2026-002`|
|Migrasi Layanan|`NT-PLN-2026-003`|
|Penerangan Sementara|`NT-PLN-2026-004`|
|Perubahan Nama|`NT-PLN-2026-005`|
|Penyelesaian P2TL|`NT-PLN-2026-006`|



##### **Footer:**

* Satu tombol utama full width: `Lanjutkan`.
* Tombol aktif setelah nomor registrasi ditemukan.
* Klik Lanjutkan membuka **Step 3C: Rincian Tagihan Non-Taglis**.



\-----

### **Komponen Bersama: Preview Data Pelanggan**

* Komponen ini hanya ditampilkan pada:

  * Step 3A — Pilih Nominal Token.
  * Step 3B — Rincian Tagihan Pascabayar.
  * Step 3C — Rincian Tagihan Non-Taglis.
* Jangan tampilkan komponen ini pada Step 2A, Step 2B, atau Step 2C.
* Card memenuhi lebar Content dan berada tepat di bawah judul section.
* Judul card: `Data pelanggan`, rata kiri dan berada pada tepi kiri area konten card.
* Gunakan latar bergradasi hijau sangat lembut dengan border hijau tipis, shadow halus, dan ornamen lingkaran outline transparan di sudut kanan atas. Tambahkan titik dekoratif kecil di area kanan.
* Susunan bagian data di bawah judul:

  * Kolom kiri: tile icon pengguna besar, berbentuk persegi dengan sudut membulat. Ukuran tile menyesuaikan tinggi area konten card yang tersisa setelah judul.
  * Kolom kanan: informasi identitas pelanggan.
* Di sisi kanan icon:

  * Baris pertama menampilkan **Nama Pelanggan** sebagai informasi utama.
  * Tag **Golongan Tarif** diletakkan di sebelah kanan nama pelanggan pada baris yang sama. Bentuk tag pill / rounded dengan latar putih transparan dan border hijau muda.
  * Di bawah baris nama, tampilkan detail identitas dalam area indent: `IDPEL` dan `Nomor Meter`.
  * Detail menggunakan dua baris, masing-masing terdiri dari label di sisi kiri dan nilai di sisi kanan. Tambahkan garis vertikal tipis sebagai penanda indent.
* Jangan menampilkan icon ceklis atau badge verifikasi pada card ini.
* Pastikan nama panjang, tag tarif, IDPEL, dan Nomor Meter dapat membungkus baris tanpa keluar dari card.



\-----

### **Step 3A: Pilih Nominal Token (Prabayar)**

##### **Header:**

* Tombol Kembali (kembali ke Informasi Pelanggan Prabayar).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Pilih Nominal Token`.
* Tampilkan komponen Preview Data Pelanggan di bawah judul.
* Di bawah preview, tampilkan grid pilihan nominal token.
* Tampilkan enam card nominal dalam susunan:

  * Desktop: tiga kolom.
  * Tablet / mobile: dua kolom.
* Setiap card nominal menampilkan:

  * Icon petir dalam tile icon kecil.
  * Nominal token sebagai teks utama.
  * Perkiraan energi dengan format `± {{jumlah kWh}}` di bawah nominal.
  * Icon centang kecil pada pojok kanan atas ketika card dipilih.
* Nominal yang tersedia:

|Nominal Token|Informasi Energi|
|-:|-|
|Rp20.000|Perkiraan kWh berdasarkan golongan tarif pelanggan|
|Rp50.000|Perkiraan kWh berdasarkan golongan tarif pelanggan|
|Rp100.000|Perkiraan kWh berdasarkan golongan tarif pelanggan|
|Rp200.000|Perkiraan kWh berdasarkan golongan tarif pelanggan|
|Rp500.000|Perkiraan kWh berdasarkan golongan tarif pelanggan|
|Rp1.000.000|Perkiraan kWh berdasarkan golongan tarif pelanggan|

* Perkiraan kWh dihitung berdasarkan nominal token dan golongan tarif pelanggan. Perhitungan memperhitungkan PPJ 3%, PPN jika berlaku, dan komponen biaya yang relevan.
* Card yang belum dipilih menggunakan latar putih dan border netral.
* Card terpilih menggunakan border hijau, latar hijau sangat lembut, dan penanda centang pada pojok kanan atas.
* Klik card memilih satu nominal. Hanya satu nominal token yang dapat aktif dalam satu transaksi.
* Hover memberi perubahan border dan shadow lembut serta sedikit gerakan naik. Pressed memberi efek scale singkat.



##### **Footer:**

* Satu tombol utama full width: `Lanjutkan`.
* Tombol aktif setelah satu nominal token dipilih.
* Klik Lanjutkan membuka **Step 4: Pilih Sumber Dana**.



\-----

### **Step 3B: Rincian Tagihan Pascabayar**

##### **Header:**

* Tombol Kembali (kembali ke Informasi Pelanggan Pascabayar).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Rincian Tagihan`.
* Tampilkan Preview Data Pelanggan di bawah judul.
* Di bawah preview, tampilkan satu card rincian tagihan full width.
* Bagian header card rincian tagihan:

  * Label kecil uppercase: `PERIODE TAGIHAN`.
  * Periode tagihan, contoh: `November 2026`.
  * Badge status di sisi kanan: `Belum Lunas`.
* Rincian ditampilkan sebagai baris label dan nilai dengan garis pemisah tipis:

  * `Nama Pelanggan`.
  * `IDPEL`.
  * `Golongan Tarif`.
  * `Pemakaian Listrik` dalam kWh.
  * `PTL (Tagihan Listrik)`.
  * `PPJ / PBJT-TL (3%)`.
  * `PPN (11%)`.
* Bagian bawah card menggunakan area total yang diberi penekanan visual:

  * Label: `Total Tagihan PLN`.
  * Nilai total tagihan menggunakan ukuran lebih besar dan bobot tebal.
* Nilai PPN dapat bernilai nol pada golongan daya yang tidak dikenai PPN. Tetap pertahankan urutan informasi tagihan.



##### **Footer:**

* Satu tombol utama full width: `Lanjutkan`.
* Klik Lanjutkan membuka **Step 4: Pilih Sumber Dana**.



\-----

### **Step 3C: Rincian Tagihan Non-Taglis**

##### **Header:**

* Tombol Kembali (kembali ke Informasi Pelanggan Non-Taglis).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Rincian Tagihan`.
* Tampilkan Preview Data Pelanggan di bawah judul.
* Di bawah preview, tampilkan satu card rincian biaya layanan full width.
* Bagian header card:

  * Label kecil uppercase: `NOMOR REGISTRASI`.
  * Nomor registrasi terpilih.
  * Badge status di sisi kanan: `Belum Dibayar`.
* Rincian ditampilkan sebagai baris label dan nilai:

  * `Jenis Layanan`.
  * `Rincian Layanan`.
  * `Detail Registrasi`.
* Untuk nilai yang panjang, gunakan perataan kanan dan wrapping agar seluruh isi terbaca tanpa memperlebar card.
* Bagian bawah card menampilkan total biaya dengan penekanan visual:

  * Label: `Biaya Layanan PLN`.
  * Nilai biaya menggunakan ukuran lebih besar dan bobot tebal.



##### **Footer:**

* Satu tombol utama full width: `Lanjutkan`.
* Klik Lanjutkan membuka **Step 4: Pilih Sumber Dana**.



\-----

### **Step 4: Pilih Sumber Dana**

##### **Header:**

* Tombol Kembali (kembali ke rincian layanan sebelumnya: Pilih Nominal Token, Rincian Tagihan Pascabayar, atau Rincian Tagihan Non-Taglis).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Pilih Sumber Dana`.
* Tampilkan card **Total Pembayaran** di bawah judul:

  * Label: `Total Pembayaran`.
  * Nominal total ditampilkan di tengah dengan ukuran besar.
  * Gunakan latar hijau sekunder `#009339` dan teks putih.
  * Total pembayaran merupakan biaya layanan / nominal token atau tagihan ditambah biaya admin.
* Di bawah card Total Pembayaran, tampilkan daftar sumber dana secara vertikal.
* Sumber dana yang tersedia:

  * `U-LET`.
  * `GoPay`.
  * `OVO`.
  * `DANA`.
  * `ShopeePay`.
* Setiap row sumber dana menampilkan:

  * Logo provider di dalam wadah icon persegi dengan rasio **1:1**. Pertahankan rasio asli logo di dalam tile; gunakan `contain` agar logo tidak terpotong atau teregang.
  * Nama sumber dana sebagai informasi utama.
  * Informasi rekening / akun di bawah nama. Tampilkan nomor secara tersamarkan untuk sumber eksternal.
  * Saldo tersedia di sisi kanan sebelum kontrol pilihan.
  * Radio button / lingkaran pilihan pada sisi paling kanan.
* Contoh data akun dan saldo:

|Sumber Dana|Informasi Akun|Contoh Saldo|
|-|-|-:|
|U-LET|Wallet U-LET|Rp5.500.000|
|GoPay|`•••• 2841`|Rp4.500.000|
|OVO|`•••• 0912`|Rp4.200.000|
|DANA|`•••• 7620`|Rp5.000.000|
|ShopeePay|`•••• 4438`|Rp4.000.000|

* Hanya satu sumber dana dapat dipilih untuk membayar seluruh transaksi.
* Row terpilih menggunakan border hijau dan latar hijau sangat lembut. Radio aktif berwarna hijau dengan titik putih di tengah.
* Apabila saldo sumber dana lebih kecil daripada Total Pembayaran:

  * Row ditampilkan lebih redup.
  * Pilihan radio tidak dapat dipilih.
  * Tampilkan keterangan `Saldo belum mencukupi` di bawah row.
* Hover pada row mengubah border dan memberi shadow halus. Pressed memberi efek scale singkat.
* Jangan tampilkan kontrol atau form multi-payment pada tahap ini.



##### **Footer:**

* Satu tombol utama full width: `Lanjutkan`.
* Tombol aktif setelah satu sumber dana dipilih dan saldo sumber tersebut mencukupi Total Pembayaran.
* Klik Lanjutkan menyimpan sumber dana dan membuka **Step 5: Ringkasan Transaksi**.



\-----

### **Step 5: Ringkasan Transaksi**

##### **Header:**

* Tombol Kembali (kembali ke Pilih Sumber Dana).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul halaman: `Ringkasan Transaksi`, rata kiri.
* Tampilkan card Total Pembayaran dengan urutan:

  * Label kecil: `Total Pembayaran`.
  * Nominal total dengan ukuran besar.
  * Tanggal dan waktu transaksi di bawah card nominal, menggunakan format lokal Bahasa Indonesia.
* Tampilkan satu card detail berjudul `Detail Transaksi`.
* Baris detail menggunakan dua kolom: label di kiri, nilai rata kanan. Gunakan divider tipis antarbaris.
* **Informasi umum yang selalu ditampilkan:**

  * `Jenis Transaksi` — `PLN Prabayar`, `PLN Pascabayar`, atau `PLN Non-Taglis` sesuai layanan yang dipilih.
  * `Kategori Transaksi` — `Tagihan`.
* **Informasi tambahan untuk Prabayar:**

  * `Nama Pelanggan`.
  * `IDPEL`.
  * `Nomor Meter`.
  * `Golongan Tarif`.
  * `Nominal Token`.
  * `Jumlah kWh`.
* **Informasi tambahan untuk Pascabayar:**

  * `Nama Pelanggan`.
  * `IDPEL`.
  * `Nomor Meter`.
  * `Golongan Tarif`.
  * `Periode Tagihan`.
  * `Pemakaian Listrik`.
  * `Total Tagihan PLN`.
* **Informasi tambahan untuk Non-Taglis:**

  * `Nama Pelanggan`.
  * `IDPEL`.
  * `Nomor Meter`.
  * `Nomor Registrasi`.
  * `Jenis Layanan`.
  * `Rincian Layanan`.
  * `Biaya Layanan PLN`.
* **Baris pembayaran yang selalu ditampilkan di bagian akhir:**

  * `Biaya Admin` — `Rp2.500` (Bisa berubah).
  * `Total Pembayaran` — nominal akhir setelah biaya admin.
  * `Sumber Dana` — nama sumber dana yang dipilih.
* Nominal Total Pembayaran diberi penekanan visual lebih kuat daripada baris lain.
* Pastikan label dan nilai yang panjang dapat membungkus baris tanpa keluar dari card. Pada mobile, pertahankan dua kolom selama masih terbaca; izinkan nilai turun ke baris berikutnya jika ruang tidak mencukupi.



##### **Footer:**

* Satu tombol utama full width: `Konfirmasi Pembayaran`.
* Klik tombol membuka **Step 6: Konfirmasi PIN**.



\-----

### **Step 6: Konfirmasi PIN**

##### **Header:**

* Tombol Kembali (kembali ke Ringkasan Transaksi).
* Judul `Top Up PLN` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Susun seluruh konten PIN dalam satu kolom dan pusatkan secara horizontal.
* Gunakan icon gembok di bagian atas dalam tile hijau lembut.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui pembayaran sebesar {{total pembayaran}}.`
* Tampilkan enam indikator titik PIN dalam satu baris horizontal.

  * Setiap titik berubah menjadi terisi ketika satu digit dimasukkan.
  * Jangan pernah menampilkan karakter PIN yang sebenarnya.
* Tampilkan counter jumlah digit, contoh: `3/6 digit`.
* Numeric keypad menggunakan grid tiga kolom:

  * Baris 1: `1`, `2`, `3`.
  * Baris 2: `4`, `5`, `6`.
  * Baris 3: `7`, `8`, `9`.
  * Baris 4: `C`, `0`, `⌫`.
* Tombol `C` menghapus seluruh digit PIN. Tombol `⌫` menghapus satu digit terakhir.
* Sediakan kontrol simulasi hasil transaksi di bawah keypad:

  * Checkbox `Simulasikan status Pending`.
  * Checkbox `Simulasikan transaksi Gagal`.
  * Kedua pilihan saling eksklusif; memilih satu akan menghapus pilihan lainnya.
* Tampilkan informasi PIN demo: `PIN demo: 123456`.
* Jika PIN tidak sesuai, tampilkan pesan error `PIN tidak sesuai. Silakan coba kembali.` di bawah keypad. Kosongkan enam indikator agar pengguna dapat memasukkan PIN ulang.



##### **Footer:**

* Satu tombol utama full width: `Konfirmasi`.
* Tombol aktif setelah enam digit PIN dimasukkan.
* Klik Konfirmasi memvalidasi PIN dan saldo sumber dana, lalu menampilkan salah satu hasil: SUCCESS, PENDING, atau FAILED.



\-----

### **Step 7A: Pembayaran PLN Berhasil (SUCCESS)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Top Up PLN` berada tepat di tengah.
* Tombol X tetap ditampilkan.



##### **Content — Receipt / Bukti Pembayaran PLN:**

* Bagian brand di atas receipt:

  * Logo full resmi U-LET di dalam panel putih kecil dengan ukuran proporsional terhadap rasio asli logo.
  * Caption: `BUKTI PEMBAYARAN PLN`.
* Tampilkan icon status centang dalam lingkaran hijau lembut.
* Judul: `Pembayaran PLN Berhasil`.
* Total pembayaran ditampilkan dengan ukuran besar dan warna hijau.
* Tanggal dan waktu transaksi ditampilkan di bawah nominal.
* Setelah divider putus-putus, tampilkan bagian `Detail Transaksi` dengan struktur dan urutan informasi yang sama seperti Step 5, termasuk Sumber Dana.
* Bagian bawah receipt menampilkan:

  * Teks: `Terima kasih telah menggunakan U-LET`.
  * Nomor referensi transaksi dengan format referensi unik yang diawali `PLN-`.
* Khusus transaksi Prabayar, tampilkan card **Stroom Token** di bawah receipt:

  * Icon petir.
  * Judul: `Stroom Token`.
  * Keterangan: `Masukkan nomor ini ke meter listrik`.
  * Nomor token sepanjang 20 digit yang ditampilkan dalam lima kelompok, masing-masing empat digit.
  * Tombol `Salin Token` untuk menyalin nomor token tanpa spasi.
* Transaksi Pascabayar dan Non-Taglis tidak menampilkan card Stroom Token.



##### **Footer:**

* Dua kontrol dalam satu baris:

  * Tombol utama `Selesai` memenuhi sisa lebar footer.
  * Tombol Download berupa tombol icon persegi dengan rasio 1:1.
* Tinggi tombol Selesai dan Download sama.
* Tombol Download menggunakan icon unduh dan menghasilkan bukti pembayaran berformat PNG.
* Tombol Selesai mengembalikan modal ke tahap Pilih Layanan PLN dan mengosongkan data transaksi. Saldo sumber dana yang telah diperbarui tetap dipertahankan.



\-----

### **Step 7B: Pembayaran PLN Sedang Diproses (PENDING)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Top Up PLN` berada tepat di tengah.
* Tombol X tetap ditampilkan.



##### **Content — Receipt / Status Transaksi:**

* Gunakan card receipt dengan struktur, dimensi, dan urutan informasi yang sama dengan SUCCESS.
* Tampilkan icon jam / proses dengan warna amber.
* Judul: `Transaksi Sedang Diproses`.
* Keterangan: `Menunggu konfirmasi dari penyedia layanan PLN.`
* Total pembayaran, tanggal dan waktu, detail transaksi, sumber dana, serta nomor referensi tetap ditampilkan.
* Bagian bawah receipt menampilkan status: `Status transaksi · Pending`.
* Nomor referensi tetap sama ketika status diperbarui.



##### **Footer:**

* Satu tombol utama full width: `Perbarui Status`.
* Klik tombol memeriksa status transaksi yang sedang berjalan, bukan membuat transaksi baru.
* Setelah status terkonfirmasi, ubah tampilan menjadi SUCCESS menggunakan detail transaksi, tanggal, dan nomor referensi yang sama.
* Jika status telah menjadi SUCCESS dan layanannya Prabayar, tampilkan card Stroom Token.



\-----

### **Step 7C: Pembayaran PLN Belum Berhasil (FAILED)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Top Up PLN` berada tepat di tengah.
* Tombol X tetap ditampilkan.



##### **Content — Receipt / Status Transaksi:**

* Gunakan card receipt dengan struktur yang sama seperti SUCCESS.
* Tampilkan icon X / gagal dalam lingkaran merah lembut.
* Judul: `Pembayaran PLN Belum Berhasil`.
* Total pembayaran ditampilkan dengan warna merah.
* Keterangan: `Transaksi tidak berhasil diproses. Silakan coba kembali.`
* Detail transaksi tetap ditampilkan agar pengguna dapat memeriksa informasi transaksi.
* Bagian bawah receipt menampilkan status: `Status transaksi · Gagal` beserta nomor referensi.



##### **Footer:**

* Satu tombol utama full width: `Coba Lagi`.
* Tombol Download tidak ditampilkan pada kondisi Gagal.
* Klik Coba Lagi mengembalikan pengguna ke tahap Konfirmasi PIN dengan data layanan, pelanggan, detail tagihan / nominal token, dan sumber dana tetap dipertahankan.
* Kosongkan PIN dan pesan error PIN serta reset pilihan simulasi Pending / Gagal sebelum percobaan ulang.



\-----

### **Struktur Data yang Ditampilkan per Jenis Layanan**

**Prabayar:**

* Input identitas menerima IDPEL 12 digit atau Nomor Meter 11 digit.
* Setelah valid, data pelanggan yang ditampilkan pada preview meliputi Nama Pelanggan, Golongan Tarif, IDPEL, dan Nomor Meter.
* Pilihan nominal token terdiri dari Rp20.000, Rp50.000, Rp100.000, Rp200.000, Rp500.000, dan Rp1.000.000.
* Setiap nominal menampilkan estimasi kWh sesuai golongan tarif pelanggan.
* Ringkasan dan receipt menampilkan Nominal Token serta Jumlah kWh.
* Pada pembayaran berhasil, tampilkan Stroom Token 20 digit dan fasilitas salin token.

**Pascabayar:**

* Input identitas menerima IDPEL 12 digit.
* Preview pelanggan menampilkan Nama Pelanggan, Golongan Tarif, IDPEL, dan Nomor Meter.
* Card tagihan menampilkan periode, status pelunasan, pemakaian kWh, PTL, PPJ / PBJT-TL, PPN, dan total tagihan PLN.
* Ringkasan dan receipt menampilkan data pelanggan, periode tagihan, pemakaian listrik, total tagihan, biaya admin, total pembayaran, dan sumber dana.

**Non-Taglis:**

* Input identitas menggunakan Nomor Registrasi.
* Tampilkan enam contoh nomor registrasi pada card terpisah di bawah field input.
* Setelah registrasi valid, preview pelanggan menampilkan Nama Pelanggan, Golongan Tarif, IDPEL, dan Nomor Meter pada tahap Rincian Tagihan.
* Card rincian menampilkan Nomor Registrasi, status Belum Dibayar, Jenis Layanan, Rincian Layanan, Detail Registrasi, dan Biaya Layanan PLN.
* Ringkasan dan receipt menampilkan identitas pelanggan, nomor registrasi, jenis serta rincian layanan, biaya layanan, biaya admin, total pembayaran, dan sumber dana.
* Non-Taglis tidak menampilkan pilihan nominal token atau Stroom Token.



\-----

### **Alur Navigasi Listrik PLN**

* **Prabayar:** Pilih Layanan PLN → Informasi Pelanggan Prabayar → Pilih Nominal Token → Pilih Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → SUCCESS / PENDING / FAILED.
* **Pascabayar:** Pilih Layanan PLN → Informasi Pelanggan Pascabayar → Rincian Tagihan Pascabayar → Pilih Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → SUCCESS / PENDING / FAILED.
* **Non-Taglis:** Pilih Layanan PLN → Informasi Pelanggan Non-Taglis → Rincian Tagihan Non-Taglis → Pilih Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → SUCCESS / PENDING / FAILED.
* Dari PENDING, Perbarui Status memeriksa transaksi yang sama dan mengubah state ke SUCCESS ketika terkonfirmasi.
* Dari FAILED, Coba Lagi membuka kembali Konfirmasi PIN dengan data transaksi sebelumnya tetap tersedia.
* Dari SUCCESS, Selesai mengembalikan pengguna ke Pilih Layanan PLN dalam kondisi form transaksi kosong.

