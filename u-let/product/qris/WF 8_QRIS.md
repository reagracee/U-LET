# **Wireframe - QRIS**

\-----



### **Main Layout (Type: Page + Modal / Overlay Transaksi)**

* QRIS merupakan **halaman tersendiri**.
* Menu QRIS dibuka dari akses QRIS pada Dashboard. Setelah navigasi, area konten utama Dashboard digantikan oleh konten halaman QRIS. 
* Saat modal Pembayaran QRIS dibuka:

  * Halaman QRIS (termasuk area pemindai), Sidebar, dan Header menjadi latar belakang modal.
  * Latar belakang halaman QRIS diberi efek redup dan blur agar fokus pengguna berada pada transaksi. 
  * Panel pembayaran ditampilkan di tengah layar desktop.
  * Pada layar mobile, panel menyesuaikan lebar layar dan tinggi area yang tersedia.
* Struktur modal Pembayaran QRIS:

  * **Header (Type: Stay at Top / Non-Scroll):** navigasi kembali antar tahap, judul transaksi, dan tombol tutup.
  * **Content (Type: Scroll):** isi tahap pembayaran yang sedang aktif.
  * **Footer / Action Area:** tombol tindakan sesuai tahap transaksi.



\-----

### **Sidebar (Type: Stay / Non-Scroll)**

##### **Upper Part:**

* Brand Logo U-LET.
* Menu Dashboard.
* Menu Akun Tertaut.
* Menu Smart Budgeting.
* Menu Riwayat Transaksi.
* Menu Subscription Reminder.
* Menu News \& Insight.
* Menu FAQ.



##### **Bottom Part:**

* Card / akses Pusat Bantuan.
* Menu Pengaturan.
* Menu Pusat Bantuan.



*Catatan:*

Pada tampilan QRIS, tidak ada item Sidebar khusus yang perlu ditandai aktif sebagai menu navigasi utama.



\-----

### **Header QRIS (Type: Stay at Top / Non-Scroll)**

* **Bagian kiri:**

  * Tombol `← Dashboard` untuk melakukan navigasi kembali ke halaman Dashboard.
  * Breadcrumb: `Workspace / Scan QRIS`.
* **Bagian kanan:**

  * Menu Notifikasi (icon lonceng, indikator notifikasi bila tersedia).
  * Menu User Profile (Sebelah kanan menu notifikasi).



\-----

### **Content QRIS — Tampilan Awal (Type: Content Scroll)**

##### **Section 1: Kartu Pemindai QRIS (Full Width - Center)**

* **Header Card:**

  * Judul: `Pindai kode QR`.
  * Area utilitas pada sisi kanan:

    * Tombol Flash (icon petir) untuk mengaktifkan / menonaktifkan flash saat perangkat mendukung.
    * Tombol Unggah Gambar QR (icon gambar / upload) untuk memilih file gambar berisi kode QR.
* **Area Pemindai:**

  * Area kamera berbentuk persegi / responsif.
  * Bingkai pemindaian berada di tengah area kamera.
  * Ilustrasi QR ditempatkan di tengah bingkai saat kamera belum aktif.
  * Garis pemindai / laser bergerak secara vertikal di dalam bingkai.
  * Ketika kamera aktif, tampilan video kamera menjadi latar area pemindai dan ilustrasi QR di tengah disembunyikan.
* **Tombol Aksi di Bawah Area Pemindai:**

  * Tombol sekunder: `Aktifkan Kamera`.
  * Tombol utama: `Scan Demo`.



##### **Interaksi Tampilan Awal QRIS:**

* **Aktifkan Kamera:**

  * Meminta izin akses kamera perangkat.
  * Jika izin diberikan, video kamera ditampilkan pada area pemindai.
* **Flash:**

  * Mengubah status tombol menjadi aktif / nonaktif.
  * Kontrol flash hanya berfungsi apabila perangkat dan kamera mendukung fitur tersebut.
