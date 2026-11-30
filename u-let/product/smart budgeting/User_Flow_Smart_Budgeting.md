# User Flow: Smart Budgeting & Expense Tracking (US-12)

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna membuka menu Smart Budgeting & Expense Tracking]
    B --> C{Apakah anggaran periode ini sudah dibuat?}

    C -- Belum Ada --> D[Pengguna membuat anggaran baru: Pilih periode (Mingguan/Bulanan) & Total Anggaran]
    D --> E[Pengguna membagi alokasi nominal ke kategori pengeluaran (Makanan, Transport, Belanja, dll)]
    E --> F[Sistem menyimpan struktur budget_id & category_allocations]
    F --> G[Sistem menampilkan Dashboard Monitoring Anggaran]

    C -- Sudah Ada --> G[Sistem menampilkan Dashboard Monitoring Anggaran (Total, Terpakai, Sisa, Persentase)]

    G --> H{Aksi Pengguna / Kejadian Sistem?}

    H -- Ubah / Hapus Anggaran --> I[Pengguna memperbarui alokasi kategori atau menghapus anggaran lama]
    I --> F

    H -- Transaksi Baru Terjadi (U-Let) --> J[Sistem memvalidasi status transaksi: Hanya status SUCCESS yang diproses]
    J --> K{Transaksi Berhasil?}
    
    K -- Gagal / Pending / Batal --> L[Sistem mengabaikan transaksi dari perhitungan anggaran]
    L --> G

    K -- Berhasil (Success) --> M[Sistem secara otomatis mengelompokkan transaksi ke kategori pengeluaran]
    M --> N[Pengguna dapat mengubah kategori transaksi secara manual jika diperlukan]
    N --> O[Sistem memperbarui jumlah pengeluaran terpakai & sisa anggaran secara real-time]
    O --> P[Sistem menghitung persentase penggunaan anggaran per kategori]

    P --> Q{Apakah mencapai ambang batas (Threshold Alert)?}
    Q -- Mencapai 80% atau 100% / Melebihi Batas --> R[Sistem mengirimkan notifikasi peringatan anggaran kepada pengguna]
    R --> S[Sistem memperbarui Smart Insights & rekomendasi penghematan]
    Q -- Normal (< 80%) --> S

    S --> G
    
    H -- Tutup Menu / Selesai --> T([Selesai])
```

**Terhubung ke**
US-12 Smart Budgeting & Expense Tracking. Mengatur alur pembuatan rencana anggaran berkala (mingguan/bulanan), alokasi kategori pengeluaran, pemfilteran transaksi sukses secara otomatis, kategorisasi manual, pembaruan data real-time, pemicu ambang batas notifikasi (*threshold alert* di 80%/100%), hingga penyajian *smart insight* dan rekomendasi penghematan.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard & US-08/10/05 Transaksi (Top Up, Transfer, QRIS): Menjadi sumber data utama catatan transaksi berhasil yang dipantau dan dikategorikan oleh modul budget.
- US-13 Account Activity & Transaction Notifications: Mengirimkan pemberitahuan peringatan (*budget threshold alerts*) ketika penggunaan anggaran mencapai batas tertentu atau mengalami kelebihan batas (*over-budget*).

**Dipakai Role Lain**
- UI/UX Designer: Merancang antarmuka pengaturan budget (*setup wizard*), dashboard monitoring anggaran berbentuk *progress bar* kategori, tampilan rincian transaksi per kategori dengan opsi ubah manual, serta kartu *Smart Insights* dan riwayat notifikasi peringatan.
- System Analyst: Menetapkan aturan basis data anggaran periodik (`budget_period`), logika pemfilteran transaksi sukses (`expense_records`), rumus kalkulasi persentase sisa anggaran, serta pemicu notifikasi berdasarkan `budget_threshold_alerts`.
- Vibe Coder/Developer: Mengimplementasikan fungsi agregasi pengeluaran per kategori, logika *auto-categorization*, fitur penyuntingan kategori manual, mekanisme penjadwalan notifikasi ambang batas, serta modul analitik rekomendasi penghematan.
- QA: Menguji skenario pembuatan anggaran mingguan/bulanan, verifikasi bahwa transaksi gagal/pending tidak mengurangi anggaran, pengujian pengubahan kategori manual, serta validasi pemicu notifikasi saat anggaran mencapai 80% atau 100%.