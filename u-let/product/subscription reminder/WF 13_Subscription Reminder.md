# **Wireframe - Subscription Reminder**

\-----



### **Sidebar (Type: Stay / Non-Scroll)**

##### **Upper Part:**

* Brand Logo (U-LET).
* Label kelompok menu: `WORKSPACE`.
* Menu Dashboard.
* Menu Akun Tertaut.
* Menu Smart Budgeting.
* Menu Riwayat Transaksi.
* Menu **Subscription Reminder (Active)**:

  * Badge jumlah langganan aktif.
  * Angka badge harus mengikuti jumlah record langganan dengan status aktif.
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

### **Header (Type: Topbar / Stay at Top)**

##### **Sisi Kiri:**

* Tombol **Dashboard** dengan ikon panah kembali.
* Breadcrumb: `Workspace / Subscription Reminder`.

##### **Sisi Kanan:**

* Menu Notifikasi:

  * Ikon lonceng.
  * Indikator titik notifikasi ketika terdapat notifikasi aktif.
  * Jumlah notifikasi ditampilkan pada panel notifikasi, bukan sebagai pengganti ikon lonceng.
* Menu User Profile:

  * Avatar berupa inisial nama pengguna.
  * Nama lengkap pengguna.
  * Status akun, contoh: `Akun terverifikasi`.
  * Ikon chevron dropdown.



\-----

### **Content - Subscription Reminder (Type: Scroll)**

##### **Page Heading:**

* Eyebrow: `RECURRING PAYMENT · FINANCIAL REMINDER`.
* Judul: `Subscription Reminder`.
* Deskripsi: `Kelola langganan dan pantau tanggal tagihannya dalam satu kalender.`
* Tanggal hari ini pada sisi kanan heading:

  * Ikon kalender.
  * Format tanggal lokal Bahasa Indonesia: hari, tanggal, bulan, tahun.
  * Nilai tanggal diambil secara dinamis dari tanggal perangkat dan diperbarui ketika hari berganti.



\-----

### **Section 1: Ringkasan dan Kalender Langganan (Overview Grid)**

* Section menggunakan layout dua kolom pada desktop:

  * Kolom kiri berisi tiga metric card dalam susunan vertikal.
  * Kolom kanan berisi satu card Kalender Langganan.
* Pertahankan tinggi dan alignment kedua kolom agar tampilan seimbang.



##### **Kolom Kiri: Metric Cards (Three Stacked Cards)**

**Metric Card 1 — Langganan Aktif:**

* Ikon ringkasan langganan.
* Label: `Langganan aktif`.
* Nominal berupa jumlah seluruh langganan berstatus aktif.
* Keterangan: `Lihat semua langganan`.
* Klik card melakukan scroll ke Section 2: Langgananmu.

**Metric Card 2 — Tagihan 30 Hari ke Depan:**

* Ikon kalender / tagihan.
* Label: `Tagihan 30 hari ke depan`.
* Nominal berupa total akumulasi tagihan dari tanggal hari ini sampai dengan 30 hari ke depan.
* Keterangan berupa jumlah tagihan dan teks `lihat rincian`.
* Klik card membuka Modal **Tagihan 30 Hari ke Depan**.

**Metric Card 3 — Jatuh Tempo Terdekat:**

* Ikon jam.
* Label: `Jatuh tempo terdekat`.
* Tanggal jatuh tempo dari langganan aktif dengan tanggal paling dekat.
* Keterangan menampilkan nama layanan dan status waktu, misalnya `Hari ini`, `Besok`, `3 hari lagi`, atau `Terlambat 2 hari`.
* Jika belum ada langganan aktif, tampilkan placeholder tanggal `—` dan keterangan `Belum ada jadwal`.
* Card hanya menampilkan informasi, tanpa aksi navigasi.



##### **Kolom Kanan: Kalender Langganan (Monthly Calendar Card)**

**Header Kalender:**

* Tombol navigasi bulan sebelumnya (chevron kiri).
* Tombol pemilih bulan dan tahun, menampilkan format nama bulan penuh dan tahun, contoh `November 2026`.
* Tombol navigasi bulan berikutnya (chevron kanan).
* Badge jumlah seluruh langganan aktif, format uppercase, contoh `5 TAGIHAN AKTIF`.

