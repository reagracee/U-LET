# US-26 — Pusat Bantuan (Help Center)

**Fitur Layanan Bantuan, Pelaporan Kendala, dan Informasi Dukungan Pengguna U-LET**

## 1. User Story

Sebagai pengguna U-Let, saya ingin mengakses halaman Pusat Bantuan untuk menyampaikan kendala terkait akun atau transaksi, melihat panduan singkat dan informasi cara kerja U-Let, serta mengetahui jalur bantuan lanjutan, sehingga saya dapat memperoleh dukungan yang tepat ketika mengalami masalah pada website U-Let.

## 2. Deskripsi Fitur

Fitur Pusat Bantuan merupakan halaman layanan bantuan terpusat pada website U-Let yang memfasilitasi pengguna dalam menyampaikan laporan kendala, membaca informasi ringkas mengenai cara kerja platform dan pelaporan, serta mengetahui informasi pendampingan lanjutan melalui call center.

Ketika pengguna membuka halaman **Pusat Bantuan**, sistem akan menampilkan:

1. **Formulir Hubungi Tim U-LET:**
   - **Kategori kendala** (wajib dipilih): *Akun Pengguna*, *Akun Tertaut*, *Saldo & Transaksi*, *Fitur & Layanan*, *Verifikasi Identitas*, *Keamanan & Privasi*, dan *Lainnya*.
   - **Reference ID** (opsional): kolom teks untuk mencantumkan ID referensi transaksi apabila kendala berkaitan dengan transaksi tertentu.
   - **Deskripsi kendala** (wajib diisi): area teks dengan batas panjang maksimal 1.000 karakter dan ketentuan minimal 10 karakter (setelah di-*trim*), dilengkapi penghitung karakter berjalan.
   - Tombol pengiriman laporan untuk memicu validasi input dan menampilkan dialog konfirmasi pengiriman laporan.

2. **Panel Panduan & Informasi Singkat U-LET:**
   - Menampilkan informasi ringkas mengenai cara kerja U-LET (saldo tetap berada di sumber dana/akun asal tanpa ditampung sebagai dana perantara oleh U-LET) serta anjuran menyertakan *Reference ID* saat melaporkan kendala pembayaran.
   - Menyediakan akses panduan/FAQ sesuai ketersediaan fitur pada sistem.

3. **Informasi Dukungan Call Center:**
   - Menyediakan informasi mengenai jalur pendampingan lanjutan melalui tim call center U-LET untuk kendala yang memerlukan penanganan lebih lanjut.

## 3. Aktor yang Terlibat

| Aktor | Peran |
| :--- | :--- |
| Pengguna | Mengakses halaman Pusat Bantuan, mengisi formulir kendala, membaca informasi bantuan, dan menutup dialog konfirmasi. |
| Sistem U-Let | Menampilkan halaman Pusat Bantuan, memvalidasi isian formulir, memperbarui penghitung karakter, dan menampilkan dialog konfirmasi laporan. |
| Tim Bantuan / Support U-LET | Menerima, meninjau, dan menindaklanjuti laporan kendala yang dikirimkan pengguna. |

## 4. Preconditions

1. Pengguna telah memiliki akun aktif pada website U-Let.
2. Pengguna telah terautentikasi/login ke sesi website U-Let.
3. Halaman Pusat Bantuan dapat diakses oleh pengguna dari navigasi website.
4. Sistem dapat memproses validasi formulir laporan dan menampilkan dialog konfirmasi.

## 5. Main Flow

### A. Mengakses Halaman Pusat Bantuan

1. Pengguna membuka website U-Let.
2. Pengguna memilih menu **Pusat Bantuan**.
3. Sistem memuat dan menampilkan halaman Pusat Bantuan beserta formulir pelaporan kendala, panel panduan/informasi singkat, dan informasi dukungan call center.

### B. Mengirimkan Laporan Kendala

1. Pengguna memilih **Kategori kendala** yang sesuai pada formulir.
2. Pengguna mengisi **Reference ID** apabila kendala berkaitan dengan transaksi tertentu (bersifat opsional).
3. Pengguna menuliskan **Deskripsi kendala** minimal 10 karakter dan maksimal 1.000 karakter.
4. Sistem memperbarui penghitung jumlah karakter secara langsung saat pengguna mengetikkan deskripsi kendala.
5. Pengguna menekan tombol kirim laporan.
6. Sistem memvalidasi bahwa kategori kendala telah dipilih dan deskripsi kendala memenuhi batas panjang yang disyaratkan.
7. Apabila seluruh isian wajib valid, sistem menampilkan dialog konfirmasi yang menginformasikan bahwa laporan diterima dan akan diproses maksimal dalam 1 minggu setelah pengiriman.
8. Pengguna menekan tombol konfirmasi pada dialog untuk menutup dialog.
9. Sistem menutup dialog, mengembalikan fokus serta posisi halaman pengguna, dan me-reset isian formulir ke kondisi awal.

**End of Flow — Laporan Kendala Dikonfirmasi**

## 6. Alternative Flow dan Exception Handling

