# **Wierframe - Withdraw**

\-----



### **Main Layout (Type: Modal / Overlay)**

* Menu **Withdraw** dibuka melalui akses Withdraw pada Dashboard.
* Dashboard tetap terlihat sebagai latar belakang modal. Seluruh latar Dashboard diberi efek redup dan blur agar fokus berada pada panel Withdraw.
* Area Dashboard di belakang modal tidak menerima klik atau interaksi selama modal terbuka.
* Panel Withdraw ditampilkan di tengah viewport desktop.
* Panel menggunakan satu permukaan utama dengan sudut membulat dan shadow lembut. Seluruh tahap transaksi berlangsung di dalam panel yang sama.
* Pada layar mobile, panel mengikuti lebar viewport dengan margin aman. Tinggi panel menyesuaikan viewport dan content tetap dapat di-scroll tanpa terpotong.
* Struktur panel Withdraw:

  * **Header (Type: Stay at Top / Non-Scroll):** tombol Kembali sesuai tahap, judul Withdraw, dan tombol X.
  * **Content (Type: Scroll):** konten dari tahap aktif.
  * **Footer / Action Area (Type: Stay at Bottom / Non-Scroll):** tombol tindakan sesuai tahap. Footer tidak ditampilkan pada tahap Pilih Metode Penarikan.
* Tidak menggunakan stepper atau progress indicator. Perubahan tahap ditunjukkan melalui pergantian isi Content.
* Seluruh proses Withdraw, termasuk penerbitan kode dan penanganan status transaksi, tetap berada di dalam modal.



\-----

### **Header Withdraw (Type: Stay at Top / Non-Scroll)**

* Header menggunakan tiga area horizontal dengan alignment vertikal konsisten.
* **Sisi kiri:**

  * Tombol **Kembali** dengan icon panah kiri.
  * Ditampilkan pada tahap Nominal Penarikan, Ringkasan Withdraw, dan Konfirmasi PIN.
  * Tidak ditampilkan pada tahap Pilih Metode Penarikan dan seluruh layar hasil / kode penarikan.
* **Bagian tengah:**

  * Judul menu: `Withdraw`.
  * Judul selalu berada tepat di tengah header dan tidak bergeser mengikuti lebar tombol Kembali.
* **Sisi kanan:**

  * Tombol **X** dengan icon close.
  * Posisi dan ukuran tombol konsisten pada setiap tahap.
* Perilaku tombol Kembali:

  * Nominal Penarikan → kembali ke Pilih Metode Penarikan dan mengosongkan metode serta nominal yang sedang dipilih.
  * Ringkasan Withdraw → kembali ke Nominal Penarikan dengan metode dan nominal sebelumnya tetap terisi.
  * Konfirmasi PIN → kembali ke Ringkasan Withdraw dan mengosongkan input PIN.
  * Tombol Kembali tidak ditampilkan pada layar Kode Penarikan maupun hasil akhir transaksi.



\-----

### **Step 1: Pilih Metode Penarikan**

##### **Header:**

* Judul: `Withdraw`.
* Tombol Kembali tidak ditampilkan.
* Tombol X tetap ditampilkan.



##### **Section 1: Saldo Utama U-LET (Full Width)**

* Card saldo ditempatkan di bagian paling atas Content.
* Card menggunakan latar hijau gelap / gradasi warna brand dengan teks putih.
* Informasi sisi kiri:

  * Icon wallet.
  * Label: `Saldo Utama`.
  * Nominal saldo utama pengguna dengan format Rupiah.
  * Caption: `Sumber dana penarikan`.
* Sisi kanan card menampilkan icon uang tunai sebagai elemen visual pendukung.
* Nominal saldo menjadi elemen informasi paling menonjol di dalam card.



##### **Section 2: Pilih Metode Penarikan (Full Width)**

* Judul section: `Pilih Metode Penarikan`.
* Badge jumlah metode: `3 Metode`, ditempatkan di sisi kanan judul section.
* Tiga card metode ditampilkan sejajar dalam satu baris pada desktop.
* Setiap card memiliki icon metode di bagian kiri atas dan icon panah / penanda aksi pada bagian kanan atas.
* Nama metode dan jenis layanan ditampilkan di bagian bawah icon.

**Card 1: Indomaret**

