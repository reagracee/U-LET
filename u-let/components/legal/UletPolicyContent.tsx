"use client";

import React from "react";

export type PolicyDocumentType = "terms" | "privacy";

interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  subsections?: Array<{
    subtitle: string;
    paragraphs?: string[];
    bullets?: string[];
  }>;
  afterParagraphs?: string[];
}

export const PRIVACY_POLICY_META = {
  title: "KEBIJAKAN PRIVASI U-LET",
  updatedAt: "Terakhir diperbarui: Desember 2026",
};

export const TERMS_CONDITIONS_META = {
  title: "SYARAT DAN KETENTUAN PENGGUNAAN U-LET",
  updatedAt: "Terakhir diperbarui: Desember 2026",
};

export const PRIVACY_POLICY_SECTIONS: LegalSection[] = [
  {
    title: "1. Pendahuluan",
    paragraphs: [
      "U-LET merupakan platform pengelolaan keuangan digital yang membantu pengguna menghubungkan akun keuangan, memantau transaksi, mengatur anggaran, serta memperoleh informasi keuangan melalui fitur yang tersedia.",
      "Kebijakan Privasi ini menjelaskan bagaimana U-LET mengumpulkan, menggunakan, menyimpan, dan melindungi informasi pribadi pengguna ketika menggunakan layanan U-LET.",
      "Dengan menggunakan U-LET, pengguna dianggap telah membaca dan memahami kebijakan privasi ini.",
    ],
  },
  {
    title: "2. Informasi yang Dikumpulkan",
    paragraphs: ["U-LET dapat mengumpulkan beberapa jenis informasi berikut:"],
    subsections: [
      {
        subtitle: "Informasi Identitas Pengguna",
        bullets: [
          "Nama lengkap.",
          "Alamat email.",
          "Nomor telepon.",
          "Informasi identitas yang diperlukan untuk proses verifikasi akun.",
        ],
      },
      {
        subtitle: "Informasi Keuangan",
        bullets: [
          "Informasi akun keuangan yang dihubungkan pengguna.",
          "Riwayat transaksi yang diakses melalui integrasi akun.",
          "Informasi pemasukan dan pengeluaran.",
          "Data anggaran dan kategori pengeluaran.",
        ],
      },
      {
        subtitle: "Informasi Aktivitas Penggunaan",
        bullets: [
          "Riwayat aktivitas pengguna di dalam aplikasi.",
          "Preferensi pengaturan akun.",
          "Informasi penggunaan fitur U-LET.",
        ],
      },
    ],
  },
  {
    title: "3. Tujuan Penggunaan Informasi",
    paragraphs: ["Informasi yang dikumpulkan digunakan untuk:"],
    bullets: [
      "Membuat dan mengelola akun pengguna.",
      "Melakukan verifikasi identitas pengguna.",
      "Menghubungkan akun keuangan yang didukung.",
      "Menampilkan riwayat transaksi dan ringkasan keuangan.",
      "Membantu pengguna mengelola anggaran melalui fitur Smart Budgeting.",
      "Memberikan notifikasi melalui fitur Subscription Reminder.",
      "Menyampaikan informasi dan pembaruan layanan.",
      "Meningkatkan keamanan serta kualitas layanan U-LET.",
    ],
  },
  {
    title: "4. Pengelolaan dan Perlindungan Data",
    paragraphs: [
      "U-LET berupaya menjaga keamanan informasi pengguna dengan menerapkan langkah-langkah perlindungan data untuk mencegah akses, perubahan, pengungkapan, maupun penggunaan informasi tanpa izin.",
      "Pengguna juga bertanggung jawab menjaga kerahasiaan informasi login dan tidak membagikan akses akun kepada pihak lain.",
    ],
  },
  {
    title: "5. Pembagian Informasi kepada Pihak Ketiga",
    paragraphs: [
      "U-LET tidak bermaksud menjual informasi pribadi pengguna kepada pihak lain.",
      "Informasi dapat diproses atau dibagikan kepada penyedia layanan yang mendukung operasional U-LET apabila diperlukan untuk menjalankan fitur aplikasi, memenuhi kewajiban hukum, atau melindungi keamanan pengguna.",
    ],
  },
  {
    title: "6. Penyimpanan dan Penghapusan Data",
    paragraphs: [
      "Informasi pengguna disimpan selama diperlukan untuk menyediakan layanan U-LET dan memenuhi kewajiban yang berlaku.",
      "Pengguna dapat mengajukan permintaan perubahan atau penghapusan informasi pribadi melalui saluran bantuan resmi U-LET, dengan tetap memperhatikan kewajiban penyimpanan data yang berlaku.",
    ],
  },
  {
    title: "7. Hak Pengguna",
    paragraphs: ["Pengguna memiliki hak untuk:"],
    bullets: [
      "Mengetahui informasi pribadi yang dikumpulkan U-LET.",
      "Meminta perbaikan informasi yang tidak akurat.",
      "Meminta penghapusan informasi pribadi sesuai ketentuan.",
      "Menarik persetujuan pemrosesan data apabila berlaku.",
      "Mengajukan pertanyaan atau keluhan terkait pengelolaan data pribadi.",
    ],
  },
  {
    title: "8. Perubahan Kebijakan Privasi",
    paragraphs: [
      "U-LET dapat memperbarui Kebijakan Privasi apabila terdapat perubahan fitur, layanan, maupun ketentuan yang berlaku.",
      "Setiap perubahan akan diinformasikan melalui aplikasi atau saluran komunikasi resmi U-LET.",
    ],
  },
  {
    title: "9. Kontak",
    paragraphs: [
      "Apabila pengguna memiliki pertanyaan atau keluhan mengenai Kebijakan Privasi, pengguna dapat menghubungi pengelola U-LET melalui layanan Pusat Bantuan yang tersedia di aplikasi.",
    ],
  },
];

