# **Wireframe - Donasi Pohon**

\-----



### **Main Layout (Type: Modal / Overlay di atas Dashboard)**

* Menu Donasi Pohon dibuka melalui layanan **Donasi Pohon** pada Dashboard.
* Dashboard tetap menjadi latar belakang modal. Seluruh latar Dashboard diberi efek redup dan blur. Lapisan overlay mencegah interaksi langsung pada Dashboard selama modal terbuka.
* Modal berada di tengah viewport pada desktop dengan:

  * Susunan vertikal dengan tiga area: Header, Content, dan Footer.
* Pada mobile, modal mengikuti lebar dan tinggi viewport yang tersedia.
* Struktur modal:

  * **Header (Type: Stay at Top / Non-Scroll):** tombol Kembali, judul menu, dan tombol X.
  * **Content (Type: Scroll):** isi layar atau tahap yang sedang aktif; menjadi satu-satunya area modal yang melakukan scroll vertikal.
  * **Footer (Type: Stay at Bottom / Non-Scroll):** CTA sesuai layar atau tahap transaksi.
* Tidak menggunakan stepper atau progress indicator. Perpindahan tahap ditunjukkan melalui pergantian isi Content.
* Seluruh proses donasi langsung dan riwayat donasi tetap berada di dalam modal. Jangan membuat halaman transaksi terpisah.



\-----

### **Header Modal Donasi Pohon (Type: Stay at Top / Non-Scroll)**

* Header menggunakan tiga area horizontal dengan alignment vertikal yang konsisten.
* **Sisi kiri:**

  * Tombol **Kembali** dengan ikon panah kiri dan teks `Kembali`.
  * Ditampilkan pada Pilih Tujuan Donasi, Isi Nominal Donasi, Pemilihan Sumber Dana, Ringkasan Donasi, dan Konfirmasi PIN.
  * Tidak ditampilkan pada Pilih Aktivitas, Riwayat Donasi, dan seluruh state hasil transaksi.
  * Saat tombol tidak ditampilkan, gunakan spacer dengan lebar seimbang agar judul tetap tepat di tengah.
* **Bagian tengah:** judul `Donasi Pohon`, selalu berada tepat di tengah header.
* **Sisi kanan:** tombol X dengan ikon close, berada di pojok kanan atas pada seluruh tahap.
* Header menggunakan latar putih dan garis pemisah tipis pada bagian bawah.
* Tombol Kembali menampilkan tahap sebelumnya dan mempertahankan data input yang masih valid.



\-----

### **Step 1: Pilih Aktivitas**

##### **Header**

* Judul: `Donasi Pohon`.
* Tombol Kembali tidak ditampilkan.
* Tombol X berada di sisi kanan.



##### **Content — Pilihan Aktivitas (Two Cards)**

* Tampilkan dua card pilihan dalam dua kolom sejajar pada desktop.
* Pada tablet dan mobile, kedua card disusun vertikal.
* Setiap card menggunakan border tipis, latar putih dengan gradasi lembut, dan padding yang cukup.

**Card 1 — Buat Donasi**

* Ikon daun pada wadah persegi membulat di bagian atas.
* Judul: `Buat Donasi`.
* Deskripsi: `Pilih tujuan penghijauan, tentukan nominal, lalu lanjutkan pembayaran dari satu sumber dana.`
* Seluruh area card dapat diklik.
* Klik card membuka tampilan Pilih Tujuan Donasi.

**Card 2 — Riwayat Donasi**

* Ikon riwayat/jam pada wadah persegi membulat di bagian atas.
* Judul: `Riwayat Donasi`.
* Deskripsi: `Lihat total kontribusi, rincian transaksi, dan status penyaluran donasi.`
* Seluruh area card dapat diklik.
* Klik card membuka tampilan Riwayat Donasi.



##### **Footer**

* Tidak ada CTA tambahan pada tahap ini.



\-----

### **Step 2A: Pilih Tujuan Donasi**