* Icon toko / retail.
* Nama: `Indomaret`.
* Jenis layanan: `Barcode + Kode`.
* Seluruh card menjadi area klik untuk memilih metode.

**Card 2: Alfamart**

* Icon toko / retail.
* Nama: `Alfamart`.
* Jenis layanan: `Barcode + Kode`.
* Seluruh card menjadi area klik untuk memilih metode.

**Card 3: ATM Bank**

* Icon bank.
* Nama: `ATM Bank`.
* Jenis layanan: `Kode Transaksi`.
* Seluruh card menjadi area klik untuk memilih metode.



##### **Section 3: Informasi Sumber Dana (Full Width)**

* Tampilkan satu info note setelah daftar metode.
* Icon informasi berada di sisi kiri.
* Teks: `Penarikan hanya menggunakan Saldo Utama U-LET.`
* Gunakan latar hijau sangat lembut, border tipis, dan teks sekunder yang mudah dibaca.



##### **Section 4: Riwayat Withdraw (Full Width)**

* Card riwayat ditempatkan setelah info note.
* Header card:

  * Judul: `Riwayat Withdraw`.
  * Label kecil di sisi kanan: `Terbaru`.
* **Kondisi awal / belum ada transaksi:**

  * Tampilkan icon riwayat.
  * Teks empty state: `Belum ada riwayat Withdraw.`
  * Area empty state tetap berada di dalam card riwayat.
* **Kondisi terdapat transaksi:**

  * Tampilkan maksimal empat transaksi terbaru dalam daftar vertikal.
  * Setiap baris transaksi menampilkan:

    * Icon sesuai metode penarikan.
    * Nama metode penarikan.
    * Tanggal dan waktu transaksi dalam format lokal Indonesia.
    * Kode transaksi.
    * Nominal penarikan dengan alignment rata kanan.
    * Badge status transaksi.
  * Status yang dapat ditampilkan: `Pending`, `Success`, `Expired`, `Refund diproses`, dan `Refunded`.
  * Gunakan pemisah tipis antarbaris; baris terakhir tidak menggunakan border bawah.



##### **Footer Step 1:**

* Tidak ada tombol CTA pada tahap Pilih Metode Penarikan.
* Pemilihan metode dilakukan langsung dengan klik pada salah satu card metode.
* Setelah metode dipilih, tampilkan tahap Nominal Penarikan.



\-----

### **Step 2: Nominal Penarikan**

##### **Header:**

* Tombol Kembali ditampilkan di sisi kiri.
* Judul `Withdraw` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Section 1: Metode Penarikan Terpilih (Full Width)**

* Tampilkan satu baris card ringkas di bagian atas Content.
* Sisi kiri menampilkan:

  * Icon sesuai metode terpilih.
  * Nama metode, yaitu `Indomaret`, `Alfamart`, atau `ATM Bank`.
  * Jenis layanan, yaitu `Barcode + Kode` untuk Indomaret / Alfamart atau `Kode Transaksi` untuk ATM Bank.
* Sisi kanan menampilkan tombol teks **Ubah**.
* Klik **Ubah** mengembalikan pengguna ke Pilih Metode Penarikan.
* Card menggunakan border tipis dan latar hijau sangat lembut.



##### **Section 2: Form Nominal Penarikan (Full Width)**

* Judul section: `Nominal Penarikan`.
* Tampilkan satu card form dengan susunan berikut:

**Nominal Withdraw**

* Label field: `Nominal Withdraw`.
* Input nominal berada dalam satu control horizontal dengan prefix `Rp` di sisi kiri.
* Placeholder: `0`.
* Input menggunakan keyboard numerik pada perangkat mobile.
* Hanya karakter angka yang diterima. Tampilkan pemisah ribuan sesuai format Rupiah Indonesia ketika pengguna mengetik.
* Nilai awal input kosong.
* Helper text awal: `Masukkan nominal penarikan dalam Rupiah.`
* Ketika nominal tidak valid, ganti helper text dengan pesan validasi tepat di bawah input.

**Quick Amount**

* Tampilkan chip pilihan nominal di bawah helper text.
* Pilihan nominal: `Rp100.000`, `Rp200.000`, `Rp500.000`, dan `Rp1.000.000`.
* Hanya tampilkan pilihan nominal yang tidak melebihi saldo utama tersedia.
* Klik chip mengisi field Nominal Withdraw dengan nominal terkait dan memperbarui validasi.
* Chip menggunakan bentuk pill / rounded kecil dengan state hover dan selected yang jelas.

