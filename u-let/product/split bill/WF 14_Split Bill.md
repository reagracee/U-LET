# **Wireframe - Split Bill**

\-----



### **Main Layout (Type: Modal / Overlay di atas Dashboard)**

* Menu Split Bill dibuka dari layanan Split Bill pada Dashboard.
* Seluruh area Dashboard di belakang panel diberi efek redup dan blur.
* Area Dashboard di belakang panel tidak menerima interaksi selama panel Split Bill terbuka.
* Panel Split Bill ditampilkan di tengah viewport.
* Struktur panel:

  * **Header (Type: Stay at Top / Non-Scroll):** navigasi Kembali, judul Split Bill, dan tombol X.
  * **Content (Type: Scroll):** area isi setiap tampilan Split Bill.
  * **Footer (Type: Stay at Bottom / Non-Scroll):** tombol aksi sesuai tampilan yang sedang dibuka.
* Hanya area Content yang melakukan scroll. Header dan Footer tidak ikut bergulir.
* Lebar konten mengikuti lebar panel dengan padding horizontal konsisten.



\-----

### **Header Split Bill (Type: Stay at Top / Non-Scroll)**

* Judul `Split Bill` berada di tengah header.
* Tombol **Kembali** berada di pojok kiri atas:

  * Tidak ditampilkan pada Menu Split Bill, Ringkasan Split Bill yang baru dibuat, dan Ringkasan Akhir Transaksi.
  * Ditampilkan pada tampilan Kelola Split Bill, Riwayat Split Bill, form Buat Split Bill, Tambah Anggota, Detail Split Bill, Konfirmasi Pembatalan, Pilih Sumber Dana, dan Konfirmasi PIN.
  * Mengembalikan pengguna ke tampilan sebelumnya sesuai konteks tanpa menghilangkan data form, anggota, alokasi, atau pilihan sumber dana yang sudah diisi.
* Tombol **X** berada di pojok kanan atas dan ditampilkan pada seluruh tampilan.
* Posisi judul harus tetap berada di tengah secara horizontal, tidak bergeser karena lebar tombol Kembali.



\-----

### **Menu Split Bill (Main Menu)**

* Content hanya menampilkan tiga destination card dalam satu grid.
* Urutan card dari kiri ke kanan:

  * **Riwayat Split Bill** — icon riwayat; deskripsi: `Lihat tagihan yang sudah selesai atau dibatalkan.`
  * **Kelola Split Bill** — icon wallet; deskripsi: `Pantau tagihan yang kamu buat atau terima.`
  * **Buat Split Bill** — icon receipt; deskripsi: `Buat pembagian tagihan bersama teman.`
* Setiap card memiliki:

  * Icon utama di bagian atas / sisi kiri sesuai lebar layar.
  * Nama menu sebagai teks utama.
  * Deskripsi singkat di bawah nama menu.
  * Icon panah pada sisi kanan bawah card sebagai penanda aksi.
* Seluruh area card dapat diklik.



\-----

### **Kelola Split Bill**

##### **Page Heading:**

* Judul: `Kelola Split Bill`.
* Badge jumlah tagihan aktif berada di sisi kanan judul, menggunakan format `{{jumlah}} aktif`.
* Jumlah pada badge mengikuti tab yang sedang dipilih.



##### **Tab Split Bill (Type: Sticky di dalam Content):**

* Dua tab ditampilkan sejajar dengan lebar sama:

  * `Split Bill Dibuat`.
  * `Split Bill Diterima`.
* Tab aktif menggunakan latar putih dan penanda visual aktif; tab tidak aktif menggunakan latar netral.
* Tab berada tepat di bawah Page Heading pada posisi awal.
* Ketika Content di-scroll, tab menempel pada bagian atas area scroll tepat di bawah Header panel. Tab tidak ikut bergulir ke luar viewport dan tidak menutupi Header.
* Perpindahan tab mengganti daftar tagihan tanpa mengubah struktur card.