##### **Header**

* Tombol Kembali mengembalikan pengguna ke Pilih Aktivitas.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Daftar Program Penghijauan**

* Heading rata kiri: `Pilih Tujuan Donasi`.
* Tidak menampilkan deskripsi tambahan di bawah heading.
* Daftar program ditampilkan dalam grid card:

  * Desktop: tiga kolom.
  * Tablet: dua kolom.
  * Mobile: dua kolom.
* Jaga jarak antarkartu konsisten dan tinggi visual seluruh card tetap seimbang.



##### **Struktur Card Program**

* **Ilustrasi program:**

  * Diletakkan pada bagian atas card.
  * Orientasi landscape dengan rasio sekitar **16:9**.
  * Memenuhi lebar card dan mengikuti radius sudut bagian atas.
* **Tag program:** badge kecil pada sisi kiri atas area ilustrasi.
* **Informasi program:**

  * Nama program sebagai heading utama.
  * Deskripsi singkat, maksimal sekitar tiga baris.
  * Nama mitra penghijauan.
  * Lokasi dan fokus program.
* **CTA:** `Pilih program` pada bagian bawah card, dengan ikon panah kecil di sisi kanan.
* Card memiliki border tipis, latar putih.



##### **Data dan Copy Program**

**Program 1 — Restorasi Hutan Mangrove**

* Tag: `PESISIR \& MANGROVE`.
* Deskripsi: `Mendukung pemulihan kawasan pesisir melalui penanaman dan perawatan mangrove bersama masyarakat setempat.`
* Mitra: `Mitra Konservasi Pesisir`.
* Lokasi: `Demak, Jawa Tengah`.
* Fokus: `Perlindungan pesisir`.
* Jenis kontribusi pada preview: `Pemulihan ekosistem pesisir`.

**Program 2 — Hutan Hujan Tropis**

* Tag: `REBOISASI HUTAN`.
* Deskripsi: `Mendorong tumbuhnya kembali hutan tropis melalui penanaman pohon lokal dan pemulihan area terdegradasi.`
* Mitra: `Mitra Rehabilitasi Hutan`.
* Lokasi: `Kalimantan Timur`.
* Fokus: `Pemulihan tutupan hutan`.
* Jenis kontribusi pada preview: `Rehabilitasi hutan`.

**Program 3 — Ruang Hijau Perkotaan**

* Tag: `KOTA LEBIH HIJAU`.
* Deskripsi: `Mendukung penambahan pohon peneduh dan ruang hijau agar lingkungan perkotaan terasa lebih nyaman.`
* Mitra: `Mitra Ruang Terbuka Hijau`.
* Lokasi: `Jakarta, DKI Jakarta`.
* Fokus: `Pohon peneduh kota`.
* Jenis kontribusi pada preview: `Penghijauan perkotaan`.

**Program 4 — Pemulihan Daerah Aliran Sungai**

* Tag: `KONSERVASI AIR`.
* Deskripsi: `Mendukung vegetasi di kawasan aliran sungai untuk membantu menjaga tanah, air, dan area resapan.`
* Mitra: `Mitra Konservasi DAS`.
* Lokasi: `Bogor, Jawa Barat`.
* Fokus: `Tanah dan resapan air`.
* Jenis kontribusi pada preview: `Konservasi tanah dan air`.

**Program 5 — Kebun Pohon Komunitas**

* Tag: `AKSI KOMUNITAS`.
* Deskripsi: `Mendukung kelompok warga menumbuhkan kebun pohon yang dirawat bersama dan memberi manfaat jangka panjang.`
* Mitra: `Mitra Penggerak Komunitas`.
* Lokasi: `Yogyakarta, DI Yogyakarta`.
* Fokus: `Penghijauan warga`.
* Jenis kontribusi pada preview: `Penghijauan bersama warga`.

**Program 6 — Koridor Satwa \& Biodiversitas**

