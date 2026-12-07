# **Wireframe - Pengaturan**

\-----



### **Sidebar (Type: Stay / Non-Scroll)**

##### **Upper Part:**

* Brand Logo (U-LET).
* Label kelompok menu: `WORKSPACE`.
* Menu Dashboard.
* Menu Akun Tertaut.
* Menu Smart Budgeting.
* Menu Riwayat Transaksi.
* Menu Subscription Reminder.
* Menu News \& Insight.
* Menu FAQ.

##### **Bottom Part:**

* Card bantuan:

  * Judul: `Butuh bantuan?`.
  * Deskripsi: `Temukan jawaban dan panduan penggunaan U-LET.`
  * Tombol `Buka pusat bantuan ↗`.
* Label kelompok menu: `PREFERENSI`.
* Menu **Pengaturan (Active)**.
* Menu Pusat Bantuan.



\-----

### **Header (Type: Topbar pada Area Kerja / Stay at Top)**

##### **Sisi Kiri:**

* Tombol **Dashboard** dengan ikon panah kembali dan label `← Dashboard`.
* Breadcrumb: `Workspace / Pengaturan`.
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

### **Content - Pengaturan (Type: Scroll)**

##### **Page Heading:**

* Eyebrow: `ACCOUNT CONTROL`.
* Judul: `Pengaturan`.
* Deskripsi: `Atur keamanan akun, prioritas sumber dana, notifikasi, serta privasi penggunaan U-LET.`
* Badge ringkasan di sisi kanan heading:

  * Jumlah sumber dana yang tertaut.
  * Format contoh: `5 sumber dana tertaut`.
  * Jumlah mengikuti total akun yang sedang terhubung.



##### **Main Settings Grid (Two Columns):**

* Gunakan dua kolom dengan lebar seimbang pada desktop.
* **Kolom Kiri:**

  * Section 1: Profil \& Keamanan.
  * Section 2: Preferensi Notifikasi.
* **Kolom Kanan:**

  * Section 3: Prioritas Sumber Dana.
  * Section 4: Izin \& Privasi.
* Setiap section ditampilkan sebagai card terpisah dengan header, icon, judul, deskripsi, dan content sesuai jenis pengaturan.
* Tinggi card mengikuti jumlah content di dalamnya; jangan memaksakan tinggi yang sama apabila menyebabkan ruang kosong berlebihan.
* Jarak antar-card dan antar-kolom dibuat konsisten.



##### **Section 1: Profil \& Keamanan (Full Width dalam Kolom)**

* Icon section bertema keamanan / perisai.
* Judul: `Profil \& Keamanan`.
* Deskripsi: `Kelola akses profil dan perlindungan akunmu.`
* Daftar pengaturan disusun vertikal dalam satu kolom.
* Setiap baris menggunakan susunan:

  * Icon kategori di sisi kiri.
  * Nama pengaturan dan deskripsi di bagian tengah.
  * Status atau action di sisi kanan.
* Pisahkan setiap baris dengan divider tipis dan soft.

**Baris Profil:**

* Nama: `Profil`.
* Deskripsi: `Lihat informasi dan identitas akun U-LET.`
* Action di sisi kanan: `Lihat Profil` dengan ikon panah. Mengarah ke menu User Profile.

**Baris Status E-KYC:**

* Nama: `Status E-KYC`.
* Deskripsi: `Verifikasi identitas akun U-LET.`
* Status ditampilkan sebagai badge, contoh: `Terverifikasi`.
* Status mengikuti data verifikasi akun.

**Baris PIN Keamanan:**

* Nama: `PIN Keamanan`.
* Deskripsi: `Gunakan PIN untuk menjaga keamanan transaksi.`
* Action di sisi kanan: `Ubah PIN` dengan ikon panah. Mengarah ke page Kelola Akun.

**Baris Privasi Foto Profil:**

* Nama: `Privasi Foto Profil`.
* Deskripsi: `Izinkan pengguna lain melihat foto profilmu di U-LET.`
* Gunakan switch toggle pada sisi kanan.
* State awal: `Nonaktif`.
* State aktif menampilkan switch berwarna hijau dan label `Aktif`.
* State nonaktif menampilkan switch berwarna netral dan label `Nonaktif`.