##### **Daftar Split Bill (Full Width / One Column):**

* Daftar tagihan ditampilkan vertikal dalam satu kolom.
* Setiap tagihan menggunakan satu card full-width.
* Struktur card:

  * **Area identitas (Sisi kiri):**

    * Nama Split Bill.
    * Informasi pembuat: `Dibuat oleh Kamu` atau `Dibuat oleh {{nama pembuat}}`.
    * Tanggal pembuatan.
    * Badge status atau progres pembayaran.
  * **Area nominal (Sisi kanan):**

    * Label: `Bagian kamu`.
    * Nominal bagian pengguna saat ini.
  * **Progress pembayaran:**

    * Jumlah anggota eksternal yang sudah membayar dibandingkan seluruh anggota eksternal, contoh: `2/3 pembayaran`.
    * Progress bar dan persentase pembayaran.
    * Pembuat tidak dihitung sebagai pembayaran eksternal.
  * **Area CTA:** rata kanan di bagian bawah card, dipisahkan garis tipis dari konten card.



##### **Tab Split Bill Dibuat:**

* Menampilkan tagihan aktif yang dibuat oleh pengguna saat ini.
* CTA pada setiap card:

  * `Detail`.
  * `Batalkan`.
* Kedua CTA memiliki lebar masing-masing seperempat area card, berada berdampingan dan rata kanan. Teks di dalam tombol tetap rata tengah.
* `Detail` membuka Detail Split Bill dengan konteks pembuat.
* `Batalkan` membuka konfirmasi pembatalan untuk tagihan terkait.



##### **Tab Split Bill Diterima:**

* Menampilkan tagihan aktif dari pengguna lain yang melibatkan pengguna saat ini sebagai anggota dan belum dibayar.
* Informasi pembuat menampilkan nama pengirim / pembuat tagihan.
* CTA pada setiap card:

  * `Detail`.
  * `Bayar`.
* Kedua CTA memiliki lebar masing-masing seperempat area card, berada berdampingan dan rata kanan. Teks di dalam tombol tetap rata tengah.
* `Detail` membuka Detail Split Bill dengan konteks penerima.
* `Bayar` membuka tampilan Pilih Sumber Dana untuk nominal bagian pengguna saat ini.



##### **Empty State Kelola:**

* Ditampilkan apabila tab aktif tidak memiliki tagihan.
* Icon receipt di bagian atas.
* Judul dan deskripsi menyesuaikan tab:

  * Dibuat: `Belum ada Split Bill dibuat` — `Split Bill yang kamu buat akan muncul di sini.`
  * Diterima: `Belum ada Split Bill diterima` — `Tagihan dari pengguna U-LET lain akan muncul di sini.`



\-----

### **Riwayat Split Bill**

##### **Page Heading:**

* Judul: `Riwayat Split Bill`.
* Badge jumlah riwayat berada di sisi kanan judul, menggunakan format `{{jumlah}} riwayat`.
* Jumlah badge mengikuti tab yang sedang dipilih.



##### **Tab Riwayat (Type: Sticky di dalam Content):**

* Dua tab ditampilkan sejajar dengan lebar sama:

  * `Split Bill Dibuat`.
  * `Split Bill Diterima`.
* Gaya visual, ukuran, posisi, dan perilaku sticky sama dengan tab pada Kelola Split Bill.
* Ketika Content di-scroll, tab tetap menempel tepat di bawah Header panel.



##### **Daftar Riwayat (Full Width / One Column):**

* Daftar ditampilkan vertikal dalam satu kolom menggunakan card dengan struktur dasar yang sama seperti Kelola Split Bill.
* Setiap card menampilkan:

  * Nama Split Bill.
  * Nama pembuat.
  * Tanggal pembuatan.
  * Badge status akhir.
  * Nominal bagian pengguna dengan label `Bagian kamu`.
