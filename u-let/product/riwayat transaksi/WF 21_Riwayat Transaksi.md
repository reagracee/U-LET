# **Wireframe - Riwayat Transaksi**

\-----



### **Sidebar (Type: Stay/Non-Scroll)**

##### **Upper Part:**

* Brand Logo (U-LET).
* Label kelompok menu: `WORKSPACE`.
* Menu Dashboard.
* Menu Akun Tertaut.
* Menu Smart Budgeting.
* Menu **Riwayat Transaksi (Active)**.
* Menu News \& Insight.
* Menu FAQ.



##### **Bottom Part:**

* Card bantuan:

  * Judul: `Butuh bantuan?`.
  * Deskripsi singkat mengenai panduan penggunaan U-LET.
  * Tombol `Buka pusat bantuan ↗`.
* Label kelompok menu: `PREFERENSI`.
* Menu Pengaturan.
* Menu Pusat Bantuan.



\-----

### **Header (Type: Stay at Top/Non-Scroll)**

##### **Sisi Kiri:**

* Tombol **Dashboard** dengan ikon panah kembali.
* Breadcrumb: `Workspace / Riwayat Transaksi`.
* Tombol Dashboard berfungsi sebagai shortcut menuju Dashboard.

##### **Sisi Kanan:**

* Menu Notifikasi:

  * Ikon lonceng.
  * Indikator titik apabila terdapat notifikasi baru.
* Menu User Profile:

  * Avatar berupa inisial nama pengguna.
  * Nama lengkap pengguna.
  * Status akun, contoh: `Akun terverifikasi`.
  * Ikon chevron dropdown.



\-----

### **Content - Riwayat Transaksi (Type: Scroll)**

##### **Page Heading:**

* Eyebrow: `ACTIVITY \& AUDIT LOG`.
* Judul: `Riwayat Transaksi`.
* Deskripsi: `Pantau mutasi dana yang tercatat pada Saldo U-LET.`



##### **Section 1: Toolbar Riwayat Transaksi (Full Width)**

* Toolbar berada tepat di bawah Page Heading.
* Sisi kiri:

  * Tombol **Filter** dengan ikon filter.
  * Badge jumlah kriteria filter aktif. Sembunyikan badge ketika belum ada filter yang diterapkan.
  * Ringkasan filter aktif ditampilkan di sebelah tombol Filter setelah pengguna menerapkan filter.
  * Ringkasan memuat label `Filter aktif`, detail filter yang dipilih, dan tombol hapus seluruh filter.
* Sisi kanan:

  * Tombol **Download .pdf** dengan ikon unduh.
  * Tombol berada pada baris yang sama dengan Filter selama lebar viewport memungkinkan.

##### **Popover Filter Transaksi (Anchored Popover)**

* Dibuka ketika tombol **Filter** diklik.
* Popover muncul tepat di bawah tombol Filter dan terikat pada posisi toolbar, bukan di tengah viewport.
* Gunakan panel putih dengan border tipis, radius konsisten, dan shadow lembut.
* Popover memiliki tinggi maksimum sesuai viewport; bagian body dapat di-scroll secara internal apabila diperlukan.

**Header Popover:**

* Eyebrow: `PENYARINGAN DATA`.
* Judul: `Filter transaksi`.
* Tombol tutup (X) di pojok kanan atas.

**Field Filter:**

* Label: `Filter transaksi berdasarkan:`.
* Dropdown jenis penyaringan dengan placeholder `Pilih jenis penyaringan`.
* Pilihan dropdown:

  * `Tanggal`.
  * `Bulan`.
  * `Tahun`.
* Field input waktu berubah mengikuti jenis penyaringan yang dipilih:

  **Mode Tanggal:**

  * Tampilkan satu field berlabel `Tanggal`.
  * Gunakan date picker.
  * Format tanggal mengikuti kalender lokal Indonesia.

  **Mode Bulan:**

  * Tampilkan dua field sejajar:

    * `Bulan`: pilihan Januari–Desember.
    * `Tahun`: pilihan tahun yang tersedia pada data transaksi.
  * Dropdown Bulan dan Tahun menggunakan popover pilihan masing-masing.
  * Pilihan aktif diberi penanda visual.

  **Mode Tahun:**

  * Tampilkan satu field berlabel `Tahun`.
  * Gunakan dropdown pilihan tahun yang tersedia pada data transaksi.
