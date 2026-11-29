# **Wireframe - Smart Recommendation**

\-----



### **QRIS — Smart Recommendation**

##### **Modal - Smart Recommendation (Header: Stay / Content: Scroll / Footer: Stay):**

* Modal berada di tengah layar, memiliki sudut membulat dan bayangan. Pada layar mobile, lebar modal menyesuaikan viewport.



###### **Header (Stay at Top):**

* Judul `Pembayaran QRIS` berada di tengah.
* Tombol `X` berada di pojok kanan atas untuk menutup modal.
* Tombol `Kembali` tidak ditampilkan.



###### **Content (Scroll):**

* **Card Detail Transaksi QRIS (Full Width):** berada paling atas. Sisi kiri menampilkan provider, nama merchant, ID Merchant, dan lokasi. Sisi kanan menampilkan label `Total tagihan` dan nominal (contoh `Rp50.000`).
* **Promo Hub:** berada tepat di bawah Card Detail Transaksi QRIS, rata kiri. Tombol dilengkapi icon sparkle dan badge jumlah promo. Klik membuka popover di bawah tombol, rata kiri, dengan lebar sekitar 75% Content.

  * Header popover berisi judul `Promo Hub ✦`, keterangan promo untuk merchant, dan tombol `X` di pojok kanan atas.
  * Daftar promo ditampilkan dalam grid 3 kolom. Setiap card berisi nama provider, deskripsi promo, minimum pembayaran, dan masa berlaku.
  * Popover dapat di-scroll apabila kontennya melebihi tinggi yang tersedia. Klik tombol `X` atau area pemicu menutup popover.
  * Membuka atau menutup Promo Hub tidak mengubah sumber dana rekomendasi maupun nominal alokasi.
* **Pilihan Metode (Segmented Control):** berada setelah Promo Hub. Dua tab sejajar: `Smart Recommendation` dan `Manual`. 
* **Keterangan Smart Recommendation:** card informasi tepat di bawah Segmented Control, sebelum daftar sumber dana. Menggunakan latar hijau sangat muda dan border tipis. Teks: `Smart Recommendation memilih satu sumber dana dengan potongan promo paling besar yang memenuhi ketentuan.`
* **Rekomendasi Sumber Dana (Full Width):** daftar sumber dana vertikal. Setiap row berisi logo provider dalam wadah rasio 1:1 di kiri, nama sumber dana, input nominal alokasi ber-prefix `Rp`, checkbox di sisi kanan, serta saldo berjalan di bawah rata kanan.

  * Sistem memilih tepat satu sumber dana secara otomatis. Berdasarkan promo dan diskon yang paling efektif dan efisien, serta prioritas sumber dana user.
  * Logo provider menggunakan aset resmi, rasio 1:1, dan `object-fit: contain`; logo tidak terpotong atau diregangkan.
* **Logika Rekomendasi dan Promo: Menyesuaikan User Story**
* **Ringkasan Alokasi (Full Width):** card berada setelah daftar sumber dana. Informasi ditampilkan berurutan:

  * `Total transaksi`.
  * `Promo / Diskon` (hanya jika promo diterapkan).
  * `Total setelah promo` sebagai nominal utama (menjadi `Total transaksi` jika tidak ada promo).
  * `Total alokasi`.
  * Progress bar horizontal berdasarkan perbandingan Total alokasi terhadap Total setelah promo.
  * `Sisa alokasi` dan status alokasi.
  * Ringkasan diperbarui otomatis mengikuti hasil rekomendasi dan promo.
* **Kategori Transaksi (Full Width):** card berada setelah Ringkasan Alokasi. Label `Kategori Transaksi` dan keterangan `Pilih kategori untuk pencatatan pembayaran ini.` ditampilkan di atas dropdown. Dropdown memenuhi lebar card dengan placeholder `Pilih kategori transaksi`. Kategori wajib dipilih manual dan tidak diisi otomatis. Pilihan: Kebutuhan Pokok, Tagihan, Kesehatan, Perawatan Diri, Transportasi, Gaya Hidup \& Hiburan, Kewajiban Finansial, Sosial \& Keluarga, Lainnya.



###### **Footer (Stay at Bottom):**

* Satu tombol full width: `Bayar`.
* Tombol tetap dapat ditekan ketika data belum valid; tampilannya dibuat redup untuk menandai status belum valid.
* Notifikasi validasi tampil tepat di atas tombol `Bayar`, di dalam Footer, tanpa menggeser posisi Content.
* Klik `Bayar` hanya menjalankan validasi apabila belum valid. Jika seluruh data valid, lanjut step berikutnya.



##### **Validasi, Feedback, dan Auto-Scroll:**

* Urutan validasi saat `Bayar`: nominal tagihan valid (> Rp0) → sumber dana rekomendasi tersedia → Total setelah promo valid (> Rp0) → saldo sumber dana rekomendasi mencukupi → Kategori Transaksi dipilih.
* Jika Kategori Transaksi belum dipilih, tampilkan pesan `Kategori Transaksi wajib dipilih sebelum pembayaran dapat dilanjutkan.` dan highlight hanya dropdown kategori.
* Notifikasi menggunakan permukaan putih, icon peringatan merah, aksen garis merah di sisi kiri, sudut membulat, dan bayangan halus. Notifikasi masuk dengan animasi fade / slide singkat dan menghilang otomatis.
* Auto-scroll hanya dilakukan setelah tombol `Bayar` ditekan ketika validasi gagal. Scroll hanya menggerakkan Content; Header dan Footer tetap pada posisinya.
* Highlight hanya mengenai kontrol yang perlu diperhatikan, bukan seluruh Card sumber dana, Ringkasan Alokasi, atau Card Kategori. Highlight dihapus ketika pengguna berinteraksi kembali.
* Terapkan `prefers-reduced-motion` untuk mengurangi animasi sesuai pengaturan perangkat.