* CTA `Detail` berada di sisi kanan bawah card dengan lebar seperempat area card. Teks tombol rata tengah.
* Riwayat tagihan yang dibuat dan telah lunas dapat menampilkan informasi tambahan `Dana diterima {{nominal}}`.
* Riwayat tagihan diterima yang dananya telah dikembalikan dapat menampilkan informasi `Dana telah dikembalikan`.



##### **Tab Split Bill Dibuat:**

* Menampilkan Split Bill yang dibuat pengguna saat ini dengan status `Selesai` atau `Dibatalkan`.



##### **Tab Split Bill Diterima:**

* Menampilkan Split Bill yang diterima pengguna saat ini apabila bagian pengguna sudah dibayar, dana telah dikembalikan, atau tagihan dibatalkan.



##### **Empty State Riwayat:**

* Icon receipt di bagian atas.
* Judul: `Belum ada riwayat Split Bill`.
* Deskripsi: `Riwayat akan muncul setelah pembayaran selesai atau tagihan dibatalkan.`



\-----

### **Form Buat Split Bill**

##### **Page Heading:**

* Judul: `Buat Split Bill`.



##### **Form Content (Full Width / One Column):**

* Seluruh field disusun vertikal dengan jarak antar-field yang konsisten.
* **Foto tagihan (Opsional):**

  * Upload area menggunakan border putus-putus dan icon gambar.
  * Teks utama: `Tambah foto tagihan`.
  * Keterangan: `Opsional · JPG, PNG, atau WEBP`.
  * Setelah file dipilih, tampilkan preview gambar memenuhi area upload dengan rasio yang sesuai dan `object-fit: cover`.
  * Tampilkan aksi `Hapus foto` ketika gambar sudah dipilih.
* **Nama Split Bill (Wajib):**

  * Input teks satu baris.
  * Placeholder: `Contoh: Makan Bersama`.
  * Maksimal 70 karakter.
  * Helper text: `Gunakan nama yang mudah dikenali semua anggota.`
* **Total Split Bill (Wajib):**

  * Input angka dengan prefix tetap `Rp` di sisi kiri.
  * Placeholder: `Contoh: 150000`.
  * Maksimal 15 digit. Karakter selain angka tidak diterima.
  * Nominal ditampilkan sebagai angka Rupiah pada ringkasan.
* **Kategori Transaksi (Wajib):**

  * Dropdown dengan placeholder `Pilih kategori transaksi`.
  * Pilihan kategori:

    * Kebutuhan Pokok.
    * Tagihan.
    * Kesehatan.
    * Perawatan Diri.
    * Transportasi.
    * Gaya Hidup \& Hiburan.
    * Kewajiban Finansial.
    * Sosial \& Keluarga.
    * Lainnya.
* **Keterangan (Opsional):**

  * Textarea multi-baris.
  * Placeholder: `Tambahkan detail atau catatan untuk anggota Split Bill`.
  * Maksimal 600 karakter.



##### **Footer:**

* Dua CTA dengan lebar sama:

  * Tombol sekunder: `Batal`.
  * Tombol utama: `Lanjut` dengan icon panah.
* Tombol `Lanjut` membuka area Tambah Anggota setelah Nama Split Bill, Total Split Bill, dan Kategori Transaksi valid.
* Validasi field wajib menampilkan pesan pada field terkait dan mengarahkan fokus ke field pertama yang belum valid.



\-----

### **Tambah Anggota dan Alokasi Tagihan**

##### **Page Heading:**

* Judul: `Tambah Anggota`.



##### **Ringkasan Tagihan (Full Width):**

* Dua informasi ditampilkan dalam satu card horizontal:

  * **Nama Split Bill:** nama sesuai field sebelumnya.
  * **Total tagihan:** nominal total dalam format Rupiah.
* Nama dan nominal dibedakan melalui bobot teks dan warna, tetapi tetap dalam satu komponen ringkas.



##### **Pencarian Anggota:**