**Saldo Utama Tersedia**

* Tampilkan baris informasi di bagian bawah card form.
* Label di sisi kiri: `Saldo Utama tersedia`.
* Nominal saldo tersedia di sisi kanan.
* Gunakan latar hijau sangat lembut dan angka saldo dengan bobot font lebih tegas.



##### **Validasi Nominal Penarikan:**

* Nominal wajib diisi.
* Nominal harus berupa bilangan bulat lebih dari Rp0.
* Total kebutuhan dana dihitung dari Nominal Withdraw + Biaya Administrasi.
* Total kebutuhan dana tidak boleh melebihi Saldo Utama tersedia.
* Jika input kosong, nol, atau bukan nominal valid, tampilkan pesan `Masukkan nominal penarikan yang valid.`
* Jika saldo tidak mencukupi, tampilkan pesan `Saldo Utama tidak mencukupi.`
* Tombol Lanjutkan hanya aktif ketika nominal valid dan saldo mencukupi total kebutuhan dana.
* Validasi diperbarui secara langsung ketika nilai input berubah atau pengguna memilih chip nominal.



##### **Footer Step 2:**

* Dua tombol ditampilkan sejajar dengan pembagian lebar **50:50**:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Lanjutkan`.
* Tombol Lanjutkan berada di sisi kanan dan hanya aktif ketika validasi nominal terpenuhi.
* Klik Lanjutkan membuka Ringkasan Withdraw.



\-----

### **Step 3: Ringkasan Withdraw**

##### **Header:**

* Tombol Kembali ditampilkan di sisi kiri.
* Judul `Withdraw` berada di tengah.
* Tombol X berada di sisi kanan.
* Klik Kembali membuka Nominal Penarikan dengan metode serta nominal sebelumnya tetap tersimpan.



##### **Content:**

* Judul halaman: `Ringkasan Withdraw`.
* Tampilkan satu card utama dengan judul card `Detail Penarikan`.
* Label pendamping `Periksa kembali` berada di sisi kanan judul card.
* Rincian transaksi ditampilkan dalam susunan satu kolom, label di sisi kiri dan nilai di sisi kanan.
* Urutan informasi wajib:

  1. **Metode Penarikan:** `Indomaret`, `Alfamart`, atau `ATM Bank` sesuai pilihan pengguna.
  2. **Nominal Penarikan:** nominal yang dimasukkan pada tahap sebelumnya.
  3. **Biaya Administrasi:** biaya administrasi yang berlaku. Jika tidak dikenakan biaya, tampilkan `Rp0`.
  4. **Sumber Dana:** `Saldo Utama U-LET`.
* Gunakan garis pemisah tipis dan halus di antara baris informasi.
* **Total Penarikan** ditempatkan pada bagian bawah card sebagai total akhir yang paling menonjol.

  * Total Penarikan = Nominal Penarikan + Biaya Administrasi.
  * Label berada di sisi kiri dan nominal total berada di sisi kanan.
  * Gunakan bobot font lebih tegas serta warna hijau gelap untuk nominal total.



##### **Security Note:**

* Tampilkan satu panel informasi di bawah card Detail Penarikan.
* Icon gembok berada di sisi kiri.
* Teks: `Saldo akan dipotong atau ditahan setelah PIN U-LET berhasil diverifikasi.`
* Gunakan latar hijau sangat lembut dengan border tipis.



##### **Footer Step 3:**

* Dua tombol ditampilkan sejajar dengan pembagian lebar **50:50**:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Konfirmasi \& Tarik`.
* Klik Konfirmasi \& Tarik membuka tahap Konfirmasi PIN.



\-----

### **Step 4: Konfirmasi PIN**

##### **Header:**

* Tombol Kembali ditampilkan di sisi kiri.
* Judul `Withdraw` berada di tengah.
* Tombol X berada di sisi kanan.
* Klik Kembali membuka Ringkasan Withdraw dan mengosongkan input PIN.



##### **Content:**