* Tag: `KEANEKARAGAMAN HAYATI`.
* Deskripsi: `Mendukung koridor hijau yang menghubungkan habitat dan membantu menjaga keanekaragaman hayati.`
* Mitra: `Mitra Perlindungan Habitat`.
* Lokasi: `Sumatera, Indonesia`.
* Fokus: `Konektivitas habitat`.
* Jenis kontribusi pada preview: `Perlindungan habitat`.



##### **Footer**

* Tidak ada CTA footer. Pemilihan program dilakukan melalui CTA pada masing-masing card.



\-----

### **Step 2B: Riwayat Donasi**

##### **Header**

* Tombol Kembali mengembalikan pengguna ke Pilih Aktivitas.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Riwayat dan Akumulasi Donasi**

* Heading rata kiri: `Riwayat Donasi`.
* Heading berada di atas card total akumulasi dan ikut bergulir bersama Content.

**Sticky Summary dan Search**

* Card total akumulasi dan search bar berada dalam satu kelompok sticky tepat di bawah Header modal.
* Kelompok sticky menggunakan latar putih atau gradasi putih-hijau, shadow lembut, dan garis bawah tipis.

**Card Total Akumulasi Donasi**

* Label uppercase: `TOTAL AKUMULASI DONASI`.
* Tampilkan total nominal seluruh transaksi donasi berstatus SUCCESS.
* Tampilkan dua metric:

  * `Donasi berhasil` — jumlah transaksi sukses.
  * `Telah disalurkan` — jumlah transaksi dengan status penyaluran `DISTRIBUTED`.
* Total nominal dan jumlah transaksi hanya menghitung donasi SUCCESS. Transaksi Pending dan Gagal tidak masuk ke akumulasi.

**Search Bar**

* Satu input pencarian full-width dan rata tengah.
* Placeholder: `Cari program atau nomor referensi`.
* Pencarian mencocokkan nama program, nomor referensi, status pembayaran, dan status penyaluran.
* Hasil diperbarui langsung ketika pengguna mengetik.

**Daftar Riwayat Donasi**

* Daftar disusun satu kolom secara vertikal dengan jarak antarkartu yang konsisten.
* Urutkan transaksi berdasarkan tanggal/waktu terbaru ke terlama.
* Setiap card riwayat menampilkan:

  * Thumbnail ilustrasi program berbentuk persegi pada sisi kiri.
  * Nama program sebagai informasi utama.
  * Tanggal dan waktu transaksi dengan format Indonesia/WIB.
  * Nomor referensi transaksi pada baris yang sama dengan tanggal/waktu.
  * Dua status badge terpisah:

    * Status pembayaran: `Berhasil Dibayar`, `Pending`, atau `Gagal`.
    * Status penyaluran: `Menunggu Penyaluran`, `Telah Disalurkan`, atau `Belum disalurkan`.
  * Nominal donasi pada sisi kanan card.
* Nominal donasi menggunakan warna hijau dengan bobot font lebih tegas.
* Hover card memberi perubahan border/shadow secara halus dan sedikit gerakan naik.
* Pada mobile, thumbnail dan informasi berada pada baris atas. Nominal berpindah ke baris berikutnya di bawah informasi program.

**Empty State**

* Ditampilkan apabila belum ada riwayat donasi.
* Ikon daun berada di bagian atas/tengah.
* Teks: `Belum ada riwayat donasi.`
* Sisakan ruang pada bagian bawah daftar agar tombol floating sertifikat tidak menutupi konten.

**Floating CTA — Download Sertifikat**

* Tombol berada di kanan bawah area modal, di atas area daftar riwayat.
* Desktop: tombol horizontal dengan ikon unduh dan label `Download sertifikat`.
* Gunakan gradasi hijau, teks dan ikon putih, radius membulat, serta shadow lembut.
* Mobile: pertahankan posisi kanan bawah dengan ukuran lebih compact dan area sentuh yang memadai.
* Sisakan padding bawah pada daftar riwayat agar item terakhir tidak tertutup tombol floating.
* Klik tombol menghasilkan sertifikat apresiasi berformat PNG.