* Label: `Cari anggota`.
* Search bar dengan icon kaca pembesar di sisi kiri.
* Placeholder: `Cari nama atau nomor telepon`.
* Helper text: `Cari pengguna terdaftar U-LET menggunakan nama atau nomor telepon.`
* Pencarian berjalan langsung saat pengguna mengetik dan mencocokkan nama maupun nomor telepon.
* Hasil pencarian ditampilkan sebagai popover / dropdown tepat di bawah search bar.
* Setiap hasil pencarian menampilkan avatar inisial, nama lengkap, nomor telepon, dan tombol `Tambah` dengan icon plus.
* Tampilkan jumlah hasil pencarian pada bagian atas daftar.
* Pengguna yang sudah ditambahkan tidak muncul lagi pada hasil pencarian.
* Apabila tidak ada hasil yang cocok, tampilkan pesan `Pengguna tidak ditemukan atau sudah ditambahkan.`
* Nomor telepon ditampilkan dalam format internasional `+62` dengan pemisah yang mudah dibaca. Pencarian tetap menerima format lokal `08…`, format `+62…`, maupun angka tanpa awalan negara yang cocok.



##### **Daftar Anggota Terpilih:**

* Subheading: `Anggota Split Bill`.
* Counter jumlah anggota berada di sisi kanan subheading, menggunakan format `{{jumlah}} orang`.
* Pengguna yang membuat tagihan otomatis ditambahkan sebagai anggota pertama dengan role `Pembuat · Kamu`.
* Setiap anggota ditampilkan dalam member row full-width dengan susunan:

  * Avatar berbentuk tile persegi membulat berisi inisial nama.
  * Nama anggota.
  * Nomor telepon dalam format `+62`.
  * Label peran `Pembuat · Kamu` atau `Anggota`.
  * Input nominal bagian dengan prefix `Rp` di sisi kanan.
  * Tombol hapus anggota pada baris anggota selain pembuat.
* Baris pembuat menggunakan latar hijau sangat muda dan indikator centang sebagai penanda pembuat. Baris pembuat tidak menampilkan tombol hapus.
* Input nominal setiap anggota dimulai dalam kondisi **kosong**. Jangan mengisi nominal otomatis ketika anggota ditambahkan.
* Pengguna dapat mengubah nominal bagian setiap anggota secara manual.
* Tombol hapus hanya mengeluarkan anggota terkait dan menghapus nilai alokasinya.



##### **Aksi Bagi Rata:**

* Tombol `Bagi Rata` ditampilkan full-width tepat di bawah daftar anggota dan sebelum ringkasan alokasi.
* Tombol menggunakan icon pembagian rata dan warna aksen hijau lembut. Tampilan cukup menonjol untuk dikenali, tetapi tidak lebih dominan daripada CTA utama.
* Ketika ditekan, total tagihan dibagi rata ke seluruh anggota termasuk pembuat.
* Apabila pembagian menyisakan rupiah, sisa pembulatan dibagikan satu per satu kepada anggota dari urutan teratas agar jumlah akhir tetap sama persis dengan total tagihan.
* Klik `Bagi Rata` hanya memperbarui nilai input dan ringkasan alokasi. Posisi scroll tetap berada di lokasi saat tombol ditekan.



##### **Ringkasan Alokasi:**

* Diletakkan tepat di bawah tombol Bagi Rata.
* Menampilkan:

  * `Total dialokasikan` — jumlah nominal seluruh anggota.
  * `Total tagihan` — nominal total Split Bill.
  * Progress bar yang menggambarkan rasio total dialokasikan terhadap total tagihan.
  * Persentase alokasi.
  * Status selisih:

    * `Alokasi sudah sesuai` apabila total alokasi sama dengan total tagihan.
    * `Kurang {{nominal}}` apabila alokasi belum mencukupi.
    * `Kelebihan {{nominal}}` apabila alokasi melebihi total tagihan.
    * `Masukkan total tagihan` apabila total tagihan belum tersedia.