* **Unggah Gambar QR:**

  * Membuka file picker dengan filter file gambar.
* **Scan Demo:**

  * Menjalankan simulasi pemindaian QRIS.
  * Membuka modal Pembayaran QRIS pada Step 1.



\-----

### **Main Layout Modal - Pembayaran QRIS**

* Modal muncul di atas **halaman QRIS**.
* Latar belakang yang terlihat adalah halaman QRIS diberi efek redup dan blur.
* Tombol `X` pada Header Modal berfungsi menutup / membatalkan panel transaksi dan mengembalikan pengguna ke halaman QRIS. 
* **Header Modal:**

  * Tombol `Kembali` di pojok kiri atas.

    * Tidak ditampilkan pada Step 1 dan halaman hasil transaksi.
    * Ditampilkan pada Ringkasan Transaksi dan Konfirmasi PIN.
    * Mengembalikan pengguna ke tahap sebelumnya tanpa menghapus data transaksi.
  * Judul `Pembayaran QRIS` di tengah.
  * Tombol `X` di pojok kanan atas.

    * Ditampilkan pada seluruh tahap modal.
    * Klik menutup modal dan mengembalikan pengguna ke halaman QRIS.
* Lebar modal dibatasi pada desktop dan menyesuaikan viewport pada mobile.



\-----

### **Modal - Step 1: Detail Pembayaran**

##### **Header:**

* Judul: `Pembayaran QRIS`.
* Tombol Kembali tidak ditampilkan.
* Tombol X tetap ditampilkan.



##### **Section 1: Informasi Merchant dan Nominal Tagihan (Full Width)**

* Card merchant ditampilkan paling atas.
* Informasi merchant pada sisi kiri:

  * Label kecil: `MERCHANT TERDETEKSI · {{provider}}`.
  * Nama merchant.
  * ID Merchant dan lokasi.
* Informasi nominal pada sisi kanan:

  * Label: `Total tagihan`.
  * Nominal tagihan dari QRIS.

##### 

##### **Section 2: Promo Hub**

* Tombol `Promo Hub` dengan icon promo / sparkle.
* Menampilkan jumlah promo tersedia, contoh: `n PROMO`.
* Klik tombol membuka panel Promo Hub yang mengambang di dalam modal.
* **Header Promo Hub:**

  * Judul: `Promo Hub`.
  * Tombol X untuk menutup panel promo.
* **Daftar Promo:**

  * Setiap promo ditampilkan dalam card berisi nama provider, deskripsi promo, minimum pembayaran, dan masa berlaku.
* Pengguna dapat menutup Promo Hub dan melanjutkan pengaturan pembayaran tanpa kehilangan data yang sudah dipilih.



##### **Section 3: Pilihan Metode Pembayaran**

* Dua tab / tombol pilihan metode ditampilkan sejajar:

  * **Smart Recommendation** — sistem memilih satu sumber dana yang paling menguntungkan berdasarkan promo yang memenuhi syarat dan saldo tersedia.
  * **Manual** — pengguna menentukan sendiri sumber dana dan nominal alokasi pembayaran.
* Metode aktif ditandai dengan tampilan tab aktif.
* Pengguna dapat berpindah metode secara langsung pada tahap ini.
* Ketika berpindah metode, pilihan sumber dana dan alokasi dari metode sebelumnya direset.



##### **Step 1A: Smart Recommendation**

* Tampilkan keterangan: sistem memilih satu sumber dana paling efektif dan efisien.
* Sistem secara otomatis memilih satu sumber dana berdasarkan kelayakan promo dan kecukupan saldo.
* Nominal pembayaran pada sumber terpilih diisi otomatis sesuai total setelah promo.
* Sumber dana lain tetap terlihat sebagai alternatif informasi, tetapi checkbox tidak dapat diubah dan nominalnya tidak dapat diedit.

##### 