**Popover Pemilih Bulan dan Tahun:**

* Dibuka melalui tombol nama bulan/tahun.
* Berbentuk floating popover yang berada di dalam card kalender.
* Input angka tahun dengan rentang 1900–2100.
* Pilihan 12 bulan dalam grid tiga kolom atau susunan yang menyesuaikan lebar popover.
* Bulan yang sedang aktif diberi state selected.
* Memilih bulan atau mengubah tahun langsung memperbarui kalender dan menutup popover.
* Tombol chevron kiri/kanan tetap tersedia untuk berpindah satu bulan setiap kali diklik.

**Grid Kalender:**

* Kalender menggunakan tujuh kolom dengan urutan hari `Min`, `Sen`, `Sel`, `Rab`, `Kam`, `Jum`, `Sab`.
* Tampilkan grid enam baris (42 tanggal) agar tinggi kalender stabil di setiap bulan.
* Tanggal dari bulan sebelumnya atau berikutnya yang mengisi grid tetap terlihat dengan warna teks lebih redup.
* Setiap tanggal menggunakan tombol / cell yang dapat dipilih.
* Tanggal yang memiliki satu atau lebih tagihan aktif menggunakan highlight yang mengisi seluruh kotak tanggal.
* Tanggal hari ini menggunakan outline pada batas kotak tanggal saja; jangan memberi background fill khusus untuk penanda hari ini.
* Jika hari ini sekaligus merupakan tanggal jatuh tempo, pertahankan fill tanggal jatuh tempo dan tampilkan outline hari ini di atasnya.
* Penanda hari ini mengikuti tanggal perangkat secara dinamis, termasuk ketika hari berganti.

**Popover Rincian Tanggal:**

* Klik tanggal mana pun untuk membuka popover rincian tanggal tersebut.
* Popover berada sebagai bagian dari card kalender, bukan sebagai floating layer global di viewport.
* Popover ditempatkan relatif terhadap card kalender dan dapat menutupi sebagian grid tanggal tanpa mengubah ukuran card.
* Popover mengikuti scroll bersama card kalender, terklip pada batas card, dan tidak boleh muncul di atas header sticky.
* Header popover:

  * Tanggal terpilih dengan format tanggal lokal.
  * Ringkasan jumlah langganan jatuh tempo dan total nominal pada tanggal tersebut.
  * Tombol tutup (X).
* Isi popover:

  * Daftar seluruh langganan aktif yang jatuh tempo pada tanggal terpilih.
  * Setiap item menampilkan nama layanan, periode tagihan, sumber dana, dan nominal.
  * Urutkan item berdasarkan nama layanan.
* Jika tanggal tidak memiliki tagihan, tampilkan empty state:

  * Ikon centang / kalender.
  * Judul: `Tidak ada tagihan`.
  * Deskripsi: `Belum ada langganan yang jatuh tempo pada tanggal ini.`
* Klik tanggal yang sama saat popover terbuka menutup popover tersebut. Tombol X juga menutup popover.



\-----

### **Section 2: Langgananmu (Full Width)**

##### **Section Header:**

* Judul: `Langgananmu`.
* Badge jumlah langganan aktif, format uppercase, contoh `5 LANGGANAN AKTIF`.
* Angka badge harus selalu sama dengan jumlah langganan aktif pada Sidebar dan Metric Card 1.



##### **Grid Kartu Langganan:**

* Urutkan kartu berdasarkan tanggal jatuh tempo terdekat (ascending). Jika tanggal sama, urutkan berdasarkan nama layanan.
* Layout desktop menggunakan tiga kolom dengan lebar card konsisten.
* Tablet menggunakan dua kolom.
* Mobile menggunakan satu kolom.
* Setiap card menggunakan warna background sesuai warna kartu yang dipilih pada form.
* Struktur setiap card:

  **Bagian Atas (Colored Area):**

  * Nama layanan di pojok kiri atas.
  * Tag status jatuh tempo di pojok kanan atas, misalnya `Hari ini`, `Besok`, `3 hari lagi`, atau `Terlambat 2 hari`.
  * Nominal pembayaran berukuran besar dan dipusatkan secara horizontal.
  * Warna teks nominal mengikuti warna nominal yang dipilih secara terpisah.

  **Bagian Bawah (Information Area):**

  * Label `Tanggal jatuh tempo`.
  * Tanggal jatuh tempo berikutnya.
  * Tombol `Kelola` pada sisi kanan baris informasi tanggal.
  * Baris metadata berisi periode tagihan dan sumber dana, contoh `Bulanan · GoPay` atau `Bulanan · Sumber dana belum ditentukan`.
  * Tombol `Sudah Bayar` memenuhi lebar card dan diletakkan pada bagian paling bawah.

