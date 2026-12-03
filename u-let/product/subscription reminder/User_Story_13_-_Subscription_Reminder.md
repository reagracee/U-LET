# US-13 — Subscription Reminder & Billing Tracker

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** mencatat dan mengelola berbagai langganan website atau layanan yang saya gunakan serta mengatur pengingat berdasarkan tanggal jatuh tempo,  
> **Agar** saya dapat memantau seluruh tagihan langganan, mengetahui total pembayaran yang akan datang, dan menghindari keterlambatan pembayaran.

**Output:** Catatan langganan aktif tersimpan, ringkasan tagihan 30 hari ke depan dan kalender langganan tersaji, serta pengingat notifikasi dikirimkan sesuai preferensi pengguna.

---

## 2. Deskripsi Fitur & Fungsionalitas
Subscription Reminder merupakan fitur pencatatan, pengelolaan, dan pemantauan langganan website maupun layanan berbayar dalam satu tampilan kalender dan ringkasan terpusat.

### A. Tambah Langganan & Pengaturan Pengingat
* Pengguna dapat menambahkan langganan baru dengan memasukkan:
  * Nama Website atau Layanan (misal: Netflix, Spotify, YouTube Premium, Google One, dll).
  * Nominal Pembayaran per periode.
  * Tanggal Jatuh Tempo pembayaran berikutnya.
  * Pengaturan Waktu Pengingat (7 hari, 3 hari, 1 hari sebelumnya, atau pada hari jatuh tempo).
  * Frekuensi Pengingat (Satu Kali atau Setiap Hari).

### B. Daftar Langganan Aktif & Ringkasan 30 Hari
* Sistem menampilkan daftar seluruh langganan aktif beserta rincian nama, nominal, tanggal jatuh tempo, dan status.
* Sistem menyediakan ringkasan total tagihan serta jumlah langganan yang akan jatuh tempo dalam 30 hari ke depan beserta tanggal jatuh tempo terdekat.

### C. Kalender Langganan & Pengingat
* Sistem menyediakan tampilan kalender yang menandai tanggal-tanggal yang memiliki jadwal pembayaran langganan.
* Sistem mengirimkan notifikasi pengingat sesuai dengan preferensi waktu dan frekuensi yang telah ditentukan oleh pengguna.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Pengguna dapat menambahkan lebih dari satu langganan aktif dengan informasi layanan, nominal, tanggal jatuh tempo, dan preferensi pengingat yang lengkap.
* **BR-02:** Perhitungan ringkasan tagihan 30 hari ke depan dilakukan secara otomatis berdasarkan tanggal saat pengguna mengakses fitur.
* **BR-03:** Fitur ini berfungsi sebagai pencatatan manual dan pengingat, bukan sebagai layanan pembayaran otomatis (*auto-debit* atau verifikasi pembayaran otomatis).
* **BR-04:** Pengguna bertanggung jawab memperbarui tanggal jatuh tempo apabila jadwal pembayaran dari pihak penyedia layanan berubah.
* **BR-05:** Penghapusan atau penonaktifan langganan oleh pengguna akan menghentikan pengingat untuk jadwal berikutnya.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menyediakan fitur untuk menambahkan langganan baru.
* **AC-02:** Pengguna dapat memasukkan nama website atau layanan.
* **AC-03:** Pengguna dapat memasukkan nominal pembayaran langganan.
* **AC-04:** Pengguna dapat menentukan tanggal jatuh tempo.
* **AC-05:** Pengguna dapat memilih waktu pengingat (7 hari, 3 hari, 1 hari sebelumnya, atau pada hari jatuh tempo).
* **AC-06:** Pengguna dapat memilih frekuensi pengingat (satu kali atau setiap hari).
* **AC-07:** Sistem menyimpan dan menampilkan langganan yang berhasil ditambahkan pada daftar langganan aktif.
* **AC-08:** Sistem menampilkan nama layanan, nominal, dan tanggal jatuh tempo setiap langganan.
* **AC-09:** Sistem menampilkan ringkasan jumlah tagihan dalam 30 hari ke depan.
* **AC-10:** Sistem menghitung dan menampilkan total nominal tagihan dalam 30 hari ke depan.
* **AC-11:** Sistem menampilkan tanggal jatuh tempo terdekat.
* **AC-12:** Pengguna dapat melihat rincian tagihan ketika memilih ringkasan tagihan 30 hari ke depan.
* **AC-13:** Sistem menyediakan tampilan kalender yang menandai tanggal jatuh tempo langganan.
* **AC-14:** Pengguna dapat memilih tanggal pada kalender untuk melihat rincian tagihan pada tanggal tersebut.
* **AC-15:** Sistem mengirimkan pengingat sesuai waktu dan frekuensi yang telah ditentukan pengguna.
* **AC-16:** Pengguna dapat mengubah dan menghapus data langganan yang telah ditambahkan.
* **AC-17:** Sistem menghentikan pengingat untuk langganan yang telah dihapus atau dinonaktifkan.

---

## 5. Kebutuhan Data (Data Requirements)
* `subscription_id`: Identifier unik data langganan.
* `service_name`: Nama website atau layanan langganan.
* `subscription_amount`: Nominal pembayaran berkala.
* `due_date`: Tanggal jatuh tempo pembayaran berikutnya.
* `reminder_preference`: Pengaturan waktu pengingat (`7_DAYS_BEFORE`, `3_DAYS_BEFORE`, `1_DAY_BEFORE`, `ON_DUE_DATE`).
* `reminder_frequency`: Frekuensi pengiriman (`ONCE`, `DAILY`).
* `subscription_status`: Status keaktifan langganan (`ACTIVE`, `INACTIVE`).