* Progress bar berhenti pada 100% ketika alokasi mencapai atau melampaui total tagihan.
* Teks bantuan di bawah ringkasan: `Pembuat otomatis dihitung sebagai satu anggota. Total seluruh bagian harus sama persis dengan total tagihan.`



##### **Validasi Alokasi:**

* Minimal terdapat dua anggota: pembuat dan minimal satu anggota lain.
* Nominal bagian setiap anggota harus terisi dan minimal Rp1.
* Total seluruh nominal bagian harus sama persis dengan Total Split Bill.
* Tombol `Buat Split Bill` hanya aktif apabila seluruh validasi terpenuhi.



##### **Footer:**

* Satu tombol utama `Buat Split Bill` memenuhi lebar Footer.
* Tombol membuat tagihan dan membuka Ringkasan Split Bill yang baru dibuat.



\-----

### **Ringkasan Split Bill yang Baru Dibuat**

* Menggunakan struktur Detail Split Bill dengan data tagihan yang baru disimpan.
* Header tetap menampilkan judul `Split Bill`, tanpa tombol Kembali.
* Tampilkan informasi:

  * Foto tagihan apabila tersedia.
  * Nama Split Bill.
  * Informasi `Dibuat oleh Kamu`.
  * Badge status `Berlangsung`.
  * Card metric `Total Split Bill`.
  * Card metric `Jumlah anggota`.
  * Kategori Transaksi.
  * Nomor pembuat.
  * Tanggal dibuat.
  * Keterangan yang dapat dibuka / ditutup apabila diisi.
  * Rincian seluruh anggota dan nominal bagiannya.
* Status anggota pada saat baru dibuat adalah `Pembuat` untuk pembuat dan `Belum bayar` untuk anggota lain.
* Footer hanya menampilkan tombol utama full-width `Selesai`.
* Tombol `Selesai` mengembalikan pengguna ke Menu Split Bill.



\-----

### **Detail Split Bill**

##### **Header Detail:**

* Header panel menampilkan tombol Kembali, judul `Split Bill`, dan tombol X.
* Tombol Kembali mengembalikan pengguna ke tab asal pada Kelola atau Riwayat Split Bill.



##### **Content Detail:**

* **Foto Tagihan:**

  * Ditampilkan di bagian atas apabila tagihan memiliki foto.
  * Lebar memenuhi area content, rasio lebar sekitar 16:6, sudut membulat, dan gambar menggunakan `object-fit: cover`.
* **Identitas Split Bill:**

  * Nama Split Bill sebagai judul utama.
  * Teks `Dibuat oleh Kamu` atau `Dibuat oleh {{nama pembuat}}`.
  * Badge status di sisi kanan judul.
* **Ringkasan Metric:**

  * Dua card sejajar:

    * `Total Split Bill` — total tagihan.
    * `Jumlah anggota` — jumlah seluruh anggota termasuk pembuat.
* **Ringkasan Dana Diterima:**

  * Hanya ditampilkan pada detail yang dibuat pengguna ketika seluruh anggota eksternal sudah membayar.
  * Icon centang, label `Total dana diterima di U-LET`, nominal dana diterima, serta teks bahwa seluruh anggota selain pembuat sudah menyelesaikan pembayaran.
* **Banner Pembatalan:**

  * Ditampilkan apabila status tagihan `Dibatalkan`.
  * Berisi status pembatalan, tanggal pembatalan, dan informasi pengembalian dana apabila pengguna saat ini sebelumnya sudah membayar.
* **Informasi Tagihan:**

  * Kategori Transaksi.
  * Nomor pembuat.
  * Tanggal dibuat.
* **Keterangan:**

  * Hanya ditampilkan apabila pembuat mengisi keterangan.
  * Menggunakan accordion `Keterangan` dengan aksi `Lihat selengkapnya`.
  * Isi keterangan dibuka pada panel di bawah baris accordion.
