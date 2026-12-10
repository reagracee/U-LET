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
 * Logo penyedia Bank, U-LET & E-Wallet sesuai MU 7_Akun Tertaut.html.
 * Seluruh gambar PNG berasal dari idn-finlogos@2.5.0 (dan SVG wordmark resmi OVO).
 */
const PROVIDER_LOGO_URLS: Record<string, string> = {
  // E-Wallet sesuai MU 7_Akun Tertaut.html & MU 9_Transfer.html
  gopay: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/gopay@3x.png",
  ovo: "https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_ovo_purple.svg",
  dana: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/dana@3x.png",
  shopee: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/shopee-pay@3x.png",
  shopeepay: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/shopee-pay@3x.png",
  linkaja: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/linkaja@3x.png",
  isaku: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/i-saku@3x.png",
  astrapay: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/astra-pay@3x.png",
  doku: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/doku@3x.png",
  motionpay: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/motion-pay@3x.png",
  jakonepay: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/jakone-pay@3x.png",

  // Bank sesuai MU 7_Akun Tertaut.html & MU 9_Transfer.html
  bca: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bca@3x.png",
  bri: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bri@3x.png",
  mandiri: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/mandiri@3x.png",
  bni: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bni@3x.png",
  bsi: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bsi@3x.png",
  btn: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/btn@3x.png",
  cimb: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/cimb-niaga@3x.png",
  danamon: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/danamon@3x.png",
  permata: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/permata@3x.png",
  maybank: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/maybank@3x.png",
  ocbc: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/ocbc-nisp@3x.png",
  panin: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/paninbank@3x.png",
  mega: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/mega@3x.png",
  jago: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/jago@3x.png",
  jenius: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/jenius@3x.png",
  seabank: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/seabank@3x.png",
  neocommerce: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/neobank@3x.png",
  allobank: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/allo@3x.png",
  bjb: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bjb@3x.png",
  dki: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-dki-old@3x.png",
  jateng: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-jateng@3x.png",
  jatim: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-jatim@3x.png",
  sumut: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-sumut@3x.png",
  nagari: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-nagari@3x.png",
  sumselbabel: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-sumsel-babel@3x.png",
  kalsel: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-kalsel@3x.png",
  sulselbar: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-sulselbar@3x.png",
  bpdbali: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-bali@3x.png",
  kaltimtara: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-kalimantan-timur@3x.png",
  sulutgo: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-sulutgo@3x.png",
  papua: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-papua@3x.png",
  ntbsyariah: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-ntb-syariah@3x.png",
  kalbar: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-kalbar@3x.png",
  kalteng: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-kalteng@3x.png",
  bengkulu: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bengkulu@3x.png",
  lampung: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-lampung@3x.png",
  malukumalut: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-maluku-malut@3x.png",
  ntt: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-ntt@3x.png",
  sultra: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-sultra@3x.png",
  sulteng: "https://cdn.jsdelivr.net/npm/idn-finlogos@2.5.0/dist/png/bank-bpd-sulteng@3x.png",
};

const PROVIDER_FALLBACK_STYLES: Record<
  string,
  { bg: string; text: string; short: string }
> = {
  ulet: { bg: "bg-[#f3f7f3]", text: "text-[#022f3a]", short: "U" },
  gopay: { bg: "bg-[#f3f7f3]", text: "text-[#0877c9]", short: "G" },
  ovo: { bg: "bg-[#f4effc]", text: "text-[#4b2489]", short: "OVO" },
  dana: { bg: "bg-[#f3f7f3]", text: "text-[#1478c6]", short: "D" },
  shopee: { bg: "bg-[#f3f7f3]", text: "text-[#e66b20]", short: "S" },
  shopeepay: { bg: "bg-[#f3f7f3]", text: "text-[#e66b20]", short: "S" },
  linkaja: { bg: "bg-[#f3f7f3]", text: "text-[#d8232a]", short: "L" },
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

const SORTED_URL_KEYS = Object.keys(PROVIDER_LOGO_URLS).sort(
  (a, b) => b.length - a.length
);
const SORTED_STYLE_KEYS = Object.keys(PROVIDER_FALLBACK_STYLES).sort(
  (a, b) => b.length - a.length
);

function resolveProviderKey(
  normKey: string,
  nameKey: string,
  dict: Record<string, unknown>,
  sortedKeys: string[]
): string {
  if (dict[normKey]) return normKey;
  if (dict[nameKey]) return nameKey;
  return (
    sortedKeys.find((k) => normKey.includes(k) || nameKey.includes(k)) ||
    normKey
  );
}

export const ProviderLogo: React.FC<ProviderLogoProps> = ({
  id,
  name,
  size = "md",
  className = "",
}) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const normKey = id.toLowerCase().replace(/\s+/g, "").replace(/[^a-z]/g, "");
  const nameKey = name.toLowerCase().replace(/\s+/g, "").replace(/[^a-z]/g, "");

  const boxSize =
    size === "sm"
      ? "w-8 h-8 rounded-[10px] p-1 text-[10px]"
      : size === "lg"
      ? "w-[54px] h-[54px] rounded-[14px] p-1 text-sm"
      : "w-11 h-11 rounded-[13px] p-1 text-xs";

  // Dompet internal U-LET menggunakan BrandIcon di dalam tile putih 1:1 sesuai MU 7_Akun Tertaut.html
  if (
    normKey.includes("ulet") ||
    nameKey.includes("ulet")
  ) {
    const iconPx = size === "sm" ? 22 : size === "lg" ? 42 : 34;
    return (
      <div
        className={`${boxSize} bg-white border border-[#022f3a]/[0.07] flex items-center justify-center shrink-0 overflow-hidden shadow-[0_4px_12px_rgba(2,47,58,0.06)] ${className}`}
      >
        <BrandIcon size={iconPx} alt="U-LET" className="w-full h-full" />
      </div>
    );
  }

  const matchedKey = resolveProviderKey(
    normKey,
    nameKey,
    PROVIDER_LOGO_URLS,
    SORTED_URL_KEYS
  );
  const logoUrl = PROVIDER_LOGO_URLS[matchedKey];
  const imgFailed = Boolean(logoUrl && failedUrl === logoUrl);

  const styleKey = resolveProviderKey(
    normKey,
    nameKey,
    PROVIDER_FALLBACK_STYLES,
    SORTED_STYLE_KEYS
  );
  const fallback = PROVIDER_FALLBACK_STYLES[styleKey] || {
    bg: "bg-[#f3f7f3]",
    text: "text-[#022f3a]",
    short: name.slice(0, 3).toUpperCase(),
  };

  if (logoUrl && !imgFailed) {
    const isOvo = matchedKey === "ovo";
    return (
      <div
        className={`${boxSize} bg-white border border-[#022f3a]/[0.07] flex items-center justify-center shrink-0 overflow-hidden shadow-[0_4px_12px_rgba(2,47,58,0.06)] ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={name}
          loading="eager"
          decoding="async"
          onError={() => setFailedUrl(logoUrl)}
          className={
            isOvo
              ? "w-[84%] max-h-[42%] h-auto object-contain"
              : "w-full h-full object-contain rounded-[8px]"
          }
        />
      </div>
    );
  }

  return (
    <div
      className={`${boxSize} ${fallback.bg} ${fallback.text} border border-[#022f3a]/[0.07] flex items-center justify-center font-heading font-extrabold tracking-tight shrink-0 shadow-[0_4px_12px_rgba(2,47,58,0.06)] ${className}`}
    >
      {fallback.short}
    </div>
  );
};

export default ProviderLogo;
