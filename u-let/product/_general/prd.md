# Product Requirements Document (PRD)
## U-LET (Universal Wallet)
**Versi:** 1.0  
**Tanggal:** 12 November 2026  
**Sumber utama:** *U-LET (Universal Wallet): Inovasi Money Aggregator untuk Optimalisasi Pengelolaan dan Pembayaran Digital* — Kelompok 2, Universitas Indonesia, 2026.

---

## 1. Ringkasan Produk

U-LET (Universal Wallet) adalah konsep platform **money aggregator dan payment orchestrator** yang menyatukan akses ke berbagai akun e-wallet dan rekening bank dalam satu antarmuka. Produk ini dirancang untuk mengatasi fragmentasi saldo, yaitu kondisi ketika dana pengguna tersebar di beberapa platform sehingga saldo pada masing-masing platform tidak cukup untuk membayar transaksi, meskipun total dana yang dimiliki sebenarnya mencukupi.

Nilai utama U-LET adalah memungkinkan pengguna melihat posisi dana secara terpadu, memilih atau mengatur prioritas sumber pembayaran, serta merancang pembayaran multisumber dari dua atau lebih akun untuk menyelesaikan satu transaksi. Produk juga menawarkan pemantauan langganan digital dan pengingat sebelum penagihan berulang.

**Prinsip produk:**
- Satu antarmuka untuk melihat dan mengelola beberapa sumber dana.
- Dana tetap berada pada e-wallet atau rekening asal; U-LET tidak mensyaratkan saldo perantara khusus.
- Pengguna tetap memegang kendali atas akun yang ditautkan, izin akses, sumber dana, batas penggunaan, dan konfirmasi pembayaran.
- Informasi biaya, pembagian nominal, dan status transaksi harus transparan.
- Fitur inti pembayaran multisumber dikembangkan dengan memperhatikan kesiapan mitra, API, keamanan, dan ketentuan regulator.

> **Catatan status:** Makalah sumber menempatkan U-LET sebagai usulan konsep produk. Fitur yang bergantung pada integrasi lintas penyedia, inisiasi pembayaran, QRIS, dan pendebitan multisumber belum boleh dianggap telah tersedia atau tervalidasi secara teknis maupun regulasi.

## 2. Latar Belakang dan Masalah Pengguna

### 2.1 Masalah yang ingin diselesaikan

1. **Saldo terfragmentasi dan mengendap**  
   Pengguna memiliki saldo pada beberapa e-wallet, tetapi satu transaksi umumnya hanya dapat dibayar dari satu sumber. Saldo kecil di beberapa akun akhirnya tidak dapat dimanfaatkan bersama.

2. **Biaya dan hambatan pemindahan dana**  
   Pengguna harus melakukan top-up atau transfer antarplatform untuk mengumpulkan saldo. Ketentuan biaya, nominal minimum, dan proses tiap penyedia berbeda.

3. **Informasi keuangan tersebar**  
   Pengguna perlu membuka beberapa aplikasi untuk memeriksa saldo, riwayat transaksi, dan pengeluaran secara menyeluruh.

4. **Langganan digital sulit dipantau**  
   Tagihan berulang dan auto-renewal pada layanan berbeda dapat luput dari perhatian. Pengguna membutuhkan pengingat sebelum tanggal penagihan agar dapat menyiapkan dana atau mengevaluasi langganan.

### 2.2 Kebutuhan pengguna

- Melihat total dana dan saldo per akun dalam satu tampilan.
- Menggunakan gabungan saldo dari beberapa sumber untuk satu pembayaran, apabila didukung oleh mitra.
- Menentukan urutan prioritas dan batas pemakaian sumber dana.
- Membandingkan biaya dan opsi pembayaran sebelum transaksi.
- Melihat riwayat transaksi lintas akun.
- Mencatat dan memantau jadwal tagihan berulang.
- Mengetahui serta mengendalikan izin akses akun yang ditautkan.

## 3. Tujuan Produk dan Indikator Keberhasilan

### 3.1 Tujuan

- Mengurangi hambatan penggunaan saldo kecil yang tersebar di beberapa platform.
- Menyederhanakan pemantauan posisi dana dan transaksi digital.
- Membantu pengguna memilih sumber pembayaran berdasarkan saldo, biaya, promosi, dan preferensi.
- Membantu pengguna mengantisipasi tagihan berulang.
- Menyediakan pengalaman pembayaran yang transparan dan tetap berada di bawah kendali pengguna.

