# **Wireframe - Isi Ulang Pulsa**

\-----



### **Main Layout (Type: Modal / Overlay di atas Dashboard)**

* Menu Isi Ulang Pulsa dibuka melalui layanan **Pulsa** pada Dashboard.
* Dashboard tetap menjadi latar belakang proses Isi Ulang Pulsa.
* Seluruh latar Dashboard diberi efek redup dan blur agar fokus berada pada panel Isi Ulang Pulsa.
* Area Dashboard di belakang modal tidak menerima klik atau interaksi langsung.
* Panel Isi Ulang Pulsa ditampilkan di tengah viewport.
* Pada layar mobile, panel mengikuti lebar dan tinggi viewport yang tersedia. Seluruh isi modal tetap berada dalam satu area layar dengan penyesuaian padding dan safe area bagian bawah.
* Struktur panel:

  * **Header (Type: Stay at Top / Non-Scroll):** tombol navigasi tahap, judul menu, dan tombol X.
  * **Content (Type: Scroll):** konten tahap transaksi yang sedang aktif.
  * **Footer (Type: Stay at Bottom / Non-Scroll):** tombol tindakan sesuai tahap transaksi.
* Seluruh proses pembelian pulsa berlangsung di dalam modal. Tidak membuat halaman transaksi terpisah.



\-----

### **Header Isi Ulang Pulsa (Type: Stay at Top / Non-Scroll)**

* Header menggunakan tiga area horizontal dengan alignment vertikal yang konsisten.
* **Sisi kiri:**

  * Tombol **Kembali** dengan icon panah kiri.
  * Ditampilkan pada tahap Pemilihan Sumber Dana, Ringkasan Transaksi, dan Konfirmasi PIN.
  * Tidak ditampilkan pada tahap Detail Isi Ulang Pulsa maupun seluruh hasil transaksi.
* **Bagian tengah:**

  * Judul menu: `Isi Pulsa`.
  * Judul tetap berada tepat di tengah header, tidak bergeser mengikuti lebar tombol Kembali.
* **Sisi kanan:**

  * Tombol **X** dengan icon close.
  * Posisi dan ukuran tombol konsisten pada setiap tahap.
* Perilaku tombol Kembali:

  * Pemilihan Sumber Dana → kembali ke Detail Isi Ulang Pulsa.
  * Ringkasan Transaksi → kembali ke Pemilihan Sumber Dana.
  * Konfirmasi PIN → kembali ke Ringkasan Transaksi.
  * Data yang sudah dimasukkan tetap dipertahankan ketika kembali ke tahap sebelumnya.
  * Ketika kembali dari Konfirmasi PIN, input PIN parsial dikosongkan.



\-----

### **Step 1: Detail Isi Ulang Pulsa**

##### **Header:**

* Judul: `Isi Pulsa`.
* Tombol Kembali tidak ditampilkan.
* Tombol X tetap ditampilkan.



##### **Section 1: Nomor Telepon Tujuan (Full Width)**

* Judul section: `Nomor Telepon Tujuan`.
* Tampilkan satu field input dalam card dengan latar putih dan border tipis.
* Label field: `Nomor Telepon`.
* Input:

  * Gunakan tipe input nomor telepon dan keyboard numerik pada perangkat mobile.
  * Icon telepon berada di sisi kiri field.
  * Placeholder: `+62 812 xxxx xxxx`.
  * Tombol **Nomor Saya** berada di sisi kanan dalam area input.
  * Tombol Nomor Saya tetap terlihat meskipun input masih kosong.
  * Nilai awal input harus **kosong**; jangan mengisi nomor secara otomatis saat modal pertama kali dibuka.
  * Klik Nomor Saya mengisi nomor telepon pengguna yang tersimpan pada profil.
* Normalisasi nomor telepon:

  * Terima format lokal `08xxxxxxxxxx`.
  * Terima format internasional `+62xxxxxxxxxx`, `62xxxxxxxxxx`, dan `0062xxxxxxxxxx`.
  * Normalisasi seluruh format menjadi nomor lokal `08xxxxxxxxxx` untuk proses deteksi operator.
  * Nomor valid terdiri dari 10–13 digit setelah dinormalisasi.
  * Saat field kehilangan fokus, tampilkan nomor dalam format internasional `+62` dengan pemisah yang mudah dibaca.
* **Status Deteksi Operator** ditempatkan tepat di bawah input nomor telepon. Gunakan satu panel ringkas dengan icon/logo provider di sisi kiri, nama dan keterangan status di bagian tengah, serta indikator status di sisi kanan apabila tersedia.

