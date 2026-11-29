# Database: US-11 — Smart AI Recommendation

## Tabel provider_promos
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik promo atau cashback dari penyedia sumber dana (bank/e-wallet) |
| kode_provider | string | Kode unik penyedia layanan sumber dana (misal: `GOPAY`, `OVO`, `DANA`, `BCA`) |
| jenis_transaksi_berlaku | string | Kategori transaksi yang didukung promo (`QRIS`, `TRANSFER`, `TOP_UP`) |
| judul_promo | string | Nama atau judul penawaran promo dari pihak penyedia layanan |
| jenis_keuntungan | string | Bentuk keuntungan promo (`DISKON_LANGSUNG`, `CASHBACK`, `GRATIS_ADMIN`) |
| nilai_keuntungan | number:decimal | Besaran nominal atau nilai estimasi keuntungan promo |
| minimum_transaksi | number:decimal | Batas minimum nominal transaksi agar memenuhi ketentuan promo |
| maksimal_keuntungan | number:decimal | Batas maksimal potongan atau cashback yang dapat diperoleh |
| status_terverifikasi | boolean | Status validasi bahwa promo masih aktif dan dapat diverifikasi dari penyedia |
| waktu_mulai_berlaku | Date | Tanggal dan waktu dimulainya periode promo penyedia layanan |
| waktu_selesai_berlaku | Date | Tanggal dan waktu berakhirnya periode promo penyedia layanan |

## Tabel ai_recommendation_sessions
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik sesi analisis dan rekomendasi Smart AI |
| user_id | uuid | Pemilik akun pengguna yang meminta rekomendasi transaksi (users.id) |
| jenis_transaksi | string | Konteks jenis transaksi yang dianalisis (`QRIS`, `TRANSFER`, `TOP_UP`) |
| nominal_transaksi | number:decimal | Nominal transaksi yang dimasukkan pengguna untuk dianalisis |
| status_ketersediaan | string | Hasil ketersediaan rekomendasi (`AVAILABLE`, `NOT_AVAILABLE`) |
| apakah_multi_wallet | boolean | Menandai apakah rekomendasi berupa kombinasi beberapa sumber dana (`true`/`false`) |
| total_estimasi_biaya_admin | number:decimal | Total biaya administrasi dari kombinasi sumber dana yang direkomendasikan |
| total_estimasi_keuntungan | number:decimal | Total estimasi penghematan dari promo/cashback/biaya admin |
| alasan_rekomendasi | string | Penjelasan logis kepada pengguna mengenai alasan kombinasi sumber dana tersebut terbaik |
| keputusan_pengguna | string | Tindakan akhir pengguna terhadap hasil AI (`ACCEPTED_AI`, `OVERRIDDEN_MANUAL`, `CANCELLED`) |
| waktu_dianalisis | Date | Tanggal dan waktu AI selesai melakukan kalkulasi rekomendasi |

## Tabel ai_recommendation_items
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik rincian sumber dana dalam satu sesi rekomendasi Smart AI |
| recommendation_session_id | uuid | Referensi sesi rekomendasi induk (ai_recommendation_sessions.id) |
| user_id | uuid | Pemilik akun pengguna (users.id) |
| connection_id | uuid | Referensi sumber dana/e-wallet terhubung yang direkomendasikan (user_ewallet_connections.id) |
| promo_id | uuid | Referensi promo penyedia yang diperhitungkan pada sumber dana ini jika ada (provider_promos.id) |
| saldo_terbaca_saat_analisis | number:decimal | Snapshot saldo terkini dari sumber dana saat analisis AI dilakukan |
| nominal_alokasi_disarankan | number:decimal | Nominal alokasi dana yang disarankan AI untuk ditarik dari sumber ini |
| estimasi_biaya_admin | number:decimal | Estimasi biaya transaksi spesifik pada sumber dana ini |
| estimasi_keuntungan_item | number:decimal | Estimasi nilai promo/cashback spesifik yang didapat dari sumber dana ini |
| urutan_prioritas | number:int | Urutan prioritas penggunaan sumber dana berdasarkan skor optimalisasi AI |