**Baris Izin Split Bill:**

* Nama: `Izin Split Bill`.
* Deskripsi: `Izinkan pengguna lain menambahkanmu sebagai anggota transaksi Split Bill.`
* Gunakan switch toggle pada sisi kanan.
* State awal: `Nonaktif`.
* State aktif menampilkan switch berwarna hijau dan label `Aktif`.
* State nonaktif menampilkan switch berwarna netral dan label `Nonaktif`.



##### **Section 2: Preferensi Notifikasi (Full Width dalam Kolom)**

* Icon section bertema lonceng / notifikasi.
* Judul: `Preferensi Notifikasi`.
* Deskripsi: `Pilih informasi yang ingin kamu terima.`
* Daftar preferensi disusun vertikal dalam satu kolom.
* Setiap baris menggunakan icon kategori, nama preferensi, deskripsi, dan switch toggle di sisi kanan.
* Gunakan divider tipis dan soft untuk memisahkan baris.

**Daftar Preferensi:**

* **Subscription Reminder**

  * Deskripsi: `Pengingat sebelum tagihan langganan jatuh tempo.`
  * State awal: `Aktif`.
* **Smart Budgeting**

  * Deskripsi: `Ringkasan dan insight untuk memantau anggaran.`
  * State awal: `Aktif`.
* **Aktivitas Transaksi**

  * Deskripsi: `Pemberitahuan untuk aktivitas dan status transaksi.`
  * State awal: `Aktif`.
* **Update \& Edukasi U-LET**

  * Deskripsi: `Informasi fitur, panduan, dan pembaruan layanan.`
  * State awal: `Nonaktif`.
* **Marketing U-LET**

  * Deskripsi: `Promo, penawaran, dan kampanye dari U-LET.`
  * State awal: `Nonaktif`.

*Semua preferensi menggunakan komponen switch dengan bentuk dan ukuran konsisten. Label `Aktif` / `Nonaktif` mengikuti state switch saat ini.*



##### **Section 3: Prioritas Sumber Dana (Full Width dalam Kolom)**

* Icon section bertema pengurutan / prioritas sumber dana.
* Judul: `Prioritas Sumber Dana`.
* Deskripsi: `Urutan pemakaian dari seluruh akun yang tertaut.`
* Intro di bawah header:

  * Teks: `Atur lima sumber dana yang menjadi prioritasmu.`
  * Badge di sisi kanan: `TOP 5`.

**Daftar Prioritas:**

* Tampilkan lima baris sumber dana dalam urutan vertikal.
* Setiap baris memuat:

  * Nomor urutan dalam badge / tile kecil pada sisi kiri.
  * Logo penyedia di dalam frame persegi 1:1.
  * Nama penyedia atau sumber dana.
  * Nomor akun atau identitas akun dalam format tersamarkan.
  * Keterangan urutan pada sisi kanan.
* Logo harus menggunakan proporsi asli, berada di tengah frame, dan tidak terdistorsi atau terpotong.
* Keterangan urutan:

  * Urutan 1: `Prioritas utama`.
  * Urutan 2–5: `Urutan 2`, `Urutan 3`, `Urutan 4`, dan `Urutan 5`.
* Susunan daftar selalu mengikuti urutan prioritas yang telah disimpan.

**Tombol Atur Prioritas:**

* Tombol **Atur Prioritas** berada tepat di bawah daftar prioritas.
* Tombol memenuhi lebar card.
* Icon pengaturan urutan berada di sisi kiri label.
* Label tombol: `Atur Prioritas`.
* Gunakan style primary / aksen hijau U-LET dengan ukuran dan radius konsisten.
* Klik tombol membuka Modal Atur Prioritas.



##### **Section 4: Izin \& Privasi (Full Width dalam Kolom)**

* Icon section bertema keamanan / privasi.
* Judul: `Izin \& Privasi`.
* Deskripsi: `Tinjau akun yang terhubung dan dokumen kebijakan U-LET.`

