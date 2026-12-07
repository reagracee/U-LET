import { prisma } from "./client";

const AUTHORS_SEED = [
  {
    kode_penulis: "admin",
    nama_penulis: "Admin U-LET",
    inisial: "AU",
    label_organisasi: "Tim Editorial U-LET",
  },
  {
    kode_penulis: "developer",
    nama_penulis: "Developer U-LET",
    inisial: "DU",
    label_organisasi: "Tim Editorial U-LET",
  },
  {
    kode_penulis: "staff",
    nama_penulis: "Staff U-LET",
    inisial: "SU",
    label_organisasi: "Tim Editorial U-LET",
  },
] as const;

export const NEWS_ARTICLES_SEED = [
  // 4 Artikel TRENDING_NOW (WF 22 & MU 22)
  {
    kode_artikel: "trend-1",
    penempatan_bagian: "TRENDING_NOW",
    label_kategori: "U-LET_UPDATE",
    nama_kategori_tampil: "U-LET UPDATE",
    jenis_konten: "Berita",
    estimasi_waktu_baca_menit: 4,
    judul_artikel:
      "U-LET hadirkan cara baru menggabungkan buying power dari berbagai e-wallet",
    ringkasan_singkat:
      "Kelola kontribusi beberapa sumber dana dalam satu transaksi dengan pengalaman yang lebih praktis dan transparan.",
    url_gambar_sampul:
      "https://cdn.zona.my.id/2026/03/f92d12bc-file_000000002d10720bb766e816b673a113.png",
    alt_gambar: "Pembayaran digital menggunakan QRIS di kasir kedai kopi",
    kredit_gambar: "Zona Indonesia · ilustrasi pembayaran QRIS",
    tampil_di_dashboard: false,
    urutan_tampil: 1,
    authorCode: "admin",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae lorem at neque posuere facilisis. Suspendisse potenti. Sed varius, lectus at feugiat dapibus, justo justo fermentum sem, in viverra erat libero sed augue.",
      "Praesent euismod, arcu non laoreet aliquet, lectus lacus tincidunt lectus, eget vulputate nibh velit a massa. Mauris vel lectus in nunc blandit feugiat. Donec at velit sed justo aliquet suscipit.",
      "Ut sit amet nibh sed lorem gravida consequat. Curabitur consequat, mi quis blandit porta, justo felis hendrerit nibh, sed malesuada lacus neque id ante. Aenean id erat eget neque fermentum pharetra.",
    ],
  },
  {
    kode_artikel: "trend-2",
    penempatan_bagian: "TRENDING_NOW",
    label_kategori: "FINANCIAL_INSIGHT",
    nama_kategori_tampil: "FINANCIAL INSIGHT",
    jenis_konten: "Berita",
    estimasi_waktu_baca_menit: 5,
    judul_artikel:
      "Cashless bukan berarti kehilangan kendali atas pengeluaran",
    ringkasan_singkat:
      "Kenali kebiasaan transaksi, pahami pola pengeluaran, dan pantau arus uang secara rutin.",
    url_gambar_sampul:
      "https://cdn.prod.website-files.com/6834b6cf5c6e89f9c9f5ad31/696626c6736c201cabd0e4e8_6966134d12e0ddc1252eb92e-1768300663023.jpeg",
    alt_gambar: "Laptop dan ponsel menampilkan ringkasan anggaran keuangan",
    kredit_gambar: "Monefy · ilustrasi budgeting workspace",
    tampil_di_dashboard: false,
    urutan_tampil: 2,
    authorCode: "developer",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla facilisi. Donec posuere, felis vitae commodo bibendum, quam purus consequat lectus, vitae egestas massa leo id ipsum.",
      "Nam sed augue non mi vulputate vestibulum. Aliquam erat volutpat. Integer condimentum, nisl vel sodales laoreet, erat augue suscipit felis, vitae hendrerit dolor arcu sit amet sapien.",
      "Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Sed ullamcorper nibh non turpis laoreet, nec tincidunt massa elementum. Nulla facilisi.",
    ],
  },
  {
    kode_artikel: "trend-3",
    penempatan_bagian: "TRENDING_NOW",
    label_kategori: "SECURITY_NOTES",
    nama_kategori_tampil: "SECURITY NOTES",
    jenis_konten: "Berita",
    estimasi_waktu_baca_menit: 4,
    judul_artikel:
      "Periksa izin akses akun sebelum menautkan layanan keuangan",
    ringkasan_singkat:
      "Langkah sederhana untuk mengenali permintaan akses dan menjaga keamanan akun digital.",
    url_gambar_sampul:
      "https://xn--90aivcdt6dxbc.xn--p1ai/upload/iblock/31d/20zqsj8wabtisvccl3plb42wevdpyqf8/351553.jpg",
    alt_gambar: "Laptop dan ponsel dengan simbol gembok keamanan digital",
    kredit_gambar: "Объясняем.рф · ilustrasi keamanan data digital",
    tampil_di_dashboard: false,
    urutan_tampil: 3,
    authorCode: "admin",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean tincidunt, magna sed feugiat congue, libero neque consectetur nisi, sit amet fermentum orci nisi vitae metus.",
      "Fusce vel ultrices nisl. Cras sed tellus sit amet justo cursus sodales. Quisque luctus, libero id tempus posuere, felis sapien tincidunt ligula, quis imperdiet metus nibh ut odio.",
      "Morbi quis est ac nisi blandit dapibus. Integer eget posuere neque. Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas.",
    ],
  },
  {
    kode_artikel: "trend-4",
    penempatan_bagian: "TRENDING_NOW",
    label_kategori: "SMART_HABIT",
    nama_kategori_tampil: "SMART HABIT",
    jenis_konten: "Berita",
    estimasi_waktu_baca_menit: 3,
    judul_artikel:
      "Langganan digital menumpuk? Saatnya audit pengeluaran rutin",
    ringkasan_singkat:
      "Catat layanan yang digunakan, tanggal perpanjangan, dan total biaya agar tagihan tidak terlewat.",
    url_gambar_sampul:
      "https://www.dineroenimagen.com/media/dinero/images/2026/02/suscripciones-gastos-dinero-2.jpg",
    alt_gambar: "Seseorang memeriksa daftar layanan dan tagihan langganan",
    kredit_gambar: "Dinero en Imagen · ilustrasi evaluasi langganan",
    tampil_di_dashboard: false,
    urutan_tampil: 4,
    authorCode: "staff",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis non lectus ac nisi fermentum consequat. Etiam sed sapien ut purus lacinia tincidunt.",
      "Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vivamus consequat, sem sit amet fermentum tincidunt, justo risus suscipit neque, a tincidunt risus massa a urna.",
      "Donec sed orci quis neque convallis porta. In ac leo eget lectus aliquet suscipit. Etiam luctus velit vel velit varius, a faucibus ipsum scelerisque.",
    ],
  },

  // 3 Artikel Pilihan FEATURED_ARTICLE (WF 22 & MU 22)
  {
    kode_artikel: "learn-1",
    penempatan_bagian: "FEATURED_ARTICLE",
    label_kategori: "FINANCIAL_BASICS",
    nama_kategori_tampil: "FINANCIAL BASICS",
    jenis_konten: "Dasar keuangan",
    estimasi_waktu_baca_menit: 5,
    judul_artikel: "Memahami perbedaan saldo total dan saldo per akun",
    ringkasan_singkat:
      "Ketahui mengapa total likuiditas perlu dilihat bersama rincian saldo di setiap rekening dan e-wallet agar keputusan transaksi tetap terukur.",
    url_gambar_sampul:
      "https://www.phoenix.edu/content/dam/edu/blog/2022/12/Woman-writing-in-notebook-with-coins-and-piggy-bank-next-to-her-704x421.jpg",
    alt_gambar:
      "Buku catatan keuangan dan celengan untuk perencanaan tabungan",
    kredit_gambar: "University of Phoenix · ilustrasi literasi keuangan",
    tampil_di_dashboard: false,
    urutan_tampil: 1,
    authorCode: "developer",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean non turpis et sapien porta sollicitudin. Sed feugiat lorem quis sem volutpat, nec commodo erat consectetur.",
      "Integer semper, nunc ac interdum placerat, libero neque finibus massa, quis consequat est dolor ut risus. Donec tristique quam vitae augue aliquet, vitae ultricies tellus tristique.",
      "Nam ut lectus in erat dignissim vulputate. Nulla in dui a enim dignissim lacinia. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae.",
    ],
  },
  {
    kode_artikel: "learn-2",
    penempatan_bagian: "FEATURED_ARTICLE",
    label_kategori: "SMART_HABIT",
    nama_kategori_tampil: "SMART HABIT",
    jenis_konten: "Tips praktis",
    estimasi_waktu_baca_menit: 4,
    judul_artikel: "Atur sumber dana dengan prioritas dan saldo minimum",
    ringkasan_singkat:
      "Susun pilihan sumber dana berdasarkan kebutuhan, saldo yang tersedia, dan batas minimum transaksi setiap penyedia.",
    url_gambar_sampul: "https://cdn.marblism.com/zNyJHfo6guu.webp",
    alt_gambar:
      "Laptop dan ponsel menampilkan dashboard pengelolaan anggaran",
    kredit_gambar: "Marblism · ilustrasi dashboard budgeting",
    tampil_di_dashboard: false,
    urutan_tampil: 2,
    authorCode: "admin",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas a mi at odio tincidunt ultricies. Sed varius urna ut mi congue, id elementum libero iaculis.",
      "Praesent malesuada lacus id felis dictum, vitae tincidunt neque porttitor. Suspendisse malesuada turpis sit amet augue tincidunt, quis placerat odio pulvinar.",
      "Donec vitae lectus nec neque pellentesque pretium. Curabitur varius magna quis nibh efficitur, sed volutpat velit viverra. Cras ut turpis sed sem ullamcorper malesuada.",
    ],
  },
  {
    kode_artikel: "learn-3",
    penempatan_bagian: "FEATURED_ARTICLE",
    label_kategori: "SUBSCRIPTION",
    nama_kategori_tampil: "SUBSCRIPTION CHECKLIST",
    jenis_konten: "Checklist",
    estimasi_waktu_baca_menit: 3,
    judul_artikel: "Audit langganan digital setiap bulan",
    ringkasan_singkat:
      "Identifikasi layanan yang masih digunakan, tanggal perpanjangan, dan estimasi total tagihan agar tidak ada pembayaran rutin yang terlewat.",
    url_gambar_sampul:
      "https://uploads.cidadedeniteroi.com/2026/03/freepik__mesa-com-vrios-dispositivos-ligados-ao-mesmo-tempo__71663-984x553.jpeg",
    alt_gambar:
      "Beberapa perangkat dengan layanan streaming dan catatan pengeluaran langganan",
    kredit_gambar: "Cidade de Niterói · ilustrasi pengeluaran streaming",
    tampil_di_dashboard: false,
    urutan_tampil: 3,
    authorCode: "staff",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam vitae velit sapien. Vivamus vel turpis sed magna tincidunt varius sit amet at justo.",
      "Donec id arcu in lacus bibendum ultricies. Cras a interdum ligula. Mauris finibus lectus at ligula blandit, nec faucibus ex tincidunt.",
      "Nunc malesuada lacus eget felis facilisis, et tempor dui interdum. Quisque porta, nisl ac volutpat laoreet, erat orci condimentum nunc, vel accumsan turpis arcu vel nulla.",
    ],
  },

  // 3 Artikel Pratinjau Bagian Bawah Dashboard (WF 5 & US-22 AC-01/02)
  {
    kode_artikel: "dash-1",
    penempatan_bagian: "DASHBOARD_PREVIEW",
    label_kategori: "FINANCIAL_INSIGHT",
    nama_kategori_tampil: "U-LET INSIGHT · FEATURED",
    jenis_konten: "Money management",
    estimasi_waktu_baca_menit: 4,
    judul_artikel:
      "Saldo tersebar di banyak aplikasi? Kenali cara melihat likuiditas secara utuh.",
    ringkasan_singkat:
      "Agregasi saldo dari dompet utama dan berbagai e-wallet membantu memetakan kemampuan bayar sebelum bertransaksi.",
    url_gambar_sampul:
      "https://cdn.prod.website-files.com/6834b6cf5c6e89f9c9f5ad31/696626c6736c201cabd0e4e8_6966134d12e0ddc1252eb92e-1768300663023.jpeg",
    alt_gambar: "Ringkasan likuiditas akun dompet digital terpadu",
    kredit_gambar: "U-LET Editorial · ilustrasi agregasi likuiditas",
    tampil_di_dashboard: true,
    urutan_tampil: 1,
    authorCode: "admin",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae lorem at neque posuere facilisis. Suspendisse potenti. Sed varius, lectus at feugiat dapibus, justo justo fermentum sem, in viverra erat libero sed augue.",
      "Praesent euismod, arcu non laoreet aliquet, lectus lacus tincidunt lectus, eget vulputate nibh velit a massa. Mauris vel lectus in nunc blandit feugiat. Donec at velit sed justo aliquet suscipit.",
      "Ut sit amet nibh sed lorem gravida consequat. Curabitur consequat, mi quis blandit porta, justo felis hendrerit nibh, sed malesuada lacus neque id ante. Aenean id erat eget neque fermentum pharetra.",
    ],
  },
  {
    kode_artikel: "dash-2",
    penempatan_bagian: "DASHBOARD_PREVIEW",
    label_kategori: "SMART_HABIT",
    nama_kategori_tampil: "SMART HABIT",
    jenis_konten: "Financial wellness",
    estimasi_waktu_baca_menit: 3,
    judul_artikel: "Merancang anggaran bulanan yang realistis",
    ringkasan_singkat:
      "Pisahkan pos kebutuhan wajib, hiburan, dan tabungan agar alokasi pengeluaran bulanan lebih mudah dikendalikan.",
    url_gambar_sampul: "https://cdn.marblism.com/zNyJHfo6guu.webp",
    alt_gambar: "Perencanaan pos anggaran bulanan di layar laptop",
    kredit_gambar: "U-LET Editorial · ilustrasi smart budgeting",
    tampil_di_dashboard: true,
    urutan_tampil: 2,
    authorCode: "developer",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas a mi at odio tincidunt ultricies. Sed varius urna ut mi congue, id elementum libero iaculis.",
      "Praesent malesuada lacus id felis dictum, vitae tincidunt neque porttitor. Suspendisse malesuada turpis sit amet augue tincidunt, quis placerat odio pulvinar.",
      "Donec vitae lectus nec neque pellentesque pretium. Curabitur varius magna quis nibh efficitur, sed volutpat velit viverra. Cras ut turpis sed sem ullamcorper malesuada.",
    ],
  },
  {
    kode_artikel: "dash-3",
    penempatan_bagian: "DASHBOARD_PREVIEW",
    label_kategori: "FINANCIAL_BASICS",
    nama_kategori_tampil: "CASHLESS LIFE",
    jenis_konten: "Payment tips",
    estimasi_waktu_baca_menit: 2,
    judul_artikel: "Kenali promo sebelum memilih sumber pembayaran",
    ringkasan_singkat:
      "Bandingkan potensi cashback, potongan biaya admin, dan saldo tersedia di tiap sumber dana sebelum konfirmasi bayar.",
    url_gambar_sampul:
      "https://cdn.zona.my.id/2026/03/f92d12bc-file_000000002d10720bb766e816b673a113.png",
    alt_gambar: "Transaksi nontunai memilih promo sumber dana terbaik",
    kredit_gambar: "U-LET Editorial · ilustrasi pembayaran pintar",
    tampil_di_dashboard: true,
    urutan_tampil: 3,
    authorCode: "staff",
    paragraphs: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis non lectus ac nisi fermentum consequat. Etiam sed sapien ut purus lacinia tincidunt.",
      "Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vivamus consequat, sem sit amet fermentum tincidunt, justo risus suscipit neque.",
      "Donec sed orci quis neque convallis porta. In ac leo eget lectus aliquet suscipit. Etiam luctus velit vel velit varius, a faucibus ipsum scelerisque.",
    ],
  },
] as const;

