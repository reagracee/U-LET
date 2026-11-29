# Database: US-04 — Verifikasi KTP & Deferred e-KYC

## Tabel kyc_verifications
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik pengajuan verifikasi e-KYC |
| user_id | uuid | Pemilik akun yang melakukan verifikasi (users.id) |
| status_kyc | string | Status verifikasi (`UNVERIFIED`, `PENDING_VERIFICATION`, `VERIFIED`, `REJECTED`) |
| ditunda_sementara | boolean | Menandai apakah pengguna memilih opsi tunda (*Verify Later*) |
| url_foto_ktp | string | Tautan/lokasi penyimpanan foto dokumen KTP terenkripsi |
| token_liveness | string | Token atau bukti hasil verifikasi biometrik wajah (*liveness check*) |
| alasan_penolakan | string | Catatan penyebab apabila pengajuan e-KYC ditolak |
| waktu_pengajuan | Date | Tanggal dan waktu dokumen e-KYC diunggah |
| waktu_diverifikasi | Date | Tanggal dan waktu verifikasi berhasil disetujui |

## Tabel user_account_limits
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik konfigurasi limit dan hak akses akun |
| user_id | uuid | Pemilik akun (users.id) |
| batas_maksimal_saldo | number:decimal | Batas maksimal saldo yang diizinkan (misal: 2000000.00 untuk *Unverified*) |
| akses_transfer | boolean | Izin melakukan transfer ke bank maupun sesama pengguna e-wallet |
| akses_tarik_tunai | boolean | Izin melakukan tarik tunai melalui ATM atau minimarket |
| akses_fitur_lanjutan | boolean | Izin mengakses fitur keuangan lanjutan (investasi, paylater, dll) |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir perubahan status limit akun |