**Ringkasan Akun Tertaut:**

* Tampilkan satu card ringkas di bagian atas section.
* Angka jumlah akun ditampilkan sebagai elemen visual utama, contoh: `5`. (Mengikuti menu Akun Tertaut)
* Label: `Akun Tertaut`.
* Deskripsi: `Seluruh sumber dana yang terhubung ke akun U-LET.`
* Jumlah akun mengikuti data menu Akun Tertaut.

**Baris Kelola Akun Tertaut:**

* Icon akun / daftar di sisi kiri.
* Nama: `Kelola Akun Tertaut`.
* Deskripsi: `Lihat koneksi dan akses sumber dana.`
* Action di sisi kanan: `Kelola` dengan ikon panah. Mengarah ke menu Akun Tertaut.
* Baris menggunakan lebar penuh card dan alignment yang sama dengan baris pengaturan lainnya.

**Baris Syarat \& Ketentuan:**

* Icon dokumen di sisi kiri.
* Judul: `Syarat \& Ketentuan`.
* Deskripsi: `Ketentuan penggunaan layanan U-LET.`
* Icon chevron di sisi kanan.

**Baris Kebijakan Privasi:**

* Icon keamanan / gembok di sisi kiri.
* Judul: `Kebijakan Privasi`.
* Deskripsi: `Ketahui cara data dan izin akun dikelola.`
* Icon chevron di sisi kanan.

*Catatan: Baris Kelola Akun Tertaut, Syarat \& Ketentuan, dan Kebijakan Privasi memiliki lebar penuh serta menggunakan pola hover, pressed, padding, dan divider yang konsisten.*



\-----

### **Modal: Atur Prioritas Sumber Dana (Overlay)**

* Dibuka melalui tombol **Atur Prioritas** pada Section 3.
* Modal ditampilkan di tengah viewport di atas backdrop gelap transparan dengan efek blur pada halaman di belakangnya.
* Modal menggunakan panel putih dengan border tipis dan shadow lembut.
* Tinggi modal dibatasi viewport; area daftar di dalam modal dapat di-scroll apabila diperlukan.
* Header dan footer modal tetap terlihat ketika area daftar di-scroll.

##### **Header Modal:**

* Eyebrow: `PREFERENSI PEMBAYARAN`.
* Judul: `Atur Prioritas Sumber Dana`.
* Deskripsi: `Tentukan urutan lima akun yang akan diprioritaskan.`
* Tombol tutup (X) pada pojok kanan atas.

##### **Petunjuk Pengaturan:**

* Tampilkan info panel singkat tepat di bawah header modal.
* Icon informasi berada di sisi kiri.
* Teks: `Pilih akun untuk setiap urutan. Jika akun yang dipilih sudah menempati urutan lain, kedua akun akan bertukar posisi secara otomatis.`
* Panel menggunakan background lembut dan tidak mendominasi area modal.

##### **Daftar Editor Prioritas:**

* Tampilkan tepat lima baris editor dengan nomor urutan `1` sampai `5`.
* Setiap baris terdiri dari:

  * Badge nomor urutan pada sisi kiri.
  * Custom dropdown pada sisi kanan.
* Dropdown menampilkan pilihan sumber dana yang sedang terhubung.
* Kondisi tertutup pada setiap dropdown:

  * Logo penyedia dalam frame persegi 1:1.
  * Nama penyedia.
  * Nomor akun / identitas tersamarkan.
  * Icon chevron di sisi kanan.
* Nilai awal dropdown mengikuti urutan prioritas yang sedang tersimpan.

##### **Popover Pilihan Sumber Dana:**

* Muncul sebagai floating panel tepat di bawah dropdown yang dipilih; dapat terbuka ke atas apabila ruang di bawah tidak mencukupi.
* Popover berada di atas baris editor dan tidak mengubah posisi, ukuran, atau jarak antarbaris lainnya.
* Lebar popover mengikuti lebar dropdown.
* Daftar pilihan dapat di-scroll secara internal jika seluruh pilihan tidak muat dalam tinggi popover.
* Setiap opsi memuat:

  * Logo penyedia dalam frame persegi 1:1.
  * Nama penyedia.
  * Nomor akun / identitas tersamarkan.
  * Icon centang pada opsi yang sedang dipilih untuk urutan tersebut.
