# US-12 — Smart Budgeting & Expense Tracking

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** mengatur anggaran keuangan berdasarkan kategori pengeluaran serta memantau realisasi penggunaannya melalui analisis otomatis,  
> **Agar** saya dapat mengelola keuangan dengan lebih terencana, mengontrol pengeluaran, dan mengetahui kondisi anggaran secara berkala.

**Output:** Rencana anggaran per kategori tersusun, transaksi berhasil tercatat dan dikategorikan secara otomatis, serta sistem menyajikan sisa anggaran, persentase penggunaan, dan *insight* pengeluaran.

---

## 2. Deskripsi Fitur & Fungsionalitas
Smart Budgeting merupakan fitur pengelolaan anggaran keuangan yang membantu pengguna U-LET merencanakan, mengalokasikan, dan memantau pengeluaran berdasarkan kategori kebutuhan menggunakan data transaksi *real-time* yang berhasil dilakukan melalui U-LET.

### A. Pengaturan Anggaran
* Pengguna dapat membuat anggaran berdasarkan periode tertentu (mingguan atau bulanan).
* Pengguna dapat menentukan total anggaran dan membaginya ke dalam kategori pengeluaran (Makanan dan Minuman, Transportasi, Belanja, Tagihan dan Utilitas, Hiburan, Kesehatan, Pendidikan, Kebutuhan Lainnya).
* Pengguna dapat mengubah atau menghapus anggaran yang telah dibuat.

### B. Pencatatan & Kategorisasi Pengeluaran
* Sistem secara otomatis mencatat transaksi yang berhasil dilakukan melalui U-LET dan mengelompokkannya ke dalam kategori yang sesuai.
* Pengguna dapat mengubah atau menentukan kategori secara manual jika klasifikasi otomatis kurang tepat.
* Transaksi gagal, dibatalkan, atau berstatus *pending* tidak mengurangi anggaran aktif.
* Setiap transaksi hanya dihitung satu kali untuk menghindari duplikasi pencatatan.

### C. Monitoring Anggaran & Smart Insight
* Sistem menampilkan total anggaran, jumlah terpakai, sisa anggaran, dan persentase penggunaan per kategori secara periodik.
* Sistem menganalisis pola pengeluaran, memberikan *insight* atau peringatan ketika pengeluaran mendekati batas atau melebihi anggaran, mengidentifikasi kategori pengeluaran terbesar, serta menyajikan rekomendasi penghematan.

### D. Notifikasi Anggaran
* Sistem memberikan notifikasi ketika penggunaan anggaran mencapai persentase tertentu (misal: 80% atau 100%) atau ketika pengeluaran melebihi batas.
* Preferensi notifikasi dapat diatur oleh pengguna melalui menu pengaturan.

---

## 3. Aturan Bisnis (Business Rules)
* **BR-01:** Anggaran dibuat dan dikelola berdasarkan periode waktu yang ditentukan oleh pengguna (mingguan/bulanan).
* **BR-02:** Sistem hanya memperhitungkan transaksi yang berhasil sebagai pengeluaran aktual; transaksi gagal/dibatalkan diabaikan.
* **BR-03:** Transaksi yang dilakukan di luar platform U-LET tidak tercatat secara otomatis kecuali melalui input manual pengguna atau integrasi khusus.
* **BR-04:** Pengguna memiliki kendali penuh penuh untuk menambah, mengubah, atau menghapus pengaturan anggaran kapan saja.
* **BR-05:** Rekomendasi penghematan dan *insight* bersifat informatif dan tidak mengubah struktur anggaran secara otomatis tanpa persetujuan pengguna.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem menyediakan fitur untuk membuat anggaran baru.
* **AC-02:** Pengguna dapat menentukan periode anggaran mingguan atau bulanan.
* **AC-03:** Pengguna dapat menentukan total anggaran dan membaginya berdasarkan kategori pengeluaran.
* **AC-04:** Pengguna dapat mengubah dan menghapus anggaran yang telah dibuat.
* **AC-05:** Sistem mencatat transaksi berhasil yang dilakukan melalui U-LET.
* **AC-06:** Sistem dapat mengelompokkan transaksi ke dalam kategori pengeluaran.
* **AC-07:** Pengguna dapat mengubah kategori transaksi secara manual.
* **AC-08:** Sistem memperbarui jumlah pengeluaran dan sisa anggaran secara otomatis.
* **AC-09:** Sistem menampilkan persentase penggunaan anggaran setiap kategori.
* **AC-10:** Sistem memberikan notifikasi ketika penggunaan anggaran mencapai batas tertentu.
* **AC-11:** Sistem memberikan peringatan ketika pengeluaran melebihi anggaran.
* **AC-12:** Sistem menyediakan *insight* dan rekomendasi penghematan berdasarkan riwayat transaksi.
* **AC-13:** Sistem tidak memperhitungkan transaksi gagal dan dibatalkan sebagai pengeluaran aktual.
* **AC-14:** Sistem dapat menampilkan ringkasan penggunaan anggaran berdasarkan periode yang dipilih.

---

## 5. Kebutuhan Data (Data Requirements)
* `budget_id`: Identifier unik rencana anggaran.
* `budget_period`: Periode anggaran (`WEEKLY`, `MONTHLY`).
* `category_allocations`: Objek alokasi nominal anggaran per kategori.
* `expense_records`: Catatan transaksi berhasil yang terhubung ke kategori pengeluaran.
* `budget_threshold_alerts`: Pengaturan ambang batas notifikasi persentase anggaran (misal: 80%, 100%).