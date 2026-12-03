# Database: US-14 — Split Bill & Bill Sharing

## Tabel split_bills
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik transaksi Split Bill (`split_bill_id`) |
| creator_user_id | uuid | Pemilik akun pembuat tagihan bersama (users.id) |
| kode_struk_split | string | Kode referensi unik struk digital Split Bill yang dibagikan |
| nama_tagihan | string | Nama atau judul tagihan bersama (`bill_name`) |
| total_nominal_tagihan | number:decimal | Total keseluruhan nominal tagihan yang dibagi (`total_bill_amount`) |
| jumlah_anggota | number:int | Total peserta yang terlibat dalam pembagian tagihan (minimal 2 orang) |
| metode_pembagian | string | Metode kalkulasi pembagian nominal (`EQUAL_SPLIT`) |
| selisih_pembulatan | number:decimal | Sisa pembulatan desimal yang dialokasikan agar total persis sama dengan tagihan awal |
| status_split_bill | string | Status siklus Split Bill (`ACTIVE`, `COMPLETED`, `CANCELLED`) |
| waktu_dibuat | Date | Tanggal dan waktu Split Bill dikonfirmasi dan struk diterbitkan |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir status Split Bill diperbarui |

## Tabel split_bill_members
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik kepesertaan anggota dalam satu Split Bill |
| split_bill_id | uuid | Referensi tagihan induk Split Bill (split_bills.id) |
| member_user_id | uuid | Referensi akun pengguna terdaftar U-Let yang menjadi anggota (users.id) |
| apakah_pembuat | boolean | Menandai apakah anggota ini adalah pembuat Split Bill (`true` untuk anggota pertama) |
| metode_penambahan | string | Cara anggota ditambahkan (`AUTO_CREATOR`, `CONTACT_RECOMMENDATION`, `MANUAL_SEARCH`) |
| nominal_kewajiban | number:decimal | Nominal bagian tagihan yang menjadi kewajiban individu anggota ini |
| penyesuaian_pembulatan | number:decimal | Tambahan/penyesuaian pecahan pembulatan pada anggota ini (jika ada) |
| status_pembayaran | string | Status pelunasan bagian tagihan anggota (`UNPAID`, `PAID`) |
| waktu_pelunasan | Date | Tanggal dan waktu anggota melunasi kewajibannya (jika sudah lunas) |