* **Rincian Anggota:**

  * Heading `Rincian Anggota` dan jumlah seluruh anggota.
  * Daftar anggota ditampilkan vertikal.
  * Setiap baris menampilkan avatar inisial, nama, nomor telepon, nominal bagian, dan badge status.
  * Pengguna saat ini diberi penanda `(Kamu)`.
  * Status anggota dapat berupa `Pembuat`, `Belum bayar`, `Sudah bayar`, `Dana dikembalikan`, atau `Dibatalkan`.
  * Apabila anggota sudah membayar, tampilkan nama sumber dana dan waktu pembayaran di bawah nomor telepon.
* Apabila tagihan yang dibuat pengguna telah dibatalkan, tampilkan keterangan bahwa tagihan tetap tersimpan di riwayat sebagai catatan.



##### **Footer Detail:**

* Kondisi tagihan dibuat oleh pengguna dan masih aktif:

  * Tampilkan satu tombol danger full-width `Batalkan Split Bill`.
* Kondisi tagihan diterima oleh pengguna, masih aktif, dan bagian pengguna belum dibayar:

  * Tampilkan satu tombol primary full-width `Bayar` dengan icon panah.
* Kondisi tagihan sudah selesai, dibatalkan, atau bagian pengguna sudah dibayar:

  * Tampilkan satu tombol primary full-width `Selesai`.
* Pada detail dari Riwayat, CTA selalu `Selesai` full-width.



\-----

### **Konfirmasi Pembatalan Split Bill**

* Content menggunakan satu panel konfirmasi yang tersusun vertikal dan berada di tengah area content.
* Icon informasi berada di bagian atas.
* Eyebrow: `KONFIRMASI`.
* Judul: `Batalkan Split Bill?`.
* Deskripsi menjelaskan bahwa tagihan akan berhenti berjalan dan dana anggota yang sudah membayar akan dikembalikan ke sumber dana semula.
* Ringkasan nominal menampilkan label `Total Split Bill` dan nominal tagihan.
* Footer memiliki dua tombol dengan lebar sama:

  * Tombol sekunder: `Kembali`.
  * Tombol danger: `Batalkan Split Bill`.
* Setelah pembatalan dikonfirmasi, status tagihan menjadi `Dibatalkan`, tagihan masuk ke Riwayat, dan setiap pembayaran yang sudah dilakukan ditandai telah dikembalikan.



\-----

### **Pilih Sumber Dana untuk Pembayaran**

##### **Page Heading:**

* Judul section: `Pilih Sumber Dana`.



##### **Card Total Pembayaran (Full Width):**

* Card memenuhi seluruh lebar area content.
* Seluruh konten di dalam card rata tengah.
* Label: `Total yang harus dibayarkan`.
* Nominal bagian pengguna ditampilkan dengan ukuran besar dan warna hijau gelap.
* Nama Split Bill ditampilkan sebagai keterangan di bawah nominal.



##### **Daftar Sumber Dana:**

* Heading section: `Sumber Dana`.
* Keterangan di sisi kanan: `Pilih satu sumber`.
* Daftar sumber dana ditampilkan vertikal dalam card / row full-width.
* Setiap row menampilkan:

  * Logo provider pada tile persegi rasio 1:1.
  * Nama sumber dana.
  * Saldo tersedia pada sisi kanan sebelum kontrol pilihan.
  * Radio / check indicator pilihan di sisi paling kanan.
* Pilihan sumber dana:

  * U-LET.
  * GoPay.
  * OVO.
  * DANA.
  * ShopeePay.
* Hanya satu sumber dana yang dapat dipilih untuk satu pembayaran anggota.
* Card sumber dana yang dipilih memiliki border dan latar hijau muda.
* Apabila saldo sumber tidak mencukupi nominal bagian yang harus dibayar:

  * Card tidak dapat dipilih.
  * Tampilkan keterangan `Saldo tidak mencukupi untuk bagian tagihan ini` di bawah informasi sumber.
* Tidak menggunakan pilihan Multi-Payment atau pembagian nominal ke beberapa sumber dana.