**Perilaku Tombol `Sudah Bayar`:**

* Klik tombol menandai tagihan saat ini telah dibayar dan memperbarui tanggal jatuh tempo berikutnya berdasarkan tanggal ketika tombol diklik.
* Periode `Mingguan`: tanggal berikutnya = tanggal klik + 7 hari.
* Periode `Bulanan`: maju satu bulan dengan mempertahankan tanggal kalender jika tersedia; jika tidak tersedia, gunakan hari terakhir pada bulan tujuan.
* Periode `Tahunan`: maju satu tahun dengan mempertahankan bulan dan tanggal jika tersedia; jika tidak tersedia, gunakan hari terakhir pada bulan tujuan.
* Periode `Sekali bayar`: ubah status menjadi tidak aktif dan hilangkan card dari daftar aktif.
* Setelah perubahan, perbarui seluruh ringkasan, kalender, badge jumlah langganan, dan notifikasi.



##### **Empty State Langganan:**

* Tampilkan ketika tidak ada langganan aktif.
* Ikon kalender dengan tanda tambah, dipusatkan secara horizontal dan vertikal.
* Judul: `Belum ada langganan aktif`.
* Deskripsi: `Tambahkan langganan untuk mulai mengatur pengingat.`
* Sembunyikan grid card ketika empty state tampil.



##### **Catatan Manual:**

* Letakkan catatan di bawah grid / empty state:

  * `Catatan langganan dikelola secara manual. Pengingat membantu kamu memantau tagihan; U-LET tidak melakukan auto-debit atau membatalkan layanan secara otomatis.`



\-----

### **Floating Action Button: Tambah Langganan**

* Tombol bulat dengan ikon plus.
* Posisi fixed di area kanan bawah layar dengan jarak yang cukup dari tepi kanan dan bawah agar mudah terlihat serta dijangkau.
* Gunakan warna aksen hijau U-LET dan ukuran yang jelas sebagai aksi utama halaman.
* Klik tombol membuka Modal **Tambah Langganan**.
* Tombol tetap terlihat ketika content di-scroll dan tidak menutupi elemen penting pada layar kecil.



\-----

### **Panel Notifikasi (Popover dari Header)**

* Dibuka melalui ikon lonceng pada header.
* Popover muncul tepat di bawah area header, rata ke sisi kanan area kerja, dengan lebar responsif dan batas tinggi yang menyesuaikan viewport.
* Isi popover dapat di-scroll secara internal apabila item notifikasi melebihi tinggi yang tersedia.
* Header popover:

  * Judul: `Notifikasi`.
  * Badge jumlah notifikasi yang sedang ditampilkan.
* Setiap item notifikasi menampilkan:

  * Chip status, misalnya `TERLEWAT`, `HARI INI`, `H-1`, atau `H-n`.
  * Nama layanan dan informasi status jatuh tempo.
  * Keterangan nominal serta tanggal tagihan.
* Aturan pemunculan notifikasi:

  * Frekuensi `Setiap hari`: notifikasi langganan aktif selalu ditampilkan setiap hari.
  * Frekuensi `Custom`: notifikasi hanya ditampilkan saat selisih hari menuju jatuh tempo tepat sama dengan salah satu checkbox waktu pengingat yang dipilih.
  * Urutkan notifikasi: tagihan terlewat terlebih dahulu, kemudian jatuh tempo hari ini, lalu pengingat mendatang berdasarkan tanggal terdekat.
* Klik item notifikasi:

  * Tutup popover notifikasi.
  * Pindahkan kalender ke bulan tanggal jatuh tempo item tersebut.
  * Buka popover rincian pada tanggal yang sesuai.
  * Arahkan area kalender ke posisi yang terlihat di layar.
* Jika tidak ada notifikasi, tampilkan empty state dengan ikon lonceng dan teks `Belum ada notifikasi`.
* Klik di luar panel atau ikon lonceng kembali menutup popover.