* Di bawah filter waktu, tampilkan field kategori:

  * Label: `Kategori Transaksi (opsional)`.
  * Dropdown kategori dengan pilihan:

    * `Semua kategori`.
    * `Kebutuhan Pokok`.
    * `Tagihan`.
    * `Kesehatan`.
    * `Perawatan Diri`.
    * `Transportasi`.
    * `Gaya Hidup \& Hiburan`.
    * `Kewajiban Finansial`.
    * `Sosial \& Keluarga`.
    * `Lainnya`.
  * Nilai awal: `Semua kategori`.

**Footer Popover:**

* Tombol sekunder: `Reset`.
* Tombol utama: `Terapkan Filter`.
* Tombol utama berada dalam keadaan disabled sebelum ada kriteria filter yang valid.

**Perilaku Filter:**

* Pengguna dapat menerapkan filter berdasarkan tanggal, bulan, atau tahun.
* Filter kategori dapat digunakan sendiri tanpa filter waktu, atau digabung dengan salah satu filter waktu.
* Filter waktu hanya menggunakan satu mode dalam satu waktu: Tanggal, Bulan, atau Tahun.
* Klik **Terapkan Filter** memperbarui daftar transaksi berdasarkan seluruh kriteria yang dipilih, menutup popover, dan mengembalikan pagination ke halaman pertama.
* Setelah diterapkan, tampilkan ringkasan filter aktif di sebelah tombol Filter.
* Badge pada tombol Filter menunjukkan jumlah kriteria aktif. Contoh: satu filter waktu + satu kategori menghasilkan badge `2`.
* Klik tombol hapus pada ringkasan filter menghapus seluruh filter dan menampilkan kembali semua transaksi.
* Klik **Reset** menghapus pilihan filter waktu dan kategori, lalu mengembalikan daftar ke seluruh transaksi.
* Klik tombol X atau area di luar popover menutup popover tanpa menerapkan perubahan draft.
* Jika mode Bulan dipilih, perubahan Bulan atau Tahun langsung memperbarui nilai pilihan pada popover.



##### **Section 2: Daftar Riwayat Transaksi (Full Width)**

* Daftar transaksi memenuhi seluruh lebar area content.
* Urutkan seluruh record berdasarkan timestamp transaksi terbaru ke terlama (*descending*).
* Gunakan satu card untuk setiap record mutasi saldo. Jangan menggabungkan beberapa record hanya karena berasal dari satu aktivitas.
* Setiap card transaksi menggunakan enam kolom yang sejajar dengan header kolom:

  * Tanggal Transaksi.
  * Judul Transaksi.
  * Jenis Transaksi.
  * Kategori Transaksi.
  * Debit.
  * Kredit.

**Header Kolom Transaksi:**

* Tampilkan header sebagai satu card terpisah di atas daftar transaksi.
* Gunakan latar gradient hijau U-LET dengan teks putih.
* Label kolom:

  * `Tanggal Transaksi`.
  * `Judul Transaksi`.
  * `Jenis Transaksi`.
  * `Kategori Transaksi`.
  * `Debit`.
  * `Kredit`.
* Tanggal Transaksi berada pada kelompok kolom pertama.
* Judul Transaksi, Jenis Transaksi, dan Kategori Transaksi berada dalam satu kelompok informasi transaksi.
* Debit dan Kredit berada dalam satu kelompok arah mutasi.
* Garis pemisah vertikal hanya digunakan di antara tiga kelompok utama: Tanggal Transaksi, kelompok informasi transaksi, dan kelompok arah mutasi. Jangan menambahkan garis pemisah yang sama di antara setiap kolom dalam satu kelompok.
* Label `Judul Transaksi` rata kiri. Label lainnya rata tengah.
* Header kolom tetap terlihat di bagian atas area daftar ketika content di-scroll dan berhenti tepat di bawah Header Dashboard.