### 3.2 Indikator keberhasilan yang perlu divalidasi

Makalah belum menetapkan target angka produk. Indikator berikut merupakan usulan pengukuran untuk pengujian:

| Area | Indikator |
|---|---|
| Onboarding | Tingkat penyelesaian pendaftaran dan penautan akun |
| Dashboard | Persentase pengguna yang berhasil memahami total dana dan saldo per sumber |
| Pembayaran | Tingkat keberhasilan transaksi dan waktu penyelesaian |
| Multisource | Persentase transaksi multisumber yang berhasil diselesaikan tanpa transaksi parsial |
| Efisiensi | Jumlah langkah dan biaya perantara yang dapat dihindari |
| Smart routing | Persentase rekomendasi rute yang dipilih pengguna |
| Subscription | Tingkat notifikasi terkirim dan dibuka sebelum jatuh tempo |
| Kepercayaan | Jumlah keluhan, insiden keamanan, dan pencabutan akses akun |
| Adopsi | Pengguna aktif dan jumlah akun yang ditautkan |

Target numerik ditetapkan setelah riset pengguna dan pengujian prototipe.

## 4. Target Pengguna dan Segmen

### 4.1 Segmen utama

- Individu berusia sekitar **18–30 tahun**.
- Mahasiswa dan pekerja muda.
- Pengguna aktif dua atau lebih e-wallet.
- Pengguna yang memiliki saldo tersebar dan mengalami kesulitan menggunakan saldo kecil.
- Pengguna layanan berlangganan digital dengan jadwal pembayaran berulang.

### 4.2 Segmen sekunder

- Pengguna e-wallet lain di luar rentang usia awal yang memiliki masalah serupa.
- Merchant yang membutuhkan opsi integrasi pembayaran multisumber melalui kerja sama yang sesuai.

### 4.3 Kebutuhan merchant

- Integrasi checkout yang dapat menerima instruksi pembayaran melalui mitra.
- Status transaksi yang jelas dan dapat ditelusuri.
- Informasi biaya dan pembagian tanggung jawab yang transparan.

## 5. Proposisi Nilai

| Pengguna / mitra | Nilai yang ditawarkan |
|---|---|
| Pengguna individu | Satu tampilan untuk memantau berbagai sumber dana |
| Pengguna dengan saldo kecil tersebar | Pembayaran multisumber agar saldo dapat digunakan secara gabungan |
| Pengguna yang sensitif terhadap biaya | Perbandingan biaya, promosi, dan sumber dana sebelum pembayaran |
| Pengguna layanan berlangganan | Pengingat sebelum tanggal tagihan dan pemantauan beberapa langganan |
| Merchant | Potensi peningkatan kemudahan penyelesaian pembayaran melalui integrasi yang didukung mitra |

## 6. Ruang Lingkup Produk

### 6.1 Fitur inti

1. Registrasi dan onboarding pengguna.
2. Penautan beberapa e-wallet/rekening melalui integrasi yang didukung.
3. Dashboard finansial terpadu.
4. Pengaturan sumber dana, prioritas, batas penggunaan, dan saldo minimum.
5. Smart Payment Routing.
6. Multi-Sources Split Payment.
7. Riwayat transaksi terpadu.
8. Smart Subscription Reminder / Multi-Platform Subscription Monitoring.
9. Pengaturan izin akses dan pencabutan koneksi akun.

### 6.2 Pengembangan lanjutan

- Integrasi checkout merchant.
- QRIS scan dan QRIS Tap/mekanisme QRIS multisumber yang didukung mitra.
- AI Smart Assistant dan Smart Budgeting.
- AI chatbot untuk bantuan pelanggan.
- Program promosi, cashback, dan loyalty.
- Analitik pengeluaran yang lebih mendalam.

### 6.3 Batasan dan hal yang tidak diasumsikan

- U-LET bukan penerbit e-wallet baru dan tidak menyimpan saldo pengguna sebagai saldo perantara dalam rancangan utama.
- Penautan akun tidak boleh diasumsikan otomatis hanya berdasarkan kesamaan nomor telepon; autentikasi dan persetujuan dari penyedia terkait tetap diperlukan.
- U-LET tidak boleh melakukan pendebitan hanya berdasarkan rekomendasi algoritma. Konfirmasi transaksi oleh pengguna tetap diperlukan.
- Pembatalan langganan tidak otomatis dilakukan U-LET kecuali tersedia integrasi dan kewenangan yang sah dari penyedia layanan. Pengguna dapat diarahkan ke mekanisme pembatalan penyedia.
- QRIS multisumber dan pembayaran lintas PJP merupakan pengembangan yang bergantung pada dukungan teknis dan kesepakatan mitra.
- Blockchain dan smart contract tidak termasuk arsitektur tahap awal yang diusulkan dalam makalah.