* Opsi yang sedang dipilih memiliki highlight halus.
* Gunakan permukaan putih, scrollbar tipis dengan track hijau sangat muda dan thumb hijau lembut, serta shadow ringan.
* Hanya satu popover dropdown yang terbuka pada satu waktu.

##### **Aturan Pertukaran Urutan:**

* Setiap urutan harus berisi satu sumber dana yang berbeda.
* Satu sumber dana tidak boleh muncul pada dua urutan sekaligus.
* Jika pengguna memilih sumber dana yang belum digunakan pada urutan lain, sumber tersebut langsung menggantikan pilihan pada urutan aktif.
* Jika pengguna memilih sumber dana yang sudah digunakan pada urutan lain, tukarkan posisi kedua sumber dana tersebut secara otomatis.
* Contoh: jika GoPay berada pada Urutan 2 dan dipilih pada Urutan 1, sumber dana yang sebelumnya berada pada Urutan 1 berpindah ke Urutan 2.
* Setelah pemilihan, perbarui tampilan seluruh baris editor agar urutannya langsung terlihat.
* Perubahan di dalam modal disimpan sebagai draft sampai pengguna menekan tombol Simpan Prioritas.

##### **Footer Modal:**

* Dua tombol ditampilkan sejajar dengan pembagian lebar **50:50**:

  * Tombol sekunder: `Batal`.
  * Tombol utama: `Simpan Prioritas`.
* Tombol utama menggunakan warna primary U-LET.
* Tombol Batal menggunakan style sekunder dengan kontras yang cukup.

##### **Ketentuan Interaksi Modal:**

* Klik dropdown membuka / menutup popover pilihan sumber dana untuk baris terkait.
* Memilih opsi memperbarui draft urutan dan menutup popover.
* Klik di luar popover menutup popover tanpa menutup modal.
* Klik `Simpan Prioritas` menyimpan susunan terbaru, memperbarui daftar pada Section 3, lalu menutup modal.
* Klik `Batal`, tombol X, atau backdrop menutup modal dan membuang perubahan draft yang belum disimpan.
* Tombol Escape menutup popover yang sedang terbuka terlebih dahulu; Escape berikutnya menutup modal.
* Setelah modal dibuka kembali, seluruh dropdown menampilkan urutan terakhir yang sudah disimpan.



\-----

### **Catatan Interaksi dan State Umum**

* Setiap switch mengubah state ketika diklik dan langsung memperbarui label `Aktif` / `Nonaktif`.
* Switch Privasi Foto Profil dan Izin Split Bill mengelola state secara terpisah dari preferensi notifikasi.
* Setiap preferensi notifikasi memiliki state independen dan dapat diaktifkan atau dinonaktifkan tanpa memengaruhi preferensi lainnya.
* Perubahan switch disimpan secara otomatis ke penyimpanan browser dan dipulihkan ketika halaman dibuka kembali.
* State awal preferensi:

  * Privasi Foto Profil: `Nonaktif`.
  * Izin Split Bill: `Nonaktif`.
  * Subscription Reminder: `Aktif`.
  * Smart Budgeting: `Aktif`.
  * Aktivitas Transaksi: `Aktif`.
  * Update \& Edukasi U-LET: `Nonaktif`.
  * Marketing U-LET: `Nonaktif`.
* Urutan prioritas sumber dana disimpan terpisah dari preferensi switch.
* Daftar ringkasan prioritas hanya berubah setelah tombol `Simpan Prioritas` ditekan.
* Seluruh ringkasan jumlah akun pada Page Heading dan Section 4 menggunakan sumber data akun tertaut yang sama.
* Gunakan animasi hover, pressed, focus, dan transisi switch yang halus dan konsisten.

