import {
  DonasiDistributionStatus,
  DonasiHistoryRecord,
  DonasiPaymentStatus,
} from "../types";

export const DONATION_PRESETS = [
  10000,
  25000,
  50000,
  100000,
  200000,
  500000,
  1000000,
  2000000,
  5000000,
] as const;

export const CHECKOUT_MICRO_DONATION_TIERS = [100, 200, 300] as const;

export function formatDonasiMoney(value: number): string {
  return (
    "Rp " +
    new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(
      Math.round(Number(value) || 0)
    )
  );
}

export function formatDonasiNumber(value: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(
    Math.max(0, Math.round(Number(value) || 0))
  );
}

export function formatDonasiDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatDonasiDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB"
  );
}

export function getPaymentStatusLabel(status: DonasiPaymentStatus): string {
  if (status === "SUCCESS") return "Berhasil Dibayar";
  if (status === "PENDING") return "Pending";
  return "Gagal";
}

export function getDistributionStatusLabel(
  paymentStatus: DonasiPaymentStatus,
  distributionStatus: DonasiDistributionStatus
): string {
  if (paymentStatus !== "SUCCESS") return "Belum disalurkan";
  if (distributionStatus === "DISTRIBUTED") return "Telah Disalurkan";
  return "Menunggu Penyaluran";
}

export async function downloadDonasiCertificatePng(params: {
  recipientName: string;
  history: DonasiHistoryRecord[];
}): Promise<boolean> {
  const { recipientName, history } = params;
  const templateUrl = "/images/donasi-certificate-template.png";

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = async () => {
      try {
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || 2000;
        canvas.height = img.naturalHeight || 1414;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(false);
          return;
        }

        ctx.drawImage(img, 0, 0);

        // Recipient name above underline (matching MU 20_Donasi Pohon.html coordinates)
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(785, 582, 430, 68);
        const cleanRecipient =
          String(recipientName || "Pengguna U-LET")
            .trim()
            .replace(/\s+/g, " ")
            .slice(0, 90) || "Pengguna U-LET";

        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#2f7882";
        let nameSize = 56;
        ctx.font = `700 ${nameSize}px Raleway, Arial, sans-serif`;
        while (ctx.measureText(cleanRecipient).width > 570 && nameSize > 30) {
          nameSize--;
          ctx.font = `700 ${nameSize}px Raleway, Arial, sans-serif`;
        }
        ctx.fillText(cleanRecipient, 1000, 645);

        // Donation period dates (earliest SUCCESS donation -> today issue date)
        const successes = history.filter((item) => item.paymentStatus === "SUCCESS");
        const timestamps = successes
          .map((item) => new Date(item.createdAt).getTime())
          .filter(Number.isFinite);
        const firstDate = timestamps.length
          ? new Date(Math.min(...timestamps))
          : new Date();
        const today = new Date();
        const startText = formatDonasiDate(firstDate);
        const endText = formatDonasiDate(today);

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(465, 816, 275, 48);
        ctx.fillRect(824, 816, 304, 48);
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        let dateSize = 26;
        ctx.font = `700 ${dateSize}px Roboto, Arial, sans-serif`;
        while (
          (ctx.measureText(startText).width > 250 ||
            ctx.measureText(endText).width > 302) &&
          dateSize > 20
        ) {
          dateSize--;
          ctx.font = `700 ${dateSize}px Roboto, Arial, sans-serif`;
        }
        const dateBaselineY = 848;
        ctx.fillText(startText, 603, dateBaselineY);
        ctx.fillText(endText, 976, dateBaselineY);

        // Total accumulated SUCCESS donations
        const totalAmount = successes.reduce(
          (sum, item) => sum + Number(item.amount || 0),
          0
        );
        const totalText = formatDonasiMoney(totalAmount);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(550, 917, 900, 91);
        ctx.fillStyle = "#075d50";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        let totalSize = 70;
        ctx.font = `800 ${totalSize}px Raleway, Arial, sans-serif`;
        while (ctx.measureText(totalText).width > 850 && totalSize > 52) {
          totalSize--;
          ctx.font = `800 ${totalSize}px Raleway, Arial, sans-serif`;
        }
        ctx.fillText(totalText, 1000, 994);

        const blob = await new Promise<Blob | null>((res) =>
          canvas.toBlob(res, "image/png")
        );
        const url = blob
          ? URL.createObjectURL(blob)
          : canvas.toDataURL("image/png");

        const dateCode = [
          today.getFullYear(),
          String(today.getMonth() + 1).padStart(2, "0"),
          String(today.getDate()).padStart(2, "0"),
        ].join("");
        const randomCode =
          typeof window !== "undefined" &&
          window.crypto &&
          typeof window.crypto.randomUUID === "function"
            ? window.crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()
            : Math.random().toString(36).slice(2, 10).toUpperCase();
        const certCode = `ULET-CERT-${dateCode}-${randomCode}`;

        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `U-LET_Sertifikat_${certCode}.png`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        if (blob) {
          setTimeout(() => URL.revokeObjectURL(url), 1500);
        }
        resolve(true);
      } catch (err) {
        console.error("Gagal mengekspor sertifikat donasi:", err);
        resolve(false);
      }
    };
    img.onerror = () => {
      console.error("Template sertifikat donasi gagal dimuat");
      resolve(false);
    };
    img.src = templateUrl;
  });
}