**Struktur Card Transaksi:**

* Setiap card menggunakan background putih, border tipis, radius rounded, dan shadow lembut.
* Hanya card dengan mutasi **Debit** yang dapat diklik untuk membuka receipt transaksi. Card dengan mutasi **Kredit** tetap ditampilkan sebagai informasi riwayat dan tidak membuka receipt.
* Card memiliki enam area konten yang mengikuti alignment header kolom.
* Jangan mengulang label kolom di dalam masing-masing card.

  **Kolom Tanggal Transaksi:**

  * Tampilkan tanggal dalam tiga baris:

    * Angka tanggal dengan ukuran paling menonjol.
    * Bulan dan tahun.
    * Jam transaksi dengan zona waktu `WIB`.
  * Contoh susunan: `05` / `Desember 2026` / `18:25 WIB`.
  * Tanggal dan waktu diambil dari timestamp transaksi.

  **Kolom Judul Transaksi:**

  * Tampilkan judul transaksi dalam teks utama dengan alignment rata kiri.
  * Judul menggunakan format sesuai jenis layanan dan receipt transaksi.
  * Di bawah judul, tampilkan tag sumber dana / wallet yang benar-benar mengalami perubahan saldo pada record tersebut.
  * Setiap wallet ditampilkan sebagai chip terpisah.
  * Untuk Debit multi-source, tampilkan seluruh wallet yang saldonya berkurang sebagai chip terpisah.
  * Untuk Kredit ke Saldo U-LET, tampilkan tag `U-LET`.
  * Jangan menampilkan nominal alokasi di dalam chip wallet.

  **Kolom Jenis Transaksi:**

  * Tampilkan jenis transaksi sebagai pill / badge.
  * Nilai jenis transaksi harus mengikuti metadata receipt transaksi yang terkait.
  * Posisi teks rata tengah secara horizontal dan vertikal.

  **Kolom Kategori Transaksi:**

  * Tampilkan satu nama kategori sebagai teks, rata tengah.
  * Nilai kategori harus mengikuti kategori yang tersimpan pada receipt transaksi yang terkait.
  * Gunakan salah satu dari sembilan kategori resmi.
  * Jangan menebak kategori dari nama merchant, judul transaksi, atau wallet sumber dana.

  **Kolom Debit:**

  * Tampilkan nominal hanya jika record merupakan Debit.
  * Gunakan format Rupiah tanpa angka desimal dan tanda minus di depan nominal, contoh: `−Rp 50.000`.
  * Jika record bukan Debit, tampilkan tanda `—`.

  **Kolom Kredit:**

  * Tampilkan nominal hanya jika record merupakan Kredit, dengan tanda plus di depan nominal, contoh: `+Rp 350.000`.
  * Jika record bukan Kredit, tampilkan tanda `—`.
* Gunakan warna teks yang membedakan Debit dan Kredit secara jelas namun tetap konsisten dengan warna brand U-LET.
* Judul yang panjang harus membungkus baris secara rapi tanpa mendorong kolom lain atau menyebabkan overflow horizontal yang tidak terkendali.
* Setiap card memiliki hover state dan pressed state yang halus. Pertahankan seluruh teks dan susunan kolom ketika state berubah.

**Pagination:**

* Tampilkan maksimal **15 card transaksi per halaman**.
* Pagination hanya ditampilkan apabila jumlah record hasil filter melebihi 15.
* Tampilkan informasi jumlah transaksi dengan format `Menampilkan 1–15 dari 20 transaksi`.
* Informasi jumlah transaksi hanya tampil satu kali pada area pagination; jangan menggandakannya pada footer daftar.
* Sediakan tombol halaman sebelumnya, nomor halaman, dan tombol halaman berikutnya.
* Tandai halaman aktif dengan background hijau U-LET.
* Nonaktifkan tombol halaman sebelumnya pada halaman pertama dan tombol halaman berikutnya pada halaman terakhir.
* Ketika pengguna berpindah halaman, perbarui card sesuai rentang halaman yang dipilih.
* Ketika filter diterapkan atau di-reset, kembalikan halaman aktif ke halaman pertama.
* Jika jumlah hasil filter tidak lebih dari 15, sembunyikan pagination.