\-----

### **Modal: Tagihan 30 Hari ke Depan (Overlay)**

* Dibuka melalui Metric Card 2.
* Tampilkan di tengah viewport di atas backdrop redup / blur, menggunakan panel modal yang ringkas dan nyaman dibaca.
* Header:

  * Judul: `Tagihan 30 hari ke depan`.
  * Deskripsi dinamis mengenai jumlah langganan dengan tanggal jatuh tempo dalam rentang 30 hari.
  * Tombol tutup (X).
* Daftar tagihan:

  * Hanya langganan aktif dengan tanggal jatuh tempo mulai hari ini sampai 30 hari ke depan.
  * Setiap baris berisi nama layanan, tanggal jatuh tempo, periode tagihan, dan nominal.
  * Urutkan berdasarkan tanggal jatuh tempo terdekat.
* Footer sheet:

  * Label `Total tagihan`.
  * Total nominal seluruh item dalam daftar.
* Jika tidak ada tagihan pada rentang tersebut, tampilkan pesan `Belum ada tagihan dalam 30 hari ke depan.` dan total `Rp 0`.
* Klik X atau backdrop menutup modal.



\-----

### **Modal 1: Tambah / Kelola Langganan (Overlay)**

* Modal yang sama digunakan untuk menambahkan record baru dan mengubah record yang sudah ada.
* Dibuka melalui FAB untuk tambah langganan atau tombol `Kelola` pada kartu langganan untuk edit.
* Posisi modal terpusat dengan backdrop redup / blur.
* Modal memiliki tinggi maksimum sesuai viewport dan content internal yang dapat di-scroll.
* Header modal:

  * Judul dinamis: `Tambah langganan` atau `Kelola langganan`.
  * Deskripsi: `Lengkapi informasi tagihan dan pilih warna kartu langgananmu.`
  * Tombol tutup (X) di pojok kanan atas.



##### **Section A: Pratinjau Kartu**

* Header section berupa label dengan background warna lembut, rata tengah.
* Tampilkan preview card dengan proporsi, warna, dan susunan komponen yang sama dengan kartu pada Section 2.
* Preview card berada di tengah section.
* Komponen preview card:

  * Nama layanan pada pojok kiri atas.
  * Tag pengingat pada pojok kanan atas.
  * Nominal pembayaran di tengah area atas.
  * Label dan tanggal jatuh tempo pada area bawah.
  * Periode tagihan dan sumber dana.
  * Label `Pengingat langganan` dan tombol visual `Kelola`.
* Preview diperbarui langsung ketika pengguna mengganti nama, nominal, tanggal, periode tagihan, sumber dana, frekuensi/waktu pengingat, atau warna.



##### **Section B: Pengaturan Warna Kartu**

* Dua color configuration card ditampilkan berdampingan dengan lebar 50:50 pada desktop; pindah menjadi satu kolom pada layar sempit.
* Kedua card memiliki isi rata kiri dan fungsi pemilihan warna independen.

**Card Kiri — Warna Kartu:**

* Header: `Warna kartu`.
* Pilihan warna berbentuk lingkaran.
* Sediakan delapan warna preset, termasuk putih.
* Tombol warna custom selalu menjadi pilihan paling akhir pada baris / urutan warna.
* Warna custom menggunakan lingkaran transparan dengan outline putus-putus dan ikon plus.

**Card Kanan — Warna Nominal \& Tag:**

* Header: `Warna nominal \& tag`.
* Pilihan warna berbentuk lingkaran dengan susunan dan jumlah preset yang sama dengan Card Kiri.
* Sediakan delapan warna preset, termasuk putih.
* Tombol warna custom selalu menjadi pilihan paling akhir.
* Warna yang dipilih diterapkan pada teks nominal pembayaran dan background tag status jatuh tempo. Warna teks tag ditentukan dengan kontras yang sesuai.

*Catatan: Warna card dan warna nominal/tag harus disimpan sebagai dua properti berbeda. Memilih atau mengedit salah satunya tidak boleh mengubah warna pada properti lainnya.*

##### 

##### **Popover Warna Custom**