## 7. Persyaratan Fungsional

### FR-01 — Registrasi dan onboarding

**Deskripsi:** Pengguna dapat membuat profil U-LET dan mengikuti proses awal untuk menghubungkan sumber dana.

**Persyaratan:**
- Sistem menyediakan proses registrasi dan autentikasi pengguna.
- Sistem menampilkan panduan penautan akun.
- Pengguna dapat memilih penyedia dan akun yang ingin ditautkan.
- Sistem meminta persetujuan eksplisit sebelum mengakses data atau mengaktifkan koneksi.
- Sistem menampilkan status koneksi setiap akun.

**Kriteria penerimaan:**
- Pengguna dapat menyelesaikan onboarding tanpa harus menautkan seluruh akun.
- Akun yang gagal ditautkan tidak menghambat penggunaan akun lain yang sudah berhasil terhubung.
- Status koneksi dan instruksi perbaikan ditampilkan dengan jelas.

### FR-02 — Penautan dan pengelolaan akun

**Deskripsi:** Pengguna dapat menghubungkan beberapa e-wallet/rekening yang didukung.

**Persyaratan:**
- Sistem menampilkan daftar penyedia yang tersedia.
- Pengguna menjalani autentikasi sesuai mekanisme penyedia.
- Sistem menampilkan identitas akun secara terbatas dan aman.
- Pengguna dapat melihat, memperbarui, dan mencabut koneksi.
- Sistem mencatat persetujuan dan perubahan status akses.

**Kriteria penerimaan:**
- Akun hanya berstatus terhubung setelah proses autentikasi/otorisasi berhasil.
- Pengguna dapat mencabut akses dari pengaturan akun.
- Akun yang aksesnya dicabut tidak lagi digunakan sebagai sumber pembayaran.

### FR-03 — Dashboard finansial terpadu

**Deskripsi:** Menyediakan satu tampilan untuk memantau posisi dana dari akun yang terhubung.

**Informasi yang ditampilkan:**
- Total likuiditas dari seluruh sumber yang berhasil terhubung.
- Saldo masing-masing e-wallet/rekening.
- Status pembaruan saldo atau waktu sinkronisasi terakhir.
- Riwayat transaksi lintas platform.
- Kategorisasi pengeluaran, seperti makanan, transportasi, belanja online, dan tagihan.
- Ringkasan pola konsumsi lintas aplikasi.

**Kriteria penerimaan:**
- Pengguna dapat membedakan total saldo dan saldo per akun.
- Data yang tidak berhasil diperbarui diberi penanda; sistem tidak menampilkan data lama seolah-olah real-time.
- Riwayat transaksi menampilkan informasi yang tersedia, termasuk Reference ID, merchant, waktu, nominal, dan sumber dana.

### FR-04 — Pengaturan sumber dana

**Deskripsi:** Pengguna dapat mengatur bagaimana sumber dana dipertimbangkan ketika melakukan pembayaran.

**Persyaratan:**
- Pengguna dapat menentukan urutan prioritas sumber dana.
- Pengguna dapat mengatur batas pemakaian per sumber.
- Pengguna dapat menetapkan saldo minimum/cadangan yang tidak boleh digunakan.
- Pengguna dapat mengubah pengaturan kapan saja.
- Sistem menerapkan pengaturan tersebut saat menyusun rekomendasi pembayaran.

**Kriteria penerimaan:**
- Sumber dana dengan prioritas lebih tinggi dipertimbangkan sesuai aturan pengguna.
- Sistem tidak merekomendasikan pendebitan yang melanggar batas atau saldo minimum yang ditetapkan.
- Pengguna dapat meninjau ringkasan aturan sebelum menyimpan perubahan.

### FR-05 — Smart Payment Routing

**Deskripsi:** Sistem membandingkan dan merekomendasikan sumber pembayaran paling sesuai untuk suatu transaksi.

**Faktor pertimbangan:**
- Saldo yang tersedia.
- Biaya transaksi.
- Promosi atau cashback yang berlaku dan dapat diverifikasi.
- Preferensi serta urutan prioritas pengguna.
- Ketersediaan instrumen pembayaran pada merchant.
- Batas pemakaian dan saldo minimum yang ditentukan pengguna.