**Empty State Riwayat Transaksi:**

* Tampilkan apabila tidak ada record yang sesuai dengan filter aktif.
* Sembunyikan seluruh card transaksi pada kondisi ini.
* Tampilkan satu empty state pada area daftar:

  * Ikon pencarian / riwayat transaksi.
  * Judul: `Tidak ada transaksi yang sesuai`.
  * Deskripsi: `Coba ubah pilihan filter untuk melihat catatan lainnya.`
* Empty state tetap berada dalam lebar penuh area daftar dan tidak menyebabkan overflow.



##### **Section 3: Footer Riwayat Transaksi**

* Diletakkan setelah daftar transaksi dan pagination.
* Informasi sisi kiri:

  * Indikator titik kecil.
  * Teks tebal: `Mutasi Saldo U-LET`.
* Informasi sisi kanan: `Data ilustratif untuk kebutuhan prototype U-LET.`
* Footer menggunakan teks kecil dengan warna redup dan tanpa card tambahan.
* Pada layar sempit, kedua informasi ditumpuk secara vertikal dan rata kiri.



\-----

### **Receipt Transaksi**

* Akses receipt hanya tersedia pada record transaksi **Debit**, yaitu mutasi dana keluar dari saldo / sumber dana milik pengguna aktif.
* Ketika pengguna mengklik card Debit, tampilkan kembali **step receipt dari transaksi yang pernah dilakukan pengguna aktif** sesuai dengan transaksi yang dipilih.
* Record **Kredit** merupakan dana masuk ke Saldo U-LET dari transaksi yang dilakukan oleh pengguna lain. Receipt transaksi asal tersimpan pada database / riwayat akun pengirim, sehingga tidak dapat dibuka dari riwayat akun penerima.
* Card Kredit tetap ditampilkan pada Riwayat Transaksi sebagai informasi mutasi masuk, tetapi tidak menyediakan aksi untuk membuka receipt.
* Tampilan, susunan informasi, dan detail receipt Debit mengikuti step receipt transaksi asal. Setiap jenis transaksi menggunakan tampilan receipt masing-masing; halaman Riwayat Transaksi tidak membuat template receipt baru atau menyamaratakan tampilan receipt seluruh transaksi.

\-----

### **Ketentuan Format Judul, Jenis Transaksi, dan Kategori**

* Format judul berikut menjadi format baku untuk setiap transaksi yang ditampilkan pada kolom **Judul Transaksi**.
* Gunakan data aktual dari transaksi / receipt untuk mengisi setiap variabel dalam format judul.
* Jangan menambahkan keterangan arah seperti `(Dana Masuk)` atau `(Dana Keluar)` pada judul. Arah mutasi ditunjukkan melalui kolom Debit dan Kredit.
* **Jenis Transaksi** dan **Kategori Transaksi** wajib mengikuti metadata pada receipt transaksi. Nilai keduanya harus konsisten antara receipt, card Riwayat Transaksi, dan data record yang ditampilkan.