| ID | Kondisi | Respons Sistem |
| :--- | :--- | :--- |
| AF-01 | Pengguna menekan tombol kirim saat kategori kendala belum dipilih. | Sistem menampilkan pesan kesalahan pada kolom kategori kendala, menandai kolom tersebut sebagai tidak valid, serta mengarahkan fokus ke kolom kategori kendala tanpa membuka dialog konfirmasi. |
| AF-02 | Pengguna menekan tombol kirim saat deskripsi kendala kosong atau kurang dari 10 karakter. | Sistem menampilkan pesan kesalahan bahwa deskripsi kendala minimal 10 karakter, menandai kolom deskripsi sebagai tidak valid, serta mengarahkan fokus ke kolom deskripsi kendala tanpa membuka dialog konfirmasi. |
| AF-03 | Pengguna mengisi sebagian kolom wajib saja. | Sistem hanya menandai kolom wajib yang belum valid dan mengarahkan fokus ke kolom tidak valid pertama yang perlu dilengkapi. |
| AF-04 | Pengguna menutup dialog konfirmasi laporan. | Sistem menutup dialog, mengembalikan posisi scroll halaman dan fokus pengguna, serta mengosongkan kembali isian formulir. |
| AF-05 | Fitur FAQ lengkap belum aktif atau tidak tersedia pada lingkungan saat ini. | Sistem tetap menampilkan informasi ringkas cara kerja U-LET dan anjuran *Reference ID* pada panel panduan tanpa mengarahkan ke halaman yang rusak. |

## 7. Business Rules

| ID | Business Rule |
| :--- | :--- |
| BR-01 | Kategori kendala bersifat wajib dipilih sebelum laporan dapat dikirimkan. |
| BR-02 | *Reference ID* bersifat opsional dan digunakan untuk membantu penelusuran kendala terkait transaksi. |
| BR-03 | Deskripsi kendala wajib diisi dengan panjang minimal 10 karakter (setelah spasi awal/akhir diabaikan) dan maksimal 1.000 karakter. |
| BR-04 | Estimasi pemrosesan laporan ditetapkan paling lama 1 minggu setelah pengiriman. |
| BR-05 | U-LET tidak menampung saldo pengguna sebagai dana perantara; saldo tetap berada pada akun/sumber dana asal sesuai alur platform. |
| BR-06 | Setelah pengguna menutup dialog konfirmasi laporan, formulir dikembalikan ke kondisi bersih/awal. |

## 8. Acceptance Criteria

- Pengguna dapat mengakses halaman Pusat Bantuan pada website U-Let.
- Sistem menyediakan pilihan **Kategori kendala** yang mencakup *Akun Pengguna*, *Akun Tertaut*, *Saldo & Transaksi*, *Fitur & Layanan*, *Verifikasi Identitas*, *Keamanan & Privasi*, dan *Lainnya*.
- Sistem menyediakan kolom **Reference ID** bersifat opsional.
- Sistem menyediakan kolom **Deskripsi kendala** dengan penghitung karakter hingga 1.000 karakter dan validasi minimal 10 karakter.
- Sistem menolak pengiriman dan menampilkan pesan kesalahan apabila kategori belum dipilih atau deskripsi kurang dari 10 karakter.
- Sistem menampilkan dialog konfirmasi berisi informasi batas waktu pemrosesan maksimal 1 minggu setelah pengiriman ketika seluruh isian wajib valid.
- Sistem menutup dialog, mereset formulir, dan memulihkan posisi layar pengguna ketika tombol konfirmasi pada dialog ditekan.
- Sistem menampilkan informasi cara kerja U-LET dan informasi dukungan call center pada halaman Pusat Bantuan.

## 9. Data dan Informasi yang Dibutuhkan

| Data | Keterangan |
| :--- | :--- |
| User ID / Sesi Pengguna | Identitas pengguna yang sedang mengakses halaman Pusat Bantuan. |
| Kategori Kendala (`category`) | Pilihan kategori masalah yang dipilih pengguna (wajib). |
| Reference ID (`reference`) | Kode referensi transaksi atau aktivitas terkait (opsional, maksimal 40 karakter). |
| Deskripsi Kendala (`message`) | Uraian masalah dan langkah yang telah dicoba pengguna (wajib, 10–1.000 karakter). |
| Status Validasi & Penghitung Karakter | Status kelayakan kirim formulir serta jumlah karakter deskripsi yang telah diketikkan. |

## 10. Pembagian Tanggung Jawab Antar-Tim

| Tim | Tanggung Jawab |
| :--- | :--- |
| UI/UX Designer | Merancang alur halaman Pusat Bantuan, struktur formulir pelaporan, panel informasi panduan, callout call center, dan dialog konfirmasi. |
| Frontend Developer | Mengimplementasikan halaman Pusat Bantuan, validasi formulir, penghitung karakter, pesan kesalahan, dan kontrol dialog konfirmasi. |
| Backend Developer | Menyediakan layanan penerimaan, pencatatan, dan pengelolaan tiket/laporan kendala pengguna beserta data referensi terkait. |
| QA Tester | Menguji seluruh skenario validasi formulir, batas karakter, perilaku dialog konfirmasi, reset formulir, dan konsistensi alur navigasi. |

## 11. Catatan Asumsi dan Ketergantungan Sistem

1. Halaman Pusat Bantuan merupakan bagian dari navigasi website U-Let setelah pengguna masuk ke sesi akun.
2. Validasi sisi klien berjalan sebelum laporan diproses lebih lanjut agar pengguna segera mengetahui kolom wajib yang belum sesuai.
3. Informasi *Reference ID* membantu tim operasional menelusuri mutasi atau transaksi terkait apabila tersedia.
4. Informasi cara kerja U-LET dan call center pada halaman ini bersifat informatif dan melengkapi proses pelaporan kendala.

## 12. Hubungan US-26 dengan User Story Lainnya

- **US-05 — Dashboard:** Titik navigasi utama workspace tempat pengguna dapat mengakses modul bantuan pada website U-Let.
- **US-07 — Akun Tertaut:** Terkait apabila kendala yang dilaporkan berada pada kategori *Akun Tertaut* atau sumber dana terhubung.
- **US-21 — Riwayat Transaksi Multi-Wallet & Audit Log:** Sumber acuan pengguna untuk memperoleh *Reference ID* transaksi saat melaporkan kendala pada kategori *Saldo & Transaksi*.