**Isi Sertifikat Dinamis**

* Gunakan artwork sertifikat U-LET sebagai latar penuh.
* Isi sertifikat:

  * Nama penerima: nama pengguna aktif.
  * Tanggal Awal Donasi: tanggal transaksi SUCCESS paling awal.
  * Tanggal Penerbitan: tanggal sertifikat dibuat/diunduh.
  * Total Donasi: akumulasi seluruh transaksi SUCCESS.
* Kedua tanggal menggunakan baseline teks yang sama dan alignment yang konsisten.
* Total Donasi pada sertifikat harus sama dengan total akumulasi pada halaman Riwayat Donasi.
* Apabila belum ada transaksi SUCCESS, gunakan tanggal penerbitan sebagai tanggal awal donasi dan tampilkan total donasi Rp0.
* Nama file unduhan menggunakan kode sertifikat unik dengan pola `U-LET\_Sertifikat\_ULET-CERT-\[tanggal]-\[kode-unik].png`.



\-----

### **Step 3: Isi Nominal Donasi**

##### **Header**

* Tombol Kembali mengembalikan pengguna ke Pilih Tujuan Donasi.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Input Nominal dan Preview Program**

* Konten utama dibagi menjadi dua panel sejajar pada desktop:

  * **Panel kiri:** pilihan preset dan input nominal donasi.
  * **Panel kanan:** preview program yang telah dipilih.
* Lebar panel nominal sedikit lebih besar daripada panel preview.
* Pada mobile, panel nominal ditampilkan terlebih dahulu, kemudian preview program dalam satu kolom.

**Panel Kiri — Isi Nominal Donasi**

* Heading: `Isi Nominal Donasi`.
* Preset nominal ditampilkan dalam grid tiga kolom.
* Sediakan sembilan pilihan nominal:

|Baris|Pilihan 1|Pilihan 2|Pilihan 3|
|-|-:|-:|-:|
|1|Rp10.000|Rp25.000|Rp50.000|
|2|Rp100.000|Rp200.000|Rp500.000|
|3|Rp1.000.000|Rp2.000.000|Rp5.000.000|

* Setiap preset berupa button compact dengan border tipis, latar netral, radius membulat, dan nominal rata tengah.
* State preset terpilih:

  * Border hijau.
  * Latar hijau sangat lembut.
  * Penekanan visual halus di sekeliling preset.
* Di bawah preset terdapat label: `Atau masukkan nominal sendiri`.
* Input nominal:

  * Prefix `Rp` pada sisi kiri.
  * Placeholder: `Masukkan nominal`.
  * Gunakan input angka dan keyboard numerik pada perangkat mobile.
  * Format nilai menggunakan pemisah ribuan Rupiah.
* Helper text: `Masukkan nominal donasi dalam rupiah.`
* Area pesan validasi berada tepat di bawah input/helper text dan tidak menggeser layout secara berlebihan.

**Panel Kanan — Preview Program**

* Ilustrasi program terpilih berada pada bagian atas panel dan memenuhi lebar panel.
* Informasi di bawah ilustrasi:

  * Eyebrow: `TUJUAN DONASI TERPILIH`.
  * Nama program.
  * Deskripsi program.
  * Grid informasi dua kolom yang memuat Mitra Penghijauan, Lokasi Program, Fokus Program, dan Jenis Kontribusi.
* Preview selalu mengikuti program yang dipilih pada tahap sebelumnya.



##### **Footer**

* Satu tombol utama full-width: `Lanjutkan`.
* Tombol berada pada area Footer modal dan tetap terlihat ketika Content di-scroll.
* Tombol aktif setelah nominal donasi valid.

##### **Validasi Nominal Donasi**