**Kondisi Status Deteksi Operator:**

* **Kondisi awal / nomor kosong:**

  * Icon SIM atau telepon generik.
  * Judul: `Operator akan terdeteksi otomatis`.
  * Keterangan: `Masukkan nomor telepon tujuan`.
  * Gunakan warna netral dan latar lembut.
* **Nomor belum valid:**

  * Tampilkan ketika pengguna sudah memasukkan nomor tetapi panjang atau formatnya belum memenuhi ketentuan.
  * Judul: `Nomor belum valid`.
  * Keterangan: `Periksa kembali nomor telepon`.
  * Gunakan warna status error.
* **Operator tidak didukung:**

  * Tampilkan ketika nomor sudah memenuhi panjang valid tetapi prefix tidak cocok dengan provider yang tersedia.
  * Judul: `Operator tidak didukung`.
  * Keterangan: `Nomor ini belum dapat dikenali`.
  * Gunakan warna status error.
* **Operator terdeteksi:**

  * Tampilkan logo provider, nama operator, dan keterangan `Operator terdeteksi`.
  * Tambahkan indikator centang dengan label `Terverifikasi` pada sisi kanan.
  * Provider yang dapat dikenali beserta prefix empat digitnya:

|Operator|Prefix yang dikenali|
|-|-|
|Telkomsel|`0811`, `0812`, `0813`, `0821`, `0822`, `0823`, `0851`, `0852`, `0853`|
|XL|`0817`, `0818`, `0819`, `0859`, `0877`, `0878`|
|AXIS|`0831`, `0832`, `0833`, `0838`|
|Indosat|`0814`, `0815`, `0816`, `0855`, `0856`, `0857`, `0858`|
|Tri|`0895`, `0896`, `0897`, `0898`, `0899`|
|Smartfren|`0881`, `0889`|

  * Deteksi dilakukan berdasarkan empat digit pertama dari nomor yang sudah dinormalisasi.
  * Status berubah otomatis mengikuti nomor yang sedang dimasukkan.



##### **Section 2: Pilih Nominal Pulsa (Full Width)**

* Judul section: `Pilih Nominal Pulsa`.
* Section berada di bawah card Nomor Telepon Tujuan dengan jarak vertikal yang konsisten.
* Sebelum operator berhasil dikenali, jangan tampilkan pilihan nominal. Tampilkan empty state di dalam panel border putus-putus:

  * Untuk nomor kosong / belum valid: `Masukkan nomor telepon untuk melihat nominal pulsa.`
  * Untuk nomor valid tetapi operator tidak tersedia: `Operator tidak tersedia untuk nomor ini.`
* Setelah operator dikenali, tampilkan sembilan card nominal pulsa.
* Susunan card:

  * Desktop: tiga kolom.
  * Tablet dan mobile: dua kolom.
* Setiap card nominal menampilkan:

  * Nominal pulsa sebagai informasi utama di area kiri atas / tengah kiri.
  * Masa aktif tepat di bawah nominal dengan ukuran teks lebih kecil.
  * Harga akhir pada pojok kanan bawah.
* Daftar nominal dan masa aktif:

|Nominal Pulsa|Masa Aktif|
|-:|-|
|Rp5.000|7 hari|
|Rp10.000|15 hari|
|Rp15.000|20 hari|
|Rp20.000|30 hari|
|Rp25.000|30 hari|
|Rp50.000|45 hari|
|Rp100.000|60 hari|
|Rp150.000|90 hari|
|Rp200.000|120 hari|

**Tampilan Harga pada Card Nominal:**

* Harga ditampilkan sebagai nominal Rupiah saja, tanpa label atau keterangan teks `Harga Pulsa` pada card.
* Posisi harga tetap di pojok kanan bawah card.
* Gunakan ukuran nominal harga sedikit lebih besar daripada teks metadata, tetapi tetap compact dan proporsional terhadap bidang latar belakangnya.
* Tambahkan bidang dekoratif berwarna hijau sangat lembut di belakang harga:

  * Bentuk dasar berupa bidang persegi / persegi panjang dengan sudut membulat.
  * Bidang dibuat lebih besar daripada area yang terlihat di dalam card dan ditambatkan pada pojok kanan bawah.
  * Sebagian besar bidang berada di luar batas card; hanya bagian sudut / seperempat bidang yang terlihat di dalam card.
  * Batas card harus memotong bagian bidang yang berada di luar, sehingga background tidak terlihat sebagai panel kecil yang ditempel di dalam card.
  * Ukuran bagian yang terlihat mengikuti panjang teks harga dan memberi ruang cukup di sisi kiri serta atas teks.
  * Jangan mengubah posisi harga dari pojok kanan bawah.