**Alur utama:**
1. Pengguna memulai pembayaran atau memasukkan nominal transaksi.
2. Sistem memeriksa sumber dana yang tersedia dan didukung untuk merchant tersebut.
3. Sistem membandingkan opsi berdasarkan faktor di atas.
4. Sistem menampilkan rekomendasi beserta alasan, biaya, dan sumber dana.
5. Pengguna memilih opsi atau mengubah pembagian sumber dana.
6. Pengguna meninjau ringkasan dan mengonfirmasi pembayaran.

**Kriteria penerimaan:**
- Rekomendasi disertai alasan yang dapat dipahami.
- Biaya dan pembagian sumber dana ditampilkan sebelum konfirmasi.
- Sistem tidak mengeksekusi pembayaran hanya karena rekomendasi dibuat.
- Jika data saldo atau biaya tidak tersedia, sistem memberi tahu pengguna dan tidak mengarang nilai.

### FR-06 — Multi-Sources Split Payment

**Deskripsi:** Memungkinkan satu transaksi dibayar menggunakan gabungan dana dari dua atau lebih sumber, sesuai dukungan mitra dan mekanisme yang telah tervalidasi.

**Contoh konsep:**
- Nilai transaksi: Rp100.000.
- Sumber A: Rp60.000.
- Sumber B: Rp40.000.
- Total pendebitan yang direncanakan: Rp100.000.

**Persyaratan:**
- Pengguna dapat memilih lebih dari satu sumber dana.
- Sistem menampilkan nominal yang akan didebit dari setiap sumber.
- Sistem memeriksa kecukupan saldo dan batas penggunaan.
- Sistem menampilkan total biaya dan total pembayaran.
- Sistem meminta konfirmasi akhir pengguna.
- Sistem menampilkan status transaksi yang konsisten dan dapat ditelusuri.
- Sistem menyediakan penanganan transaksi gagal, timeout, transaksi parsial, dan rekonsiliasi sesuai kemampuan mitra.

**Kriteria penerimaan:**
- Total alokasi sumber dana sama dengan nominal yang harus dibayar, termasuk biaya yang berlaku.
- Pengguna melihat rincian debit per sumber sebelum menyetujui transaksi.
- Sistem tidak menyatakan transaksi berhasil sebelum memperoleh status yang dapat diverifikasi.
- Jika salah satu sumber gagal, pengguna memperoleh status dan instruksi penanganan yang jelas.
- Mekanisme refund/void dan penyelesaian transaksi parsial harus diuji serta disepakati dengan mitra sebelum fitur diluncurkan.

### FR-07 — Riwayat transaksi terpadu

**Deskripsi:** Menampilkan transaksi dari seluruh akun yang terhubung dalam satu daftar.

**Persyaratan:**
- Daftar transaksi dapat menampilkan nominal, merchant, waktu, sumber dana, dan Reference ID jika tersedia.
- Pengguna dapat melihat detail transaksi.
- Sistem membedakan status berhasil, tertunda, gagal, dan status lain yang disediakan mitra.
- Pengguna dapat menelusuri transaksi berdasarkan sumber atau periode jika data tersedia.

**Kriteria penerimaan:**
- Setiap transaksi ditampilkan dengan sumber data yang dapat dikenali.
- Status transaksi mengikuti konfirmasi penyedia/mitra.
- Transaksi yang belum tersinkron tidak ditampilkan sebagai transaksi final.

### FR-08 — Smart Subscription Reminder

**Deskripsi:** Mengonsolidasikan informasi langganan digital dan mengingatkan pengguna sebelum tanggal penagihan.

**Sumber informasi langganan:**
- Dicatat secara manual oleh pengguna; atau
- Diperoleh melalui integrasi yang diizinkan dan tersedia.

**Informasi langganan:**
- Nama layanan.
- Nominal tagihan.
- Sumber dana yang digunakan.
- Tanggal penagihan berikutnya.
- Frekuensi/periode langganan.
- Status langganan.

**Persyaratan:**
- Pengguna dapat menambahkan, mengubah, dan menghapus catatan langganan.
- Pengguna dapat mengatur pengingat, misalnya H-7, H-3, atau H-1.
- Notifikasi menampilkan nama layanan, nominal, dan tanggal tagihan.
- Pengguna dapat meninjau apakah langganan masih dibutuhkan.
- Jika tersedia, sistem dapat memberikan tautan atau arahan menuju mekanisme pembatalan penyedia.

