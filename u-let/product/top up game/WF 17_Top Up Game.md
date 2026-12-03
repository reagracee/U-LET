# **Wireframe - Top Up Game**

\-----



### **Main Layout (Type: Modal / Overlay di atas Dashboard)**

* Menu Top Up Game dibuka melalui layanan **Top Up Game** pada Dashboard.
* Dashboard tetap terlihat sebagai latar belakang modal.
* Latar Dashboard diberi efek redup dan blur untuk memusatkan perhatian pada proses Top Up Game.
* Area Dashboard di belakang modal tidak menerima interaksi selama modal terbuka.

  * Modal Top Up Game berada di tengah viewport desktop.
* Pada layar mobile, modal memenuhi lebar dan tinggi viewport yang tersedia.
* Struktur modal dibagi menjadi tiga area:

  * **Header (Stay at Top / Non-Scroll):** navigasi kembali sesuai tahap, judul `Top Up Game`, dan tombol X.
  * **Content (Scroll):** isi tahap yang sedang aktif. Hanya area ini yang bergulir secara vertikal.
  * **Footer (Stay at Bottom / Non-Scroll):** tombol tindakan sesuai tahap. Footer tidak ikut bergulir bersama Content.
* Seluruh proses Top Up Game berlangsung di dalam modal yang sama.



\-----

### **Header Top Up Game (Type: Stay at Top / Non-Scroll)**

* Header memiliki tiga area horizontal dengan alignment vertikal konsisten.
* **Sisi kiri:**

  * Tombol **Kembali** dengan icon panah kiri.
  * Ditampilkan pada tahap Detail Akun dan Produk, Pemilihan Sumber Dana, Ringkasan Transaksi, dan Konfirmasi PIN.
  * Tidak ditampilkan pada tahap Pilih Game dan seluruh hasil transaksi.
  * Posisi kiri menggunakan spacer dengan lebar yang setara ketika tombol Kembali tidak ditampilkan agar judul tetap berada tepat di tengah.
* **Bagian tengah:**

  * Judul tetap: `Top Up Game`.
  * Judul berada tepat di tengah panel dan tidak bergeser mengikuti lebar tombol Kembali.
* **Sisi kanan:**

  * Tombol **X** dengan icon close.
  * Posisi dan ukuran tombol konsisten pada seluruh tahap.



\-----

### **Step 1: Pilih Game**

##### **Content — Hero Top Up Game**

* Tampilkan hero banner full width pada bagian paling atas Content.
* Hero menggunakan latar gradasi gelap bernuansa hijau-teal dengan tekstur titik halus dan elemen dekoratif bertema gaming.
* Isi hero:

  * Eyebrow dengan icon gamepad: `U-LET GAME ZONE`.
  * Headline: `Game favorit, top up lebih praktis.`
  * Deskripsi: `Pilih game dan temukan produk top up yang sesuai dengan akunmu.`
  * Ilustrasi dekoratif bertema game pada sisi kanan.
  * Dua label dekoratif kecil, misalnya `PLAY` dan `LEVEL UP`.
* Hero menyesuaikan tinggi dan komposisi pada layar kecil; teks tetap menjadi fokus utama dan ilustrasi tidak menutupi teks.



##### **Section 1: Daftar Game (Full Width)**

* Header section:

  * Judul: `Pilih Game`.
  * Badge jumlah game di sisi kanan dengan format uppercase: `6 GAME`.
* Search bar berada di bawah header section:

  * Icon kaca pembesar di sisi kiri.
  * Placeholder: `Cari game...`.
  * Pencarian menyaring nama game dan genre secara langsung saat pengguna mengetik.
* Daftar game ditampilkan sebagai grid card.

  * Desktop: tiga kolom.
  * Tablet dan mobile: dua kolom.
  * Seluruh card memiliki tinggi dan struktur konsisten.
* Setiap card game menampilkan:

  * Area artwork / ilustrasi game pada bagian atas card.
  * Label genre atau kategori kecil di atas artwork.
  * Monogram / identitas singkat game pada area artwork.
  * Nama game sebagai informasi utama di bagian bawah.
  * Genre game sebagai informasi sekunder.
  * Icon chevron pada sisi kanan sebagai penanda bahwa card dapat dipilih.
