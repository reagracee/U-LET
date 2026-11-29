# **Wireframe - User Profile (Menu)**

\-----



### **Sidebar (Type: Stay/Non-Scroll)**

##### **Upper Part:**

* Brand Logo (U-LET)
* Menu Dashboard
* Menu Akun Tertaut
* Menu Smart Budgeting
* Menu Riwayat Transaksi
* Menu Subscription Reminder
* Menu News \& Insight
* Menu FAQ



##### **Bottom Part:**

* Card bantuan
* Menu Pengaturan
* Menu Pusat Bantuan



*Catatan: Tidak ada menu sidebar
yang ditandai aktif pada halaman User Profile.*



\-----

### **Header (Type: Stay at Top/Non-Scroll):**

* Tombol **Kembali** (Pojok kiri atas)
* Menu Notifikasi (Pojok kanan atas)
* Menu User Profile (Pojok kanan atas, di sebelah kanan menu Notifikasi;
status akun menyesuaikan kondisi verifikasi)



\-----

### **Menu Edit Profil**

##### **Page Heading:**

* Judul: **Edit Profil**
* Deskripsi singkat untuk memperbarui informasi akun.



##### **Content (Type: Scroll):**

* Avatar profil berada di bagian atas form, rata tengah.
* Icon pensil berada di pojok kanan bawah avatar untuk mengubah foto
profil.
* Form informasi profil disusun vertikal, satu field per baris:

  * **Nama Lengkap** --- input teks.
  * **Nomor HP** --- input nomor telepon dengan prefix kode negara.
  * **Email** --- input email.
  * Status verifikasi email ditampilkan pada area email, beserta
aksi **Verifikasi** apabila belum terverifikasi.
* Tombol aksi berada di bawah form:

  * **Batal** (kiri).
  * **Simpan perubahan** (kanan).
  * Kedua tombol dibagi rata 50:50 dan total lebarnya mengikuti
lebar content form.



##### **Splash Screen Verifikasi Email:**

* Muncul ketika aksi **Verifikasi** pada field Email dipilih.
* Background halaman Edit Profil tetap terlihat di belakang, dalam
kondisi blur dan diberi overlay.
* Splash OTP berada di tengah viewport sebagai panel overlay.
* Isi splash:

  * Judul / instruksi verifikasi email.
  * Alamat email tujuan.
  * Enam kotak input OTP.
  * Aksi kirim ulang kode.
  * Aksi ubah email (jika tersedia).
  * Tombol verifikasi.
  * Tombol tutup / kembali.
* Splash tampil di atas halaman yang sama; tidak mengganti layout
dasar halaman.



\-----

### **Menu Kelola Akun**

##### **Page Heading:**

* Judul: **Kelola Akun**
* Deskripsi singkat untuk mengatur nomor HP dan keamanan akun.



##### **Content (Type: Scroll):**

* **Section 1: Nomor HP Aktif**

  * Satu baris menu / content section dengan lebar penuh.
  * Menampilkan label **Nomor HP aktif**.
  * Keterangan bahwa nomor digunakan untuk OTP dan keamanan akun.
  * Nomor HP terdaftar ditampilkan sebagai informasi di sisi kanan /
area detail.



* **Section 2: Ubah PIN Masuk**

  * Satu baris menu / content section dengan lebar penuh, berada di
bawah Nomor HP aktif.
  * Menampilkan label **Ubah PIN Masuk**.
  * Keterangan singkat mengenai PIN keamanan enam digit.
  * Aksi **Ubah PIN** berada pada sisi kanan baris.



* **Section 3: Hapus Akun**

  * Card terpisah, full width, berada di bawah dua section
sebelumnya.
  * Menggunakan treatment warna merah.
  * Menampilkan judul **Hapus Akun** dan keterangan singkat mengenai
konsekuensi penghapusan.
  * Klik menampilkan dialog konfirmasi sebelum penghapusan:

    * Pertanyaan konfirmasi.
    * Keterangan bahwa tindakan tidak dapat dibatalkan.
    * Tombol **Tidak, kembali**.
    * Tombol **Ya, hapus akun**.



##### **Splash Screen Ubah PIN:**

* Muncul ketika aksi **Ubah PIN** pada section Ubah PIN Masuk dipilih.
* Background halaman Kelola Akun tetap terlihat di belakang, dalam
kondisi blur dan diberi overlay.
* Splash Ubah PIN berada di tengah viewport sebagai panel overlay.
* Isi splash:

  * Judul / instruksi perubahan PIN.
  * Field PIN saat ini.
  * Field PIN baru.
  * Field konfirmasi PIN baru.
  * Setiap field memiliki icon tampil / sembunyikan PIN yang bekerja
secara independen.
  * Tombol aksi untuk menyimpan / mengonfirmasi perubahan PIN.
  * Tombol tutup / kembali.
* Input PIN menerima enam digit angka. Panel splash tidak mengganti
halaman dasar.



\-----

### **Catatan Layout \& Scroll:**

* Sidebar dan header tetap berada pada posisinya ketika content
di-scroll.
* Hanya area content halaman yang melakukan scroll.
* Struktur dan skala sidebar, header, tipografi, serta komponen
mengikuti pola Brand Guidelines.
* Splash Verifikasi Email dan Ubah PIN merupakan overlay di atas
halaman pemanggil masing-masing. Background blur mengikuti halaman
yang sedang aktif, bukan halaman sumber yang tetap.