* Seluruh konten PIN disusun dalam satu kolom dan dipusatkan secara horizontal.
* Icon gembok berada di bagian atas.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Konfirmasi keamanan penarikan`.
* Indikator PIN terdiri dari **enam titik** yang tersusun horizontal.

  * Titik berubah menjadi terisi setiap kali satu digit dimasukkan.
  * Digit PIN tidak pernah ditampilkan sebagai teks.
* Counter jumlah digit ditampilkan di bawah indikator, contoh `3/6 digit`.
* Sediakan area pesan error tepat di bawah counter dengan tinggi minimum agar susunan keypad tidak bergeser ketika error muncul.

  * Pesan ketika PIN salah: `PIN tidak sesuai. Silakan coba kembali.`
  * Setelah pesan error muncul, kosongkan seluruh indikator PIN dan minta pengguna memasukkan PIN kembali.
* Numeric keypad ditampilkan dalam grid **tiga kolom**:

  * Baris 1: `1`, `2`, `3`.
  * Baris 2: `4`, `5`, `6`.
  * Baris 3: `7`, `8`, `9`.
  * Baris 4: `Bersihkan`, `0`, `Hapus`.
* Tombol Bersihkan menghapus seluruh digit PIN.
* Tombol Hapus menghapus satu digit terakhir.
* Tombol angka hanya menerima input hingga enam digit.
* Tampilkan keterangan kecil di bawah keypad: `PIN demo: 123456`.



##### **Footer Step 4:**

* Dua tombol ditampilkan sejajar dengan pembagian lebar **50:50**:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Verifikasi PIN`.
* Tombol Verifikasi PIN nonaktif sebelum enam digit PIN terisi.
* Verifikasi dengan PIN yang benar melanjutkan ke layar Kode Penarikan.
* Verifikasi dengan PIN yang salah mempertahankan pengguna pada tahap Konfirmasi PIN dan menampilkan pesan error.



\-----

### **Step 5: Kode Penarikan (PENDING)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Withdraw` berada tepat di tengah.
* Tombol X tetap ditampilkan di sisi kanan.



##### **Content — Kode Penarikan:**

* Bagian atas Content menampilkan:

  * Judul: `Kode Penarikan`.
  * Badge status: `PENDING`.
* Tampilkan satu card utama Kode Penarikan dengan border tipis, sudut membulat, dan shadow lembut.
* Tampilan isi card dibedakan berdasarkan metode penarikan.

**Metode Indomaret dan Alfamart:**

* Barcode Code 128 ditampilkan di bagian paling atas card.
* Barcode ditempatkan di dalam panel putih dengan border tipis dan sudut membulat.
* Barcode harus tampil dengan proporsi horizontal yang jelas dan terpusat; lebar mengikuti area card tanpa terpotong.
* Caption di bawah barcode: `Barcode Code 128 · Tunjukkan ke kasir`.
* Kode transaksi ditampilkan di bawah barcode dalam satu baris terpusat.
* Icon tombol salin ditempatkan tepat di sebelah kanan kode transaksi.
* Label `Kode Transaksi` ditampilkan di bawah baris kode.
* Urutan visual wajib: **Barcode → Caption Barcode → Kode Transaksi + Tombol Salin**.

**Metode ATM Bank:**

* Tampilkan panel khusus kode ATM dengan border putus-putus dan latar netral sangat lembut.
* Label di bagian atas panel: `Kode Tarik Tunai Tanpa Kartu`.
* Kode transaksi ATM ditampilkan di tengah panel dengan ukuran font besar, tebal, dan letter spacing yang cukup.
* Tombol salin menggunakan icon copy dan ditempatkan tepat di bawah area kode dalam satu baris terpusat.
* Tidak menampilkan barcode pada metode ATM Bank.

**Informasi Transaksi:**

* Setelah area barcode / kode, tampilkan tiga informasi dalam satu strip:

  * **Nominal:** nominal penarikan.
  * **Metode:** nama metode yang dipilih.
  * **Masa berlaku:** `1 jam`.
* Desktop menampilkan tiga kolom sejajar.
* Pada layar mobile, susun menjadi dua kolom; informasi Masa Berlaku menggunakan satu baris penuh.
* Label menggunakan teks kecil dan warna sekunder; nilai menggunakan bobot font lebih tegas.

**Countdown Kode Penarikan:**

