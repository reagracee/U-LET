# **Wireframe - Smart Budgeting**

\-----



### **Sidebar (Type: Stay / Non-Scroll)**

##### **Upper Part:**

* Brand Logo (U-LET).
* Caption kelompok menu: `WORKSPACE`.
* Menu Dashboard.
* Menu Akun Tertaut.
* Menu **Smart Budgeting** (**Active**).
* Menu Riwayat Transaksi.
* Menu Subscription Reminder.
* Menu News \& Insight.
* Menu FAQ.



##### **Bottom Part:**

* Card bantuan.
* Caption kelompok menu: `PREFERENSI`.
* Menu Pengaturan.
* Menu Pusat Bantuan.



*Catatan:*

* Menu Smart Budgeting ditandai aktif.
* Sidebar tetap berada di sisi kiri dan tidak ikut bergulir ketika content di-scroll.



\-----

### **Header (Type: Stay at Top / Non-Scroll)**

##### **Sisi Kiri:**

* Tombol **Dashboard** dengan ikon panah kembali.
* Breadcrumb.
* Tombol Dashboard berfungsi sebagai shortcut kembali ke halaman Dashboard.



##### **Sisi Kanan:**

* Menu Notifikasi:

  * Ikon lonceng.
  * Indikator titik dan badge jumlah notifikasi apabila ada.
* Menu User Profile:

  * Avatar.
  * Nama pengguna.
  * Status akun.
  * Ikon panah dropdown.



*Catatan responsif:*

* Header tetap berada di atas area kerja ketika content di-scroll.



\-----

### **Content - Smart Budgeting (Type: Scroll)**

##### **Page Heading:**

* Eyebrow: `MONEY HABITS · FINANCIAL WELLNESS`.
* Judul: `Smart Budgeting`.
* Deskripsi: `Kenali pola pengeluaran dan jaga anggaran tetap sesuai rencana.`.
* Konten heading memenuhi area kerja di sebelah kanan Sidebar.
* Trigger **Periode** ditempatkan di sisi kanan area heading pada desktop; pada layar sempit trigger turun ke baris berikutnya.

  * Ikon kalender.
  * Label kecil: `Periode`.
  * Nilai periode aktif, contoh: `November 2026`.
  * Ikon chevron dropdown.



##### **Section 1: Total Anggaran (Full Width):**

* Card ringkasan memenuhi lebar area content.
* Tampilan card terang dengan ornamen/pattern lembut pada latar.
* Seluruh informasi utama dipusatkan secara horizontal.
* Susunan elemen:

  * Label uppercase: `TOTAL ANGGARAN TERPAKAI`.
  * Nominal pengeluaran aktual sebagai angka utama, contoh: `Rp 2.680.000`.
  * Pemisah `/` dan nominal total anggaran, contoh: `Rp 4.000.000`.
  * Progress bar penggunaan anggaran di bawah nominal.
  * Informasi di bawah progress bar:

    * Sisa anggaran, contoh: `Sisa: Rp 1.320.000`.
    * Persentase sisa, contoh: `33% tersisa`.
* Progress bar menunjukkan proporsi total pengeluaran terhadap total anggaran.
* Warna progress berubah menjadi warna peringatan apabila total pengeluaran melampaui total anggaran.
* Apabila nominal pengeluaran lebih besar daripada total anggaran, tampilkan keterangan kelebihan anggaran, bukan nominal sisa negatif.



##### **Section 2: Grafik Pengeluaran dan Smart Insight (Two Columns pada Desktop):**

* Dua card ditampilkan sejajar pada desktop:

  * Kolom kiri: Grafik Pengeluaran per Kategori.
  * Kolom kanan: Smart Insight.
* Perbandingan lebar mengikuti kebutuhan grafik yang lebih besar daripada card insight.
* Pada tablet dan layar lebih sempit, kedua card ditumpuk menjadi satu kolom dengan urutan Grafik Pengeluaran → Smart Insight.

###### 

###### **Kolom Kiri: Grafik Pengeluaran per Kategori (Chart Card):**

