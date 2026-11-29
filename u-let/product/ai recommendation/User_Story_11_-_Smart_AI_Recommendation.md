# US-11 — Smart AI Recommendation

## 1. Pernyataan User Story (User Story Statement)
> **Sebagai** pengguna U-LET,  
> **Saya ingin** mendapatkan rekomendasi sumber dana terbaik dari AI berdasarkan saldo yang tersedia, biaya transaksi, promo, cashback, dan keuntungan lainnya,  
> **Agar** saya dapat melakukan transaksi QRIS, Transfer, maupun Top Up dengan pilihan sumber dana yang paling optimal, hemat, dan sesuai dengan kebutuhan saya.

**Output:** Sistem menyajikan rekomendasi sumber dana tunggal atau kombinasi multi-wallet terbaik beserta rincian estimasi keuntungan untuk dieksekusi oleh pengguna.

---

## 2. Deskripsi Fitur & Cakupan Transaksi
Smart AI Recommendation merupakan fitur berbasis kecerdasan buatan yang membantu pengguna menentukan sumber dana terbaik sebelum melakukan transaksi melalui U-LET dengan menganalisis aspek ketersediaan saldo, biaya transaksi, promo/cashback, keuntungan, serta kesesuaian transaksi.

### Cakupan Transaksi:
* **A. QRIS:** Memberikan rekomendasi sumber dana atau kombinasi sumber dana terbaik untuk menyelesaikan pembayaran QRIS secara optimal.
* **B. Transfer:** Memberikan rekomendasi sumber dana berdasarkan nominal, biaya administrasi, dan ketentuan transfer dari masing-masing penyedia layanan.
* **C. Top Up:** Memberikan rekomendasi sumber dana terbaik untuk melakukan pengisian saldo ke e-wallet atau rekening tujuan dengan memperhitungkan biaya dan promo yang berlaku.

*Catatan Promo:* Promo yang direkomendasikan berasal dari masing-masing penyedia sumber dana (bank atau e-wallet) dengan mengikuti syarat dan ketentuan kebijakan pihak penyedia, bukan diterbitkan oleh U-LET.

---

## 3. Alur Penggunaan Fitur (Usage Flow)
1. Pengguna memilih salah satu fitur transaksi: QRIS, Transfer, atau Top Up.
2. Pengguna memasukkan informasi transaksi yang diperlukan (seperti nominal pembayaran atau tujuan transaksi).
3. Sistem membaca saldo dan informasi sumber dana dari akun yang telah ditautkan.
4. AI menganalisis sumber dana berdasarkan ketersediaan saldo, biaya transaksi, promo, cashback, dan potensi keuntungan.
5. Sistem menampilkan rekomendasi sumber dana terbaik beserta alasan rekomendasi.
6. Jika transaksi membutuhkan beberapa sumber dana, AI dapat merekomendasikan kombinasi sumber dana melalui fitur Multi-Wallet Transaction.
7. Pengguna dapat memilih rekomendasi AI atau menentukan sumber dana secara manual.
8. Pengguna melakukan konfirmasi transaksi dan autentikasi sesuai ketentuan keamanan U-LET.
9. Sistem memproses transaksi berdasarkan sumber dana yang telah dipilih pengguna.

---

## 4. Ketentuan Sistem & Aturan Bisnis (System Rules)
* **BR-01:** Rekomendasi hanya diberikan berdasarkan akun bank dan e-wallet yang telah berhasil ditautkan serta dapat diakses oleh sistem.
* **BR-02:** Saldo dan informasi promo wajib menggunakan data terbaru yang tersedia dari masing-masing penyedia layanan.
* **BR-03:** AI mempertimbangkan kecukupan saldo, biaya transaksi, dan ketentuan promo sebelum memberikan rekomendasi (satu sumber dana maupun kombinasi multi-wallet).
* **BR-04:** Pengguna tetap memiliki kendali penuh untuk menerima, mengabaikan, atau mengubah rekomendasi AI, dan sistem tidak melakukan transaksi secara otomatis tanpa persetujuan serta konfirmasi pengguna.
* **BR-05:** Apabila tidak terdapat sumber dana yang memenuhi kriteria, sistem menampilkan informasi bahwa rekomendasi terbaik belum tersedia.
* **BR-06:** Apabila informasi promo tidak tersedia atau tidak dapat diverifikasi, sistem tidak boleh menganggap promo tersebut masih berlaku. Realisasi promo atau cashback tetap mengikuti validasi dan ketentuan penyedia sumber dana.

---

## 5. Kriteria Penerimaan (Acceptance Criteria)
* **AC-01:** Sistem dapat mengidentifikasi sumber dana yang telah ditautkan pengguna.
* **AC-02:** Sistem dapat membaca informasi saldo yang tersedia dari sumber dana yang dapat diakses.
* **AC-03:** Sistem dapat menganalisis biaya transaksi dari masing-masing sumber dana.
* **AC-04:** Sistem dapat mengidentifikasi promo dan cashback berdasarkan informasi serta ketentuan penyedia sumber dana.
* **AC-05:** Sistem dapat memberikan rekomendasi berdasarkan nominal dan jenis transaksi.
* **AC-06:** Sistem dapat memberikan rekomendasi untuk transaksi QRIS, Transfer, dan Top Up.
* **AC-07:** Sistem dapat merekomendasikan kombinasi beberapa sumber dana apabila diperlukan.
* **AC-08:** Sistem menampilkan alasan dan estimasi keuntungan dari rekomendasi yang diberikan.
* **AC-09:** Pengguna dapat memilih rekomendasi AI atau menentukan sumber dana secara manual.
* **AC-10:** Sistem hanya memproses transaksi setelah pengguna memberikan konfirmasi.
* **AC-11:** Sistem menampilkan pemberitahuan apabila tidak tersedia rekomendasi yang memenuhi kriteria.
* **AC-12:** Sistem memperhitungkan ketentuan promo dari masing-masing penyedia sumber dana dan tidak menganggap promo U-LET sebagai sumber promo.

---

## 6. Kebutuhan Data (Data Requirements)
* `linked_funding_sources`: Daftar akun bank dan e-wallet yang terhubung.
* `wallet_balances`: Data saldo terkini dari setiap sumber dana.
* `transaction_context`: Jenis transaksi (`QRIS`, `TRANSFER`, `TOP_UP`) dan nominal transaksi.
* `provider_promos`: Metadata promo, diskon, cashback, dan biaya administrasi dari masing-masing penyedia layanan.
* `ai_recommendation_result`: Objek hasil analisis AI yang memuat rekomendasi sumber dana tunggal/kombinasi beserta alasan dan estimasi keuntungan.