* Nominal dan masa aktif tetap terbaca di area kiri dan tidak bertabrakan dengan bidang harga.
* Card yang dipilih memiliki border hijau, latar hijau sangat lembut, dan icon centang kecil di pojok kanan atas.
* Card yang tidak dipilih menggunakan border netral dan latar putih.
* Hover memberi perubahan border, shadow lembut, dan sedikit gerakan naik. Pressed memberi efek scale singkat.
* Apabila nomor telepon berubah ke operator lain, pilihan nominal sebelumnya direset dan daftar nominal mengikuti operator yang baru terdeteksi.



##### **Footer Step 1:**

* Satu tombol utama: `Lanjutkan`.
* Tombol memenuhi lebar area action.
* Tombol hanya aktif ketika:

  * Nomor telepon valid.
  * Operator berhasil dikenali.
  * Satu nominal pulsa sudah dipilih.
* Klik Lanjutkan menyimpan detail nomor, operator, nominal, masa aktif, dan harga, lalu membuka tahap Pemilihan Sumber Dana.



##### **Validasi Detail Isi Ulang Pulsa:**

* Nomor telepon wajib diisi dan memenuhi format serta panjang yang ditentukan.
* Operator wajib termasuk dalam daftar provider yang didukung.
* Nominal pulsa wajib dipilih.
* Jika nomor berubah setelah nominal dipilih, periksa ulang operator dan kosongkan pilihan nominal apabila operator berubah.
* Jika validasi gagal, tampilkan pesan ringkas di dekat field / section terkait dan pertahankan seluruh input yang masih valid.



\-----

### **Step 2: Pemilihan Sumber Dana**

##### **Header:**

* Tombol Kembali (kembali ke Detail Isi Ulang Pulsa).
* Judul `Isi Pulsa` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul section: `Pilih Sumber Dana`.
* Tampilkan card total pembayaran di bawah judul section:

  * Label: `Total Pembayaran`.
  * Nominal harga akhir ditampilkan di tengah dengan ukuran besar.
  * Gunakan latar hijau sekunder `#009339` dan teks putih.
* Daftar sumber dana ditampilkan secara vertikal dalam bentuk row card.
* Sumber dana yang tersedia: Sesuai data Akun Tertaut.
* Setiap row menampilkan:

  * Logo sumber dana pada tile persegi dengan rasio 1:1; gambar harus menggunakan `object-fit: contain` dan tidak boleh terpotong atau terdistorsi.
  * Nama penyedia.
  * Saldo tersedia pada sisi kanan sebelum radio pilihan.
  * Radio / lingkaran pilihan pada sisi paling kanan.
* Hanya satu sumber dana yang dapat dipilih untuk seluruh pembayaran.
* Seluruh harga akhir transaksi dibebankan pada satu sumber dana yang dipilih.
* Tidak menyediakan Multi-Payment, pembagian nominal, input alokasi, maupun tombol Bagi Rata pada menu Isi Ulang Pulsa.
* Jika saldo sumber dana lebih kecil daripada total pembayaran:

  * Tandai row sebagai tidak memenuhi saldo.
  * Kurangi emphasis visual row.
  * Radio pilihan tidak dapat dipilih.
* State sumber dana:

  * Default: seluruh row tidak dipilih.
  * Selected: border hijau, latar hijau sangat lembut, dan radio terisi hijau dengan titik putih di tengah.
  * Hover: border dan shadow berubah secara halus tanpa mengubah state pilihan.
* Pilihan sumber dana tetap tersimpan ketika pengguna kembali ke tahap ini dari Ringkasan Transaksi.



##### **Footer Step 2:**