|Sumber Transaksi|Jenis Transaksi|Kategori Transaksi|Format Judul Transaksi|
|-|-|-|-|
|**QRIS**|`Pembayaran QRIS`|Pilihan pengguna pada receipt|`\[Nama Merchant]`|
|**Transfer Bank**|`Transfer Bank`|Pilihan pengguna pada receipt|`Transfer: \[Nama Tujuan Transfer] - \[Keterangan Tujuan Dana]`|
|**Transfer E-Wallet**|`Transfer E-Wallet`|Pilihan pengguna pada receipt|`Transfer: \[Nama Tujuan Transfer] - \[Keterangan Tujuan Dana]`|
|**Antar U-LET (Keluar)**|`Antar U-LET`|Pilihan pengguna pada receipt|`Transfer: \[Nama Tujuan Transfer] - U-LET`|
|**Antar U-LET (Masuk)**|`Antar U-LET`|Kategori yang tersimpan pada receipt transfer|`Transfer Masuk: \[Nama Pemilik Sumber Dana] - U-LET`|
|**Top Up U-LET (Dana Masuk)**|`Top Up U-LET`|`Lainnya`|`Top Up U-LET: \[Nama Pemilik Sumber Dana] - \[Keterangan Sumber Dana]`|
|**Top Up U-LET (Debit Sumber)**|`Top Up U-LET`|`Lainnya`|`Top Up U-LET`|
|**Split Bill (Dana Masuk)**|`Split Bill`|Kategori yang dipilih pembuat bill dan tersimpan pada receipt|`\[Keterangan Split Bill] - \[Nama Pembayar]`|
|**Split Bill (Dana Keluar)**|`Split Bill`|Kategori yang dipilih pembuat bill dan tersimpan pada receipt|`\[Keterangan Split Bill]`|
|**Isi Ulang Pulsa**|`Isi Ulang Pulsa`|`Tagihan`|`\[Operator] - \[Nomor Tujuan]`|
|**Isi Ulang Paket Data**|`Isi Ulang Paket Data`|`Tagihan`|`\[Nama Paket] - \[Nomor Tujuan]`|
|**Top Up Game**|`Top Up Game`|`Gaya Hidup \& Hiburan`|`\[Game] - \[Produk]`|
|**Listrik PLN (Prabayar)**|`PLN Prabayar`|`Tagihan`|`PLN/\[IDPEL] - Prabayar \[Nominal Token]`|
|**Listrik PLN (Pascabayar)**|`PLN Pascabayar`|`Tagihan`|`PLN/\[IDPEL] - Pascabayar \[Periode Tagihan]`|
|**Listrik PLN (Non-Taglis)**|`PLN Non-Taglis`|`Tagihan`|`PLN/\[IDPEL] - \[Nomor Registrasi]`|
|**Air PDAM**|`PDAM`|`Tagihan`|`PDAM/\[ID Pelanggan] - \[Periode Tagihan]`|
|**Donasi Pohon**|`Donasi Pohon`|`Sosial \& Keluarga`|`\[Program Donasi] - \[Mitra Penghijauan]`|
|**Withdraw U-LET**|`Withdraw U-LET`|`Lainnya`|`Withdraw U-LET - \[Metode Penarikan]`|

**Ketentuan pengisian variabel judul:**

* `\[Nama Merchant]`: nama merchant yang tercantum pada receipt QRIS.
* `\[Nama Tujuan Transfer]`: nama penerima transfer sesuai receipt.
* `\[Keterangan Tujuan Dana]`: nama bank atau e-wallet tujuan sesuai receipt; gunakan `U-LET` untuk transfer ke sesama pengguna U-LET.
* `\[Nama Pemilik Sumber Dana]`: nama pemilik sumber dana yang mengirim dana ke Saldo U-LET.
* `\[Keterangan Sumber Dana]`: nama bank atau e-wallet asal dana sesuai receipt.
* `\[Keterangan Split Bill]`: nama / deskripsi bill yang tersimpan pada receipt.
* `\[Nama Pembayar]`: nama anggota yang pembayarannya berhasil diterima oleh pembuat bill.
* `\[Operator]`: operator seluler pada receipt pulsa.
* `\[Nomor Tujuan]`: nomor telepon tujuan yang tercantum pada receipt pulsa atau paket data.
* `\[Nama Paket]`: nama paket data yang dipilih; jangan menggantinya dengan nama operator.
* `\[Game]`: nama game atau platform.
* `\[Produk]`: nama paket, item, atau produk game yang dibeli.
* `\[IDPEL]`: ID pelanggan PLN.
* `\[Nominal Token]`: nominal token listrik pada receipt.
* `\[Periode Tagihan]`: periode pembayaran yang tercantum pada receipt.
* `\[Nomor Registrasi]`: nomor registrasi transaksi Non-Taglis.
* `\[ID Pelanggan]`: ID pelanggan PDAM.
* `\[Program Donasi]`: nama program donasi yang dipilih.
* `\[Mitra Penghijauan]`: nama mitra penghijauan pada receipt donasi.
* `\[Metode Penarikan]`: metode Withdraw yang digunakan, misalnya `Indomaret` atau `ATM Bank`.