##### **Step 1B: Manual**

* Tampilkan tombol `Bagi Rata` di bawah tab metode pembayaran.
* Pengguna memilih satu atau beberapa sumber dana melalui checkbox.
* Nominal alokasi pada sumber yang dipilih dapat diisi / diedit oleh pengguna.
* Nominal pada sumber yang belum dicentang tidak dapat diedit.
* Setiap card / row sumber dana menampilkan:

  * Logo provider di dalam wadah icon rasio 1:1.
  * Nama sumber dana.
  * Input nominal alokasi dengan prefix `Rp` dan placeholder `Isi nominal`.
  * Checkbox pada sisi kanan untuk memilih sumber dana.
  * Saldo berjalan yang ditampilkan di bawah informasi sumber dana.
* Saldo berjalan merupakan saldo tersedia setelah dikurangi nominal alokasi saat ini.

  * Saldo berjalan berubah secara langsung ketika nominal alokasi diedit.
  * Saldo berjalan dapat menjadi negatif dan ditampilkan dengan penanda warna merah apabila alokasi melebihi saldo sumber.
* Promo berlaku untuk pilihan Manual apabila tepat satu sumber dana yang dipilih dan promo sumber tersebut memenuhi syarat.
* Jika dua sumber dana atau lebih dipilih, promo tidak diterapkan dan nominal yang harus dialokasikan kembali ke total tagihan penuh.



##### **Tombol Bagi Rata (Manual)**

* Tombol `Bagi Rata` membagi nominal setelah promo secara merata ke semua sumber dana yang dicentang.
* Jika satu atau beberapa sumber dana belum dicentang, sumber tersebut tidak ikut dihitung.
* Ketentuan:

  * Harus ada minimal satu sumber dana yang dicentang.
  * Hasil pembagian tidak boleh melebihi saldo tersedia salah satu sumber dana.
* Jika tidak ada sumber dipilih atau pembagian tidak dapat dilakukan, pembagian tidak diterapkan dan tampilkan notifikasi informasi / error.
* Jika berhasil, nominal alokasi setiap sumber yang dicentang diisi otomatis.

##### 

##### **Section 4: Ringkasan Alokasi**

* Card ringkasan alokasi ditampilkan setelah daftar sumber dana.
* Informasi yang ditampilkan:

  * **Total tagihan:** nominal dari QRIS.
  * **Promo / Diskon:** potongan promo jika berlaku.
  * **Total pembayaran:** total yang harus dibayar setelah potongan.
  * **Total alokasi:** jumlah nominal dari sumber dana yang dipilih.
  * Progress bar yang menunjukkan proporsi total alokasi terhadap total setelah promo.
  * **Sisa alokasi:** selisih antara total setelah promo dan total alokasi.
  * Pesan status alokasi.
* Pesan status mengikuti kondisi:

  * Belum ada sumber dana dipilih: `Pilih setidaknya satu sumber dana.`
  * Alokasi belum sesuai: pengguna diminta menyesuaikan alokasi sampai jumlahnya sesuai.
  * Alokasi sesuai dan saldo mencukupi: `Alokasi sudah sesuai dan siap ditinjau.`
* Jika total alokasi lebih kecil dari total setelah promo, sisa alokasi ditampilkan sebagai kekurangan.
* Jika total alokasi lebih besar dari total setelah promo, kelebihan nominal ditampilkan sebagai nilai sisa bertanda negatif / status kelebihan.



##### **Section 5: Kategori Transaksi**

* Diletakkan setelah Ringkasan Alokasi.
* Label: `Kategori Transaksi`.
* Keterangan: `Pilih kategori untuk pencatatan pembayaran ini.`
* Dropdown wajib diisi secara manual oleh pengguna pada kedua metode pembayaran.
* Placeholder awal: `Pilih kategori transaksi`.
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



##### **Validasi Pembayaran QRIS**