* Daftar game:

|Game|Genre|Label Card|
|-|-|-|
|Mobile Legends: Bang Bang|MOBA|Populer|
|PUBG MOBILE|Battle Royale|Populer|
|Free Fire|Battle Royale|Populer|
|Genshin Impact|Adventure RPG|Featured|
|Roblox|Gaming Platform|Featured|
|VALORANT|Tactical Shooter|Featured|

* Warna artwork dibedakan per game agar setiap card mudah dikenali. Gunakan artwork / identitas visual yang proporsional dan tidak mengubah rasio gambar.
* Ketika card game dipilih, buka tahap Detail Akun dan Produk untuk game tersebut.
* **Empty State Search:** ketika tidak ada game yang cocok, tampilkan panel pesan di area grid dengan teks `Game tidak ditemukan. Coba kata kunci lain.`
* Tahap Pilih Game tidak menggunakan Footer action.



\-----

### **Step 2: Detail Akun dan Pilih Produk**

##### **Header:**

* Tombol Kembali ditampilkan untuk kembali ke tahap Pilih Game.
* Judul `Top Up Game` tetap berada di tengah.
* Tombol X tetap ditampilkan di sisi kanan.



##### **Section 1: Game Terpilih (Full Width)**

* Tampilkan ringkasan game yang sedang dipilih dalam satu card horizontal.
* Susunan elemen:

  * Artwork / identitas visual game pada sisi kiri.
  * Nama game dan genre di bagian tengah.
  * Jumlah produk yang tersedia sebagai informasi sekunder.
  * Tombol **Ganti Game** pada sisi kanan.
* Klik Ganti Game mengembalikan pengguna ke tahap Pilih Game.
* Card memiliki latar hijau sangat lembut, border tipis, dan sudut membulat.



##### **Section 2: Informasi Akun Game (Full Width)**

* Card Informasi Akun Game diletakkan tepat di bawah ringkasan game.
* Jarak antara card ringkasan game dan card Informasi Akun Game mengikuti spacing section yang konsisten.
* Header card:

  * Icon user di dalam tile persegi bersudut membulat.
  * Judul: `Informasi Akun Game`.
  * Helper text: `Masukkan detail akun tujuan top up.`
* Form disusun menggunakan grid dua kolom pada desktop. Field dengan satu input ditampilkan memenuhi lebar card. Pada layar mobile seluruh field tersusun satu kolom.
* Setiap field terdiri dari label, input / dropdown, helper text, dan area pesan validasi.
* Nilai input awal kosong; placeholder digunakan sebagai petunjuk format data.
* Field ditampilkan secara dinamis sesuai game terpilih:

**Mobile Legends: Bang Bang**

|Field|Tipe Input|Ketentuan|Placeholder|Helper Text|
|-|-|-|-|-|
|User ID|Numerik|6–12 digit|`Masukkan User ID`|`Temukan User ID pada profil game.`|
|Zone ID|Numerik|3–6 digit|`Masukkan Zone ID`|`Zone ID tampil di samping User ID.`|

**PUBG MOBILE**

|Field|Tipe Input|Ketentuan|Placeholder|Helper Text|
|-|-|-|-|-|
|Character ID|Numerik|6–12 digit|`Masukkan Character ID`|`Periksa Character ID pada profil PUBG MOBILE.`|
|Region|Dropdown|Wajib dipilih|`Pilih Region`|`Pilih region akun PUBG MOBILE.`|

Opsi Region: `Asia`, `Europe`, `North America`, `South America`, `Middle East`, `KRJP`.

**Free Fire**

|Field|Tipe Input|Ketentuan|Placeholder|Helper Text|
|-|-|-|-|-|
|Player ID|Numerik|8–12 digit|`Masukkan Player ID`|`Player ID dapat dilihat pada halaman profil.`|

**Genshin Impact**

|Field|Tipe Input|Ketentuan|Placeholder|Helper Text|
|-|-|-|-|-|
|UID|Numerik|Tepat 9 digit|`Masukkan 9 digit UID`|`UID terdapat di bagian bawah kanan layar game.`|
|Server|Dropdown|Wajib dipilih|`Pilih Server`|`Pilih server sesuai akun Genshin Impact.`|

