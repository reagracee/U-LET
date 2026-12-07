# Database: US-20 — Donasi Pohon (Tree Donation & Green Initiative)

## Tabel green_partners
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik mitra penghijauan resmi yang bekerja sama dengan U-Let |
| kode_mitra | string | Kode unik identitas mitra penghijauan |
| nama_mitra | string | Nama organisasi atau lembaga mitra penghijauan resmi |
| deskripsi_profil | string | Profil singkat, kredibilitas, dan legalitas mitra penghijauan |
| url_logo_mitra | string | Tautan/lokasi logo resmi mitra penghijauan |
| status_aktif | boolean | Menandai apakah kerja sama dengan mitra sedang aktif |
| waktu_bergabung | Date | Tanggal dan waktu mitra terdaftar di platform U-Let |

## Tabel tree_donation_programs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik program penghijauan yang dapat didukung pengguna |
| partner_id | uuid | Referensi mitra penghijauan pelaksana program (green_partners.id) |
| kode_program | string | Kode unik program penghijauan |
| nama_program | string | Judul kampanye atau program penanaman pohon |
| deskripsi_program | string | Penjelasan tujuan, lokasi penanaman, dan manfaat program |
| biaya_per_pohon | number:decimal | Estimasi konversi nominal dana untuk satu bibit pohon yang ditanam |
| total_dana_terkumpul | number:decimal | Akumulasi dana komunitas U-Let yang berhasil terkumpul untuk program ini |
| total_pohon_tertanam | number:int | Total jumlah pohon yang telah dikonfirmasi tertanam oleh mitra |
| apakah_default_checkout | boolean | Menandai apakah program ini menjadi tujuan default untuk donasi saat checkout |
| status_aktif | boolean | Menandai apakah program masih terbuka untuk menerima donasi |
| waktu_dibuat | Date | Tanggal dan waktu program penghijauan diterbitkan |

## Tabel tree_donations
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi donasi pohon (`donation_id`) |
| user_id | uuid | Pemilik akun pengguna yang berdonasi (users.id) |
| program_id | uuid | Referensi program penghijauan tujuan (tree_donation_programs.id) |
| partner_id | uuid | Referensi mitra penghijauan penerima penyaluran (green_partners.id) |
| kode_referensi_donasi | string | Nomor referensi unik bukti transaksi donasi untuk audit trail terpisah |
| jenis_donasi | string | Mekanisme donasi (`CHECKOUT_DONATION` atau `DIRECT_DONATION`) |
| referensi_transaksi_utama_id | uuid | ID transaksi utama apabila berasal dari donasi saat checkout (nullable jika donasi langsung) |
| nominal_donasi | number:decimal | Nominal kontribusi donasi (`100`, `200`, `300` untuk checkout, atau nominal fleksibel untuk donasi langsung) |
| persetujuan_opt_in_manual | boolean | Menandai persetujuan sukarela manual oleh pengguna (`true`) |
| terverifikasi_pin | boolean | Status otorisasi keamanan pembayaran donasi |
| status_pembayaran | string | Status pembayaran dana donasi (`PENDING`, `SUCCESS`, `FAILED`, `CANCELLED_REFUND`) |
| status_penyaluran | string | Tahap operasional penyaluran dana (`PAID_SUCCESS`, `WAITING_DISTRIBUTION`, `DISTRIBUTED`) |
| waktu_donasi | Date | Tanggal dan waktu transaksi donasi dibuat |
| waktu_terkonfirmasi_bayar | Date | Tanggal dan waktu pembayaran donasi dinyatakan berhasil |
| waktu_disalurkan | Date | Tanggal dan waktu dana donasi resmi disalurkan ke mitra |

## Tabel tree_impact_reports
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik laporan penyaluran dana dan dampak lingkungan dari mitra |
| program_id | uuid | Referensi program penghijauan terkait (tree_donation_programs.id) |
| partner_id | uuid | Referensi mitra pelapor (green_partners.id) |
| judul_laporan | string | Judul laporan berkala penyaluran dan penanaman pohon |
| rincian_penyaluran | string | Narasi laporan realisasi dana, lokasi penanaman, dan jenis bibit pohon |
| jumlah_dana_disalurkan | number:decimal | Total nominal dana yang telah disalurkan pada batch laporan ini |
| jumlah_pohon_dikonfirmasi | number:int | Jumlah pohon aktual yang ditanam berdasarkan konfirmasi resmi mitra |
| url_dokumentasi_laporan | string | Tautan foto atau dokumen bukti laporan dampak lingkungan |
| tanggal_laporan | Date | Tanggal penerbitan laporan dampak lingkungan oleh mitra |