* Dua tombol ditampilkan sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Lanjutkan`.
* Tombol Lanjutkan hanya aktif setelah satu sumber dana dipilih dan saldo sumber tersebut mencukupi total pembayaran.
* Klik Lanjutkan membuka Ringkasan Transaksi.



\-----

### **Step 3: Ringkasan Transaksi**

##### **Header:**

* Tombol Kembali (kembali ke Pemilihan Sumber Dana).
* Judul `Isi Pulsa` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Judul: `Ringkasan Transaksi`.
* Card nominal transaksi:

  * Label: `Nominal transaksi`.
  * Nilai harga akhir ditampilkan dengan ukuran besar.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal menggunakan format lokal Indonesia.
* Card detail transaksi ditampilkan dalam satu kolom dengan susunan label di sisi kiri dan nilai di sisi kanan.
* Urutan informasi wajib:

  1. **Jenis Transaksi:** `Isi Ulang Pulsa`.
  2. **Operator:** nama operator terdeteksi.
  3. **Nomor Tujuan:** nomor telepon yang sudah diformat.
  4. **Kategori Transaksi:** `Tagihan`.
  5. **Masa Aktif:** masa aktif sesuai nominal yang dipilih.
  6. **Nominal Pulsa:** nominal pulsa sebelum biaya tambahan.
  7. **Biaya Admin:** nilai biaya administrasi.
  8. **Harga Pulsa:** harga akhir yang harus dibayar; gunakan teks hijau dan bobot font lebih tegas agar menjadi total yang menonjol.
  9. **Sumber Dana:** nama satu sumber dana terpilih.
* Harga akhir dihitung dari Nominal Pulsa + Biaya Admin.
* Nilai awal Biaya Admin pada prototype adalah `Rp0`; struktur perhitungan tetap memisahkan nominal pulsa, biaya admin, dan harga akhir.
* Bagian Sumber Dana hanya menampilkan satu nama penyedia tanpa rincian pembagian nominal.
* Gunakan garis pemisah yang halus di antara baris informasi. Baris Harga Pulsa memiliki penekanan visual hijau.
* Pastikan label dan nilai tetap terbaca ketika nomor tujuan atau nama penyedia cukup panjang; gunakan wrapping pada nilai tanpa membuat card melebar.



##### **Footer Step 3:**

* Dua tombol ditampilkan sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Konfirmasi Pembayaran`.
* Klik Konfirmasi Pembayaran membuka tahap Konfirmasi PIN.



\-----

### **Step 4: Konfirmasi PIN**

##### **Header:**

* Tombol Kembali (kembali ke Ringkasan Transaksi).
* Judul `Isi Pulsa` di tengah.
* Tombol X di sisi kanan.



##### **Content:**

* Seluruh konten PIN disusun pada satu kolom dan dipusatkan secara horizontal.
* Icon gembok berada di bagian atas.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui pembelian pulsa sebesar {{harga akhir}}.`
* Indikator PIN terdiri dari enam titik yang tersusun horizontal.

  * Titik berubah menjadi terisi setiap kali satu digit dimasukkan.
  * Digit PIN tidak pernah ditampilkan sebagai teks.
* Counter jumlah digit ditampilkan di bawah indikator, contoh `3/6 digit`.
* Numeric keypad ditampilkan dalam grid tiga kolom:

  * Baris 1: `1`, `2`, `3`.
  * Baris 2: `4`, `5`, `6`.
  * Baris 3: `7`, `8`, `9`.
  * Baris 4: `Hapus semua`, `0`, `Hapus satu digit`.
* Tombol keypad berbentuk card kecil dengan sudut membulat, border halus, dan state hover / pressed.
* Sediakan kontrol simulasi transaksi untuk kebutuhan pengujian prototype di bawah keypad:

  * Checkbox `Simulasikan status Pending`.
  * Checkbox `Simulasikan transaksi Gagal`.
  * Ketika simulasi Gagal dipilih, tampilkan checkbox tambahan `Simulasikan saldo sempat terdebit`.
  * Simulasi Pending dan Gagal bersifat saling eksklusif.
* Keterangan PIN demo: `123456`.
* Jika PIN yang dimasukkan tidak sesuai, tampilkan pesan error singkat, kosongkan enam titik, dan minta pengguna memasukkan PIN kembali.



##### **Footer Step 4:**

* Dua tombol ditampilkan sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Konfirmasi`.
* Tombol Konfirmasi aktif setelah enam digit PIN dimasukkan.
* Klik Konfirmasi memproses transaksi dan menampilkan salah satu state hasil: Berhasil, Sedang Diproses, atau Belum Berhasil.



\-----

### **Step 5A: Isi Ulang Pulsa Berhasil (SUCCESS)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Isi Pulsa` di tengah.
* Tombol X tetap ditampilkan.



##### **Content — Receipt / Bukti Isi Ulang Pulsa:**

* Tampilkan satu card receipt dengan lebar terbatas dan berada di tengah area content.
* Receipt menggunakan permukaan putih, border tipis, sudut membulat, dan shadow lembut.
* Bagian atas receipt:

  * Logo full resmi U-LET pada panel putih kecil dengan ukuran proporsional.
  * Caption: `BUKTI ISI ULANG PULSA`.
