import { KycOcrData } from "../types";

export interface KtpOcrExtractionResult {
  ocrData: KycOcrData;
  rawText: string;
  detectedFields: number;
}

const DEFAULT_EMPTY_KTP: KycOcrData = {
  nik: "",
  nama: "",
  tempatLahir: "",
  tanggalLahir: "",
  jenisKelamin: "",
  alamat: "",
  rtRw: "",
  kelDesa: "",
  kecamatan: "",
  agama: "",
  statusPerkawinan: "",
  pekerjaan: "",
  kewarganegaraan: "WNI",
  berlakuHingga: "SEUMUR HIDUP",
};

function fixDigitConfusions(input: string): string {
  return input
    .toUpperCase()
    .replace(/[OQDU]/g, "0")
    .replace(/[IL|!]/g, "1")
    .replace(/Z/g, "2")
    .replace(/S/g, "5")
    .replace(/G/g, "6")
    .replace(/B/g, "8");
}

function cleanLabelValue(raw: string): string {
  return raw
    .replace(/^[\s:;.\-=—]+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractValueAfterKeyword(
  lines: string[],
  pattern: RegExp
): string {
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(pattern);
    if (!match) continue;
    const after = cleanLabelValue(line.slice((match.index || 0) + match[0].length));
    if (after.length >= 2) {
      return after;
    }
    if (i + 1 < lines.length) {
      const next = cleanLabelValue(lines[i + 1]);
      if (next.length >= 2) return next;
    }
  }
  return "";
}

/**
 * Parser teks hasil Tesseract OCR menjadi struktur data e-KTP Indonesia (KycOcrData)
 */
export function parseIndonesianKtpText(rawText: string): KtpOcrExtractionResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const result: KycOcrData = { ...DEFAULT_EMPTY_KTP };
  const fullUpper = lines.join("\n").toUpperCase();

  // 1. NIK (16 digit angka)
  let nikFound = "";
  for (const line of lines) {
    if (/N[I1L]K/i.test(line)) {
      const cleanedDigits = fixDigitConfusions(line).replace(/\D/g, "");
      if (cleanedDigits.length >= 16) {
        nikFound = cleanedDigits.slice(0, 16);
        break;
      }
    }
  }
  if (!nikFound) {
    const direct16 = fullUpper.match(/\b\d{16}\b/);
    if (direct16) {
      nikFound = direct16[0];
    } else {
      for (const token of fullUpper.split(/\s+/)) {
        const digitsOnly = fixDigitConfusions(token).replace(/\D/g, "");
        if (digitsOnly.length === 16) {
          nikFound = digitsOnly;
          break;
        }
      }
    }
  }
  result.nik = nikFound;

  // 2. Nama
  const rawNama = extractValueAfterKeyword(lines, /\bN\s*A\s*M\s*A\b/i);
  if (rawNama) {
    result.nama = rawNama.replace(/[^A-Z\s.'`-]/gi, "").replace(/\s+/g, " ").trim().toUpperCase();
  }

  // 3. Tempat / Tanggal Lahir
  const rawTtl = extractValueAfterKeyword(
    lines,
    /(?:TEMPAT\s*\/?\s*(?:TGL|TANGGAL)\s*LAH[I1]R|(?:TGL|TANGGAL)\s*LAH[I1]R)/i
  );
  const ttlSearchSource = rawTtl || fullUpper;
  const dateMatch = ttlSearchSource.match(/([0-9OIlZSGB]{2})\s*[-/. ]\s*([0-9OIlZSGB]{2})\s*[-/. ]\s*([0-9OIlZSGB]{4})/);
  if (dateMatch) {
    const dd = fixDigitConfusions(dateMatch[1]).replace(/\D/g, "").padStart(2, "0").slice(0, 2);
    const mm = fixDigitConfusions(dateMatch[2]).replace(/\D/g, "").padStart(2, "0").slice(0, 2);
    const yyyy = fixDigitConfusions(dateMatch[3]).replace(/\D/g, "").slice(0, 4);
    if (dd.length === 2 && mm.length === 2 && yyyy.length === 4) {
      result.tanggalLahir = `${dd}-${mm}-${yyyy}`;
    }
    if (rawTtl) {
      const beforeDate = rawTtl.slice(0, dateMatch.index || 0);
      const cleanPlace = beforeDate.replace(/[^A-Z\s]/gi, " ").replace(/\s+/g, " ").trim().toUpperCase();
      if (cleanPlace.length >= 2) {
        result.tempatLahir = cleanPlace;
      }
    }
  } else if (rawTtl) {
    result.tempatLahir = rawTtl.replace(/[^A-Z\s]/gi, " ").replace(/\s+/g, " ").trim().toUpperCase();
  }

  // 4. Jenis Kelamin
  if (/LAKI[\s-]*LAKI/i.test(fullUpper)) {
    result.jenisKelamin = "LAKI-LAKI";
  } else if (/PEREMPUAN/i.test(fullUpper)) {
    result.jenisKelamin = "PEREMPUAN";
  } else {
    const rawJk = extractValueAfterKeyword(lines, /JEN[I1]S\s*KELAM[I1]N/i);
    if (rawJk) {
      result.jenisKelamin = rawJk.replace(/GOL\.?\s*DARAH.*/i, "").trim().toUpperCase();
    }
  }

  // 5. Alamat (termasuk baris lanjutan sebelum RT/RW jika terpisah)
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/\bALAMAT\b/i);
    if (!m) continue;
    let addr = cleanLabelValue(lines[i].slice((m.index || 0) + m[0].length));
    if (i + 1 < lines.length && !/(?:RT\s*\/?\s*RW|KEL|KEC|AGAMA)/i.test(lines[i + 1])) {
      addr = [addr, cleanLabelValue(lines[i + 1])].filter(Boolean).join(" ");
    }
    result.alamat = addr.toUpperCase();
    break;
  }

  // 6. RT/RW
  const rtRwMatch = fullUpper.match(/(?:RT\s*\/?\s*RW\s*[:\-]?\s*)?([0-9OIl]{3})\s*[/\\\- ]\s*([0-9OIl]{3})/);
  if (rtRwMatch) {
    const rt = fixDigitConfusions(rtRwMatch[1]).replace(/\D/g, "").padStart(3, "0").slice(0, 3);
    const rw = fixDigitConfusions(rtRwMatch[2]).replace(/\D/g, "").padStart(3, "0").slice(0, 3);
    result.rtRw = `${rt}/${rw}`;
  }

  // 7. Kel/Desa & Kecamatan
  const rawKel = extractValueAfterKeyword(lines, /KEL\s*\/?\s*DESA/i);
  if (rawKel) result.kelDesa = rawKel.toUpperCase();

  const rawKec = extractValueAfterKeyword(lines, /KECAMATAN/i);
  if (rawKec) result.kecamatan = rawKec.toUpperCase();

  // 8. Agama
  const religionMatch = fullUpper.match(/\b(ISLAM|KRISTEN|KATOLIK|HINDU|BUDDHA|KONGHUCU)\b/);
  if (religionMatch) {
    result.agama = religionMatch[1];
  } else {
    const rawAgama = extractValueAfterKeyword(lines, /\bAGAMA\b/i);
    if (rawAgama) result.agama = rawAgama.toUpperCase();
  }

  // 9. Status Perkawinan
  if (/BELUM\s*KAWIN/i.test(fullUpper)) {
    result.statusPerkawinan = "BELUM KAWIN";
  } else if (/CERAI\s*HIDUP/i.test(fullUpper)) {
    result.statusPerkawinan = "CERAI HIDUP";
  } else if (/CERAI\s*MATI/i.test(fullUpper)) {
    result.statusPerkawinan = "CERAI MATI";
  } else if (/\bKAWIN\b/i.test(fullUpper)) {
    result.statusPerkawinan = "KAWIN";
  }

  // 10. Pekerjaan
  const rawPekerjaan = extractValueAfterKeyword(lines, /PEKERJAAN/i);
  if (rawPekerjaan) result.pekerjaan = rawPekerjaan.toUpperCase();

  // 11. Kewarganegaraan
  if (/\bWNA\b/.test(fullUpper)) {
    result.kewarganegaraan = "WNA";
  } else {
    result.kewarganegaraan = "WNI";
  }

  // 12. Berlaku Hingga
  if (/SEUMUR\s*H[I1]DUP/i.test(fullUpper)) {
    result.berlakuHingga = "SEUMUR HIDUP";
  } else {
    const rawBerlaku = extractValueAfterKeyword(lines, /BERLAKU\s*H[I1]NGGA/i);
    if (rawBerlaku) result.berlakuHingga = rawBerlaku.toUpperCase();
  }

  const coreFields = [
    result.nik,
    result.nama,
    result.tempatLahir,
    result.tanggalLahir,
    result.alamat,
  ];
  const detectedFields = coreFields.filter((v) => Boolean(v && v.trim().length > 0)).length;

  return {
    ocrData: result,
    rawText: lines.join("\n"),
    detectedFields,
  };
}