**Ketentuan Jenis dan Kategori:**

* Gunakan sembilan kategori berikut secara persis:

  * `Kebutuhan Pokok`.
  * `Tagihan`.
  * `Kesehatan`.
  * `Perawatan Diri`.
  * `Transportasi`.
  * `Gaya Hidup \& Hiburan`.
  * `Kewajiban Finansial`.
  * `Sosial \& Keluarga`.
  * `Lainnya`.
* Kategori untuk transaksi QRIS, Transfer, dan Split Bill berasal dari pilihan yang tersimpan pada receipt. Untuk Split Bill, kategori dipilih oleh pembuat bill dan diwariskan ke record pembayaran anggota maupun penerimaan pembuat bill.
* Kategori tetap:

  * Top Up U-LET: `Lainnya`.
  * Isi Ulang Pulsa: `Tagihan`.
  * Isi Ulang Paket Data: `Tagihan`.
  * Top Up Game: `Gaya Hidup \& Hiburan`.
  * Listrik PLN: `Tagihan`.
  * Air PDAM: `Tagihan`.
  * Donasi Pohon: `Sosial \& Keluarga`.
  * Withdraw U-LET: `Lainnya`.
* Jangan menentukan kategori berdasarkan judul, merchant, tujuan transfer, atau nama wallet. Ambil kategori sesuai receipt dan pemetaan jenis transaksi.



\-----

### **Ketentuan Record Mutasi Saldo**

* Satu card Riwayat Transaksi merepresentasikan **satu record mutasi saldo**.
* Setiap record memuat minimal:

  * ID transaksi unik.
  * ID penghubung `group\_id` apabila beberapa record berasal dari satu aktivitas.
  * Timestamp transaksi.
  * Judul transaksi.
  * Jenis transaksi.
  * Kategori transaksi.
  * Nominal Debit.
  * Nominal Kredit.
  * Daftar wallet yang saldonya berubah.
  * Rincian alokasi wallet untuk transaksi multi-source apabila tersedia.
* Record Debit memiliki nominal Debit lebih besar dari nol dan nominal Kredit bernilai nol.
* Record Kredit memiliki nominal Kredit lebih besar dari nol dan nominal Debit bernilai nol.
* Satu record tidak boleh memiliki nominal Debit dan Kredit sekaligus.
* Kredit pada Riwayat Transaksi hanya mencatat dana yang masuk ke Saldo U-LET. Dana yang masuk ke wallet mitra bukan Kredit U-LET.
* Nominal Debit adalah total saldo pengguna yang benar-benar berkurang. Nominal Kredit adalah jumlah yang benar-benar masuk ke Saldo U-LET.
* Tag wallet pada record Debit memuat seluruh wallet milik pengguna yang benar-benar berkurang.
* Tag wallet pada record Kredit selalu `U-LET`.
* Untuk transaksi multi-source, tampilkan setiap wallet sebagai tag terpisah. Simpan nominal alokasi tiap wallet pada rincian sumber dana di receipt.
* Satu aktivitas Top Up yang dilakukan sendiri menghasilkan dua record terpisah:

  * Satu record Kredit ke U-LET dengan judul `Top Up U-LET: \[Nama Pemilik Sumber Dana] - \[Keterangan Sumber Dana]` dan tag `U-LET`.
  * Satu record Debit dari wallet eksternal dengan judul `Top Up U-LET` dan tag wallet sumber yang benar-benar berkurang.
  * Kedua record memiliki `group\_id` yang sama.
* Top Up yang dikirim pengguna lain hanya membuat satu record Kredit U-LET pada riwayat penerima. Jangan membuat record Debit untuk wallet pengirim pada riwayat penerima.
* Transfer masuk yang dicatat sebagai Kredit hanya berlaku untuk `Antar U-LET`.
* Split Bill masuk dicatat satu kali untuk setiap pembayaran anggota yang berhasil diterima pembuat bill. Nominal record adalah nominal pembayaran anggota, bukan total bill berulang kali.
* Transaksi yang gagal, dibatalkan, atau belum berhasil / settled tidak ditampilkan sebagai mutasi final.
* Jangan membuat judul, kategori, sumber dana, nominal, atau detail receipt berdasarkan asumsi. Gunakan data transaksi yang benar-benar tersedia.



