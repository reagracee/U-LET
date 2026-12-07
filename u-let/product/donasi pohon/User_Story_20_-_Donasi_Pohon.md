# US-20 — Donasi Pohon (Tree Donation & Green Initiative)

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** memberikan donasi untuk mendukung program penghijauan melalui fitur Donasi Pohon, baik dengan nominal kecil saat melakukan transaksi maupun melalui halaman donasi khusus,  
> **Agar** saya dapat berkontribusi terhadap pelestarian lingkungan dengan mudah, praktis, dan transparan.

**Output:** Kontribusi donasi tercatat dengan jelas, disalurkan melalui mitra penghijauan resmi, dan status penyaluran serta rekam jejak donasi dapat dipantau oleh pengguna.

---

## 2. Deskripsi Fitur & Fungsionalitas
Donasi Pohon merupakan fitur yang memungkinkan pengguna U-LET memberikan kontribusi dana untuk mendukung kegiatan penghijauan dan pelestarian lingkungan melalui kerja sama dengan mitra penghijauan resmi. Fitur ini menyediakan dua mekanisme utama:

### A. Donasi saat Checkout
* Sistem menampilkan pilihan Donasi Pohon pada halaman konfirmasi pembayaran transaksi yang mendukung fitur ini.
* Pengguna dapat memilih nominal donasi opsional (sebesar Rp100, Rp200, atau Rp300) atau melewati pilihan tersebut.
* Nominal donasi ditampilkan terpisah dari transaksi utama dan ditambahkan secara transparan ke total pembayaran setelah disetujui pengguna.
* Donasi dicatat sebagai kontribusi sukses setelah pembayaran transaksi utama terkonfirmasi berhasil.

### B. Donasi Langsung
* Pengguna dapat mengakses fitur Donasi Pohon melalui menu utama U-LET yang memuat informasi program dan mitra penghijauan resmi.
* Pengguna dapat memilih program penghijauan dan menentukan nominal donasi (dari pilihan yang tersedia atau memasukkan nominal kustom).
* Sistem menampilkan rincian donasi, memproses pembayaran melalui sumber dana U-LET, dan menerbitkan bukti transaksi donasi.

### C. Riwayat & Pelacakan Status Donasi
* Sistem menyediakan halaman riwayat donasi yang menampilkan tanggal, program, nominal, dan rincian transaksi.
* Status donasi dibedakan menjadi beberapa tahap operasional, seperti *Berhasil Dibayar*, *Menunggu Penyaluran*, hingga *Telah Disalurkan* berdasarkan pembaruan dari mitra.

### D. Informasi & Dampak Lingkungan
* Sistem menyajikan informasi program penghijauan, profil mitra, akumulasi kontribusi pribadi, serta total akumulasi kontribusi komunitas pengguna U-LET.
* Laporan penyaluran dana dan estimasi dampak lingkungan (seperti jumlah pohon yang ditanam) ditampilkan berdasarkan konfirmasi resmi dari mitra penghijauan.

---

## 3. Ketentuan Sistem & Aturan Bisnis (Business Rules)
* **BR-01:** Donasi bersifat sukarela dan pilihan donasi saat checkout tidak boleh terpilih secara otomatis (*opt-in* wajib manual).
* **BR-02:** Nominal donasi saat checkout dibatasi pada pilihan tetap (Rp100, Rp200, atau Rp300), sedangkan donasi langsung mendukung nominal fleksibel.
* **BR-03:** Setiap transaksi donasi wajib dicatat secara terpisah dari nominal transaksi utama dan dikelola terpisah dari dana operasional U-LET.
* **BR-04:** Donasi hanya dicatat sebagai kontribusi berhasil setelah pembayaran terkonfirmasi sukses; status *Pending* atau *Gagal* tidak dihitung sebagai kontribusi aktif.
* **BR-05:** Dana donasi disalurkan melalui mitra penghijauan resmi sesuai mekanisme kerja sama yang disepakati.
* **BR-06:** Apabila terjadi pembatalan atau pengembalian dana (*refund*) pada transaksi utama, sistem wajib menyesuaikan pencatatan donasi terkait.

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Pengguna dapat menemukan fitur Donasi Pohon pada halaman utama U-LET.
* **AC-02:** Sistem dapat menampilkan pilihan Donasi Pohon pada halaman konfirmasi checkout transaksi yang mendukung.
* **AC-03:** Pengguna dapat memilih nominal donasi Rp100, Rp200, atau Rp300 saat checkout.
* **AC-04:** Pengguna dapat melewati pilihan donasi tanpa menghambat proses penyelesaian transaksi utama.
* **AC-05:** Sistem tidak menambahkan donasi secara otomatis tanpa persetujuan eksplisit dari pengguna.
* **AC-06:** Sistem dapat menambahkan nominal donasi ke total pembayaran dan menampilkan rincian secara terpisah.
* **AC-07:** Pengguna dapat mengakses halaman Donasi Pohon untuk melakukan donasi langsung.
* **AC-08:** Sistem dapat menampilkan informasi program dan mitra penghijauan yang tersedia.
* **AC-09:** Pengguna dapat memilih nominal donasi yang disediakan atau memasukkan nominal sendiri.
* **AC-10:** Sistem dapat menampilkan rincian donasi sebelum pembayaran dikonfirmasi.
* **AC-11:** Sistem dapat memproses pembayaran donasi melalui sumber dana yang tersedia di U-LET.
* **AC-12:** Sistem dapat menampilkan bukti transaksi setelah pembayaran donasi berhasil.
* **AC-13:** Sistem dapat mencatat donasi pengguna ke dalam halaman Riwayat Donasi.
* **AC-14:** Sistem dapat membedakan status pembayaran dan status penyaluran donasi.
* **AC-15:** Sistem dapat menampilkan total kontribusi pribadi dan akumulasi kontribusi komunitas U-LET.
* **AC-16:** Sistem dapat menampilkan laporan penyaluran dan dampak lingkungan berdasarkan informasi yang telah dikonfirmasi oleh mitra penghijauan.
* **AC-17:** Sistem tidak menghitung transaksi berstatus Pending atau Gagal sebagai donasi berhasil.
* **AC-18:** Sistem dapat menyesuaikan pencatatan donasi apabila terjadi pembatalan atau pengembalian dana transaksi.

---

## 5. Kebutuhan Data (Data Requirements)
* `donation_id`: Nomor referensi unik transaksi donasi.
* `donation_type`: Jenis donasi (`CHECKOUT_DONATION` / `DIRECT_DONATION`).
* `program_id`: Identitas program penghijauan yang didukung.
* `partner_id`: Identitas mitra penghijauan resmi penerima dana.
* `donation_amount`: Nominal kontribusi donasi.
* `payment_status`: Status pembayaran donasi (`SUCCESS`, `PENDING`, `FAILED`).
* `distribution_status`: Status penyaluran dana (`PAID_SUCCESS`, `WAITING_DISTRIBUTION`, `DISTRIBUTED`).