##### **Footer:**

* Tombol sekunder `Kembali` di sisi kiri.
* Tombol utama `Lanjutkan` di sisi kanan.
* Tombol Lanjutkan aktif setelah satu sumber dana dipilih dan saldonya mencukupi.



\-----

### **Konfirmasi PIN**

##### **Content:**

* Seluruh konten berada di tengah area panel dengan lebar maksimum yang nyaman dibaca.
* Icon kunci berada di bagian atas dan tepat di tengah.
* Headline: `Masukkan PIN U-LET`.
* Deskripsi: `Masukkan PIN 6 digit untuk mengonfirmasi pembayaran Split Bill sebesar {{nominal bagian}}.`
* Enam indikator PIN ditampilkan berjajar di tengah.

  * Indikator berubah terisi setiap kali satu digit dimasukkan.
  * Angka PIN tidak ditampilkan sebagai karakter.
* Counter jumlah digit di bawah indikator, contoh: `3/6 digit`.
* Numeric keypad ditampilkan dalam grid tiga kolom:

  * Baris pertama: 1, 2, 3.
  * Baris kedua: 4, 5, 6.
  * Baris ketiga: 7, 8, 9.
  * Baris keempat: Hapus semua, 0, Hapus satu digit.
* Tombol keypad menggunakan ukuran konsisten dan memiliki feedback pressed.
* Checkbox simulasi `Simulasikan transaksi gagal (rollback)` ditempatkan di bawah keypad sebagai kontrol simulasi.
* Keterangan PIN demo ditampilkan di bawah kontrol simulasi: `PIN demo: 123456`.



##### **Footer:**

* Tombol sekunder `Kembali`.
* Tombol utama `Konfirmasi`.
* Tombol Konfirmasi aktif setelah enam digit PIN terisi.
* PIN yang tidak sesuai menampilkan pesan validasi dan mengosongkan indikator PIN untuk input ulang.
* Apabila transaksi berhasil, nominal dipotong dari sumber dana yang dipilih dan status pembayaran anggota berubah menjadi sudah dibayar.
* Apabila transaksi gagal, saldo sumber dana tidak berubah dan status pembayaran anggota tetap belum dibayar.



\-----

### **Ringkasan Akhir Transaksi — Berhasil**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul `Split Bill` berada di tengah.
* Tombol X tetap berada di pojok kanan atas.



##### **Content — Bukti Pembayaran:**

* Bukti pembayaran ditampilkan di dalam satu receipt card dengan lebar maksimum terbatas dan posisi rata tengah.
* Receipt card menggunakan latar putih, border tipis, shadow lembut, radius membulat, dan aksen garis hijau di bagian atas.
* **Identitas Brand:**

  * Logo penuh U-LET ditampilkan di dalam panel putih kecil.
  * Caption di bawah logo: `BUKTI PEMBAYARAN SPLIT BILL`.
* **Status Pembayaran:**

  * Icon centang hijau di tengah.
  * Judul: `Pembayaran berhasil`.
* **Nominal dan Waktu:**

  * Nominal pembayaran ditampilkan besar di tengah.
  * Tanggal dan waktu pembayaran berada tepat di bawah nominal.
* **Detail Transaksi:**

  * Jenis Transaksi: `Split Bill`.
  * Tujuan: `U-LET`.
  * Nama Penerima: nama pembuat Split Bill.
  * Nomor Telepon Tujuan: nomor telepon pembuat dalam format `+62`.
  * Kategori Transaksi: kategori ketika Split Bill dibuat.
  * Keterangan: nama Split Bill.
  * Sumber Dana: satu sumber dana yang dipilih saat pembayaran.
* Catatan yang dibuat oleh pembuat Split Bill tidak dimasukkan ke dalam field Keterangan pada receipt.
* Setiap baris detail menggunakan label dan nilai yang tersusun konsisten. Nilai panjang dapat membungkus baris tanpa menimpa label.
* **Footer Receipt:**

  * Ucapan: `Terima kasih telah menggunakan U-LET`.
  * Nomor referensi transaksi.



