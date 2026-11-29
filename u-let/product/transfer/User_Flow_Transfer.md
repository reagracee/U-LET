# User Flow: Transfer (Setup, AI Allocation & Execution) (US-09)

```mermaid
flowchart TD
    A([Mulai / Dari Beranda Dashboard]) --> B[Pengguna memilih menu Transfer (Kirim Saldo)]
    B --> C[Pengguna memilih Jenis Tujuan Transfer]
    C --> D{Pilih Tujuan?}

    D -- Rekening Bank --> E[Pengguna memilih Bank Tujuan & memasukkan Nomor Rekening]
    D -- E-Wallet Eksternal --> F[Pengguna memilih Provider E-Wallet & memasukkan Nomor Handphone / Akun]
    D -- Sesama U-Let --> G[Pengguna memasukkan Nomor HP / Username U-Let penerima]

    E --> H[Sistem memvalidasi format nomor rekening & memanggil API Inquiry Bank]
    F --> I[Sistem memvalidasi format nomor & memanggil API Inquiry E-Wallet]
    G --> J[Sistem memvalidasi akun U-Let di database internal]

    H --> K{Rekening/Akun Ditemukan & Valid?}
    I --> K
    J --> K

    K -- Tidak Valid / Tidak Ditemukan --> L[Tampilkan pesan error tujuan tidak valid atau tidak aktif]
    L --> C

    K -- Valid --> M[Sistem menampilkan Nama Sah Penerima hasil inquiry (*recipient_name*) beserta kode bank/provider]
    M --> N[Pengguna memasukkan Nominal Transfer (`transfer_nominal`)]
    N --> O[Sistem membaca daftar sumber dana terhubung beserta saldo & biaya admin masing-masing]

    O --> P[Sistem menawarkan Opsi Alokasi Sumber Dana]
    P --> Q{Pilih Mode Alokasi?}

    Q -- Smart AI Auto-Split (Default) --> R[AI menganalisis kombinasi sumber dana terhemat berdasarkan promo, cashback, dan sisa saldo tertinggi]
    R --> S[Sistem menerapkan rekomendasi alokasi secara otomatis (*allocation_breakdown*)]

    Q -- Kustom Manual --> T[Pengguna menentukan porsi pemotongan nominal secara mandiri dari masing-masing dompet]

    S --> U[Sistem menghitung validasi real-time keseimbangan alokasi:]
    T --> U
    U --> V{$\sum \text{Alokasi Wallet} == \text{Transfer Nominal} + \text{Biaya Admin}$?}

    V -- Belum Seimbang (Sisa $\neq 0$) --> W[Tombol Lanjut BERSTATUS DISABLED & tampilkan selisih kekurangan/kelebihan]
    W --> P

    V -- Seimbang Sempurna (Sisa $= 0$) --> X[Tombol Lanjut AKTIF & pengguna menekan tombol Lanjutkan]
    X --> Y[Sistem menampilkan Halaman Ringkasan Transfer Final (Tujuan, Nama Penerima, Nominal, Rincian Multi-Wallet, & Biaya Admin)]

    Y --> Z[Pengguna memeriksa ringkasan & menekan tombol Konfirmasi Pembayaran]
    Z --> AA[Sistem memunculkan pop-up input 6-digit PIN Transaksi U-Let]
    AA --> AB[Pengguna memasukkan 6-digit PIN keamanan]
    AB --> AC{PIN Benar & Akun Aktif?}

    AC -- Salah --> AD[Sistem mencatat percobaan gagal & menampilkan peringatan sisa kesempatan]
    AD --> AA

    AC -- Benar --> AE[Sistem men-generate `transaction_id` unik & `idempotency_key` pencegah duplikasi]
    AE --> AF[Sistem melakukan *pre-check* real-time: verifikasi ulang saldo mutakhir dompet terpilih]
    AF --> AG{Saldo Mencukupi di Semua Wallet Terpilih?}

    AG -- Tidak Cukup --> AH[Batalkan transaksi & tampilkan error saldo berubah / tidak mencukupi]
    AH --> P

    AG -- Cukup --> AI[Sistem mengeksekusi pendebitan multi-wallet secara Atomic (All-or-Nothing via SNAP BI)]
    AI --> AJ{Apakah seluruh wallet berhasil terdebit sempurna?}

    AJ -- Gagal Parsial (Ada wallet yang gagal dipotong) --> AK[Sistem mengeksekusi Atomic Rollback / Reversal 100% untuk mengembalikan dana dompet yang sempat terdebit]
    AK --> AL[Sistem mencatat status transaksi FAILED & menampilkan pemberitahuan kegagalan transaksi]
    AL --> AZ([Selesai])

    AJ -- Semua Wallet Sukses Terdebit --> AM[Sistem meneruskan dana ke rekening / e-wallet tujuan (*Transfer Execution*)]
    AM --> AN{Respons API Tujuan Berhasil?}

    AN -- Timeout / Gangguan Jaringan (Pending) --> AO[Sistem menetapkan status transaksi PENDING & menjalankan penjadwalan pengecekan berkala (Reconciliation Cron)]
    AO --> AP[Tampilkan resi status Pending]
    AP --> AZ

    AN -- Sukses Sempurna (Settled) --> AQ[Sistem mengubah status transaksi menjadi SUCCESS]
    AQ --> AR[Sistem menerbitkan Resi Digital resmi dengan ID unik `ULET-XXXXXX` & tanda aman SNAP SETTLED 🔒]
    AR --> AS[Sistem mengirimkan notifikasi instan (Push Notification / In-App Toast)]
    AS --> AT[Sistem mencatat mutasi ke riwayat transaksi & memperbarui data Smart Budgeting]
    AT --> AZ([Selesai])
```