**Kriteria penerimaan:**
- Pengingat dikirim sesuai jadwal yang dipilih.
- Pengguna dapat mengubah jadwal atau menonaktifkan pengingat.
- Sistem tidak mengklaim telah membatalkan langganan jika pembatalan belum dikonfirmasi oleh penyedia.

### FR-09 — Pengaturan keamanan dan privasi

**Deskripsi:** Memberikan kendali kepada pengguna atas data, izin, dan penggunaan sumber dana.

**Persyaratan:**
- Sistem menjelaskan data yang diakses dan tujuan penggunaannya.
- Persetujuan diminta sebelum akses diberikan.
- Pengguna dapat meninjau dan mencabut izin akses.
- Sistem menerapkan autentikasi berlapis sesuai risiko dan dukungan mitra.
- Sistem mencatat aktivitas penting terkait akun dan transaksi.
- Informasi sumber dana, nominal debit, biaya, dan total pembayaran ditampilkan sebelum konfirmasi transaksi.

**Kriteria penerimaan:**
- Tidak ada transaksi yang dieksekusi tanpa otorisasi yang sah.
- Pengguna dapat mengetahui akun apa saja yang terhubung.
- Akses yang dicabut tidak dapat digunakan untuk transaksi berikutnya.

### FR-10 — Bantuan dan penanganan kendala

**Deskripsi:** Membantu pengguna memahami dan menyelesaikan masalah koneksi, pembayaran, atau data.

**Persyaratan:**
- Sistem menyediakan pusat bantuan/kanal pengaduan.
- Pengguna dapat menyertakan Reference ID transaksi jika tersedia.
- Sistem menampilkan panduan untuk kendala umum, seperti koneksi terputus, status transaksi tertunda, dan pembayaran gagal.
- AI chatbot dapat dipertimbangkan sebagai pengembangan lanjutan, bukan prasyarat fitur inti.

**Kriteria penerimaan:**
- Pengguna dapat menemukan jalur bantuan dari halaman transaksi atau pengaturan.
- Laporan kendala memiliki nomor atau identitas pelacakan jika mekanisme tersebut tersedia.

## 8. Alur Pengguna Utama

### 8.1 Alur onboarding dan penautan akun

1. Pengguna membuka U-LET.
2. Pengguna mendaftar atau masuk.
3. Pengguna membaca penjelasan layanan dan persetujuan data.
4. Pengguna memilih penyedia e-wallet/rekening yang ingin ditautkan.
5. Pengguna menyelesaikan autentikasi melalui mekanisme penyedia.
6. U-LET menampilkan status koneksi.
7. Pengguna dapat menautkan akun lain atau melanjutkan ke dashboard.

### 8.2 Alur melihat kondisi keuangan

1. Pengguna membuka dashboard.
2. Sistem menampilkan total dana gabungan dan saldo per sumber.
3. Sistem menampilkan waktu pembaruan data.
4. Pengguna membuka riwayat transaksi atau ringkasan pengeluaran.
5. Pengguna memilih sumber/periode untuk melihat informasi lebih rinci jika tersedia.

### 8.3 Alur pembayaran dengan satu sumber

1. Pengguna memulai pembayaran melalui kanal yang didukung.
2. Pengguna memasukkan atau memeriksa nominal transaksi.
3. U-LET menampilkan sumber dana yang dapat digunakan.
4. Smart Payment Routing memberikan rekomendasi.
5. Pengguna memilih sumber dana.
6. U-LET menampilkan nominal, biaya, dan ringkasan pembayaran.
7. Pengguna mengonfirmasi.
8. Sistem memproses instruksi melalui mitra.
9. U-LET menampilkan status berdasarkan respons mitra.

### 8.4 Alur pembayaran multisumber

1. Pengguna memulai pembayaran.
2. U-LET memeriksa sumber dana yang tersedia dan memenuhi syarat.
3. Pengguna memilih dua atau lebih sumber dana atau menerima rekomendasi alokasi.
4. Sistem menyusun nominal debit per sumber.
5. Sistem memvalidasi total alokasi, batas penggunaan, dan saldo minimum.
6. Sistem menampilkan rincian sumber dana, biaya, dan total transaksi.
7. Pengguna memberikan konfirmasi akhir.
8. Sistem mengoordinasikan instruksi pembayaran melalui mitra.
9. Sistem melakukan verifikasi status, rekonsiliasi, dan penanganan bila terjadi kegagalan.
10. Pengguna menerima hasil transaksi dan rincian debit.