##### **Footer Panel:**

* Dua aksi ditampilkan sejajar:

  * Tombol `Kembali ke Menu` sebagai tombol utama yang fleksibel memenuhi sisa lebar.
  * Tombol Download berupa icon unduh dalam tombol persegi rasio 1:1.
* Tinggi tombol Download sama dengan tombol Kembali ke Menu.
* Tombol Download menghasilkan file bukti pembayaran berformat PNG dengan isi, logo, nominal, waktu, detail transaksi, dan nomor referensi yang sama dengan receipt di layar.
* Nama penerima dan nomor telepon penerima juga harus tercantum pada PNG.



\-----

### **Ringkasan Akhir Transaksi — Gagal**

##### **Content — Bukti Pembayaran:**

* Struktur receipt card sama dengan kondisi berhasil.
* Indikator status menggunakan icon gagal berwarna merah.
* Judul: `Pembayaran belum berhasil`.
* Nominal pembayaran ditampilkan dengan penanda warna status gagal.
* Waktu transaksi dan detail pembayaran tetap ditampilkan.
* Bagian bawah receipt menampilkan:

  * Label: `Status transaksi`.
  * Status: `Tidak berhasil`.
* Tidak menampilkan ucapan terima kasih atau nomor referensi sebagai status sukses.



##### **Footer Panel:**

* Hanya satu tombol primary `Kembali ke Menu`.
* Tombol memenuhi seluruh lebar Footer.
* Tombol Download tidak ditampilkan dan tidak tersedia pada status gagal.



\-----

### **Aturan Data dan Status Split Bill**

* Pembuat selalu menjadi salah satu anggota dan dihitung dalam jumlah anggota serta pembagian nominal.
* Setiap anggota hanya dapat ditambahkan satu kali pada satu Split Bill.
* Total seluruh bagian anggota harus sama persis dengan Total Split Bill.
* Jumlah pembayaran pada progress card hanya menghitung anggota selain pembuat.
* **Status Berlangsung:** tagihan masih aktif dan masih ada pembayaran anggota eksternal yang belum selesai.
* **Status Selesai:** seluruh anggota selain pembuat sudah membayar.
* **Status Dibatalkan:** tagihan dihentikan oleh pembuat. Tagihan tetap tersimpan di Riwayat Split Bill.
* Tagihan yang dibuat pengguna masuk ke Riwayat ketika seluruh anggota eksternal sudah membayar atau tagihan dibatalkan.
* Tagihan yang diterima pengguna masuk ke Riwayat ketika bagian pengguna sudah dibayar, dana sudah dikembalikan, atau tagihan dibatalkan.
* Status pembayaran per anggota:

  * `Pembuat` untuk pembuat tagihan.
  * `Belum bayar` untuk anggota yang belum melakukan pembayaran.
  * `Sudah bayar` untuk anggota yang berhasil membayar.
  * `Dana dikembalikan` untuk anggota yang pembayarannya telah dikembalikan.
  * `Dibatalkan` apabila tagihan dibatalkan sebelum anggota menyelesaikan pembayaran.
* Pembayaran anggota hanya menggunakan satu sumber dana dan satu nominal bagian anggota tersebut.
* Saat pembayaran berhasil, saldo sumber dana terpilih berkurang sebesar nominal bagian anggota.
* Saat pembayaran gagal, tidak ada perubahan saldo maupun status pembayaran anggota.
* Saat pembuat membatalkan tagihan, setiap pembayaran anggota yang sudah berhasil ditandai untuk dikembalikan ke sumber dana asal.
* Format nomor telepon internasional digunakan pada seluruh informasi penerima / pembuat yang ditampilkan. Nomor yang tersimpan dalam format lokal tetap dapat dicari menggunakan nomor lokal maupun format `+62`.