* Dibuka melalui lingkaran custom pada salah satu color configuration card.
* Popover compact dengan judul `Warna custom` dan tombol tutup (X).
* Komponen:

  * Color chart / color picker.
  * Tiga input angka RGB: `RED`, `GREEN`, `BLUE` (rentang 0–255).
  * Input kode warna `HEX CODE`.
  * Preview swatch warna terpilih.
  * Tombol `Batal` dan `Gunakan warna`.
* Perubahan pada color chart, RGB, atau HEX harus tersinkron dua arah.
* Tombol `Gunakan warna` menerapkan warna pada target yang sedang dipilih (Warna Kartu atau Warna Nominal \& Tag).
* Tombol `Batal`, X, atau klik backdrop menutup popover tanpa menerapkan draft warna.



##### **Pemisah Antar-Section**

* Tambahkan garis horizontal tipis dan soft dengan margin vertikal yang cukup untuk memisahkan pengaturan warna / preview dari bagian Informasi Langganan.
* Garis pemisah harus terlihat jelas sebagai batas antar-section, bukan sebagai border yang menempel pada judul.



##### **Section C: Informasi Langganan**

* Header section berupa label dengan background warna lembut, rata tengah.
* Susunan form menggunakan satu atau dua kolom sesuai ukuran viewport.
* Field dan aturan input:

  **Nama website atau layanan**

  * Input teks.
  * Placeholder: `Contoh: Netflix`.
  * Maksimal 60 karakter.
  * Wajib diisi.

  **Nominal pembayaran**

  * Input angka / numeric keyboard.
  * Hanya menerima digit.
  * Nilai wajib lebih besar dari Rp 0.
  * Tampilkan format Rupiah pada preview dan card.

  **Tanggal jatuh tempo berikutnya**

  * Date picker.
  * Wajib dipilih.

  **Periode tagihan**

  * Dropdown pilihan: `Bulanan`, `Tahunan`, `Mingguan`, `Sekali bayar`.

  **Sumber dana (opsional)**

  * Dropdown pilihan: `Belum ditentukan`, `GoPay`, `DANA`, `OVO`, `ShopeePay`, `Bank`, `Kartu debit/kredit`, `Lainnya`.
  * Nilai awal: `Belum ditentukan`.

  **Frekuensi pengingat**

  * Dropdown pilihan: `Custom` dan `Setiap hari`.
  * Nilai awal: `Custom`.

  **Waktu pengingat**

  * Tampilkan hanya jika frekuensi `Custom` dipilih.
  * Gunakan checkbox multi-pilihan:

    * `H-7` — `7 hari sebelum`.
    * `H-3` — `3 hari sebelum`.
    * `H-1` — `1 hari sebelum`.
    * `Hari-H` — `Tanggal jatuh tempo`.
  * Pengguna dapat memilih lebih dari satu checkbox.
  * Minimal satu checkbox wajib dipilih ketika frekuensi `Custom` aktif.
  * Jika frekuensi `Setiap hari` dipilih, sembunyikan seluruh field Waktu Pengingat dan abaikan pilihan checkbox yang tersimpan untuk mode Custom.



##### **Footer / CTA Modal**

* Tombol sekunder: `Batal`.
* Tombol utama:

  * Mode Tambah: `Simpan langganan`.
  * Mode Kelola: `Simpan perubahan`.
* Tombol `Hapus reminder` ditampilkan hanya pada mode Kelola, diletakkan di bawah baris tombol Batal dan Simpan perubahan serta menggunakan style berbahaya.
* Saat mode Kelola dibuka, isi form dan warna harus terisi berdasarkan record yang dipilih.
* Saat tombol Simpan diklik, validasi seluruh field wajib. Jika validasi gagal, tampilkan pesan error tepat di bawah field terkait dan pertahankan modal tetap terbuka.
* Jika validasi lolos:

  * Mode Tambah membuat satu record langganan baru.
  * Mode Kelola memperbarui record yang sama tanpa membuat duplikat.
  * Simpan perubahan ke penyimpanan browser agar tetap tersedia setelah halaman dimuat ulang.
  * Perbarui kartu, badge, metric, kalender, dan notifikasi.
  * Tutup modal dan tampilkan toast singkat bahwa data berhasil disimpan.
* Tombol Batal dan X menutup modal tanpa menyimpan perubahan.



##### **Modal Konfirmasi Hapus Reminder (Overlay)**