* Card grafik berwarna putih dengan sudut membulat.
* Diagram batang menampilkan nominal pengeluaran untuk seluruh kategori anggaran.
* Sumbu Y:

  * Judul: `NOMINAL TERPAKAI (RUPIAH)`.
  * Skala nominal Rupiah dengan garis bantu horizontal.
  * Label nominal dapat disingkat, contoh: `0`, `100 rb`, `200 rb`, dan seterusnya.
* Sumbu X:

  * Judul: `KATEGORI TRANSAKSI`.
  * Label kategori berada di bawah setiap batang.
* Setiap batang menampilkan:

  * Batang vertikal dengan warna gradasi hijau.
  * Label nominal pengeluaran di atas batang.
  * Nama kategori pada sumbu X; nama yang panjang dapat dibagi menjadi dua baris.
* Grafik memuat sembilan kategori:

  * Kebutuhan Pokok.
  * Tagihan.
  * Kesehatan.
  * Perawatan Diri.
  * Transportasi.
  * Gaya Hidup \& Hiburan.
  * Kewajiban Finansial.
  * Sosial \& Keluarga.
  * Lainnya.



###### **Kolom Kanan: Smart Insight (Insight Card):**

* Card menggunakan latar dominan hijau tua U-LET dengan pattern dekoratif lembut pada area atas.
* Bagian atas card berisi insight utama:

  * Kicker/eyebrow: `SMART INSIGHT` dengan ikon kilau.
  * Headline dinamis: `Pengeluaran terbesar ada di \[Nama Kategori]`.
  * Deskripsi singkat bahwa kategori tersebut merupakan kategori dengan nominal pengeluaran tertinggi pada periode aktif.
  * Nominal pengeluaran kategori terbesar, contoh: `Rp 720.000`.
  * Persentase kontribusi terhadap seluruh pengeluaran, contoh: `26,9% dari total pengeluaran`.
* Bagian bawah card menggunakan latar putih dan berisi:

  * Baris peringatan dengan ikon:

    * Judul dinamis, contoh: `Perlu perhatian: Lainnya`.
    * Deskripsi singkat, contoh: kategori telah menggunakan 105% dari alokasi dan nominal kelebihannya.
  * Dua metric card kecil ditampilkan sejajar:

    * `Kategori terpakai` — jumlah kategori yang memiliki data penggunaan.
    * `Status anggaran` — status ringkas keseluruhan, contoh: `Melewati batas`, `Hampir penuh`, atau `Terkendali`.
* Isi insight dan peringatan diperbarui mengikuti periode yang dipilih.



##### **Section 3: Rincian Anggaran (Full Width / One Column):**

* Satu card rincian memenuhi lebar area content.
* Bagian header card menggunakan latar hijau tua U-LET.
* Judul `Rincian Anggaran` berada di tengah header.
* Keterangan periode ditampilkan tepat di bawah judul, contoh: `Bulanan · November 2026`.
* Daftar kategori ditampilkan satu kolom dari atas ke bawah; bukan grid dua kolom.
* Setiap kategori berupa baris/card horizontal yang dapat dipilih, dengan susunan:

  * **Area identitas (Sisi kiri):**

    * Tile ikon kategori berbentuk persegi dengan latar lembut.
    * Nama kategori.
  * **Tag status (Sisi kanan atas):**

    * `Dalam batas`.
    * `Mendekati batas`.
    * `Mencapai batas`.
    * `Melebihi anggaran`.
  * **Informasi nominal:**

    * Pengeluaran aktual.
    * Pemisah `/`.
    * Batas/alokasi anggaran kategori.
    * Format contoh: `Rp 720.000 / Rp 1.000.000`.
  * **Progress bar kategori:**

    * Panjang bar menunjukkan persentase anggaran yang telah terpakai.
    * Persentase penggunaan ditampilkan di sisi kanan bar, contoh: `72%`.
    * Progress bar dibatasi sampai lebar 100%; persentase aktual tetap ditampilkan meskipun melebihi 100%.
* Urutan kategori mengikuti susunan data pada prototype:

  * Kebutuhan Pokok.
  * Tagihan.
  * Kesehatan.
  * Perawatan Diri.
  * Transportasi.
  * Gaya Hidup \& Hiburan.
  * Kewajiban Finansial.
  * Sosial \& Keluarga.
  * Lainnya.