* Indikator status berhasil berupa icon centang di tengah.
* Judul: `Isi Ulang Pulsa Berhasil`.
* Harga akhir ditampilkan dengan ukuran besar dan warna hijau.
* Tanggal dan waktu transaksi ditampilkan tepat di bawah nominal.
* Garis pemisah mendatar memisahkan status transaksi dari detail transaksi.
* Bagian detail menggunakan urutan informasi yang sama dengan Ringkasan Transaksi:

  * Jenis Transaksi.
  * Operator.
  * Nomor Tujuan.
  * Kategori Transaksi.
  * Masa Aktif.
  * Nominal Pulsa.
  * Biaya Admin.
  * Harga Pulsa.
  * Sumber Dana.
* Bagian bawah receipt menampilkan:

  * Ucapan: `Terima kasih telah menggunakan U-LET`.
  * Nomor referensi transaksi dengan format identitas transaksi unik.



##### **Footer Step 5A:**

* Dua tombol ditampilkan dalam satu baris:

  * Tombol utama `Selesai` memenuhi sisa lebar footer.
  * Tombol **Download** berupa tombol icon persegi dengan rasio 1:1.
* Tinggi tombol Selesai dan Download harus sama.
* Tombol Download menggunakan icon unduh dan menghasilkan file bukti transaksi berformat PNG.
* Klik Selesai mengembalikan modal ke Detail Isi Ulang Pulsa dengan seluruh data transaksi sebelumnya dikosongkan, termasuk nomor telepon.



\-----

### **Step 5B: Transaksi Sedang Diproses (PENDING)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Isi Pulsa` di tengah.
* Tombol X tetap ditampilkan.



##### **Content — Receipt / Status Transaksi:**

* Gunakan struktur dan urutan detail receipt yang sama dengan state SUCCESS.
* Indikator status menggunakan icon jam / proses dengan warna status yang sesuai.
* Judul: `Transaksi Sedang Diproses`.
* Keterangan: `Menunggu konfirmasi dari operator. Perbarui status untuk memeriksa hasil transaksi.`
* Harga akhir, tanggal/waktu, seluruh detail transaksi, dan nomor referensi tetap ditampilkan.
* Bagian bawah receipt menampilkan status `Pending` bersama nomor referensi transaksi.
* Jangan mengubah nomor referensi ketika status diperiksa ulang.



##### **Footer Step 5B:**

* Satu tombol utama memenuhi lebar footer: `Perbarui Status`.
* Klik tombol memeriksa status transaksi yang sama, bukan membuat transaksi pembelian baru.
* Apabila transaksi terkonfirmasi berhasil, ubah tampilan menjadi state SUCCESS dengan detail dan nomor referensi yang sama.



\-----

### **Step 5C: Isi Ulang Pulsa Belum Berhasil (FAILED)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Isi Pulsa` di tengah.
* Tombol X tetap ditampilkan.



##### **Content — Receipt / Status Transaksi:**

* Gunakan card receipt dan urutan rincian transaksi yang sama dengan state SUCCESS.
* Indikator status menggunakan icon gagal dengan warna merah.
* Judul: `Isi Ulang Pulsa Belum Berhasil`.
* Harga akhir diberi penekanan dengan warna status gagal.
* Seluruh detail transaksi tetap ditampilkan untuk membantu pengguna memeriksa transaksi.
* Keterangan status menyesuaikan hasil proses:

  * `Saldo tidak terpotong.` apabila sumber dana tidak pernah didebit.
  * `Dana telah dikembalikan ke sumber dana.` apabila saldo sempat terdebit lalu dikembalikan.
* Bagian bawah receipt menampilkan informasi status gagal dan nomor referensi transaksi.



##### **Footer Step 5C:**

* Satu tombol utama memenuhi lebar footer: `Coba Lagi`.
* Tombol Download tidak ditampilkan.
* Klik Coba Lagi mengembalikan pengguna ke Detail Isi Ulang Pulsa.
* Nomor telepon tetap dipertahankan agar pengguna tidak perlu memasukkannya ulang.
* Pilihan nominal, sumber dana, PIN, dan status transaksi sebelumnya dikosongkan.



\-----

### **Alur Navigasi Isi Ulang Pulsa**

* **Pembelian berhasil:** Detail Isi Ulang Pulsa → Pemilihan Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → SUCCESS → Selesai / Download.
* **Pembelian pending:** Detail Isi Ulang Pulsa → Pemilihan Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → PENDING → Perbarui Status → SUCCESS setelah terkonfirmasi.
* **Pembelian gagal:** Detail Isi Ulang Pulsa → Pemilihan Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → FAILED → Coba Lagi → Detail Isi Ulang Pulsa.
* Setiap pembelian hanya menggunakan satu sumber dana dan satu nominal pulsa.