---

## 5. Rincian Teknis & Aturan Integrasi Pendukung

### A. Mekanisme Eksekusi Atomik (*Atomic Multi-Source Debit*)
Karena U-Let mendukung penggunaan banyak dompet digital sekaligus dalam satu kali transaksi transfer (*Multi-Wallet Split*), modul transfer menerapkan standar arsitektur **All-or-Nothing**:
1. **Pre-Lock & Idempotency:** Sebelum API pendebitan dipanggil, sistem mengirimkan `idempotency_key` unik untuk memastikan jika terjadi jaringan terputus di tengah jalan, server tidak akan memproses instruksi transfer dua kali (*double-spending protection*).
2. **Sequential/Parallel Multi-Wallet Debit:** Sistem mendebit dompet A, dompet B, dan dompet C secara terkoordinasi.
3. **Rollback Otomatis:** Apabila dompet A dan B berhasil terpotong namun dompet C gagal (misal karena gangguan server provider C atau limit terlampaui), mesin transaksi seketika memicu perintah *reverse/refund* ke dompet A dan B sehingga saldo pengguna kembali utuh 100% tanpa ada sisa saldo yang tersangkut di sistem perantara.

### B. Validasi Keseimbangan Real-Time
Rumus validasi matematis yang wajib dipenuhi sebelum tombol konfirmasi aktif adalah:
$$\sum_{i=1}^{n} \text{Allocation}_i = \text{Transfer Nominal} + \text{Admin Fee}$$
Dimana $n$ adalah jumlah sumber dompet digital yang dipilih oleh pengguna (baik via Smart AI maupun Kustom Manual).

---

**Terhubung ke**
US-09 Transfer (Setup, AI Allocation & Execution). Mengatur alur pengiriman dana secara menyeluruh mulai dari pencarian tujuan (Bank, E-Wallet, Sesama U-Let), proses *inquiry* nama sah penerima, kalkulasi alokasi cerdas Smart AI vs kustom manual, validasi keseimbangan real-time, otorisasi PIN 6-digit, perlindungan duplikasi via *idempotency key*, eksekusi pendebitan *atomic all-or-nothing*, hingga penerbitan resi digital berstatus `SUCCESS`, `PENDING`, atau `FAILED` dengan mekanisme *rollback* otomatis.

**Terhubung dengan User Story Lain**
- US-05 Beranda Dashboard: Menyediakan pintu akses awal menuju menu kirim/transfer.
- US-05 QRIS Scanner & US-11 Smart AI Recommendation: Membagikan algoritma optimasi alokasi multi-wallet serupa untuk eksekusi pendanaan terbaik.
- US-12 Smart Budgeting: Berintegrasi langsung untuk mengurangi sisa anggaran kategori terkait begitu transfer dinyatakan berhasil (*SUCCESS*).
- US-13 Account Activity & Transaction Notifications: Mengirimkan struk resi digital dan peringatan mutasi rekening kepada pengirim maupun penerima.

**Dipakai Role Lain**
- UI/UX Designer: Merancang antarmuka pemilihan jenis transfer, formulir input nomor rekening dengan animasi *inquiry* nama, komponen pembagian slider alokasi Smart AI vs kustom, layar validasi real-time selisih alokasi, pop-up PIN 6-digit, serta resi digital multi-wallet.
- System Analyst: Menetapkan spesifikasi API *inquiry* antar-bank/e-wallet, aturan protokol *Idempotency Key*, perancangan logika *state machine* transaksi (*Success, Pending, Failed, Rolled-back*), serta formula validasi $\sum \text{Alokasi}$.
- Vibe Coder/Developer: Mengimplementasikan logika pemrosesan multi-threading untuk pendebitan *atomic*, penanganan timeout jaringan dengan *cron reconciliation*, enkripsi PIN, serta integrasi gateway transfer pihak ketiga.
- QA: Menguji skenario transfer sukses ke berbagai bank/e-wallet, pengujian alokasi Smart AI vs manual, pengujian tombol *disabled/enabled* saat selisih $\neq 0$, serta skenario simulasi kegagalan parsial untuk memvalidasi keberhasilan *atomic rollback* 100%.