/**
 * Tingkatkan kontras grayscale pada canvas agar teks hitam e-KTP lebih tajam dibaca Tesseract.js
 */
export async function preprocessKtpImageForOcr(sourceDataUrl: string): Promise<string> {
  if (typeof window === "undefined") return sourceDataUrl;

  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        const minWidth = 1280;
        const maxWidth = 1800;
        let targetW = img.naturalWidth || 1280;
        let targetH = img.naturalHeight || 800;

        if (targetW < minWidth) {
          const scale = minWidth / Math.max(1, targetW);
          targetW = Math.round(targetW * scale);
          targetH = Math.round(targetH * scale);
        } else if (targetW > maxWidth) {
          const scale = maxWidth / targetW;
          targetW = Math.round(targetW * scale);
          targetH = Math.round(targetH * scale);
        }

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          resolve(sourceDataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        const frame = ctx.getImageData(0, 0, targetW, targetH);
        const data = frame.data;
        const contrast = 1.45;

        for (let i = 0; i < data.length; i += 4) {
          // Beri bobot lebih tinggi pada channel merah agar background biru e-KTP ikut memudar terang
          const lum = 0.45 * data[i] + 0.42 * data[i + 1] + 0.13 * data[i + 2];
          const adjusted = Math.max(0, Math.min(255, (lum - 128) * contrast + 132));
          data[i] = adjusted;
          data[i + 1] = adjusted;
          data[i + 2] = adjusted;
        }

        ctx.putImageData(frame, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch {
        resolve(sourceDataUrl);
      }
    };
    img.onerror = () => resolve(sourceDataUrl);
    img.src = sourceDataUrl;
  });
}