* Setiap baris kategori dapat dipilih untuk menandai kategori aktif. Status pilihan ditampilkan dengan border putus-putus dan/atau latar hijau sangat muda.
* Grafik dan daftar rincian saling terhubung:

  * Memilih batang grafik menandai kategori yang sama pada daftar rincian dan menggulir daftar ke posisi kategori tersebut.
  * Memilih baris kategori menandai batang grafik yang sesuai.
  * Memilih kembali kategori aktif membatalkan penanda pilihan.



##### **Keterangan Data / Prototype (Di bawah Rincian Anggaran):**

* Teks informasi kecil dengan ikon informasi.
* Isi: `Data pengeluaran dan insight pada tampilan ini merupakan simulasi untuk kebutuhan prototype.`
* Tidak menggunakan card terpisah yang besar; cukup sebagai catatan ringkas di bawah card Rincian Anggaran.



##### **Footer Aksi (Sticky di Bagian Bawah Area Kerja):**

* Tombol utama `Atur Budget`.
* Tombol memenuhi lebar area content yang tersedia.
* Ikon pengaturan/sliders berada di sebelah kiri label tombol; keseluruhan label dan ikon dipusatkan.
* Tombol menggunakan warna utama U-LET `#7ed957`.
* Footer tidak menggunakan card atau panel latar terpisah; latar area tetap transparan/menyatu dengan halaman.
* Tombol tetap berada di bagian bawah area kerja ketika content di-scroll dan tidak menutupi bagian content yang sedang dibaca.
* Tombol dinonaktifkan untuk periode lampau yang tidak dapat diedit.
* Untuk periode tanpa data yang tersedia, tampilkan notice kecil tepat di atas tombol:

  * Ikon informasi.
  * Teks: `Data untuk periode ini belum tersedia.`
  * Notice tampil sementara, lalu menghilang otomatis atau ketika pengguna berinteraksi.



\-----

### **Popover 1: Pilih Periode Anggaran (Overlay / Anchored Popover):**

* Dibuka melalui trigger **Periode** di Page Heading.
* Popover muncul tepat di bawah trigger dan memiliki alignment ke sisi kanan trigger pada desktop.
* Popover berada di atas content lain, tetapi tidak menutupi Header.



##### **Mode Periode:**

* Segmented control dua pilihan:

  * `Mingguan`.
  * `Bulanan`.
* Mode aktif diberi penanda visual.



##### **Pemilih Bulan dan Tahun:**

* Tombol navigasi periode sebelumnya (panah kiri).
* Dropdown pemilihan bulan, contoh: `November`.
* Dropdown pemilihan tahun, contoh: `2026`.
* Tombol navigasi periode berikutnya (panah kanan).
* Pemilihan bulan/tahun memperbarui periode draft pada popover, belum langsung mengubah ringkasan halaman.



##### **Tampilan Mode Bulanan:**

* Keterangan: `Pilih bulan dan tahun untuk melihat ringkasan anggaran.`
* Tidak menampilkan grid pemilihan tanggal mingguan.



##### **Tampilan Mode Mingguan:**

* Header nama hari dalam urutan Senin–Minggu: `Sen`, `Sel`, `Rab`, `Kam`, `Jum`, `Sab`, `Min`.
* Grid rentang minggu dalam bulan yang dipilih.
* Setiap baris mewakili satu rentang Senin–Minggu.
* Baris minggu terpilih diberi latar hijau muda dan border hijau.
* Petunjuk di bawah kalender: `Geser pilihan minggu ke atas atau ke bawah untuk memilih rentang Senin–Minggu.`
* Pengguna dapat memilih baris minggu dengan klik atau menggeser pilihan secara vertikal.



##### **Footer Popover:**

* Label rentang/bulan yang sedang dipilih.
* Tombol utama `Terapkan`.
* Perubahan periode baru diterapkan ke seluruh ringkasan setelah tombol Terapkan dipilih.



*Ketentuan interaksi:*

* Klik trigger Periode membuka/menutup popover.
* Klik di luar popover atau menekan Escape menutup popover tanpa menerapkan perubahan draft.
* Tombol panah menggeser bulan/tahun yang sedang ditampilkan.
* Dropdown bulan dan tahun membuka daftar pilihan masing-masing.
* Klik `Terapkan` memperbarui label periode, total anggaran, grafik, Smart Insight, rincian kategori, dan notifikasi.



