# Database: US-26 — Pusat Bantuan (Help Center)

## Tabel support_ticket_categories

| Kolom | Tipe | Keterangan | 
| ----- | ----- | ----- | 
| id | uuid | ID unik kategori kendala pada formulir Pusat Bantuan | 
| kode_kategori | string | Kode unik kategori (`USER_ACCOUNT`, `LINKED_ACCOUNTS`, `BALANCE_TRANSACTION`, `FEATURES_SERVICES`, `IDENTITY_VERIFICATION`, `SECURITY_PRIVACY`, `OTHERS`) | 
| nama_kategori | string | Nama pilihan kategori kendala (*Akun Pengguna*, *Akun Tertaut*, *Saldo & Transaksi*, *Fitur & Layanan*, *Verifikasi Identitas*, *Keamanan & Privasi*, *Lainnya*) | 
| deskripsi_singkat | string | Keterangan cakupan kendala untuk masing-masing kategori | 
| urutan_tampil | number:int | Urutan tampilan opsi pada dropdown formulir Hubungi Tim U-LET | 
| status_aktif | boolean | Menandai apakah kategori kendala aktif tersedia untuk dipilih | 

## Tabel support_tickets

| Kolom | Tipe | Keterangan | 
| ----- | ----- | ----- | 
| id | uuid | ID unik tiket atau laporan kendala pengguna | 
| user_id | uuid | Pemilik akun pengguna yang mengirimkan laporan kendala (users.id) | 
| category_id | uuid | Referensi kategori kendala yang wajib dipilih (support_ticket_categories.id) | 
| nomor_tiket | string | Nomor tiket pelaporan unik yang dihasilkan sistem untuk audit dan pelacakan | 
| reference_id_transaksi | string | Kode referensi transaksi opsional dari pengguna untuk penelusuran kendala (maksimal 40 karakter, nullable) | 
| deskripsi_kendala | string | Uraian detail kendala dan langkah yang sudah dicoba pengguna (wajib, 10–1.000 karakter) | 
| status_tiket | string | Status penanganan laporan oleh tim support (`RECEIVED`, `IN_REVIEW`, `RESOLVED`, `CLOSED`) | 
| estimasi_selesai_maksimal | Date | Batas waktu maksimal pemrosesan laporan (7 hari / 1 minggu setelah pengiriman) | 
| catatan_tindak_lanjut | string | Catatan hasil penelusuran atau penyelesaian dari Tim Bantuan / Support U-LET | 
| waktu_dikirim | Date | Tanggal dan waktu pengguna mengirimkan laporan kendala | 
| waktu_diperbarui | Date | Tanggal dan waktu terakhir status tiket diperbarui oleh tim support | 

## Tabel help_center_guides

| Kolom | Tipe | Keterangan | 
| ----- | ----- | ----- | 
| id | uuid | ID unik informasi panduan singkat, cara kerja U-LET, dan kontak dukungan call center | 
| jenis_informasi | string | Jenis konten panel bantuan (`HOW_ULET_WORKS`, `FAQ_ITEM`, `CALL_CENTER_INFO`) | 
| judul_panduan | string | Judul informasi bantuan atau pertanyaan FAQ | 
| isi_panduan | string | Penjelasan cara kerja U-LET (dana tetap di sumber asal), anjuran Reference ID, atau nomor/jam layanan Call Center | 
| urutan_tampil | number:int | Urutan tampilan informasi pada panel panduan Pusat Bantuan | 
| status_aktif | boolean | Menandai apakah konten panduan/FAQ aktif ditampilkan pada lingkungan saat ini | 
| waktu_diperbarui | Date | Tanggal dan waktu terakhir informasi panduan atau kontak dukungan diperbarui | 