/**
 * Jalankan Tesseract.js OCR secara lokal di browser pada gambar KTP
 */
export async function extractKtpFromImage(
  imageDataUrl: string,
  onProgress?: (progressPct: number, statusLabel: string) => void
): Promise<KtpOcrExtractionResult> {
  onProgress?.(8, "Menyiapkan gambar KTP...");
  const processedImage = await preprocessKtpImageForOcr(imageDataUrl);

  const { createWorker } = await import("tesseract.js");

  const runWithLang = async (lang: string) => {
    const worker = await createWorker(lang, undefined, {
      logger: (msg) => {
        if (typeof msg.progress === "number") {
          const pct = Math.min(98, Math.max(12, Math.round(15 + msg.progress * 83)));
          const label =
            msg.status === "recognizing text"
              ? `Membaca teks KTP... ${pct}%`
              : "Memuat model OCR...";
          onProgress?.(pct, label);
        }
      },
    });
    try {
      const { data } = await worker.recognize(processedImage);
      return data.text || "";
    } finally {
      await worker.terminate();
    }
  };

  let rawText = "";
  try {
    rawText = await runWithLang("ind");
  } catch {
    onProgress?.(20, "Mencoba model OCR alternatif...");
    rawText = await runWithLang("eng");
  }

  onProgress?.(100, "Selesai membaca KTP");
  return parseIndonesianKtpText(rawText);
}