export const TERMS_CONDITIONS_SECTIONS: LegalSection[] = [
  {
    title: "1. Pendahuluan",
    paragraphs: [
      "Syarat dan Ketentuan ini mengatur penggunaan aplikasi U-LET sebagai platform pengelolaan keuangan digital.",
      "Dengan melakukan registrasi, mengakses, atau menggunakan layanan U-LET, pengguna dianggap telah membaca, memahami, dan menyetujui seluruh ketentuan yang tercantum dalam dokumen ini.",
    ],
  },
  {
    title: "2. Ketentuan Pendaftaran Akun",
    paragraphs: ["Untuk menggunakan layanan U-LET, pengguna harus:"],
    bullets: [
      "Mengisi informasi pendaftaran sesuai dengan data yang benar.",
      "Menggunakan alamat email dan nomor telepon yang aktif.",
      "Melakukan verifikasi akun sesuai prosedur yang tersedia.",
      "Menjaga kerahasiaan informasi login.",
      "Tidak menggunakan identitas atau informasi milik orang lain tanpa izin.",
    ],
    afterParagraphs: [
      "Pengguna bertanggung jawab atas seluruh aktivitas yang dilakukan melalui akun pribadinya.",
    ],
  },
  {
    title: "3. Penggunaan Layanan U-LET",
    paragraphs: [
      "U-LET menyediakan beberapa fitur yang dapat digunakan oleh pengguna, antara lain:",
    ],
    subsections: [
      {
        subtitle: "Dashboard",
        paragraphs: [
          "Menampilkan ringkasan informasi keuangan pengguna, termasuk informasi saldo dan aktivitas keuangan yang tersedia.",
        ],
      },
      {
        subtitle: "Akun Tertaut",
        paragraphs: [
          "Memungkinkan pengguna menghubungkan akun keuangan yang didukung untuk membantu proses pemantauan informasi transaksi.",
        ],
      },
      {
        subtitle: "Smart Budgeting",
        paragraphs: [
          "Membantu pengguna mengatur anggaran berdasarkan informasi pemasukan dan pengeluaran.",
        ],
      },
      {
        subtitle: "Riwayat Transaksi",
        paragraphs: [
          "Menampilkan catatan transaksi yang tersedia pada akun pengguna.",
        ],
      },
      {
        subtitle: "Subscription Reminder",
        paragraphs: [
          "Membantu pengguna mengingat jadwal pembayaran layanan berlangganan.",
        ],
      },
      {
        subtitle: "News & Insight",
        paragraphs: [
          "Menyediakan informasi dan wawasan yang berkaitan dengan pengelolaan keuangan.",
        ],
      },
      {
        subtitle: "FAQ dan Pusat Bantuan",
        paragraphs: [
          "Menyediakan informasi serta bantuan bagi pengguna yang mengalami kendala dalam menggunakan aplikasi.",
        ],
      },
    ],
  },
  {
    title: "4. Kewajiban Pengguna",
    paragraphs: ["Pengguna wajib:"],
    bullets: [
      "Menggunakan U-LET sesuai dengan tujuan dan fungsi layanan.",
      "Memberikan informasi yang benar dan dapat dipertanggungjawabkan.",
      "Menjaga keamanan akun pribadi.",
      "Tidak melakukan tindakan yang dapat mengganggu sistem aplikasi.",
      "Tidak menggunakan aplikasi untuk aktivitas yang melanggar hukum.",
      "Tidak mencoba mengakses akun atau informasi milik pengguna lain tanpa izin.",
    ],
  },
  {
    title: "5. Larangan Penggunaan",
    paragraphs: ["Pengguna dilarang:"],
    bullets: [
      "Memalsukan informasi identitas atau data pendaftaran.",
      "Menggunakan akun untuk tindakan penipuan.",
      "Mengakses sistem U-LET secara tidak sah.",
      "Merusak, mengubah, atau mengganggu fungsi aplikasi.",
      "Menyebarkan konten yang melanggar hukum melalui layanan U-LET.",
    ],
  },
  {
    title: "6. Ketentuan Akun Tertaut dan Informasi Keuangan",
    paragraphs: [
      "Pengguna bertanggung jawab atas akun keuangan yang dihubungkan dengan U-LET.",
      "Informasi transaksi yang ditampilkan bergantung pada ketersediaan dan keakuratan data dari sumber yang terintegrasi.",
      "Pengguna perlu memastikan bahwa akun yang dihubungkan merupakan akun yang sah dan berada dalam kewenangannya.",
      "U-LET tidak menjamin bahwa seluruh informasi transaksi selalu diperbarui secara langsung apabila terdapat gangguan pada layanan pihak ketiga atau koneksi sistem.",
    ],
  },
  {
    title: "7. Batasan Tanggung Jawab",
    paragraphs: [
      "U-LET merupakan sarana untuk membantu pengguna memantau dan mengelola informasi keuangan.",
      "Informasi yang ditampilkan tidak dimaksudkan sebagai jaminan hasil keuangan maupun rekomendasi investasi.",
      "Pengguna tetap bertanggung jawab atas keputusan keuangan yang dibuat berdasarkan informasi dari aplikasi.",
      "U-LET tidak bertanggung jawab atas gangguan yang disebabkan oleh faktor di luar kendali sistem, termasuk gangguan jaringan, layanan pihak ketiga, atau kesalahan informasi yang berasal dari sumber eksternal.",
    ],
  },
  {
    title: "8. Keamanan dan Privasi",
    paragraphs: [
      "Penggunaan U-LET tunduk pada Kebijakan Privasi yang menjelaskan pengumpulan, penggunaan, penyimpanan, dan perlindungan informasi pribadi pengguna.",
      "Pengguna disarankan membaca Kebijakan Privasi sebelum menggunakan layanan U-LET.",
    ],
  },
  {
    title: "9. Penghentian Penggunaan Akun",
    paragraphs: [
      "Pengguna dapat mengajukan penghentian penggunaan akun sesuai prosedur yang disediakan U-LET.",
      "U-LET dapat membatasi atau menghentikan akses akun apabila ditemukan aktivitas yang melanggar Syarat dan Ketentuan atau berpotensi mengganggu keamanan layanan.",
    ],
  },
  {
    title: "10. Perubahan Syarat dan Ketentuan",
    paragraphs: [
      "U-LET dapat mengubah Syarat dan Ketentuan apabila terdapat penyesuaian layanan, penambahan fitur, atau perubahan ketentuan yang berlaku.",
      "Pengguna akan memperoleh informasi mengenai perubahan melalui aplikasi atau saluran komunikasi resmi U-LET.",
    ],
  },
  {
    title: "11. Persetujuan Pengguna",
    paragraphs: ["Dengan menggunakan layanan U-LET, pengguna menyatakan bahwa:"],
    bullets: [
      "Telah membaca dan memahami Syarat dan Ketentuan.",
      "Bersedia mematuhi seluruh ketentuan penggunaan aplikasi.",
      "Bertanggung jawab atas penggunaan akun pribadi.",
      "Memahami fungsi dan batasan layanan yang disediakan U-LET.",
    ],
  },
];