### 8.5 Alur pemantauan langganan

1. Pengguna membuka menu Subscription.
2. Pengguna menambahkan langganan secara manual atau mengaktifkan integrasi yang tersedia.
3. Pengguna memasukkan nama layanan, nominal, tanggal tagihan, dan sumber dana.
4. Pengguna memilih jadwal pengingat.
5. Sistem mengirim notifikasi sebelum tanggal penagihan.
6. Pengguna meninjau kebutuhan langganan dan mengambil tindakan pada penyedia layanan jika ingin membatalkan.

## 9. Struktur Informasi / Navigasi yang Disarankan

Struktur berikut merupakan usulan pengorganisasian antarmuka berdasarkan fitur dalam makalah.

| Menu | Konten utama |
|---|---|
| Home / Dashboard | Total dana, saldo per sumber, ringkasan pengeluaran, aktivitas terbaru |
| Pay | Pembayaran, pilihan sumber dana, rekomendasi routing, split payment |
| Accounts | Daftar akun terhubung, status koneksi, tambah/cabut akun |
| Transactions | Riwayat transaksi terpadu dan detail transaksi |
| Subscriptions | Daftar langganan, jadwal tagihan, pengaturan pengingat |
| Settings | Prioritas sumber dana, batas pemakaian, saldo minimum, izin dan keamanan |
| Help | FAQ, panduan, dan pengaduan |

## 10. Aturan Bisnis

1. Dana pengguna tetap berada di akun asal; U-LET berfungsi sebagai agregator/orchestrator sesuai model kemitraan yang disetujui.
2. Hanya akun yang telah berhasil ditautkan dan diotorisasi yang dapat digunakan.
3. Pengguna menentukan prioritas sumber dana dan dapat mengubahnya.
4. Saldo minimum/cadangan dan batas penggunaan harus dihormati oleh rekomendasi maupun proses pembayaran.
5. Sistem harus menampilkan biaya dan nominal debit per sumber sebelum konfirmasi.
6. Rekomendasi Smart Payment Routing tidak sama dengan persetujuan transaksi.
7. Setiap transaksi memerlukan otorisasi/konfirmasi pengguna sesuai mekanisme yang sah.
8. Status transaksi harus merujuk pada respons penyedia/mitra dan proses rekonsiliasi.
9. Informasi subscription dapat berasal dari input manual atau integrasi yang diizinkan; cakupan integrasi tidak boleh diasumsikan universal.
10. U-LET hanya dapat memfasilitasi pembatalan langganan jika penyedia terkait menyediakan mekanisme integrasi dan kewenangan yang sesuai.

## 11. Persyaratan Non-Fungsional

### 11.1 Keamanan

- Enkripsi data saat dikirim dan disimpan.
- Autentikasi dan otorisasi yang sesuai dengan tingkat risiko.
- Pengelolaan token/kredensial secara aman; kredensial sensitif tidak ditampilkan kepada pengguna atau disimpan tanpa dasar dan kontrol yang sesuai.
- Pencatatan aktivitas penting dan audit trail.
- Pengujian keamanan sebelum peluncuran.
- Prosedur respons insiden dan pemulihan.

### 11.2 Privasi dan pelindungan data

- Persetujuan eksplisit dan transparan.
- Pembatasan tujuan pemrosesan serta minimalisasi data.
- Penjelasan data apa yang diakses dan untuk apa.
- Mekanisme peninjauan serta pencabutan akses.
- Pengelolaan dan retensi data sesuai ketentuan yang berlaku.

### 11.3 Keandalan transaksi

- Penanganan timeout, respons terlambat, transaksi ganda, status tidak konsisten, dan kegagalan sebagian.
- Idempotensi pada instruksi transaksi jika didukung oleh arsitektur mitra.
- Rekonsiliasi transaksi dan prosedur pengembalian dana yang jelas.
- Tidak menampilkan status berhasil sebelum status dapat diverifikasi.
- Ketersediaan layanan dan pemulihan gangguan perlu ditetapkan melalui target operasional pada tahap desain teknis.

### 11.4 Kinerja dan aksesibilitas

- Antarmuka ringan dan sederhana.
- Informasi saldo serta transaksi menampilkan waktu sinkronisasi.
- Alur penggunaan mudah dipahami.
- Ukuran teks dapat disesuaikan dan dukungan pembaca layar dipertimbangkan.
- Pengalaman penggunaan perlu memperhatikan kondisi konektivitas yang beragam.

## 12. Integrasi dan Ketergantungan

