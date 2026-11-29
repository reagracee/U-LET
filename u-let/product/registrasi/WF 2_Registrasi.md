# **Wireframe - Registrasi**

\-----

##### 

### **Main Layout (Type: Split Screen)**

##### **Panel Kiri (Branding):**

* Brand Logo U-LET.
* Eyebrow
* Headline
* Deskripsi
* Footer panel



##### **Panel Kanan (Form Registrasi):**

* Tombol `Kembali` pada bagian atas panel.
* Stepper registrasi dengan **4 langkah**:

  1. Data Diri
  2. Verifikasi
  3. PIN
  4. e-KYC
* Stepper menampilkan status langkah berdasarkan halaman yang sedang dibuka:

  * Langkah yang telah selesai ditampilkan sebagai selesai/check.
  * Langkah aktif menggunakan penanda aktif.
  * Langkah berikutnya tetap ditampilkan sebagai belum aktif.
* Konten form berada di bawah stepper, berdasarkan step.



\-----

### **Step 1: Data Diri**

##### **Header Section:**

* Eyebrow: `LANGKAH 01 · DATA DIRI`.
* Headline: `Buat akun U-LET`.
* Subheadline: `Mulai dengan data dasar. Verifikasi nomor dilakukan lewat OTP SMS atau WhatsApp.`



##### **Form Data Diri:**

* **Nama lengkap**

  * Input text.
  * Placeholder: `Nama sesuai identitas`.
* **Nomor HP aktif**

  * Input nomor telepon.
  * Prefix kode negara: `+62`.
  * Placeholder: `812 3456 7890`.
  * Keterangan: `Nomor ini akan digunakan untuk verifikasi dan keamanan akun.`
* **Email**

  * Input email.
  * Placeholder: `nama@email.com`.
* **Verifikasi nomor melalui**

  * Dropdown pilihan kanal verifikasi.
  * Pilihan: `WhatsApp` dan `SMS`.
* **Persetujuan**

  * Checkbox: `Saya menyetujui Syarat \& Ketentuan dan Kebijakan Privasi U-LET.`
  * Teks `Syarat \& Ketentuan` dan `Kebijakan Privasi U-LET` ditampilkan sebagai bagian yang ditekankan.



##### **Call-to-Action:**

* Tombol utama: `Kirim kode verifikasi`.
* Bagian bawah form: `Sudah punya akun? Masuk`.
* Tombol `Kembali` berada pada bagian kiri atas panel.



##### **Status Stepper**

* Data Diri: aktif.
* Verifikasi: belum aktif.
* PIN: belum aktif.
* e-KYC: belum aktif.



\-----

### **Step 2: Verifikasi OTP**

##### **Header Section:**

* Eyebrow: `LANGKAH 02 · VERIFIKASI OTP`.
* Headline: `Masukkan kode OTP`.
* Keterangan pengiriman kode:

  * `Kami mengirim 6 digit kode ke`.
  * Nomor HP yang digunakan ditampilkan, contoh: `+62 812 9199 8087`.
  * Kanal pengiriman ditampilkan, contoh: `WhatsApp`.



##### **Form Verifikasi:**

* Label: `Kode verifikasi 6 digit`.
* Input OTP enam digit.
* Input hanya menerima angka dan dibatasi enam digit.



##### **Aksi Tambahan:**

* Teks: `Tidak menerima kode?`.
* Tombol/link: `Kirim ulang kode`.
* Tombol sekunder: `Ubah nomor / email`.
* Tombol utama: `Verifikasi kode`.



##### **Status Stepper**

* Data Diri: selesai.
* Verifikasi: aktif.
* PIN: belum aktif.
* e-KYC: belum aktif.



\-----

### **Step 3: PIN — Buat PIN**

##### **Header Section:**

* Eyebrow: `LANGKAH 03 · KEAMANAN PIN`.
* Headline: `Buat PIN keamanan`.
* Subheadline: `Buat PIN 6 digit untuk mengotorisasi aktivitas penting dan transaksi. Jangan gunakan tanggal lahir atau angka yang mudah ditebak.`



##### **Form PIN:**

* Label: `PIN 6 digit`.
* Input PIN enam digit.
* Input menggunakan tipe password secara default.
* Tombol ikon mata untuk menampilkan atau menyembunyikan PIN.
* Titik/karakter PIN ditampilkan di bagian tengah kotak input.



##### **Call-to-Action:**

* Tombol utama: `Lanjutkan`.
* Tombol `Kembali` berada pada bagian kiri atas panel.



##### **Status Stepper**

* Data Diri: selesai.
* Verifikasi: selesai.
* PIN: aktif.
* e-KYC: belum aktif.



\---

### **Step 3: PIN — Konfirmasi PIN**

##### **Header Section:**

* Eyebrow: `LANGKAH 03 · KONFIRMASI PIN`.
* Headline: `Konfirmasi PIN`.
* Subheadline: `Masukkan ulang PIN 6 digit untuk memastikan tidak ada kesalahan.`

##### 

##### **Form Konfirmasi PIN:**

* Label: `Ulangi PIN 6 digit`.
* Input PIN enam digit.
* Input menggunakan tipe password secara default.
* Tombol ikon mata untuk menampilkan atau menyembunyikan PIN.
* Titik/karakter PIN ditampilkan di bagian tengah kotak input.

##### 

##### **Call-to-Action:**

* Tombol utama: `Konfirmasi PIN`.
* Tombol `Kembali` berada pada bagian kiri atas panel.

##### 

##### **Status Stepper**

* Data Diri: selesai.
* Verifikasi: selesai.
* PIN: aktif.
* e-KYC: belum aktif.



\---

### **Step 4: e-KYC — Pilihan Verifikasi KTP**

##### **Header Section:**

* Eyebrow: `LANGKAH 04 · VERIFIKASI IDENTITAS`.
* Headline: `Lengkapi verifikasi KTP`.
* Subheadline: `Verifikasi identitas membuka limit saldo dan transaksi yang lebih tinggi.`



##### **Pilihan Status Verifikasi:**

* Dua pilihan status akun ditampilkan dalam bentuk card:

  * **Akun belum terverifikasi**

    * Keterangan: `Limit akumulasi saldo \& transaksi hingga Rp 2.000.000.`
  * **Akun terverifikasi**

    * Keterangan: `Limit hingga Rp 20.000.000 dan akses fitur transaksi penuh.`



##### **Call-to-Action:**

* Tombol utama: `Verifikasi sekarang`.
* Tombol sekunder: `Nanti saja`.
* Keterangan tambahan: `Kamu bisa menyelesaikan verifikasi kapan saja dari Dashboard.`



##### **Status Stepper**

* Data Diri: selesai.
* Verifikasi: selesai.
* PIN: selesai.
* e-KYC: aktif.