Opsi Server: `Asia`, `America`, `Europe`, `TW, HK, MO`.

**Roblox**

|Field|Tipe Input|Ketentuan|Placeholder|Helper Text|
|-|-|-|-|-|
|Username|Teks|3–20 karakter; huruf, angka, dan underscore (`\_`)|`Masukkan username Roblox`|`Gunakan username akun, bukan display name.`|

**VALORANT**

|Field|Tipe Input|Ketentuan|Placeholder|Helper Text|
|-|-|-|-|-|
|Riot ID|Teks|Format `Nama#Tag`; bagian Nama 3–16 karakter dan Tag 3–5 karakter alfanumerik|`Contoh: PlayerName#1234`|`Format Riot ID: Nama#Tag (termasuk tanda #).`|
|Region|Dropdown|Wajib dipilih|`Pilih Region`|`Pilih region akun Riot.`|

Opsi Region: `Asia Pacific`, `Europe`, `North America`, `Brazil`, `Latin America`.

* **Ketentuan Input Numerik:**

  * User ID, Zone ID, Character ID, Player ID, dan UID hanya menerima digit `0–9`.
  * Gunakan keyboard numerik pada perangkat mobile.
  * Karakter selain angka tidak dimasukkan ke nilai field.
  * Batas digit dihitung setelah karakter nonnumerik dibersihkan.
* **Ketentuan Input Teks:**

  * Username Roblox hanya menerima huruf Latin, angka, dan underscore.
  * Riot ID harus menggunakan format `Nama#Tag` sesuai batas karakter yang ditentukan.
  * Jangan mengubah huruf besar / kecil yang dimasukkan pengguna.
* **Validasi Field:**

  * Field wajib diisi atau dipilih sebelum transaksi dilanjutkan.
  * Saat field belum valid, tampilkan border error dan pesan kesalahan tepat di bawah field terkait.
  * Pesan error menggantikan helper text untuk field yang sedang invalid.
  * Contoh pesan: `User ID wajib diisi.`, `UID harus terdiri dari 9 digit.`, `Pilih server.`, `Gunakan format Nama#Tag yang benar.`
* Di bagian bawah form tampilkan info panel ringkas dengan icon informasi dan teks: `Pastikan informasi akun sudah benar. Format akan diperiksa sebelum transaksi dilanjutkan.`



##### **Section 3: Pilih Produk (Full Width)**

* Section berada tepat setelah card Informasi Akun Game.
* Header section:

  * Judul: `Pilih Produk`.
  * Badge di sisi kanan:

    * Default: `PAKET TERSEDIA`.
    * Ketika satu produk dipilih: `DIPILIH`.
* Daftar produk mengikuti game yang sedang dipilih.
* Susunan grid:

  * Desktop: tiga kolom.
  * Tablet dan mobile: dua kolom.
  * Setiap card memiliki tinggi minimum yang seragam pada satu baris.
* Setiap card produk menampilkan:

  * Nama paket / jumlah item sebagai teks utama.
  * Rincian isi paket sebagai teks sekunder.
  * Harga dalam Rupiah pada area kanan bawah.
  * Badge opsional seperti `Favorit` atau `Best value`.
  * Icon centang kecil pada pojok kanan atas ketika dipilih.
* Harga tetap terbaca dan tidak bertabrakan dengan nama paket maupun rincian produk.
* Hanya satu produk dapat dipilih pada satu waktu.
* Card terpilih menggunakan border hijau, latar hijau sangat lembut, dan indikator centang. Card lain menggunakan border netral dan latar putih.
* Daftar produk dan harga prototype:

**Mobile Legends: Bang Bang**

|Produk|Rincian Produk|Harga|
|-|-|-:|
|86 Diamonds|86 Diamonds|Rp20.000|
|172 Diamonds|172 Diamonds|Rp39.000 · Favorit|
|257 Diamonds|257 Diamonds|Rp58.000|
|344 Diamonds|344 Diamonds|Rp77.000|
|514 Diamonds|514 Diamonds|Rp115.000 · Best value|
|706 Diamonds|706 Diamonds|Rp155.000|

**PUBG MOBILE**