### 12.1 Integrasi yang direncanakan

- E-wallet: GoPay, OVO, DANA, ShopeePay, LinkAja, dan penyedia lain yang dapat mendukung integrasi.
- Rekening bank: sesuai dukungan dan kerja sama yang tersedia.
- Open API Pembayaran/SNAP: sebagai kerangka standar integrasi yang relevan.
- PJP/mitra pemrosesan: untuk autentikasi, otorisasi, inisiasi pembayaran, pemrosesan, settlement, dan rekonsiliasi.
- Merchant checkout dan kanal QRIS: sebagai pengembangan yang bergantung pada dukungan mitra.

Daftar penyedia di atas merupakan contoh ekosistem yang disebut dalam makalah, bukan pernyataan bahwa seluruh integrasi telah tersedia.

### 12.2 Ketergantungan utama

- Ketersediaan dan stabilitas API mitra.
- Persetujuan dan kerja sama dengan penyedia e-wallet/PJP.
- Dukungan mekanisme payment initiation.
- Kejelasan klasifikasi kegiatan dan kewajiban perizinan.
- Kesepakatan mengenai alur dana, tanggung jawab, biaya, refund, dan penanganan sengketa.
- Validasi keamanan transaksi multisumber.

## 13. Risiko dan Mitigasi

| Risiko | Dampak potensial | Mitigasi yang dibutuhkan |
|---|---|---|
| API mitra tidak tersedia atau berubah | Saldo/koneksi/transaksi tidak dapat diproses | Kerja sama resmi, pemantauan API, penanganan koneksi gagal |
| Transaksi multisumber gagal sebagian | Dana terdebit tetapi pembayaran tidak selesai | Uji koordinasi transaksi, rekonsiliasi, prosedur void/refund dan pengaduan |
| Status transaksi terlambat/tidak konsisten | Pengguna tidak mengetahui hasil pembayaran | Status pending yang jelas, verifikasi ulang, reference ID |
| Akses data tidak sah | Kebocoran atau penyalahgunaan data | Persetujuan eksplisit, enkripsi, minimalisasi data, pencabutan akses |
| Pendebitan tanpa persetujuan memadai | Kerugian dan hilangnya kepercayaan | Konfirmasi manual sebelum eksekusi dan kontrol pengguna |
| Perubahan biaya/ketentuan penyedia | Rekomendasi pembayaran tidak akurat | Pembaruan informasi biaya dan transparansi waktu data |
| Ketidakjelasan regulasi/klasifikasi | Implementasi tertunda atau tidak sesuai | Kajian hukum dan konsultasi regulator sebelum peluncuran |
| Koneksi internet tidak stabil | Gangguan penggunaan | Penanganan retry yang aman, status transaksi yang jelas, antarmuka ringan |

## 14. Model Bisnis dan Monetisasi

Makalah mengusulkan beberapa sumber pendapatan, yang kelayakannya masih perlu diuji:

- **Layanan premium:** fitur tambahan bagi pengguna berlangganan.
- **Biaya integrasi merchant:** potensi pendapatan dari kerja sama/integrasi merchant.
- **Kerja sama komersial dengan mitra pembayaran:** bergantung pada kesepakatan dan ketentuan yang berlaku.

Pendapatan dari QRIS/MDR tidak boleh diasumsikan sebagai sumber pendapatan otomatis U-LET. Makalah menempatkan QRIS scan/Tap sebagai pengembangan lanjutan dan menyatakan bahwa dukungan teknis serta pembagian biaya/pendapatan harus disepakati terlebih dahulu.

## 15. Prioritas Pengembangan

### Tahap 1 — Fondasi dan validasi awal

- Validasi kebutuhan pengguna.
- Desain onboarding dan penautan akun.
- Dashboard informasi keuangan terpadu.
- Pencatatan/riwayat transaksi dari sumber yang dapat diintegrasikan secara sah.
- Subscription reminder berbasis input manual.
- Pengaturan prioritas, batas pemakaian, dan saldo minimum dalam rancangan antarmuka.
- Validasi keamanan, privasi, dan alur persetujuan.

### Tahap 2 — Integrasi dan rekomendasi pembayaran

- Integrasi resmi dengan mitra yang tersedia.
- Sinkronisasi saldo dan biaya.
- Smart Payment Routing berbasis aturan.
- Pengujian pembayaran satu sumber melalui mitra.
- Pengujian status transaksi, notifikasi, dan rekonsiliasi.

### Tahap 3 — Pembayaran multisumber

