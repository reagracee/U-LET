# User Flow: Subscription Reminder & Billing Tracker (US-13)

```mermaid
flowchart TD
    A([Mulai / Dari Beranda Website U-Let]) --> B[Pengguna membuka halaman Subscription Reminder & Billing Tracker]
    B --> C{Apakah ada langganan tersimpan?}

    C -- Belum Ada (Empty State) --> D[Tampilkan panduan tambah langganan & tombol 'Tambah Langganan Baru']
    C -- Sudah Ada --> E[Sistem menampilkan Dashboard Langganan: Daftar Langganan Aktif, Ringkasan Tagihan 30 Hari, & Kalender Interaktif]

    D --> F[Pengguna menekan tombol 'Tambah Langganan']
    E --> G{Aksi Pengguna / Interaksi pada Website?}

    G -- Tambah Langganan Baru --> F
    F --> H[Pengguna memasukkan: Nama Website/Layanan, Nominal Pembayaran, Tanggal Jatuh Tempo, Waktu Pengingat, & Frekuensi]
    H --> I[Sistem memvalidasi kelengkapan input & menyimpan data dengan subscription_status = ACTIVE]
    I --> E

    G -- Lihat Rincian Ringkasan 30 Hari --> J[Sistem menampilkan rincian daftar langganan yang jatuh tempo dalam 30 hari ke depan & tanggal terdekat]
    J --> E

    G -- Pilih Tanggal di Kalender --> K[Sistem menampilkan pop-up/panel rincian tagihan spesifik pada tanggal yang dipilih]
    K --> E

    G -- Ubah / Hapus Langganan --> L[Pengguna memilih salah satu item langganan aktif]
    L --> M{Pilih Tindakan?}
    M -- Edit Data --> N[Pengguna memperbarui nama layanan, nominal, tanggal jatuh tempo, atau preferensi pengingat]
    N --> I
    M -- Hapus / Nonaktifkan --> O[Sistem mengubah status menjadi INACTIVE & menghentikan jadwal pengingat]
    O --> E

    %% Background Notification Logic
    subgraph Sistem Latar Belakang / Notification Scheduler
        P[Cron Job memeriksa due_date seluruh langganan dengan status ACTIVE] --> Q{Apakah waktu reminder_preference tercapai?}
        Q -- Ya (7, 3, 1 hari sebelum / Hari-H) --> R[Sistem mengirimkan notifikasi pengingat via Email / Web Notification sesuai frekuensi ONCE atau DAILY]
        Q -- Tidak --> P
    end
```

**Terhubung ke**
US-13 Subscription Reminder & Billing Tracker. Mengatur alur pencatatan manual langganan website atau layanan berbayar, pengisian rincian nominal dan tanggal jatuh tempo, pengaturan preferensi waktu serta frekuensi pengingat (7, 3, 1 hari sebelum atau hari-H; satu kali atau setiap hari), penayangan ringkasan tagihan 30 hari ke depan beserta jatuh tempo terdekat, navigasi kalender interaktif, hingga mekanisme pembaruan atau penghapusan langganan aktif.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan pintu akses pintasan menuju fitur pengingat tagihan dan pelacak langganan pada situs U-Let.
- US-12 Smart Budgeting: Berintegrasi dalam memberikan gambaran estimasi pengeluaran rutin bulanan atau mingguan secara komprehensif.
- Modul Notifikasi Sistem: Memanfaatkan mekanisme pengiriman notifikasi berbasis web atau email untuk menyampaikan peringatan jatuh tempo langganan kepada pengguna.

**Dipakai Role Lain**
- UI/UX Designer: Merancang formulir tambah langganan, tata letak kartu langganan aktif, widget ringkasan tagihan 30 hari ke depan, komponen kalender web interaktif dengan penanda tanggal tagihan, serta modal rincian tagihan per tanggal.
- System Analyst: Menetapkan struktur data langganan (`subscription_id`), aturan kalkulasi otomatis ringkasan tagihan 30 hari ke depan berdasarkan tanggal akses sistem, serta logika penjadwalan notifikasi latar belakang (*notification scheduler*).
- Vibe Coder/Developer: Mengimplementasikan komponen kalender interaktif pada antarmuka web, fungsi CRUD data langganan, kalkulasi tanggal jatuh tempo terdekat, serta *background worker* pengiriman pengingat berbasis preferensi pengguna.
- QA: Menguji skenario penambahan langganan baru, keakuratan total kalkulasi dan jumlah tagihan dalam 30 hari ke depan, pengujian interaksi klik pada kalender dan kartu ringkasan, serta memastikan pengingat berhenti terkirim saat langganan dihapus atau dinonaktifkan.