|Produk|Rincian Produk|Harga|
|-|-|-:|
|60 UC|60 Unknown Cash|Rp16.000|
|325 UC|325 Unknown Cash|Rp79.000 · Favorit|
|660 UC|660 Unknown Cash|Rp159.000|
|1.800 UC|1.800 Unknown Cash|Rp399.000 · Best value|

**Free Fire**

|Produk|Rincian Produk|Harga|
|-|-|-:|
|70 Diamonds|70 Diamonds|Rp10.000|
|140 Diamonds|140 Diamonds|Rp20.000|
|355 Diamonds|355 Diamonds|Rp50.000 · Favorit|
|720 Diamonds|720 Diamonds|Rp100.000|
|1.450 Diamonds|1.450 Diamonds|Rp200.000 · Best value|

**Genshin Impact**

|Produk|Rincian Produk|Harga|
|-|-|-:|
|60 Genesis Crystals|60 Genesis Crystals|Rp16.000|
|Blessing of the Welkin Moon|300 Genesis Crystals + bonus 30|Rp79.000 · Favorit|
|980 + 110 Crystals|980 Genesis Crystals + bonus 110|Rp249.000|
|1.980 + 260 Crystals|1.980 Genesis Crystals + bonus 260|Rp479.000 · Best value|

**Roblox**

|Produk|Rincian Produk|Harga|
|-|-|-:|
|80 Robux|80 Robux|Rp16.000|
|400 Robux|400 Robux|Rp79.000 · Favorit|
|800 Robux|800 Robux|Rp159.000|
|1.700 Robux|1.700 Robux|Rp319.000 · Best value|

**VALORANT**

|Produk|Rincian Produk|Harga|
|-|-|-:|
|125 VP|125 VALORANT Points|Rp15.000|
|420 VP|420 VALORANT Points|Rp50.000 · Favorit|
|700 VP|700 VALORANT Points|Rp80.000|
|1.375 VP|1.375 VALORANT Points|Rp150.000|
|2.400 VP|2.400 VALORANT Points|Rp250.000 · Best value|



##### **Footer Step 2: Detail Akun dan Produk**

* Satu tombol utama: `Lanjutkan`.
* Tombol memenuhi lebar area Footer.
* Tombol hanya aktif setelah:

  * Seluruh field akun pada game terpilih valid.
  * Satu produk sudah dipilih.
* Klik Lanjutkan menyimpan data game, detail akun, dan produk, lalu membuka tahap Pemilihan Sumber Dana.



\-----

### **Step 3: Pemilihan Sumber Dana**

##### **Header:**

* Tombol Kembali kembali ke tahap Detail Akun dan Produk.
* Judul `Top Up Game` tetap berada di tengah.
* Tombol X tetap ditampilkan di sisi kanan.



##### **Content:**

* Judul section: `Pilih Sumber Dana`.
* Card **Total Pembayaran** ditampilkan tepat di bawah judul:

  * Label: `Total Pembayaran`.
  * Nominal total ditampilkan di tengah dengan ukuran besar.
  * Gunakan latar hijau sekunder `#009339` dan teks putih.
  * Total pembayaran dihitung dari Harga Produk + Biaya Admin.
* Daftar sumber dana ditampilkan vertikal sebagai row card.
* Sumber dana yang tersedia: Sesuai Akun Tertaut.
* Setiap row menampilkan:

  * Logo penyedia dalam tile persegi dengan rasio 1:1. Logo menggunakan `object-fit: contain`, tidak terpotong, dan tidak terdistorsi.
  * Nama penyedia.
  * Saldo tersedia pada sisi kanan sebelum indikator pilihan.
  * Radio / lingkaran pilihan di sisi paling kanan.
* Satu sumber dana membayar seluruh total transaksi. Tidak ada pembagian nominal atau Multi-Payment pada tahap ini.
* Saldo ditampilkan sebagai nilai dinamis per penyedia. 
* **State Sumber Dana:**

  * Default: seluruh row belum dipilih.
  * Selected: border hijau, latar hijau sangat lembut, dan radio terisi hijau dengan titik putih di tengah.
  * Hover: border dan shadow berubah secara halus tanpa mengubah pilihan.
  * Saldo tidak mencukupi: row diberi emphasis lebih rendah, latar netral, dan radio tidak dapat dipilih.