* Total tagihan harus valid dan lebih dari Rp0.
* Minimal satu sumber dana harus dipilih.
* Pada Smart Recommendation, sumber yang dipilih sistem harus tersedia dan saldo harus mencukupi.
* Pada Manual:

  * Setiap sumber yang dicentang wajib memiliki nominal alokasi.
  * Nominal alokasi tidak boleh melebihi saldo sumber dana.
  * Total alokasi harus sama persis dengan total pembayaran.
* Kategori Transaksi wajib dipilih pada Smart Recommendation maupun Manual.
* Tombol `Bayar` tetap dapat diklik ketika data belum valid agar sistem dapat menampilkan feedback validasi; tampilannya dapat terlihat lebih redup ketika persyaratan belum terpenuhi.
* Ketika pengguna menekan `Bayar` dan data belum valid:

  * Tampilkan floating notification error di atas tombol CTA.
  * Arahkan scroll ke bagian yang perlu diperbaiki sesuai urutan posisi elemen dari atas ke bawah.
  * Jika sumber dana belum dipilih pada mode Manual, sorot semua checkbox sumber dana dan scroll ke daftar sumber dana.
  * Jika sumber dana sudah dipilih tetapi nominal belum diisi / bermasalah, sorot card input nominal dari seluruh sumber yang dipilih dan scroll ke daftar sumber dana.
  * Jika kategori belum dipilih, sorot dropdown Kategori Transaksi dan arahkan scroll ke dropdown tersebut.
* Highlight validasi hilang ketika pengguna melakukan klik / tap pada layar.
* Auto-scroll tidak berjalan sebelum pengguna menekan tombol `Bayar` atau menggunakan aksi `Bagi Rata` yang membutuhkan feedback.
* Notifikasi error menggunakan konteks visual U-LET, berada tepat di atas CTA, memiliki lebar mengikuti area CTA, dan menghilang otomatis setelah beberapa waktu.
* Jika seluruh data valid, modal berpindah ke Ringkasan Transaksi.



##### **Footer Step 1:**

* Tombol utama: `Bayar`. Full width.
* Jika seluruh validasi terpenuhi, klik `Bayar` membuka Step 2: Ringkasan Transaksi.
* Jika validasi belum terpenuhi, klik `Bayar` menampilkan notifikasi dan feedback pada komponen yang perlu diperbaiki.



\-----

### **Modal - Step 2: Ringkasan Transaksi**

##### **Header:**

* Tombol Kembali ditampilkan.

  * Kembali ke Step 1: Detail Pembayaran QRIS.
  * Pilihan metode, sumber dana, nominal alokasi, dan kategori yang sudah dipilih tetap tersimpan.
* Judul: `Pembayaran QRIS`.
* Tombol X tetap ditampilkan.



##### **Content:**

* Judul section: `Ringkasan Transaksi`.
* **Card Nominal Transaksi:**

  * Label: `Nominal transaksi`.
  * Nominal total pembayaran ditampilkan dengan ukuran menonjol.
  * Tanggal dan waktu transaksi ditampilkan di bawah nominal.
* **Card Detail Transaksi:**

  * Jenis Transaksi: `Pembayaran QRIS`.
  * Tujuan: provider / acquirer merchant, contoh `GoPay Merchant`.
  * ID Merchant, contoh `ID1020031182211`.
  * Nama Merchant, contoh `Kedai Kopi Pagi`.
  * Kategori Transaksi sesuai pilihan pengguna.
  * Nominal Tagihan.
  * Promo / Diskon (hanya ditampilkan apabila potongan promo berlaku).
  * Total Pembayaran (setelah promo jika ada).
  * Sumber Dana.
* **Bagian Sumber Dana:**

  * Single Source: menampilkan nama sumber dana terpilih.
  * Multi-Payment: menampilkan daftar nama sumber dana dan nominal alokasi masing-masing.
  * Daftar sumber dana dibuat lebih indent daripada informasi utama lainnya.
