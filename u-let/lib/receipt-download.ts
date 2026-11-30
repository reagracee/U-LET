import { toPng } from "html-to-image";

interface ReceiptFallbackOptions {
  title: string;
  amount: string;
  date: string;
  refNumber: string;
  status: "BERHASIL" | "GAGAL";
  details: { label: string; value: string }[];
}

export async function downloadReceiptAsPng(
  element: HTMLElement | null,
  filename: string = "bukti-transaksi.png",
  fallbackOptions?: ReceiptFallbackOptions
): Promise<void> {
  const cleanFilename = filename.toLowerCase().endsWith(".png")
    ? filename
    : `${filename}.png`;

  if (element) {
    try {
      // Tunggu semua gambar di dalam elemen termuat sempurna
      const images = Array.from(element.querySelectorAll("img"));
      await Promise.all(
        images.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise<void>((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          });
        })
      );

      const dataUrl = await toPng(element, {
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        style: {
          margin: "0",
          transform: "none",
        },
        filter: (node: Node) => {
          if (node instanceof HTMLElement && node.classList.contains("no-download")) {
            return false;
          }
          return true;
        },
      });

      const link = document.createElement("a");
      link.download = cleanFilename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    } catch (err) {
      console.warn("toPng failed, falling back to canvas renderer", err);
    }
  }

  // Fallback: Gambar langsung ke HTML5 Canvas jika DOM capture gagal
  if (fallbackOptions) {
    drawCanvasReceipt(fallbackOptions, cleanFilename);
  }
}

function drawCanvasReceipt(opts: ReceiptFallbackOptions, filename: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 600 * 2;
  canvas.height = 750 * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.scale(2, 2);

  // Background Putih
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 600, 750);

  // Border kartu receipt
  ctx.strokeStyle = "#dfe8e0";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 560, 710);

  // Header Brand U-LET
  ctx.fillStyle = "#073d44";
  ctx.font = "bold 22px 'Plus Jakarta Sans', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("U - L E T", 300, 65);

  ctx.fillStyle = "#71877d";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(opts.title.toUpperCase(), 300, 85);

  // Status Badge
  const isSuccess = opts.status === "BERHASIL";
  ctx.fillStyle = isSuccess ? "#eaf8e6" : "#fdeded";
  ctx.beginPath();
  ctx.arc(300, 130, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isSuccess ? "#27934d" : "#d84b4b";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(isSuccess ? "✓" : "✕", 300, 138);

  // Status Text
  ctx.fillStyle = "#022f3a";
  ctx.font = "bold 18px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(isSuccess ? "Transaksi Berhasil" : "Transaksi Belum Berhasil", 300, 185);

  // Amount
  ctx.fillStyle = isSuccess ? "#009339" : "#d84b4b";
  ctx.font = "bold 26px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(opts.amount, 300, 220);

  // Date
  ctx.fillStyle = "#809590";
  ctx.font = "12px sans-serif";
  ctx.fillText(opts.date, 300, 242);

  // Divider Line Dashed
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = "#d5e0d6";
  ctx.beginPath();
  ctx.moveTo(50, 265);
  ctx.lineTo(550, 265);
  ctx.stroke();
  ctx.setLineDash([]);

  // Detail lines
  let y = 300;
  ctx.font = "13px sans-serif";
  for (const item of opts.details) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#7d908b";
    ctx.fillText(item.label, 50, y);

    ctx.textAlign = "right";
    ctx.fillStyle = "#21484c";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText(item.value, 550, y);
    ctx.font = "13px sans-serif";

    y += 32;
  }

  // Bottom Divider
  ctx.strokeStyle = "#edf2ee";
  ctx.beginPath();
  ctx.moveTo(50, y + 10);
  ctx.lineTo(550, y + 10);
  ctx.stroke();

  // Reference number & security tag
  y += 35;
  ctx.textAlign = "left";
  ctx.fillStyle = "#809590";
  ctx.font = "11px monospace";
  ctx.fillText(`No. Ref: ${opts.refNumber}`, 50, y);

  ctx.textAlign = "right";
  ctx.fillStyle = "#009339";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("🔒 Terverifikasi SNAP BI", 550, y);

  // Download link
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