* Nominal wajib berupa bilangan bulat positif lebih dari Rp0.
* Input kosong, nol, nilai negatif, karakter non-angka, atau angka yang tidak aman untuk perhitungan tidak dapat dilanjutkan.
* Klik preset mengisi input nominal secara otomatis.
* Input manual memperbarui state preset berdasarkan nominal yang sama. Jika nominal tidak cocok dengan preset, tidak ada preset yang ditandai aktif.
* Jika validasi gagal, tampilkan pesan singkat di bawah input dan pertahankan nilai yang sedang dikoreksi.



\-----

### **Step 4: Pemilihan Sumber Dana**

##### **Header**

* Tombol Kembali mengembalikan pengguna ke Isi Nominal Donasi.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Pilih Sumber Dana**

* Heading rata kiri: `Pilih Sumber Dana`.
* Card ringkasan pembayaran diletakkan tepat di bawah heading:

  * Label: `Total Pembayaran`.
  * Nominal donasi ditampilkan dengan ukuran besar dan rata tengah.
  * Gunakan latar hijau lembut dan kontras teks yang jelas.
* Daftar sumber dana disusun vertikal dalam bentuk row card.
* Sumber dana yang tersedia: Menyesuaikan Akun tertaut.



##### **Struktur Row Sumber Dana**

* Logo penyedia berada pada tile persegi dengan rasio **1:1**.
* Nama penyedia berada di bagian tengah/kiri.
* Saldo tersedia berada pada sisi kanan sebelum kontrol pilihan.
* Radio button berada pada sisi paling kanan.
* Logo menggunakan `object-fit: contain`, mempertahankan rasio asli, dan tidak terpotong atau terdistorsi.
* Seluruh row dapat dipilih; klik pada radio atau area row memilih sumber dana tersebut.



##### **State Sumber Dana**

* **Default:** tidak ada row terpilih.
* **Selected:** border hijau, latar hijau lembut, dan radio terisi.
* **Saldo tidak mencukupi:** row ditampilkan dengan emphasis visual lebih rendah; radio tidak dapat dipilih.
* Saldo sumber dana harus sama dengan atau lebih besar daripada total donasi.
* Satu transaksi donasi menggunakan tepat satu sumber dana. Jangan menampilkan pembagian nominal, input alokasi, atau pilihan Multi-Payment.



##### **Footer**

* Satu tombol utama full-width: `Lanjutkan`.
* Tombol aktif setelah satu sumber dana dipilih dan saldo sumber tersebut mencukupi total pembayaran.



\-----

### **Step 5: Ringkasan Donasi**

##### **Header**

* Tombol Kembali mengembalikan pengguna ke Pemilihan Sumber Dana.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Ringkasan Transaksi**

* Heading rata tengah: `Ringkasan Donasi`.
* **Card Nominal Donasi:**

  * Label: `Nominal donasi`.
  * Nominal donasi ditampilkan dengan ukuran besar.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal menggunakan format lokal Indonesia dan zona waktu WIB.
* **Card Program Donasi:**

  * Thumbnail ilustrasi program pada sisi kiri.
  * Label kecil: `TUJUAN DONASI`.
  * Nama program.
  * Nama mitra penghijauan dan lokasi program.
* **Card Detail Transaksi:**

  * Heading: `Detail Transaksi`.
  * Baris informasi menggunakan label di sisi kiri dan nilai rata kanan.
  * Urutan baris:

    1. Jenis Transaksi — `Donasi Pohon`.
    2. Kategori Transaksi — `Sosial \& Keluarga`.
    3. Nominal Donasi — nominal sesuai input.
    4. Biaya Admin — `Rp0`.
    5. Total Pembayaran — nominal donasi ditambah biaya admin.
    6. Sumber Dana — nama penyedia yang dipilih.
* Gunakan garis pemisah tipis antarbaris.
* Baris Total Pembayaran menggunakan aksen hijau dan bobot font lebih tegas.
* Nama program, mitra, dan sumber dana harus dapat wrap tanpa membuat card melebar.