interface UletPolicyContentProps {
  policyType: PolicyDocumentType;
}

export const UletPolicyContent: React.FC<UletPolicyContentProps> = ({
  policyType,
}) => {
  const isTerms = policyType === "terms";
  const meta = isTerms ? TERMS_CONDITIONS_META : PRIVACY_POLICY_META;
  const sections = isTerms ? TERMS_CONDITIONS_SECTIONS : PRIVACY_POLICY_SECTIONS;

  return (
    <div className="space-y-4 text-[13px] leading-relaxed text-[#476165] font-sans">
      <div className="pb-2.5 border-b border-[#e8f0e9]">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#009339]">
          {meta.title}
        </p>
        <p className="text-[12px] font-bold text-[#022f3a] mt-0.5">
          {meta.updatedAt}
        </p>
      </div>

      {sections.map((section) => (
        <section key={section.title} className="space-y-1.5">
          <h3 className="font-heading text-[14px] font-extrabold text-[#022f3a]">
            {section.title}
          </h3>

          {section.paragraphs?.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}

          {section.bullets && (
            <ul className="list-disc pl-5 space-y-1">
              {section.bullets.map((bullet, idx) => (
                <li key={idx}>{bullet}</li>
              ))}
            </ul>
          )}

          {section.subsections?.map((sub) => (
            <div key={sub.subtitle} className="pt-1 pl-2 border-l-2 border-[#dce8de] space-y-1">
              <h4 className="font-heading text-[13px] font-bold text-[#022f3a]">
                {sub.subtitle}
              </h4>
              {sub.paragraphs?.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
              {sub.bullets && (
                <ul className="list-disc pl-5 space-y-0.5">
                  {sub.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {section.afterParagraphs?.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </section>
      ))}
    </div>
  );
};
