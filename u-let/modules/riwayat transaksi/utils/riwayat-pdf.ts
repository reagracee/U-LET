import { RiwayatFilterState, UnifiedMutationItem } from "../types";

export const MONTH_NAMES_FULL = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const MONTHS_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 2,
});

export function getDatePartsInJakarta(value: string | Date): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} | null {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const pick = (type: string) =>
    parts.find((part) => part.type === type)?.value || "";

  return {
    year: Number(pick("year")),
    month: Number(pick("month")),
    day: Number(pick("day")),
    hour: Number(pick("hour")),
    minute: Number(pick("minute")),
  };
}

export function dateKeyInJakarta(value: string | Date): string {
  const p = getDatePartsInJakarta(value);
  if (!p) return "";
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function formatCardDateParts(value: string | Date): {
  day: string;
  monthYear: string;
  time: string;
} {
  const p = getDatePartsInJakarta(value);
  if (!p) {
    return { day: "—", monthYear: "—", time: "—" };
  }
  const monthFull = MONTH_NAMES_FULL[p.month - 1] || "";
  return {
    day: String(p.day).padStart(2, "0"),
    monthYear: `${monthFull} ${p.year}`,
    time: `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")} WIB`,
  };
}

export function formatMutationAmount(
  amount: number,
  direction: "debit" | "credit"
): string {
  const clean = Number(amount) || 0;
  if (clean <= 0) return "—";
  const sign = direction === "credit" ? "+" : "−";
  return `${sign}Rp ${currencyFormatter.format(clean)}`;
}

export function formatRupiahPlain(amount: number): string {
  return `Rp ${currencyFormatter.format(Math.max(0, Number(amount) || 0))}`;
}

export function formatIsoToDdMmYyyy(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "";
  return `${String(d).padStart(2, "0")}-${String(m).padStart(2, "0")}-${y}`;
}

export function getActiveFilterParts(filters: RiwayatFilterState): string[] {
  const parts: string[] = [];
  const period = filters.period;
  if (period?.type === "date") {
    parts.push(`Tanggal · ${formatIsoToDdMmYyyy(period.value)}`);
  } else if (period?.type === "month") {
    parts.push(
      `Bulan · ${MONTH_NAMES_FULL[period.month - 1] || ""} ${period.year}`
    );
  } else if (period?.type === "year") {
    parts.push(`Tahun · ${period.value}`);
  } else if (period?.type === "range") {
    parts.push(
      `Rentang · ${formatIsoToDdMmYyyy(period.from)} s/d ${formatIsoToDdMmYyyy(period.to)}`
    );
  }
  if (filters.category) {
    parts.push(`Kategori · ${filters.category}`);
  }
  return parts;
}

export function getFilterDescription(filters: RiwayatFilterState): string {
  return getActiveFilterParts(filters).join(" · ");
}

export function getExportPdfFilename(filters: RiwayatFilterState): string {
  const segments: string[] = [];
  const period = filters.period;
  if (period?.type === "date") {
    segments.push(formatIsoToDdMmYyyy(period.value));
  } else if (period?.type === "month") {
    segments.push(`${MONTH_NAMES_FULL[period.month - 1] || ""} ${period.year}`);
  } else if (period?.type === "year") {
    segments.push(String(period.value));
  } else if (period?.type === "range") {
    segments.push(
      `${formatIsoToDdMmYyyy(period.from)}-${formatIsoToDdMmYyyy(period.to)}`
    );
  }
  if (filters.category) {
    segments.push(filters.category);
  }
  const suffix = segments.length
    ? `_${segments.join("_")}`
    : "_Semua Transaksi";
  const safe = suffix
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
  return `U-LET_Riwayat_Transaksi${safe}.pdf`;
}

// ==========================================
// Landscape %PDF-1.4 Builder (WF 21 / MU 21)
// ==========================================
const PDF_W = 842; // A4 Landscape width
const PDF_H = 595; // A4 Landscape height
const PDF_MARGIN = 32;

function pdfAscii(value: string): string {
  return String(value ?? "")
    .replace(/[–—−]/g, "-")
    .replace(/[•·]/g, "|")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, "...")
    .replace(/[^\x20-\x7E]/g, "-");
}

function pdfEscape(value: string): string {
  return pdfAscii(value)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function pdfNum(value: number): string {
  return Number(value).toFixed(2).replace(/\.00$/, "");
}

function pdfText(
  x: number,
  y: number,
  text: string,
  size = 8,
  font: "F1" | "F2" = "F1",
  color: [number, number, number] = [0.13, 0.27, 0.27]
): string {
  return `BT /${font} ${pdfNum(size)} Tf ${color.map(pdfNum).join(" ")} rg 1 0 0 1 ${pdfNum(x)} ${pdfNum(y)} Tm (${pdfEscape(text)}) Tj ET\n`;
}

function pdfRect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: [number, number, number] | null,
  stroke: [number, number, number] | null = null,
  lineWidth = 0.5
): string {
  let out = "q\n";
  if (fill) out += `${fill.map(pdfNum).join(" ")} rg\n`;
  if (stroke)
    out += `${stroke.map(pdfNum).join(" ")} RG ${pdfNum(lineWidth)} w\n`;
  out += `${pdfNum(x)} ${pdfNum(y)} ${pdfNum(w)} ${pdfNum(h)} re ${
    fill && stroke ? "B" : fill ? "f" : "S"
  }\nQ\n`;
  return out;
}