##### **Footer**

* Satu tombol utama full-width: `Konfirmasi Donasi`.
* Klik CTA membuka Konfirmasi PIN.



\-----

### **Step 6: Konfirmasi PIN**

##### **Header**

* Tombol Kembali mengembalikan pengguna ke Ringkasan Donasi.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Input PIN**

* Seluruh konten PIN disusun dalam satu kolom dan dipusatkan secara horizontal.
* Ikon gembok berada pada tile hijau lembut di bagian atas.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui donasi sebesar \[nominal donasi].`
* Indikator PIN terdiri dari enam titik yang tersusun horizontal:

  * Setiap digit yang dimasukkan mengubah satu titik menjadi terisi.
  * PIN tidak pernah ditampilkan sebagai karakter angka.
* Counter jumlah digit ditampilkan di bawah indikator, contoh `3/6 digit`.
* Numeric keypad berada di tengah dengan grid tiga kolom:

  * Baris 1: `1`, `2`, `3`.
  * Baris 2: `4`, `5`, `6`.
  * Baris 3: `7`, `8`, `9`.
  * Baris 4: `C`, `0`, `⌫`.
* Tombol `C` menghapus seluruh digit PIN. Tombol `⌫` menghapus satu digit terakhir.
* Keypad menggunakan card kecil dengan border halus, radius membulat, dan state hover/pressed.
* Pesan validasi PIN ditampilkan di bawah keypad.
* Keterangan PIN demo: `123456`.



##### **Panel Simulasi Hasil Transaksi**

* Letakkan panel setelah keypad dengan latar netral lembut, border tipis, dan radius membulat.
* Judul: `Simulasi hasil transaksi`.
* Dua opsi checkbox:

  * `Simulasikan status Pending`.
  * `Simulasikan transaksi Gagal`.
* Kedua opsi saling eksklusif. Memilih satu opsi menghapus pilihan pada opsi lainnya.



##### **Footer**

* Satu tombol utama full-width: `Konfirmasi`.
* Tombol aktif setelah enam digit PIN terisi.
* Jika PIN tidak sesuai, tampilkan pesan `PIN tidak sesuai. Silakan coba kembali.`, kosongkan indikator enam digit, dan minta pengguna memasukkan ulang PIN.



\-----

### **Step 7A: Donasi Berhasil (SUCCESS)**

##### **Header**

* Tombol Kembali tidak ditampilkan.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Receipt / Bukti Donasi**

* Gunakan permukaan putih, border tipis, radius membulat, dan shadow lembut.
* Bagian atas receipt memiliki aksen garis hijau tipis.
* Susunan elemen receipt:

  * Logo full resmi U-LET pada panel putih kecil dengan sudut membulat.
  * Caption di bawah logo: `BUKTI DONASI POHON`.
  * Indikator status berhasil berupa ikon centang di dalam lingkaran hijau.
  * Heading: `Donasi Pohon Berhasil`.
  * Nominal donasi ditampilkan dengan ukuran besar dan aksen hijau.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal.
  * Divider sebelum detail transaksi.
  * Detail transaksi dalam urutan:

    1. Jenis Transaksi — `Donasi Pohon`.
    2. Kategori Transaksi — `Sosial \& Keluarga`.
    3. Program Donasi — nama program terpilih.
    4. Mitra Penghijauan — nama mitra terpilih.
    5. Sumber Dana — nama penyedia yang digunakan.
  * Bagian bawah receipt: `Terima kasih telah menggunakan U-LET` dan nomor referensi transaksi.
* Pesan status tambahan tidak ditampilkan pada state SUCCESS.



##### **Footer SUCCESS**

* Dua tombol ditampilkan dalam satu baris:

  * Tombol utama `Selesai` mengisi sisa lebar Footer.
  * Tombol ikon `Download` berbentuk persegi dengan rasio **1:1**.
* Tinggi tombol Selesai dan Download harus sama.
* Klik Download menghasilkan bukti donasi berformat PNG.
* Klik Selesai mengembalikan modal ke Pilih Aktivitas. Saat pengguna memulai donasi baru, seluruh data alur sebelumnya dimulai kembali dalam kondisi kosong.



\-----

### **Step 7B: Transaksi Sedang Diproses (PENDING)**

##### **Header**

* Tombol Kembali tidak ditampilkan.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Receipt / Status Transaksi**

* Gunakan struktur receipt yang sama dengan state SUCCESS.
* Indikator status menggunakan ikon jam/proses dengan warna amber.
* Heading: `Transaksi Sedang Diproses`.
* Pesan: `Pembayaran donasi sedang menunggu konfirmasi.`
* Nominal, tanggal/waktu, detail transaksi, dan nomor referensi tetap ditampilkan.
* Bagian bawah receipt menampilkan label `Status transaksi · Pending` dan nomor referensi.
* Transaksi dicatat sebagai `PENDING` dan tidak menambah total akumulasi donasi.
* Status penyaluran belum dinyatakan berhasil.



##### **Footer PENDING**

* Satu tombol utama full-width: `Perbarui Status`.
* Klik tombol memeriksa status transaksi yang sama, bukan membuat transaksi donasi baru.
* Apabila transaksi terkonfirmasi sukses, tampilkan state SUCCESS dengan nominal, tanggal/waktu, detail, dan nomor referensi yang sama.



\-----

### **Step 7C: Donasi Belum Berhasil (FAILED)**

##### **Header**

* Tombol Kembali tidak ditampilkan.
* Judul `Donasi Pohon` berada di tengah.
* Tombol X berada di sisi kanan.



##### **Content — Receipt / Status Transaksi**

* Gunakan struktur receipt yang sama dengan state SUCCESS.
* Indikator status menggunakan ikon silang dengan warna merah.
* Heading: `Donasi Pohon Belum Berhasil`.
* Pesan: `Transaksi tidak berhasil diproses. Silakan coba kembali.`
* Nominal, tanggal/waktu, detail transaksi, dan nomor referensi tetap ditampilkan.
* Bagian bawah receipt menampilkan label `Status transaksi · Gagal` dan nomor referensi.
* Transaksi dicatat sebagai `FAILED` dan tidak menambah total akumulasi donasi.
* Saldo sumber dana tidak dikurangi pada hasil gagal.



##### **Footer FAILED**

* Satu tombol utama full-width: `Coba Lagi`.
* Klik Coba Lagi mengembalikan pengguna ke Konfirmasi PIN untuk percobaan ulang.
* Program, nominal, dan sumber dana yang dipilih tetap dipertahankan. PIN dan pilihan simulasi hasil transaksi direset.



\-----

### **Alur Perpindahan Tampilan**

* **Donasi berhasil:** Pilih Aktivitas → Pilih Tujuan Donasi → Isi Nominal Donasi → Pemilihan Sumber Dana → Ringkasan Donasi → Konfirmasi PIN → SUCCESS → Selesai / Download bukti donasi.
* **Donasi pending:** Pilih Aktivitas → Pilih Tujuan Donasi → Isi Nominal Donasi → Pemilihan Sumber Dana → Ringkasan Donasi → Konfirmasi PIN → PENDING → Perbarui Status → SUCCESS apabila pembayaran terkonfirmasi.
* **Donasi gagal:** Pilih Aktivitas → Pilih Tujuan Donasi → Isi Nominal Donasi → Pemilihan Sumber Dana → Ringkasan Donasi → Konfirmasi PIN → FAILED → Coba Lagi → Konfirmasi PIN.
* **Melihat riwayat:** Pilih Aktivitas → Riwayat Donasi → cari/lihat transaksi → Download Sertifikat.
* Navigasi Kembali mempertahankan data input yang masih valid selama pengguna berada dalam alur donasi yang sama.

