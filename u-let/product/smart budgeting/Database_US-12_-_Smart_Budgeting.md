# Database: US-12 — Smart Budgeting & Expense Tracking

## Tabel budget_categories
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik kategori pengeluaran anggaran |
| kode_kategori | string | Kode unik kategori (`FOOD_BEVERAGE`, `TRANSPORT`, `SHOPPING`, `BILLS_UTILITIES`, `ENTERTAINMENT`, `HEALTH`, `EDUCATION`, `OTHERS`) |
| nama_kategori | string | Nama kategori pengeluaran (Makanan dan Minuman, Transportasi, Belanja, Tagihan dan Utilitas, Hiburan, Kesehatan, Pendidikan, Kebutuhan Lainnya) |
| ikon_kategori | string | Nama atau tautan ikon visual kategori |
| status_aktif | boolean | Menandai apakah kategori tersedia dalam pilihan anggaran |

## Tabel user_budgets
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik rencana anggaran pengguna |
| user_id | uuid | Pemilik rencana anggaran (users.id) |
| periode_anggaran | string | Periode siklus anggaran (`WEEKLY` untuk mingguan, `MONTHLY` untuk bulanan) |
| total_anggaran | number:decimal | Total keseluruhan nominal anggaran yang dialokasikan pada periode ini |
| total_terpakai | number:decimal | Akumulasi pengeluaran aktual dari transaksi yang berstatus berhasil |
| sisa_anggaran | number:decimal | Sisa dana anggaran yang tersedia (`total_anggaran - total_terpakai`) |
| tanggal_mulai | Date | Tanggal dan waktu dimulainya periode anggaran |
| tanggal_selesai | Date | Tanggal dan waktu berakhirnya periode anggaran |
| status_aktif | boolean | Menandai apakah periode anggaran ini sedang berjalan aktif |
| waktu_dibuat | Date | Tanggal dan waktu rencana anggaran dibuat |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir anggaran diubah atau dihapus (soft delete) |

## Tabel budget_category_allocations
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik rincian alokasi anggaran per kategori |
| budget_id | uuid | Referensi rencana anggaran induk (user_budgets.id) |
| user_id | uuid | Pemilik akun pengguna (users.id) |
| category_id | uuid | Referensi kategori pengeluaran (budget_categories.id) |
| nominal_alokasi | number:decimal | Nominal batas anggaran yang ditetapkan untuk kategori ini |
| nominal_terpakai | number:decimal | Akumulasi transaksi berhasil pada kategori ini |
| sisa_kategori | number:decimal | Sisa anggaran kategori (`nominal_alokasi - nominal_terpakai`) |
| persentase_penggunaan | number:decimal | Persentase rasio pemakaian anggaran terhadap batas kategori |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir realisasi kategori diperbarui |

## Tabel budget_expense_records
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik catatan pengeluaran yang masuk ke perhitungan anggaran |
| budget_id | uuid | Referensi rencana anggaran aktif (user_budgets.id) |
| allocation_id | uuid | Referensi alokasi kategori terkait (budget_category_allocations.id) |
| user_id | uuid | Pemilik transaksi pengeluaran (users.id) |
| transaction_id | uuid | Referensi ID transaksi asli U-Let (mencegah duplikasi pencatatan) |
| sumber_pencatatan | string | Asal data transaksi (`AUTO_ULET_TRANSACTION` atau `MANUAL_INPUT`) |
| judul_pengeluaran | string | Deskripsi singkat transaksi atau nama merchant |
| nominal_pengeluaran | number:decimal | Nominal pengeluaran aktual yang mengurangi anggaran |
| dikategorikan_otomatis | boolean | Menandai apakah kategori ditetapkan sistem otomatis (`true`) atau diubah manual (`false`) |
| status_transaksi | string | Status validasi transaksi (`SUCCESS` — hanya transaksi berhasil yang dihitung) |
| waktu_transaksi | Date | Tanggal dan waktu terjadinya transaksi pengeluaran |

## Tabel budget_insights_and_alerts
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik pengaturan notifikasi dan analisis Smart Insight anggaran |
| budget_id | uuid | Referensi rencana anggaran terkait (user_budgets.id) |
| allocation_id | uuid | Referensi kategori pengeluaran spesifik jika alert bersifat per kategori (budget_category_allocations.id) |
| user_id | uuid | Pemilik akun pengguna (users.id) |
| ambang_batas_persen | number:int | Batas persentase pemicu notifikasi yang diatur pengguna (misal: `80`, `100`) |
| notifikasi_aktif | boolean | Status preferensi apakah pengguna mengaktifkan peringatan anggaran |
| jenis_insight | string | Jenis analisis/peringatan (`THRESHOLD_80_REACHED`, `OVER_BUDGET_100`, `TOP_SPENDING_CATEGORY`, `SAVING_RECOMMENDATION`) |
| pesan_insight | string | Teks analisis pola pengeluaran, peringatan batas, atau saran penghematan informatif |
| sudah_dibaca | boolean | Status apakah notifikasi atau insight telah dilihat pengguna |
| waktu_dibuat | Date | Tanggal dan waktu peringatan atau insight dihasilkan sistem |