\-----

### **Popover 2: Notifikasi Anggaran (Overlay):**

* Dibuka melalui ikon lonceng pada Header.
* Popover muncul di bawah ikon Notifikasi, dengan alignment ke sisi kanan.
* Header popover:

  * Judul: `Notifikasi`.
  * Badge jumlah notifikasi aktif.
* Daftar notifikasi ditampilkan secara vertikal.
* Setiap notifikasi memuat:

  * Chip status: `MELEBIHI ANGGARAN`, `MENCAPAI BATAS`, atau `MENDEKATI BATAS`.
  * Judul kategori dan kondisi, contoh: `Lainnya melewati batas anggaran`.
  * Ringkasan nominal: jumlah terpakai, alokasi, persentase penggunaan, serta nominal kelebihan apabila melewati batas.
* Urutan notifikasi:

  * Kategori yang melebihi anggaran.
  * Kategori yang tepat mencapai 100%.
  * Kategori yang mendekati batas (mulai 80% dan masih di bawah 100%).
* Indikator titik dan badge jumlah pada ikon lonceng muncul apabila terdapat notifikasi.



##### **Empty State Notifikasi:**

* Ditampilkan jika tidak ada kategori yang mencapai ambang notifikasi.
* Ikon centang.
* Teks: `Belum ada notifikasi`.
* Tidak menggunakan deskripsi tambahan.

*Ketentuan interaksi:*

* Klik ikon lonceng membuka/menutup popover Notifikasi.
* Klik di luar popover atau menekan Escape menutup popover.
* Klik salah satu notifikasi menutup popover, menggulir daftar Rincian Anggaran ke kategori terkait, dan menandai kategori tersebut sebagai aktif.



\-----

### **Modal 1: Atur Budget (Overlay):**

* Dibuka melalui tombol **Atur Budget** pada Footer Aksi.
* Backdrop menutupi halaman utama dengan efek redup dan blur.
* Modal berada di tengah layar, memiliki lebar maksimum yang nyaman dibaca, dan tinggi maksimum mengikuti viewport.
* Header dan footer modal tetap terlihat; bagian form di tengah modal dapat di-scroll apabila seluruh input kategori tidak muat pada tinggi layar.



##### **Header Modal:**

* Eyebrow: `PENGELOLAAN ANGGARAN`.
* Judul: `Atur Budget`.
* Deskripsi: `Sesuaikan batas pengeluaran untuk setiap kategori.`
* Tombol tutup (X) di pojok kanan atas.



##### **Informasi Periode dan Total Anggaran (Two Columns):**

**Kolom Kiri: Periode Anggaran**

* Label: `Periode Anggaran`.
* Nilai periode aktif, contoh: `Bulanan · November 2026`.
* Keterangan: `Mengikuti periode yang sedang ditampilkan.`
* Field bersifat informasi / tidak dapat diedit dari modal ini.

**Kolom Kanan: Total Anggaran**

* Label: `Total Anggaran`.
* Input nominal Rupiah.
* Hanya menerima angka.
* Keterangan: `Masukkan total anggaran dalam Rupiah. Ketik angka saja; nominal tidak berubah saat halaman digulir.`

*Pada layar sempit, kedua field disusun satu kolom.*



##### **Alokasi per Kategori:**

* Judul: `Alokasi per Kategori`.
* Deskripsi: `Jumlah seluruh alokasi harus sama dengan total anggaran.`
* Daftar sembilan baris input mengikuti urutan kategori pada Section Rincian Anggaran.
* Setiap baris memuat:

  * Nama kategori di sisi kiri.
  * Prefix mata uang `Rp`.
  * Input nominal alokasi di sisi kanan.
* Input hanya menerima angka dan menggunakan keyboard numerik pada perangkat mobile.



##### **Ringkasan Alokasi:**

* Label: `Total alokasi kategori`.
* Nominal jumlah seluruh input alokasi.
* Keterangan validasi dinamis, misalnya:

  * `Alokasi belum terbagi: \[nominal].`
  * `Alokasi melebihi total anggaran sebesar \[nominal].`
  * `Pastikan semua alokasi diisi dengan nominal angka yang valid.`
  * `Anggaran siap disimpan.` apabila jumlah alokasi sama dengan total anggaran.