* Tanggal dan waktu menggunakan format Indonesia dan zona waktu WIB.



##### **Footer:**

* Tombol sekunder: `Kembali`.
* Tombol utama: `Lanjutkan`.
* Klik `Lanjutkan` membuka Step 3: Konfirmasi PIN.



\-----

### **Modal - Step 3: Konfirmasi PIN**

##### **Header:**

* Tombol Kembali (kembali ke Ringkasan Transaksi).
* Judul: `Pembayaran QRIS`.
* Tombol X tetap ditampilkan.



##### **Content:**

* Icon kunci ditampilkan di bagian atas dan berada di tengah.
* Headline: `Masukkan PIN U-LET`.
* Keterangan: `Masukkan PIN 6 digit untuk menyetujui transaksi sebesar {{total pembayaran}}.`
* Input PIN ditampilkan sebagai enam titik / indikator.
* Indikator titik terisi sesuai jumlah digit PIN yang dimasukkan.
* Counter jumlah digit ditampilkan, contoh: `3/6 digit`.
* Numeric keypad ditampilkan di tengah:

  * Baris 1: 1, 2, 3.
  * Baris 2: 4, 5, 6.
  * Baris 3: 7, 8, 9.
  * Baris 4: Hapus semua, 0, Hapus satu digit.
* Nomor PIN tidak ditampilkan sebagai teks angka; hanya indikator titik yang terlihat.
* Terdapat checkbox `Simulasikan satu sumber gagal (rollback)` untuk pengujian prototype. Kontrol ini bukan elemen antarmuka transaksi untuk pengguna pada produk final.

##### 

##### **Footer:**

* Tombol sekunder: `Kembali`.
* Tombol utama: `Konfirmasi`.
* Tombol Konfirmasi aktif setelah enam digit PIN dimasukkan.
* Jika PIN tidak sesuai:

  * Tampilkan notifikasi error.
  * Kosongkan indikator PIN agar pengguna dapat memasukkan ulang PIN.
* Jika PIN sesuai, lanjutkan proses transaksi dan tampilkan hasil pembayaran.



\-----

### **Modal - Step 4A: Pembayaran QRIS Berhasil**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul: `Pembayaran QRIS`.
* Tombol X tetap ditampilkan.



##### **Content — Receipt / Bukti Pembayaran QRIS:**

* Receipt ditampilkan di dalam satu card dengan lebar terbatas dan berada di tengah area konten.
* Bagian atas receipt:

  * Logo full resmi U-LET pada panel putih kecil dengan sudut membulat.
  * Caption: `BUKTI PEMBAYARAN QRIS`.
* Indikator status berhasil berupa icon centang.
* Judul: `Pembayaran QRIS berhasil`.
* Nominal pembayaran ditampilkan dengan ukuran besar.
* Tanggal dan waktu transaksi ditampilkan di bawah nominal.
* Garis pemisah.
* Rincian transaksi mengikuti data pada Ringkasan Transaksi:

  * Jenis Transaksi.
  * Tujuan / provider merchant.
  * ID Merchant.
  * Nama Merchant.
  * Kategori Transaksi.
  * Nominal Tagihan.
  * Promo / Diskon jika berlaku.
  * Total Pembayaran.
  * Sumber Dana beserta nominal alokasi setiap sumber jika menggunakan Multi-Payment.
* Daftar sumber dana dibuat lebih indent dibandingkan label Sumber Dana.
* Bagian bawah receipt:

  * Ucapan `Terima kasih telah menggunakan U-LET`.
  * Nomor referensi transaksi.



##### **Footer:**

* Dua tombol ditampilkan dalam satu baris:

  * Tombol utama: `Selesai`.
  * Tombol sekunder berbentuk persegi dengan icon Download.