function pdfLine(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: [number, number, number] = [0.86, 0.91, 0.86],
  width = 0.5
): string {
  return `q ${color.map(pdfNum).join(" ")} RG ${pdfNum(width)} w ${pdfNum(x1)} ${pdfNum(y1)} m ${pdfNum(x2)} ${pdfNum(y2)} l S Q\n`;
}

function pdfWrap(value: string, maxChars: number): string[] {
  const words = pdfAscii(value).split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (!word) continue;
    if (word.length > maxChars) {
      if (line) {
        lines.push(line);
        line = "";
      }
      for (let i = 0; i < word.length; i += maxChars) {
        lines.push(word.slice(i, i + maxChars));
      }
      continue;
    }
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : ["-"];
}

function formatPdfTimestamp(value: string): string {
  const p = getDatePartsInJakarta(value);
  if (!p) return "-";
  return `${String(p.day).padStart(2, "0")}-${String(p.month).padStart(2, "0")}-${p.year} ${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

function formatRupiahPdfCell(value: number): string {
  return Number(value) > 0
    ? `Rp ${currencyFormatter.format(Number(value))}`
    : "-";
}

function formatRupiahPdfTotal(value: number): string {
  return `Rp ${currencyFormatter.format(Math.max(0, Number(value) || 0))}`;
}

export function buildHistoryPdfBytes(
  items: UnifiedMutationItem[],
  filters: RiwayatFilterState
): Uint8Array {
  const pages: string[] = [];
  let pageCommands = "";
  let y = 0;
  let rowIndex = 0;

  const tableX = PDF_MARGIN;
  const widths = [76, 190, 96, 120, 88, 88, 120];
  const headers = [
    "Tanggal & Waktu",
    "Judul Transaksi",
    "Jenis Transaksi",
    "Kategori",
    "Debit",
    "Kredit",
    "Sumber Dana",
  ];
  const tableWidth = widths.reduce((a, b) => a + b, 0);

  const debitTotal = items.reduce(
    (sum, item) => sum + (Number(item.debit) || 0),
    0
  );
  const creditTotal = items.reduce(
    (sum, item) => sum + (Number(item.credit) || 0),
    0
  );
  const filterLabel = getFilterDescription(filters) || "Semua transaksi";
  const createdDateStr = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());

  const drawTableHeader = () => {
    const top = 455;
    let x = tableX;
    pageCommands += pdfRect(
      tableX,
      top - 27,
      tableWidth,
      27,
      [0.02, 0.51, 0.22]
    );
    headers.forEach((header, idx) => {
      pageCommands += pdfText(x + 7, top - 17, header, 7.3, "F2", [1, 1, 1]);
      x += widths[idx];
    });
    pageCommands += pdfLine(
      tableX,
      top - 27,
      tableX + tableWidth,
      top - 27,
      [0.02, 0.42, 0.18],
      0.65
    );
    y = top - 27;
  };

  const startPage = () => {
    pageCommands = "";
    pageCommands += pdfRect(0, PDF_H - 80, PDF_W, 80, [0.02, 0.42, 0.2]);
    pageCommands += pdfText(PDF_MARGIN, PDF_H - 27, "U-LET", 11, "F2", [1, 1, 1]);
    pageCommands += pdfText(
      PDF_MARGIN,
      PDF_H - 51,
      "RIWAYAT TRANSAKSI",
      19,
      "F2",
      [1, 1, 1]
    );
    pageCommands += pdfText(
      PDF_MARGIN + 258,
      PDF_H - 49,
      "LAPORAN MUTASI GABUNGAN",
      8,
      "F1",
      [0.88, 1, 0.89]
    );
    pageCommands += pdfText(
      PDF_MARGIN,
      PDF_H - 97,
      `Filter: ${filterLabel}`,
      8,
      "F2",
      [0.08, 0.25, 0.22]
    );
    pageCommands += pdfText(
      PDF_MARGIN,
      PDF_H - 113,
      `Total record: ${items.length}  |  Total Debit: ${formatRupiahPdfTotal(
        debitTotal
      )}  |  Total Kredit: ${formatRupiahPdfTotal(creditTotal)}`,
      7.5,
      "F1",
      [0.3, 0.4, 0.37]
    );
    pageCommands += pdfText(
      PDF_W - PDF_MARGIN - 150,
      PDF_H - 27,
      `Dibuat: ${createdDateStr}`,
      7,
      "F1",
      [0.88, 1, 0.89]
    );
    drawTableHeader();
  };

  const flushPage = (pageNumber: number) => {
    pageCommands += pdfLine(
      PDF_MARGIN,
      35,
      PDF_W - PDF_MARGIN,
      35,
      [0.84, 0.9, 0.84],
      0.6
    );
    pageCommands += pdfText(
      PDF_MARGIN,
      21,
      "U-LET | Dokumen riwayat transaksi ilustratif",
      7,
      "F1",
      [0.42, 0.52, 0.48]
    );
    pageCommands += pdfText(
      PDF_W - PDF_MARGIN - 62,
      21,
      `Halaman ${pageNumber}`,
      7,
      "F2",
      [0.25, 0.39, 0.33]
    );
    pages.push(pageCommands);
  };

  startPage();

  if (items.length === 0) {
    pageCommands += pdfRect(
      tableX,
      y - 64,
      tableWidth,
      64,
      [0.97, 0.985, 0.965],
      [0.87, 0.92, 0.86],
      0.6
    );
    pageCommands += pdfText(
      tableX + 18,
      y - 35,
      "Tidak ada transaksi yang sesuai dengan filter aktif.",
      10,
      "F2",
      [0.24, 0.39, 0.31]
    );
  } else {
    items.forEach((item) => {
      const values = [
        formatPdfTimestamp(item.date),
        item.title,
        item.type,
        item.category,
        formatRupiahPdfCell(item.debit),
        formatRupiahPdfCell(item.credit),
        item.sources.join(", "),
      ];
      const fontSize = 7.2;
      const lineLimits = widths.map((w) =>
        Math.max(8, Math.floor((w - 12) / (fontSize * 0.52)))
      );
      const lines = values.map((val, idx) => pdfWrap(val, lineLimits[idx]));
      const lineCount = Math.max(...lines.map((l) => l.length));
      const rowHeight = Math.max(28, Math.min(54, lineCount * 9 + 12));

      if (y - rowHeight < 48) {
        flushPage(pages.length + 1);
        startPage();
      }

      if (rowIndex % 2 === 1) {
        pageCommands += pdfRect(
          tableX,
          y - rowHeight,
          tableWidth,
          rowHeight,
          [0.955, 0.977, 0.947]
        );
      }
      pageCommands += pdfLine(
        tableX,
        y - rowHeight,
        tableX + tableWidth,
        y - rowHeight,
        [0.87, 0.91, 0.86],
        0.45
      );

      let x = tableX;
      lines.forEach((cellLines, idx) => {
        cellLines.slice(0, 4).forEach((line, lineIdx) => {
          const textY = y - 13 - lineIdx * 9;
          if (idx === 4 || idx === 5) {
            pageCommands += pdfText(
              x +
                widths[idx] -
                6 -
                Math.min(line.length * fontSize * 0.48, widths[idx] - 12),
              textY,
              line,
              fontSize,
              "F2",
              idx === 4 ? [0.62, 0.31, 0.27] : [0.08, 0.48, 0.27]
            );
          } else {
            pageCommands += pdfText(
              x + 6,
              textY,
              line,
              fontSize,
              idx === 1 ? "F2" : "F1",
              [0.16, 0.3, 0.29]
            );
          }
        });
        x += widths[idx];
      });

      x = tableX;
      for (let i = 0; i < widths.length - 1; i++) {
        x += widths[i];
        pageCommands += pdfLine(
          x,
          y,
          x,
          y - rowHeight,
          [0.91, 0.94, 0.9],
          0.35
        );
      }

      y -= rowHeight;
      rowIndex++;
    });
  }

  flushPage(pages.length + 1);

  const encoder = new TextEncoder();
  const objects: string[] = [];
  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  const pageRefs = pages.map((_, i) => `${5 + i * 2} 0 R`).join(" ");
  objects.push(
    `<< /Type /Pages /Kids [${pageRefs}] /Count ${pages.length} >>`
  );
  objects.push(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
  );
  objects.push(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"
  );

  pages.forEach((content) => {
    const contentNo = objects.length + 2;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_W} ${PDF_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNo} 0 R >>`
    );
    objects.push(
      `<< /Length ${encoder.encode(content).length} >>\nstream\n${content}endstream`
    );
  });

  let pdf = "%PDF-1.4\n% ULET PDF\n";
  const offsets: number[] = [0];
  objects.forEach((obj, idx) => {
    offsets.push(encoder.encode(pdf).length);
    pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return encoder.encode(pdf);
}

export function triggerHistoryPdfDownload(
  items: UnifiedMutationItem[],
  filters: RiwayatFilterState
): string {
  const bytes = buildHistoryPdfBytes(items, filters);
  const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const filename = getExportPdfFilename(filters);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 8000);
  return filename;
}