* Tampilkan panel countdown di bawah informasi transaksi.
* Sisi kiri berisi icon jam dan label `Kode berlaku selama`.
* Sisi kanan menampilkan countdown digital format `HH:MM:SS`.
* Countdown dimulai dari 01:00:00 ketika kode diterbitkan dan berkurang setiap detik.
* Ketika sisa waktu mencapai lima menit atau kurang, ubah warna angka countdown menjadi warna peringatan tanpa mengubah struktur panel.
* Ketika waktu habis, hentikan status kode aktif dan tampilkan proses pemeriksaan status mitra sebelum hasil refund ditentukan.



##### **Section: Cara Mencairkan Dana (Full Width)**

* Ditempatkan tepat di bawah card Kode Penarikan.
* Gunakan card terpisah dengan header `Cara mencairkan dana`.
* Instruksi disusun sebagai daftar bernomor dengan angka di dalam lingkaran kecil.
* Isi instruksi mengikuti metode yang dipilih.

**Indomaret / Alfamart:**

1. `Datangi gerai {{nama metode}}.`
2. `Tunjukkan barcode kepada kasir untuk dipindai.`
3. `Sebutkan kode transaksi apabila kasir memerlukannya.`

**ATM Bank:**

1. `Datangi ATM bank mitra yang mendukung tarik tunai tanpa kartu.`
2. `Pilih menu Tarik Tunai Tanpa Kartu pada layar ATM.`
3. `Masukkan kode penarikan dan ikuti instruksi pada ATM.`



##### **Footer Step 5:**

* Dua tombol ditampilkan sejajar dengan pembagian lebar **50:50**:

  * Tombol sekunder: `Withdraw Baru`.
  * Tombol utama: `Periksa Status`.
* Tombol Periksa Status memeriksa status kode transaksi yang sedang aktif, bukan membuat kode atau transaksi baru.
* Ketika mitra mengonfirmasi pencairan berhasil, tampilkan state Penarikan Berhasil.
* Ketika kode kedaluwarsa, tampilkan state pemeriksaan status mitra sebelum menentukan hasil akhir.



\-----

### **Step 6A: Penarikan Berhasil (SUCCESS)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Withdraw` berada di tengah.
* Tombol X tetap ditampilkan.



##### **Content — Status Penarikan Berhasil:**

* Tampilkan satu card status hasil yang berada di tengah area Content.
* Icon centang ditampilkan di bagian atas dalam wadah lingkaran / bentuk rounded.
* Headline: `Penarikan Berhasil`.
* Keterangan: `Konfirmasi pencairan telah diterima. Saldo penarikan sudah terpotong secara permanen.`
* Nominal penarikan ditampilkan dengan ukuran besar.
* Bagian metadata di bawah nominal menampilkan:

  * Nama metode penarikan.
  * Kode transaksi.
  * Status `SUCCESS`.
* Gunakan warna hijau untuk icon dan elemen status berhasil.
* Tampilan hasil tidak menggunakan struktur receipt panjang. Fokuskan pada status, nominal, metode, dan kode transaksi.



##### **Footer Step 6A:**

* Satu tombol utama memenuhi lebar footer: `Withdraw Lagi`.
* Klik Withdraw Lagi mengembalikan modal ke Pilih Metode Penarikan.
* Kosongkan metode dan nominal transaksi aktif serta input PIN.
* Transaksi yang sudah berhasil tetap tersimpan di Riwayat Withdraw.
* Saldo Utama dan Riwayat Withdraw menampilkan data terbaru setelah transaksi berhasil.



\-----

### **Step 6B: Kode Kedaluwarsa dan Refund (EXPIRED / REFUNDED)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Withdraw` berada di tengah.
* Tombol X tetap ditampilkan.



##### **State 1: Pemeriksaan Status Mitra**

* Ditampilkan setelah countdown mencapai `00:00:00` dan sebelum refund diputuskan.
* Gunakan card status dengan icon spinner / indikator proses.
* Headline: `Memeriksa Status Mitra`.
* Keterangan: `Kode telah kedaluwarsa. Sistem sedang memastikan transaksi tidak sedang diproses sebelum mengembalikan dana.`
* Tampilkan indikator proses dengan teks: `Memverifikasi status penarikan`.
* Selama pemeriksaan berlangsung, jangan tampilkan status Refund berhasil.



##### **State 2: Refund Berhasil**