- Validasi mekanisme debit lintas penyedia.
- Uji koordinasi otorisasi dan pemrosesan transaksi.
- Uji transaksi parsial, timeout, transaksi ganda, refund, dan rekonsiliasi.
- Implementasi Multi-Sources Split Payment hanya setelah kesiapan teknis, kerja sama, dan kepatuhan tervalidasi.

### Tahap 4 — Ekspansi ekosistem

- Integrasi checkout merchant.
- QRIS scan/Tap multisumber jika didukung.
- Smart Budgeting, AI Smart Assistant, dan chatbot sebagai pengembangan lanjutan.
- Evaluasi monetisasi premium dan kerja sama komersial.

## 16. Asumsi, Pertanyaan Terbuka, dan Validasi

Hal-hal berikut belum ditetapkan secara rinci dalam makalah dan perlu diputuskan sebelum implementasi:

1. Penyedia mana yang akan menjadi mitra integrasi pertama?
2. Apakah akses saldo dan riwayat transaksi tersedia melalui API resmi masing-masing mitra?
3. Bagaimana mekanisme otorisasi dan payment initiation lintas PJP?
4. Apakah pembayaran multisumber dapat diproses secara atomik? Jika tidak, bagaimana penanganan transaksi parsial?
5. Siapa yang bertanggung jawab atas settlement, refund, sengketa, dan pengaduan?
6. Data subscription apa yang dapat diperoleh secara otomatis dan apa yang harus dicatat manual?
7. Apakah pembatalan subscription dapat difasilitasi melalui integrasi, atau hanya berupa pengingat dan tautan ke penyedia?
8. Klasifikasi kegiatan, perizinan, dan kewajiban kepatuhan apa yang berlaku untuk model operasional final?
9. Berapa target kinerja, ketersediaan layanan, dan waktu pemulihan yang realistis?
10. Apakah pengguna bersedia menggunakan layanan dan/atau membayar fitur premium?

## 17. Definisi Selesai (Definition of Done)

Sebuah fitur dapat dinyatakan siap diuji ketika:
- Kebutuhan dan alur pengguna terdokumentasi.
- Persyaratan fungsional dan kriteria penerimaan terpenuhi.
- Status, error state, dan skenario alternatif dirancang.
- Data dan izin akses dijelaskan kepada pengguna.
- Pengujian fungsional dan keamanan yang relevan telah dilakukan.
- Tidak ada status transaksi yang menyesatkan.
- Dokumentasi integrasi dan ketergantungan mitra tersedia.
- Risiko dan prosedur penanganan kendala telah ditinjau.

Untuk fitur pembayaran multisumber, Definition of Done juga mensyaratkan validasi bersama mitra atas otorisasi, pendebitan, penyelesaian transaksi, rekonsiliasi, refund, dan penanganan kegagalan sebagian.

## 18. Glosarium

| Istilah | Definisi dalam konteks U-LET |
|---|---|
| Money aggregator | Platform yang menggabungkan akses/informasi dari beberapa sumber dana dalam satu antarmuka |
| Payment orchestrator | Sistem yang mengatur pemilihan dan alur instruksi pembayaran melalui penyedia/mitra |
| Saldo terfragmentasi | Dana yang tersebar di beberapa akun sehingga sulit digunakan secara gabungan |
| Multi-Sources Split Payment | Pembayaran satu transaksi menggunakan dua atau lebih sumber dana |
| Smart Payment Routing | Pemilihan/rekomendasi sumber pembayaran berdasarkan saldo, biaya, promosi, preferensi, dan dukungan merchant |
| Subscription monitoring | Pemantauan informasi serta jadwal tagihan layanan berlangganan |
| Auto-renewal | Perpanjangan langganan otomatis yang dapat memicu penagihan berulang |
| PJP | Penyedia Jasa Pembayaran |
| SNAP | Standar Nasional Open API Pembayaran |

## 19. Referensi Dokumen

Dokumen PRD ini disusun dengan mengubah dan menstrukturkan materi dari makalah:

**Kelompok 2. (2026). _U-LET (Universal Wallet): Inovasi Money Aggregator untuk Optimalisasi Pengelolaan dan Pembayaran Digital_.** Program Studi Administrasi Keuangan dan Perbankan, Sekolah Vokasi, Universitas Indonesia.

PRD ini merangkum kebutuhan dan rancangan produk dari makalah, bukan pengganti kajian hukum, spesifikasi API mitra, arsitektur teknis, atau hasil validasi pengguna.