* Kondisi valid ditandai dengan tampilan positif; kondisi tidak valid ditandai sebagai peringatan.



##### **Footer Modal / Call-to-Action:**

* Tombol sekunder: `Batal`.
* Tombol utama: `Simpan Budget`.
* Kedua tombol ditampilkan sejajar pada desktop dan menyesuaikan lebar pada mobile.
* Tombol `Simpan Budget` dalam keadaan disabled sampai:

  * Total anggaran valid dan lebih besar dari Rp 0.
  * Seluruh input alokasi berisi nominal angka yang valid dan tidak negatif.
  * Jumlah seluruh alokasi sama persis dengan Total Anggaran.



*Ketentuan interaksi:*

* Klik tombol Atur Budget membuka modal dengan nilai alokasi sesuai periode aktif.
* Pengguna dapat mengubah total anggaran dan alokasi untuk setiap kategori.
* Ringkasan alokasi dan status validasi diperbarui setiap kali nominal input berubah.
* Jika jumlah alokasi belum sama dengan total anggaran, tombol Simpan Budget tetap disabled.
* Klik `Simpan Budget` menyimpan alokasi pada periode aktif, memperbarui ringkasan dan rincian kategori, lalu menampilkan konfirmasi singkat.
* Klik `Batal`, tombol X, atau menekan Escape menutup modal tanpa menyimpan perubahan.
* Klik backdrop tidak menutup modal; pengguna menutup modal melalui kontrol yang tersedia.



\-----

### **Kondisi Data dan Tampilan Khusus:**

* **Periode dengan data tersedia:**

  * Data contoh tersedia untuk Oktober 2026 dan November 2026.
  * Ringkasan, grafik, Smart Insight, daftar kategori, dan notifikasi menampilkan data sesuai periode yang dipilih.
* **Periode sebelum data tersedia:**

  * Nominal pengeluaran dan alokasi pada tampilan periode yang tidak memiliki data ditampilkan sebagai nol.
  * Smart Insight menampilkan keterangan bahwa data periode belum tersedia.
  * Notice `Data untuk periode ini belum tersedia.` muncul sementara di atas tombol Atur Budget.
  * Tombol Atur Budget disabled untuk periode lampau.
* **Periode mendatang:**

  * Pengeluaran aktual ditampilkan nol.
  * Alokasi anggaran menggunakan alokasi dasar November 2026 sebagai baseline dan dapat disesuaikan.
  * Status insight menyesuaikan kondisi belum ada pengeluaran.
* **Periode mingguan:**

  * Ringkasan dan daftar kategori dihitung untuk rentang Senin–Minggu yang dipilih.
  * Nilai penggunaan minggu mengikuti data periode dan rentang minggu aktif.
* **Ambang batas kategori:**

  * Di bawah 80%: `Dalam batas`.
  * Mulai 80% dan di bawah 100%: `Mendekati batas`.
  * Tepat 100%: `Mencapai batas`.
  * Di atas 100%: `Melebihi anggaran`.
  * Persentase penggunaan aktual tetap ditampilkan, termasuk ketika melebihi 100%.



\---

### **Catatan Interaksi Umum:**

* Pemilihan periode memperbarui semua komponen data pada halaman secara bersamaan.
* Grafik batang dan item Rincian Anggaran saling terhubung melalui pemilihan kategori.
* Notifikasi anggaran menggunakan ambang 80%, 100%, dan kondisi melebihi batas.
* Hanya transaksi berstatus berhasil (`SUCCESS`) yang dihitung sebagai pengeluaran aktual. Transaksi gagal, dibatalkan, atau pending tidak mengurangi anggaran.
* Kategorisasi transaksi mengikuti kategori pengeluaran yang digunakan pada fitur Smart Budgeting. Pengubahan alokasi dilakukan melalui modal Atur Budget; halaman ini tidak menampilkan form edit kategori transaksi.
* Nominal, grafik, dan waktu/isi insight pada halaman merupakan data simulasi untuk kebutuhan prototype, bukan data transaksi real-time.
* Navigasi utama mengikuti struktur U-LET, dengan Smart Budgeting sebagai menu aktif. Tidak ada floating menu QRIS pada halaman ini.