* Hanya satu row yang dapat dipilih pada satu waktu.
* Pilihan sumber dana tetap tersimpan ketika pengguna kembali ke tahap ini dari Ringkasan Transaksi.



##### **Footer Step 3:**

* Dua tombol ditampilkan sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Lanjutkan`.
* Tombol Lanjutkan hanya aktif setelah satu sumber dana dipilih dan saldo sumber tersebut mencukupi total pembayaran.
* Klik Lanjutkan membuka Ringkasan Transaksi.



\-----

### **Step 4: Ringkasan Transaksi**

##### **Header:**

* Tombol Kembali kembali ke Pemilihan Sumber Dana.
* Judul `Top Up Game` tetap berada di tengah.
* Tombol X tetap ditampilkan di sisi kanan.



##### **Content:**

* Judul halaman: `Ringkasan Transaksi`.
* **Card Total Pembayaran:**

  * Label: `Total Pembayaran`.
  * Nominal akhir ditampilkan dengan ukuran besar dan warna hijau.
  * Tanggal dan waktu transaksi ditampilkan tepat di bawah card nominal menggunakan format lokal Indonesia.
* **Card Detail Transaksi:**

  * Card memenuhi lebar Content.
  * Judul card: `Detail Transaksi`.
  * Setiap baris menggunakan label di sisi kiri dan nilai di sisi kanan.
  * Urutan informasi wajib:

    1. **Jenis Transaksi:** `Top Up Game`.
    2. **Game:** nama game terpilih.
    3. **Detail akun:** seluruh field akun sesuai game terpilih, mengikuti urutan field pada form.
    4. **Kategori Transaksi:** `Gaya Hidup \& Hiburan`.
    5. **Produk:** nama produk terpilih.
    6. **Rincian Produk:** detail isi paket.
    7. **Harga Produk:** harga produk sebelum biaya tambahan.
    8. **Biaya Admin:** `Rp0`.
    9. **Total Pembayaran:** Harga Produk + Biaya Admin.
    10. **Sumber Dana:** nama satu sumber dana terpilih.
* Baris informasi dipisahkan garis tipis dengan jarak vertikal konsisten.
* Baris **Total Pembayaran** menggunakan latar hijau sangat lembut, teks hijau, dan penekanan font lebih tegas. Baris ini memenuhi lebar card.
* Baris **Sumber Dana** ditampilkan di bawah baris Total Pembayaran dengan jarak pemisah yang cukup.
* Sumber Dana hanya menampilkan nama penyedia yang dipilih; tidak menampilkan rincian alokasi.
* Biaya Admin pada prototype bernilai `Rp0`, tetapi tetap ditampilkan sebagai baris tersendiri.
* Label dan nilai harus tetap terbaca ketika nilai akun cukup panjang. Nilai dapat melakukan wrapping tanpa memperlebar card atau menyebabkan horizontal overflow.



##### **Footer Step 4:**

* Dua tombol ditampilkan sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Bayar Sekarang`.
* Klik Bayar Sekarang membuka tahap Konfirmasi PIN.



\-----

### **Step 5: Konfirmasi PIN**

##### **Header:**

* Tombol Kembali kembali ke Ringkasan Transaksi.
* Judul `Top Up Game` tetap berada di tengah.
* Tombol X tetap ditampilkan di sisi kanan.



##### **Content:**