\-----

### **Catatan Interaksi**

* **Filter Transaksi:** tombol Filter membuka / menutup popover filter. Filter diterapkan setelah pengguna menekan `Terapkan Filter`.
* **Ringkasan Filter:** setelah filter diterapkan, tampilkan ringkasan kriteria aktif dan jumlah filter pada badge. Tombol hapus ringkasan mengembalikan daftar ke seluruh transaksi.
* **Kategori:** filter kategori dapat digunakan sendiri atau dikombinasikan dengan salah satu filter waktu.
* **Receipt:** hanya card dengan mutasi Debit yang dapat dibuka untuk menampilkan kembali step receipt transaksi asal. Card Kredit tidak menyediakan akses receipt karena receipt transaksi asal berada pada database / riwayat akun pengirim. Setiap card tetap merepresentasikan record mutasi yang terpisah.
* **Pagination:** perpindahan halaman hanya mengubah kumpulan card yang terlihat, bukan keseluruhan data hasil filter.
* **Download PDF:** ekspor menggunakan seluruh record yang cocok dengan filter aktif, termasuk record yang berada di halaman pagination berikutnya.
* **Navigasi:** gunakan pola navigasi Sidebar dan Header yang konsisten dengan workspace U-LET. Riwayat Transaksi menjadi menu aktif.



\-----

### **Catatan Ekspor PDF**

* Tombol **Download .pdf** menghasilkan laporan riwayat transaksi dalam format PDF.
* Jika terdapat filter aktif, sertakan deskripsi filter pada bagian header laporan.
* Jika tidak ada filter aktif, gunakan label `Semua transaksi`.
* Ekspor seluruh hasil filter, bukan hanya 15 card yang sedang tampil pada halaman aktif.
* Dokumen PDF menggunakan layout tabel landscape agar seluruh kolom dapat dibaca.
* Header laporan memuat:

  * Brand U-LET.
  * Judul `RIWAYAT TRANSAKSI`.
  * Label `LAPORAN MUTASI GABUNGAN`.
  * Tanggal pembuatan laporan.
  * Deskripsi filter yang digunakan.
  * Total record, Total Debit, dan Total Kredit.
* Tabel PDF memuat kolom:

  * Tanggal \& Waktu.
  * Judul Transaksi.
  * Jenis Transaksi.
  * Kategori.
  * Debit.
  * Kredit.
  * Sumber Dana.
* Jika isi tabel melebihi satu halaman, lanjutkan ke halaman berikutnya dan ulangi header tabel.
* Footer setiap halaman memuat keterangan dokumen riwayat transaksi ilustratif serta nomor halaman.
* Gunakan nama file sesuai cakupan filter:

  * Tanpa filter: `U-LET\_Riwayat\_Transaksi\_Semua Transaksi.pdf`.
  * Filter tanggal: `U-LET\_Riwayat\_Transaksi\_DD-MM-YYYY.pdf`.
  * Filter bulan: `U-LET\_Riwayat\_Transaksi\_\[Nama Bulan] \[Tahun].pdf`.
  * Filter tahun: `U-LET\_Riwayat\_Transaksi\_\[Tahun].pdf`.
  * Filter kategori saja: `U-LET\_Riwayat\_Transaksi\_\[Nama Kategori].pdf`.
  * Filter kategori yang digabung dengan filter waktu: tambahkan `\_\[Nama Kategori]` setelah segmen tanggal / bulan / tahun.
  * Contoh gabungan: `U-LET\_Riwayat\_Transaksi\_05-12-2026\_Tagihan.pdf` atau `U-LET\_Riwayat\_Transaksi\_November 2026\_Tagihan.pdf`.
* Pada kondisi hasil filter kosong, PDF tetap dapat dibuat dan menampilkan keterangan bahwa tidak ada transaksi yang sesuai dengan filter aktif serta total Debit dan Kredit sebesar `Rp 0`.