* Tampilkan setelah status mitra memastikan kode tidak berhasil digunakan dan proses refund selesai.
* Gunakan card status dengan icon riwayat / pengembalian dana.
* Headline: `Kode Penarikan Kedaluwarsa`.
* Keterangan: `Penggunaan kode tidak terkonfirmasi. Dana telah dikembalikan ke Saldo Utama U-LET.`
* Nominal pengembalian dana ditampilkan dengan tanda `+` di depan nominal.
* Nominal refund dihitung dari total dana yang sebelumnya ditahan, termasuk biaya administrasi yang dikenakan.
* Metadata menampilkan:

  * Status `EXPIRED`.
  * Status `REFUNDED`.
  * Nama metode penarikan.
* Gunakan aksen warna status expired / refunded dengan tetap menjaga warna utama U-LET sebagai identitas antarmuka.



##### **Footer Step 6B:**

* Satu tombol utama memenuhi lebar footer: `Withdraw Lagi`.
* Klik Withdraw Lagi mengembalikan modal ke Pilih Metode Penarikan.
* Saldo Utama ditampilkan dengan saldo yang sudah dikembalikan.
* Riwayat Withdraw memperbarui status transaksi menjadi `Refunded`.



\-----

### **Catatan Interaksi dan State Umum**

* **Pemilihan metode:** klik pada salah satu card metode memilih Indomaret, Alfamart, atau ATM Bank dan membuka Nominal Penarikan.
* **Ubah metode:** tombol Ubah pada tahap Nominal Penarikan mengembalikan pengguna ke daftar metode.
* **Input nominal:** format angka dan helper text diperbarui langsung saat pengguna mengetik.
* **Quick Amount:** memilih chip langsung mengisi nominal ke field dan menjalankan ulang validasi.
* **Ringkasan:** semua nilai pada Ringkasan Withdraw berasal dari metode, nominal, biaya administrasi, dan sumber dana yang sedang aktif.
* **PIN:** keypad mendukung input digit, hapus satu digit, dan bersihkan seluruh digit. PIN hanya ditampilkan sebagai enam indikator titik.
* **Penerbitan kode:** setelah PIN valid, sistem membuat kode transaksi unik dan menahan / memotong Total Penarikan dari Saldo Utama.
* **Metode retail:** Indomaret dan Alfamart menghasilkan barcode Code 128 serta kode transaksi teks.
* **Metode ATM:** ATM Bank menghasilkan kode transaksi tanpa barcode.
* **Salin kode:** tombol icon copy menyalin kode transaksi aktif dan memberikan feedback singkat bahwa kode berhasil disalin.
* **Countdown:** kode berlaku selama satu jam sejak diterbitkan. Timer diperbarui setiap detik dan tetap diperiksa kembali ketika halaman memperoleh fokus setelah tidak aktif.
* **Periksa Status:** melakukan pemeriksaan terhadap transaksi aktif yang sama. Jika mitra mengonfirmasi pencairan berhasil, status berubah menjadi `SUCCESS`.
* **Withdraw Baru:** membuka tahap Pilih Metode Penarikan untuk transaksi berikutnya. Transaksi sebelumnya tetap tercatat di riwayat dan countdown kode sebelumnya tetap berjalan; dana yang masih ditahan tetap diperhitungkan pada Saldo Utama tersedia.
* **Kedaluwarsa:** setelah satu jam tanpa konfirmasi penggunaan, kode menjadi tidak valid dan status transaksi berubah menjadi `EXPIRED`. Status mitra harus diperiksa terlebih dahulu sebelum refund dijalankan.
* **Pemeriksaan mitra saat kedaluwarsa:** jika mitra menyatakan transaksi sedang diproses atau telah digunakan, jangan lakukan refund; lanjutkan ke status berhasil setelah konfirmasi pencairan diterima.
* **Refund:** hanya jika mitra memastikan transaksi tidak sedang diproses dan kode tidak digunakan, dana dikembalikan ke Saldo Utama dan status menjadi `REFUNDED`.
* **Pencegahan refund ganda:** satu transaksi hanya boleh mengembalikan dana satu kali.
* **Riwayat:** daftar riwayat menampilkan status terbaru untuk setiap transaksi. Data transaksi baru ditambahkan di urutan paling atas.
* **Format tanggal dan nominal:** tanggal/waktu menggunakan format lokal Indonesia; nominal menggunakan Rupiah tanpa desimal.