* Konten PIN disusun dalam satu kolom dan dipusatkan secara horizontal.
* **Icon Lock:**

  * Diletakkan di bagian atas.
  * Berada di tengah dengan tile persegi bersudut membulat dan latar hijau lembut.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui transaksi sebesar {{total pembayaran}}.`
* **Indikator PIN:**

  * Enam titik tersusun horizontal dan berada tepat di tengah card.
  * Titik terisi satu per satu mengikuti jumlah digit PIN yang dimasukkan.
  * Digit PIN tidak pernah ditampilkan sebagai teks.
  * Input PIN menerima ketikan keyboard fisik maupun tombol numeric keypad.
  * Counter jumlah digit berada di bawah indikator, contoh `3/6 digit`.
* **Numeric Keypad:**

  * Grid tiga kolom dengan jarak antartombol konsisten.
  * Baris 1: `1`, `2`, `3`.
  * Baris 2: `4`, `5`, `6`.
  * Baris 3: `7`, `8`, `9`.
  * Baris 4: `Hapus`, `0`, `Hapus satu digit`.
  * Tombol keypad berbentuk card kecil dengan border halus dan sudut membulat.
* **Validasi PIN:**

  * PIN harus terdiri dari enam digit.
  * Jika PIN tidak sesuai, tampilkan pesan `PIN tidak sesuai. Silakan coba kembali.`
  * Setelah kesalahan, kosongkan seluruh titik dan minta pengguna memasukkan PIN kembali.
* Keterangan PIN demo: `PIN demo: 123456`.
* **Panel Simulasi Hasil Transaksi:**

  * Diletakkan di bawah keypad.
  * Judul: `Simulasi hasil transaksi`.
  * Checkbox: `Simulasikan status Pending`.
  * Checkbox: `Simulasikan transaksi Gagal`.
  * Ketika simulasi Gagal dipilih, tampilkan checkbox tambahan `Saldo sempat terdebit`.
  * Simulasi Pending dan Gagal bersifat saling eksklusif.
  * Panel menggunakan latar netral lembut, border tipis, dan teks ringkas.



##### **Footer Step 5:**

* Dua tombol ditampilkan sejajar dengan lebar 50:50:

  * Tombol sekunder: `Kembali`.
  * Tombol utama: `Konfirmasi`.
* Tombol Konfirmasi hanya aktif setelah enam digit PIN dimasukkan.
* Klik Konfirmasi memproses transaksi dan menampilkan salah satu state hasil: Berhasil, Sedang Diproses, atau Belum Berhasil.



\-----

### **Step 6A: Top Up Game Berhasil (SUCCESS)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Top Up Game` tetap berada di tengah.
* Tombol X tetap ditampilkan di sisi kanan.



##### **Content — Receipt / Bukti Top Up Game:**

* Receipt ditampilkan di dalam satu card dengan lebar terbatas dan posisi rata tengah pada area Content.
* Receipt memiliki permukaan putih, border tipis, sudut membulat, dan shadow lembut.
* **Bagian Brand:**

  * Logo full resmi U-LET ditampilkan dalam panel putih kecil dengan sudut membulat.
  * Logo mempertahankan rasio asli dan menggunakan `object-fit: contain`.
  * Caption terpisah di bawah panel logo: `BUKTI TOP UP GAME`.
* **Bagian Status dan Nominal:**

  * Icon centang di tengah dengan lingkaran latar hijau lembut.
  * Judul: `Top Up Game Berhasil`.
  * Total pembayaran ditampilkan dengan ukuran besar dan warna hijau.
  * Tanggal dan waktu transaksi ditampilkan tepat di bawah nominal.
* Garis pemisah mendatar memisahkan bagian status dari rincian transaksi.
* **Rincian Transaksi:**

  * Gunakan urutan dan nilai yang sama dengan Ringkasan Transaksi:

    1. Jenis Transaksi.
    2. Game.
    3. Detail akun sesuai game.
    4. Kategori Transaksi.
    5. Produk.
    6. Rincian Produk.
    7. Harga Produk.
    8. Biaya Admin.
    9. Total Pembayaran.
    10. Sumber Dana.
  * Baris Total Pembayaran menggunakan penekanan hijau dan memenuhi lebar area rincian.
  * Sumber Dana diletakkan setelah Total Pembayaran dengan pemisah yang cukup.
* Bagian bawah receipt menampilkan:

  * Ucapan: `Terima kasih telah menggunakan U-LET`.
  * Nomor referensi transaksi unik.



##### **Footer Step 6A:**

* Dua tombol berada dalam satu baris:

  * Tombol utama `Selesai` memenuhi sisa lebar Footer.
  * Tombol Download berupa tombol icon persegi dengan rasio 1:1.
* Tinggi tombol Selesai dan Download sama.
* Tombol Download menggunakan icon unduh dan menghasilkan file bukti transaksi dalam format PNG.
* Klik Selesai mengembalikan modal ke tahap Pilih Game dengan seluruh data transaksi sebelumnya dikosongkan.



\-----

### **Step 6B: Transaksi Sedang Diproses (PENDING)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Top Up Game` tetap berada di tengah.
* Tombol X tetap ditampilkan di sisi kanan.