* Dibuka melalui CTA `Hapus reminder` pada mode Kelola.
* Judul: `Hapus langganan?`.
* Deskripsi: `Catatan ini akan dihapus dan pengingat berikutnya dihentikan.`
* CTA ditampilkan sejajar dengan pembagian lebar 50:50:

  * Tombol sekunder: `Batal`.
  * Tombol berbahaya: `Hapus reminder`.
* Klik Batal atau backdrop menutup konfirmasi dan mempertahankan data langganan.
* Klik Hapus reminder menghapus record terpilih, memperbarui seluruh ringkasan / kalender / badge / notifikasi, menutup modal, dan menampilkan toast konfirmasi.



\-----

### **Catatan Interaksi dan State Umum**

* Semua data langganan disimpan sebagai record dengan minimal properti: ID unik, nama layanan, nominal, tanggal jatuh tempo, periode tagihan, sumber dana, frekuensi pengingat, daftar offset pengingat, warna kartu, warna nominal/tag, dan status aktif.
* Seluruh jumlah aktif pada Sidebar, Metric Card 1, badge kalender, dan badge Section 2 harus memakai sumber data yang sama agar selalu sinkron.
* Total tagihan 30 hari hanya menghitung record aktif yang jatuh tempo dalam rentang hari ini sampai hari ke-30.
* Notifikasi, label status tanggal, dan tanggal jatuh tempo terdekat dihitung ulang setelah tambah, edit, hapus, atau klik `Sudah Bayar`.
* Data langganan adalah catatan manual pengguna. U-LET tidak menjalankan pembayaran otomatis, auto-debit, pembatalan layanan, atau verifikasi pembayaran.
* Tanggal dan nominal menggunakan format lokal Indonesia; nominal menggunakan Rupiah tanpa pecahan desimal.



\-----

### **Catatan Visual \& Brand Consistency (U-LET\_Brand Guidelines.md)**

* Gunakan `U-LET\_Brand Guidelines.md` sebagai satu-satunya referensi desain eksternal untuk warna, tipografi, spacing, radius, ikon, ilustrasi, dan tone of voice.
* Terapkan warna brand sesuai perannya: primary `#7ed957` untuk tombol utama dan CTA; secondary `#009339` sebagai aksen hijau dominan dan latar elemen utama; tertiary `#81aeb9` serta `#428696` hanya untuk variasi dan elemen pendukung; ink `#022f3a` untuk teks utama; surface `#ffffff` untuk permukaan utama; dan error `#ff0000` untuk kondisi error atau peringatan.
* Gunakan teks putih di atas bidang berwarna `#009339` dan `#428696`. Jangan gunakan teks hitam pada kedua warna tersebut. Hindari menjadikan warna tersier lebih dominan daripada identitas hijau utama.
* Gunakan Raleway Bold/Extra Bold untuk heading dan Roboto Regular untuk body text. Batasi tipografi maksimal dua keluarga font.
* Terapkan skala heading H1 36/44 dan H2 28/36; teks isi 16/24 sebagai acuan dasar, lalu sesuaikan secara proporsional untuk komponen padat dan breakpoint yang lebih kecil tanpa mengorbankan keterbacaan.
* Gunakan sistem spacing berbasis kelipatan 8 px dan margin horizontal halaman sekitar 32 px pada desktop. Gunakan radius 16 px untuk card dan 12 px untuk tombol; pill radius dapat digunakan untuk badge atau chip.
* Gunakan ikon outline bergaya Lucide dengan stroke sekitar 2 px dan ukuran standar 24 px. Jaga ukuran, alignment, dan gaya ikon tetap konsisten; hindari ikon dekoratif yang tidak memiliki fungsi.
* Gunakan ilustrasi/foto yang cerah, dinamis, kolaboratif, dan kasual apabila diperlukan; hindari visual stok yang kaku atau terlalu korporat.
* Terapkan nada bahasa yang santai, ringkas, optimis, dan tidak menggurui. Label tombol, helper text, empty state, serta pesan validasi harus singkat dan langsung menjelaskan tindakan atau kondisi.
* Card, popover, dan modal menggunakan border tipis serta shadow lembut. Hindari garis pemisah yang terlalu kontras.
* Animasi hover, pressed, focus, dan transisi buka/tutup dibuat halus, konsisten, serta tidak mengganggu keterbacaan maupun aksesibilitas.

