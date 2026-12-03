# Database: US-22 — News & Insight (Financial Information & Education)

## Tabel financial_articles
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik publikasi berita atau artikel edukasi (`article_id`) |
| kode_artikel | string | Slug atau kode referensi unik artikel |
| penempatan_bagian | string | Penempatan konten (`TRENDING_NOW`, `FEATURED_ARTICLE`, `DASHBOARD_PREVIEW`) |
| label_kategori | string | Kategori topik artikel (`U-LET_UPDATE`, `FINANCIAL_INSIGHT`, `SECURITY_NOTES`, `SMART_HABIT`, `FINANCIAL_BASICS`, `SUBSCRIPTION`) |
| jenis_konten | string | Jenis bacaan yang ditampilkan pada badge kartu (misal: `Berita`, `Dasar Keuangan`, `Tips Praktis`, `Checklist`) |
| estimasi_waktu_baca_menit | number:int | Estimasi durasi baca dalam satuan menit |
| judul_artikel | string | Judul lengkap berita atau artikel (`title`) |
| ringkasan_singkat | string | Deskripsi ringkas yang tampil pada kartu pratinjau Dashboard maupun Berita Terkini (`short_summary`) |
| isi_artikel_lengkap | string | Konten teks lengkap artikel yang dimuat di dalam jendela pop-up/modal (`full_body_content`) |
| tampil_di_dashboard | boolean | Menandai apakah artikel dipilih untuk muncul pada pratinjau bagian bawah Dashboard |
| urutan_tampil | number:int | Urutan prioritas tampilan artikel pada carousel *Trending Now* atau daftar *Artikel Pilihan* |
| status_publikasi | string | Status publikasi konten dari CMS (`DRAFT`, `PUBLISHED`, `ARCHIVED`) |
| nama_penulis_cms | string | Nama administrator konten atau tim redaksi U-LET Journal |
| waktu_publikasi | Date | Tanggal dan waktu resmi artikel diterbitkan (`published_at`) |
| waktu_diperbarui | Date | Tanggal dan waktu terakhir konten artikel disunting |

## Tabel user_article_read_logs
| Kolom | Tipe | Keterangan |
| :--- | :--- | :--- |
| id | uuid | ID unik catatan aktivitas pembacaan artikel oleh pengguna |
| user_id | uuid | Pemilik akun pengguna yang membuka modal artikel (users.id) |
| article_id | uuid | Referensi berita atau artikel yang dibaca (financial_articles.id) |
| sumber_akses | string | Titik akses tempat pengguna membuka artikel (`DASHBOARD_PREVIEW`, `TRENDING_NOW_CAROUSEL`, `FEATURED_ARTICLE_LIST`) |
| waktu_dibuka | Date | Tanggal dan waktu pengguna menekan tombol `Baca berita` / `Baca artikel` |
| waktu_ditutup | Date | Tanggal dan waktu pengguna menekan tombol `Tutup artikel` untuk menutup modal |