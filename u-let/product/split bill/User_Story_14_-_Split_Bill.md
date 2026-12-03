# US-14 — Split Bill & Bill Sharing

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** membuat pembagian tagihan dengan menentukan nama tagihan, nominal, dan anggota yang terlibat,  
> **Agar** saya dapat membagi biaya bersama secara otomatis dan mengetahui jumlah pembayaran yang menjadi tanggung jawab masing-masing anggota.

**Output:** Rencana pembagian tagihan terbuat, sistem otomatis membagi nominal secara merata ke seluruh anggota yang terlibat, dan struk Split Bill tersaji sebagai ringkasan tagihan.

---

## 2. Deskripsi Fitur & Fungsionalitas
Split Bill merupakan fitur yang memungkinkan pengguna U-LET membuat dan membagi tagihan bersama dengan beberapa pengguna lainnya secara transparan.

### A. Pembuatan & Anggota Split Bill
* Pengguna dapat membuat Split Bill baru dengan memasukkan nama tagihan (*Custom name*, misal: Makan Bersama, Patungan Liburan) dan total nominal tagihan.
* Sistem menyediakan dua metode pemilihan anggota:
  * **Rekomendasi Kontak:** Menampilkan daftar pengguna yang pernah berinteraksi/bertransaksi melalui U-LET.
  * **Pencarian Kontak:** Mencari anggota berdasarkan nama atau nomor HP (terverifikasi sebagai pengguna U-LET).
* Pengguna dapat meninjau, menambah, atau menghapus daftar anggota sebelum melakukan konfirmasi.

### B. Pembagian Nominal & Struk Split Bill
* Sistem secara otomatis membagi total nominal tagihan secara merata kepada seluruh anggota yang terlibat (termasuk pembuat Split Bill).
* Apabila terdapat sisa pembagian akibat nominal yang tidak habis dibagi, sistem mengalokasikan selisih pembulatan secara otomatis.
* Setelah konfirmasi, sistem menampilkan struk Split Bill yang memuat nama tagihan, total nominal, jumlah anggota, daftar nama anggota, dan nominal kewajiban masing-masing individu.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Pengguna dapat membuat lebih dari satu Split Bill dengan nama dan total nominal tersendiri.
* **BR-02:** Sistem hanya dapat menambahkan kontak yang berhasil diidentifikasi sebagai pengguna aktif U-LET (berdasarkan nomor HP terdaftar).
* **BR-03:** Pembuat Split Bill secara otomatis diperhitungkan sebagai salah satu anggota pembagian kewajiban tagihan.
* **BR-04:** Pembagian nominal dilakukan secara merata, dan total keseluruhan hasil pembagian wajib sama persis dengan total tagihan awal (dengan pembulatan otomatis jika diperlukan).
* **BR-05:** Fitur Split Bill berfungsi untuk menghitung dan mencatat pembagian kewajiban, bukan melakukan penarikan atau pembayaran otomatis dari sumber dana anggota lain.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menyediakan menu Split Bill pada website U-LET.
* **AC-02:** Sistem menyediakan tombol untuk membuat Split Bill baru.
* **AC-03:** Pengguna dapat memasukkan nama Split Bill secara manual.
* **AC-04:** Pengguna dapat memasukkan total nominal tagihan yang akan dibagi.
* **AC-05:** Sistem menampilkan rekomendasi kontak yang pernah bertransaksi dengan pengguna.
* **AC-06:** Pengguna dapat mencari anggota berdasarkan nama atau nomor HP.
* **AC-07:** Sistem menampilkan hasil pencarian anggota berdasarkan informasi yang dimasukkan.
* **AC-08:** Pengguna dapat memilih satu atau beberapa anggota untuk dimasukkan ke dalam Split Bill.
* **AC-09:** Sistem menampilkan daftar anggota yang telah dipilih sebelum konfirmasi.
* **AC-10:** Pengguna dapat menambah atau menghapus anggota sebelum melakukan konfirmasi.
* **AC-11:** Sistem menghitung pembagian nominal secara otomatis berdasarkan jumlah seluruh anggota, termasuk pembuat Split Bill.
* **AC-12:** Sistem memastikan total hasil pembagian sesuai dengan nominal tagihan awal.
* **AC-13:** Sistem menampilkan struk Split Bill setelah anggota berhasil dikonfirmasi.
* **AC-14:** Struk menampilkan nama Split Bill, total nominal, jumlah anggota, nama anggota, dan nominal masing-masing anggota.
* **AC-15:** Sistem dapat menyimpan informasi Split Bill agar pengguna dapat melihat kembali hasil pembagian tagihan.

---

## 5. Kebutuhan Data (Data Requirements)
* `split_bill_id`: Identifier unik catatan Split Bill.
* `creator_user_id`: ID pengguna pembuat tagihan.
* `bill_name`: Nama atau keterangan tagihan.
* `total_bill_amount`: Total nominal keseluruhan tagihan.
* `members_list`: Daftar anggota yang terlibat (User ID, Nama, Nomor HP, Nominal Kewajiban).
* `split_status`: Status catatan Split Bill (`ACTIVE`, `SETTLED`, `CANCELLED`).