"use client";

import React, { useState } from "react";
import { BrandIcon } from "./BrandIcon";

export interface ProviderLogoProps {
  id: string;
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Logo penyedia E-Wallet & Bank sesuai MU 9_Transfer.html & MU 10_Top Up.html
 * Dengan fallback monogram brand yang rapi jika gambar gagal dimuat
 */
const PROVIDER_LOGO_URLS: Record<string, string> = {
  gopay: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/gopay@3x.png",
  ovo: "https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_ovo_purple.svg",
  dana: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/dana@3x.png",
  shopee: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/shopee-pay@3x.png",
  shopeepay: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/shopee-pay@3x.png",
  linkaja: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/link-aja@3x.png",
  bca: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bca@3x.png",
  bri: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bri@3x.png",
  mandiri: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/mandiri@3x.png",
  bni: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bni@3x.png",
  bsi: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bsi@3x.png",
};

const PROVIDER_FALLBACK_STYLES: Record<string, { bg: string; text: string; short: string }> = {
  gopay: { bg: "bg-[#dff0ff]", text: "text-[#0877c9]", short: "GP" },
  ovo: { bg: "bg-[#f1e7fa]", text: "text-[#59318e]", short: "OVO" },
  dana: { bg: "bg-[#e2f4ff]", text: "text-[#1478c6]", short: "DN" },
  shopee: { bg: "bg-[#fff0e6]", text: "text-[#e66b20]", short: "SP" },
  shopeepay: { bg: "bg-[#fff0e6]", text: "text-[#e66b20]", short: "SP" },
  linkaja: { bg: "bg-[#ffeceb]", text: "text-[#d8232a]", short: "LA" },
  isaku: { bg: "bg-[#e6f3ff]", text: "text-[#0a5ca8]", short: "iS" },
  sakuku: { bg: "bg-[#e3edff]", text: "text-[#1764b5]", short: "SK" },
  astrapay: { bg: "bg-[#e7f1ff]", text: "text-[#0057a3]", short: "AP" },
  doku: { bg: "bg-[#ffecec]", text: "text-[#d61f26]", short: "DK" },
  motionpay: { bg: "bg-[#e5f5ec]", text: "text-[#008c5a]", short: "MP" },
  jakonepay: { bg: "bg-[#ffe9eb]", text: "text-[#d32027]", short: "JO" },
  bca: { bg: "bg-[#e3edff]", text: "text-[#00529b]", short: "BCA" },
  bri: { bg: "bg-[#e5efff]", text: "text-[#00529c]", short: "BRI" },
  mandiri: { bg: "bg-[#fff5dc]", text: "text-[#003d79]", short: "MDR" },
  bni: { bg: "bg-[#fff0e5]", text: "text-[#f15a23]", short: "BNI" },
  bsi: { bg: "bg-[#e2f6f3]", text: "text-[#00a39d]", short: "BSI" },
};

export const ProviderLogo: React.FC<ProviderLogoProps> = ({
  id,
  name,
  size = "md",
  className = "",
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const normKey = id.toLowerCase().replace(/\s+/g, "").replace(/[^a-z]/g, "");
  const nameKey = name.toLowerCase().replace(/\s+/g, "").replace(/[^a-z]/g, "");

  const boxSize =
    size === "sm"
      ? "w-8 h-8 rounded-lg p-1 text-[10px]"
      : size === "lg"
      ? "w-12 h-12 rounded-2xl p-1.5 text-sm"
      : "w-11 h-11 rounded-[13px] p-1.5 text-xs";

  if (normKey === "ulet" || nameKey === "ulet") {
    const iconPx = size === "sm" ? 22 : size === "lg" ? 34 : 30;
    return (
      <div
        className={`${boxSize} bg-[#f8fcf5] border border-[#e2ede2] flex items-center justify-center flex-shrink-0 shadow-xs ${className}`}
      >
        <BrandIcon size={iconPx} alt="U-LET" />
      </div>
    );
  }

  const matchedKey =
    Object.keys(PROVIDER_LOGO_URLS).find((k) => normKey.includes(k) || nameKey.includes(k)) ||
    normKey;

  const logoUrl = PROVIDER_LOGO_URLS[matchedKey];
  const styleKey =
    Object.keys(PROVIDER_FALLBACK_STYLES).find((k) => normKey.includes(k) || nameKey.includes(k)) ||
    normKey;
  const fallback = PROVIDER_FALLBACK_STYLES[styleKey] || {
    bg: "bg-[#eef7ef]",
    text: "text-[#1e6d45]",
    short: name.slice(0, 2).toUpperCase(),
  };

  if (logoUrl && !imgFailed) {
    return (
      <div
        className={`${boxSize} bg-white border border-[#e5ece7] flex items-center justify-center flex-shrink-0 overflow-hidden shadow-[0_3px_8px_rgba(2,47,58,0.04)] ${className}`}
      >
        <img
          src={logoUrl}
          alt={name}
          loading="eager"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`${boxSize} ${fallback.bg} ${fallback.text} border border-black/5 flex items-center justify-center font-heading font-black flex-shrink-0 shadow-xs ${className}`}
    >
      {fallback.short}
    </div>
  );
};

export default ProviderLogo;