* Klik Download menghasilkan file bukti Pembayaran QRIS berformat PNG.
* Klik `Selesai` menutup modal dan mengakhiri alur Pembayaran QRIS, kemudian melakukan navigasi ke **halaman Dashboard**. Pengguna tidak dikembalikan ke halaman pemindai QRIS setelah transaksi berhasil diselesaikan.
* Setelah file PNG diunduh, pengguna tetap berada pada halaman receipt sampai menekan `Selesai`; aksi Download tidak mengakhiri alur transaksi.



\-----

### **Modal - Step 4B: Pembayaran QRIS Belum Berhasil**

##### **Header:**

* Tombol Kembali tidak ditampilkan.
* Judul: `Pembayaran QRIS`.
* Tombol X tetap ditampilkan.



##### **Content — Status Pembayaran:**

* Receipt menggunakan struktur visual yang sama dengan halaman Pembayaran QRIS Berhasil.
* Indikator status menggunakan icon / penanda gagal.
* Judul: `Pembayaran QRIS belum berhasil`.
* Nominal transaksi tetap ditampilkan dengan penanda warna status gagal.
* Rincian transaksi tetap ditampilkan agar pengguna dapat memeriksa transaksi yang gagal.
* Bagian bawah receipt menampilkan:

  * Label: `Status transaksi`.
  * Status: `Tidak berhasil`.
* Ucapan terima kasih dan nomor referensi pada bagian bawah receipt tidak ditampilkan sebagai status berhasil.



##### **Footer:**

* Tombol utama: `Coba Lagi`.
* Tombol Download tidak ditampilkan pada status gagal.
* Klik `Coba Lagi` memulai percobaan pembayaran baru: modal ditutup, data transaksi sebelumnya direset, dan pengguna kembali ke halaman QRIS untuk melakukan pemindaian ulang. Ini merupakan aksi retry, bukan penyelesaian alur pembayaran.
* Apabila pengguna tidak ingin mencoba kembali, tombol `X` menutup modal ke halaman QRIS; dari halaman tersebut pengguna dapat menggunakan tombol `← Dashboard` untuk kembali ke Dashboard.



\-----

### **Alur Navigasi QRIS**

* **Masuk ke halaman QRIS:** Dashboard → klik shortcut QRIS di pojok kanan bawah → navigasi ke halaman QRIS.
* **Pembayaran berhasil:** Halaman QRIS / Pindai QR → Scan QR → Modal Pembayaran QRIS Step 1 → Ringkasan Transaksi → Konfirmasi PIN → Receipt Pembayaran QRIS Berhasil → `Selesai` → tutup modal dan navigasi ke **Dashboard**. Jika pengguna memilih Download PNG, file diunduh tanpa meninggalkan halaman receipt; setelah itu `Selesai` tetap mengarahkan ke Dashboard.
* **Pembayaran belum berhasil:** Halaman QRIS / Pindai QR → Scan QR → Modal Pembayaran QRIS Step 1 → Ringkasan Transaksi → Konfirmasi PIN → Receipt Pembayaran QRIS Belum Berhasil. `Coba Lagi` menutup modal dan memulai pemindaian baru pada halaman QRIS; pengguna juga dapat menutup modal lalu kembali ke Dashboard melalui tombol `← Dashboard`.
* Tombol Kembali pada Ringkasan Transaksi mengembalikan pengguna ke Detail Pembayaran QRIS dengan data pembayaran tetap tersimpan.
* Tombol Kembali pada Konfirmasi PIN mengembalikan pengguna ke Ringkasan Transaksi.
* Tombol `X` pada modal menutup / membatalkan panel dan mengembalikan pengguna ke halaman QRIS. Untuk kembali ke Dashboard, gunakan tombol `← Dashboard` pada Header halaman QRIS.
* Penyelesaian transaksi berhasil berbeda dari penutupan modal biasa: tombol `Selesai` pada receipt berhasil langsung mengarahkan pengguna ke Dashboard, tidak kembali ke halaman pemindai QRIS.