export async function ensureNewsCatalogSeeded() {
  const [authorCount, articleCount] = await Promise.all([
    prisma.articleAuthor.count(),
    prisma.financialArticle.count(),
  ]);

  if (authorCount >= 3 && articleCount >= 10) {
    return;
  }

  const authorMap = new Map<string, string>();
  const authorNameMap = new Map<string, string>();

  for (const a of AUTHORS_SEED) {
    const rec = await prisma.articleAuthor.upsert({
      where: { kode_penulis: a.kode_penulis },
      update: {
        nama_penulis: a.nama_penulis,
        inisial: a.inisial,
        label_organisasi: a.label_organisasi,
      },
      create: {
        kode_penulis: a.kode_penulis,
        nama_penulis: a.nama_penulis,
        inisial: a.inisial,
        label_organisasi: a.label_organisasi,
      },
    });
    authorMap.set(a.kode_penulis, rec.id);
    authorNameMap.set(a.kode_penulis, rec.nama_penulis);
  }

  for (const item of NEWS_ARTICLES_SEED) {
    const authorId = authorMap.get(item.authorCode);
    const authorName = authorNameMap.get(item.authorCode) || "Admin U-LET";
    if (!authorId) continue;

    const fullBody = item.paragraphs.join("\n\n");
    const article = await prisma.financialArticle.upsert({
      where: { kode_artikel: item.kode_artikel },
      update: {
        authorId,
        penempatan_bagian: item.penempatan_bagian,
        label_kategori: item.label_kategori,
        nama_kategori_tampil: item.nama_kategori_tampil,
        jenis_konten: item.jenis_konten,
        estimasi_waktu_baca_menit: item.estimasi_waktu_baca_menit,
        judul_artikel: item.judul_artikel,
        ringkasan_singkat: item.ringkasan_singkat,
        isi_artikel_lengkap: fullBody,
        url_gambar_sampul: item.url_gambar_sampul,
        alt_gambar: item.alt_gambar,
        kredit_gambar: item.kredit_gambar,
        tampil_di_dashboard: item.tampil_di_dashboard,
        urutan_tampil: item.urutan_tampil,
        status_publikasi: "PUBLISHED",
        nama_penulis_cms: authorName,
      },
      create: {
        authorId,
        kode_artikel: item.kode_artikel,
        penempatan_bagian: item.penempatan_bagian,
        label_kategori: item.label_kategori,
        nama_kategori_tampil: item.nama_kategori_tampil,
        jenis_konten: item.jenis_konten,
        estimasi_waktu_baca_menit: item.estimasi_waktu_baca_menit,
        judul_artikel: item.judul_artikel,
        ringkasan_singkat: item.ringkasan_singkat,
        isi_artikel_lengkap: fullBody,
        url_gambar_sampul: item.url_gambar_sampul,
        alt_gambar: item.alt_gambar,
        kredit_gambar: item.kredit_gambar,
        tampil_di_dashboard: item.tampil_di_dashboard,
        urutan_tampil: item.urutan_tampil,
        status_publikasi: "PUBLISHED",
        nama_penulis_cms: authorName,
      },
    });

    for (let idx = 0; idx < item.paragraphs.length; idx++) {
      await prisma.financialArticleParagraph.upsert({
        where: {
          articleId_urutan_paragraf: {
            articleId: article.id,
            urutan_paragraf: idx + 1,
          },
        },
        update: {
          isi_paragraf: item.paragraphs[idx],
        },
        create: {
          articleId: article.id,
          urutan_paragraf: idx + 1,
          isi_paragraf: item.paragraphs[idx],
        },
      });
    }
  }
}

export async function seedNewsData() {
  console.log("Memulai seeding News & Insight (US-22)...");
  await ensureNewsCatalogSeeded();
  console.log("✓ 3 penulis editorial & 10 artikel News & Insight tersimpan.");
}