##### **Content — Receipt / Status Transaksi:**

* Gunakan struktur card dan urutan rincian yang sama dengan receipt SUCCESS.
* Bagian brand tetap menampilkan logo full U-LET dan caption `BUKTI TOP UP GAME`.
* **Bagian Status:**

  * Icon jam / clock berada di tengah dalam lingkaran latar amber lembut.
  * Judul: `Transaksi Sedang Diproses`.
  * Total pembayaran ditampilkan dengan penekanan warna amber.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal.
  * Keterangan: `Menunggu konfirmasi dari penyedia game. Perbarui status untuk memeriksa hasil transaksi.`
* Seluruh rincian transaksi tetap ditampilkan dan nilainya sama dengan Ringkasan Transaksi.
* Bagian bawah receipt menampilkan:

  * Status: `Status transaksi · Pending`.
  * Nomor referensi transaksi.
* Nomor referensi tidak berubah ketika status diperiksa ulang.



##### **Footer Step 6B:**

* Satu tombol utama memenuhi lebar Footer: `Perbarui Status`.
* Klik Perbarui Status memeriksa status transaksi yang sama dan tidak membuat transaksi pembelian baru.
* Jika provider belum mengonfirmasi transaksi, receipt tetap menampilkan status Pending dengan data dan nomor referensi yang sama.
* Jika transaksi terkonfirmasi berhasil, ubah tampilan menjadi state SUCCESS dengan rincian dan nomor referensi yang sama.



\-----

### **Step 6C: Top Up Game Belum Berhasil (FAILED)**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Top Up Game` tetap berada di tengah.
* Tombol X tetap ditampilkan di sisi kanan.



##### **Content — Receipt / Status Transaksi:**

* Gunakan struktur card dan urutan rincian yang sama dengan receipt SUCCESS.
* Bagian brand tetap menampilkan logo full U-LET dan caption `BUKTI TOP UP GAME`.
* **Bagian Status:**

  * Icon silang / X berada di tengah dalam lingkaran latar merah lembut.
  * Judul: `Top Up Game Belum Berhasil`.
  * Total pembayaran ditampilkan dengan penekanan warna merah.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal.
  * Keterangan status ditampilkan dalam panel merah lembut:

    * `Saldo tidak terpotong.` apabila sumber dana tidak pernah didebit.
    * `Dana telah dikembalikan ke sumber dana.` apabila saldo sempat terdebit lalu dikembalikan.
* Seluruh rincian transaksi tetap ditampilkan untuk membantu pengguna memeriksa transaksi yang gagal.
* Bagian bawah receipt menampilkan:

  * Status: `Status transaksi · Gagal`.
  * Nomor referensi transaksi.



##### **Footer Step 6C:**

* Satu tombol utama memenuhi lebar Footer: `Coba Lagi`.
* Tombol Download tidak ditampilkan.
* Klik Coba Lagi mengembalikan pengguna ke tahap Detail Akun dan Produk untuk game yang sama.
* Informasi game, detail akun, dan produk sebelumnya tetap tersedia. Pilihan sumber dana, PIN, dan status simulasi transaksi direset agar pengguna dapat mengulang proses pembayaran.



\-----

### **Alur Navigasi Top Up Game**

* **Pembelian Berhasil:** Pilih Game → Detail Akun dan Produk → Pemilihan Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → SUCCESS → Selesai / Download.
* **Pembelian Pending:** Pilih Game → Detail Akun dan Produk → Pemilihan Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → PENDING → Perbarui Status → SUCCESS setelah dikonfirmasi.
* **Pembelian Gagal:** Pilih Game → Detail Akun dan Produk → Pemilihan Sumber Dana → Ringkasan Transaksi → Konfirmasi PIN → FAILED → Coba Lagi → Detail Akun dan Produk.
* Setiap transaksi menggunakan satu game, satu akun tujuan, satu produk, dan satu sumber dana.
* Perubahan game mengosongkan detail akun dan pilihan produk yang terkait dengan game sebelumnya.
* Perubahan detail akun tidak mengubah daftar produk game.
* Perubahan produk memperbarui Total Pembayaran pada tahap Pemilihan Sumber Dana, Ringkasan Transaksi, Konfirmasi PIN, dan receipt.

