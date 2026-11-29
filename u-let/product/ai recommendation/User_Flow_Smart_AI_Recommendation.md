# User Flow: Smart AI Recommendation (US-11)

```mermaid
flowchart TD
    A([Mulai]) --> B[Pengguna memilih salah satu fitur transaksi: QRIS, Transfer, atau Top Up]
    B --> C[Pengguna memasukkan informasi transaksi (Nominal pembayaran & detail tujuan)]
    C --> D[Sistem membaca daftar sumber dana terhubung & saldo terkini (linked_funding_sources & wallet_balances)]
    D --> E[Smart AI menganalisis konteks transaksi, biaya admin, dan metadata promo provider (provider_promos)]

    E --> F{Apakah ada sumber dana / kriteria yang memenuhi?}
    
    F -- Tidak Ada --> G[Tampilkan informasi: 'Rekomendasi terbaik belum tersedia / Saldo tidak mencukupi']
    G --> H[Pengguna memilih tentukan sumber dana secara manual atau batalkan transaksi]
    H --> Z([Selesai / Lanjut Manual])

    F -- Tersedia --> I[AI memproses kalkulasi optimal: Single-Wallet atau Kombinasi Multi-Wallet]
    I --> J[Sistem menyajikan ai_recommendation_result (Rekomendasi terbaik beserta alasan & estimasi keuntungan)]
    J --> K[Pengguna meninjau rekomendasi AI]

    K --> L{Pilihan Pengguna?}
    
    L -- Terima Rekomendasi AI --> M[Sistem menerapkan alokasi sumber dana otomatis sesuai saran AI]
    L -- Beralih ke Manual --> N[Pengguna menentukan porsi sumber dana sendiri secara mandiri]

    M --> O[Sistem menampilkan halaman Konfirmasi Akhir Transaksi]
    N --> O

    O --> P[Pengguna memberikan konfirmasi & autentikasi PIN 6-digit / Biometrik]
    P --> Q[Sistem memproses eksekusi transaksi sesuai sumber dana terpilih]
    Q --> Z
```

**Terhubung ke**
US-11 Smart AI Recommendation. Mengatur alur kecerdasan buatan dalam menganalisis ketersediaan saldo, biaya admin, hingga promo/cashback dari berbagai penyedia layanan eksternal untuk menyarankan sumber dana tunggal maupun kombinasi *multi-wallet* secara optimal pada modul QRIS, Transfer, maupun Top Up.

**Terhubung dengan User Story Lain**
- US-05 QRIS Scanner & Auto-Split: Menerapkan rekomendasi alokasi pintar saat melakukan pembayaran berbasis QRIS.
- US-06 & US-07 Alokasi & Connect E-Wallet: Menyediakan data akun bank/e-wallet terhubung dan preferensi saldo untuk dianalisis oleh AI.
- US-08 Top Up: Memberikan saran metode pengisian saldo terhemat dan menguntungkan.
- US-09 & US-10 Transfer Setup & Execution: Menyumbangkan rekomendasi pembagian *multi-source fund* pada skenario transfer dana.

**Dipakai Role Lain**
- UI/UX Designer: Merancang kartu rekomendasi Smart AI pada layar *checkout* (menampilkan alasan, estimasi keuntungan, dan badge promo), tombol pilihan antara rekomendasi AI atau alokasi manual, serta notifikasi jika rekomendasi tidak tersedia.
- System Analyst: Menetapkan algoritma bobot analisis AI (memperhitungkan saldo, biaya admin, kedaluwarsa promo pihak ketiga), aturan validasi sumber dana terhubung, serta pencegahan otomatisasi transaksi tanpa persetujuan pengguna.
- Vibe Coder/Developer: Mengimplementasikan *AI Recommendation Engine*, fungsi agregasi data promo provider eksternal, manajemen state pilihan pengguna (AI vs Manual), serta integrasi ke modul eksekusi transaksi.
- QA: Menguji keakuratan rekomendasi AI pada berbagai nominal transaksi QRIS/Transfer/Top Up, pengujian skenario *fallback* saat tidak ada rekomendasi, serta memastikan sistem tidak mengeksekusi transaksi secara otomatis tanpa konfirmasi pengguna.