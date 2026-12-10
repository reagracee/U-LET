import React from "react";

export type UletLoaderSize = "sm" | "md" | "lg";
export type UletLoaderTone = "brand" | "on-primary" | "on-dark";

export interface UletLoaderProps {
  /** Teks keterangan di bawah animasi ulet (opsional). */
  label?: string;
  /** Sub-teks tambahan di bawah label (opsional). */
  sublabel?: string;
  /** "full" untuk halaman/kartu memuat, "inline" untuk tombol/baris status. */
  variant?: "full" | "inline";
  /** Ukuran grafis ulet. */
  size?: UletLoaderSize;
  /** Skema warna kontras sesuai latar belakang (brand U-LET, di atas CTA hijau, atau latar gelap). */
  tone?: UletLoaderTone;
  /** Menampilkan garis lintasan halus di bawah ulet pada mode full. */
  showTrack?: boolean;
  className?: string;
  labelClassName?: string;
}

const CRAWL_PATH_VALUES = [
  "M 24 50 C 56 46 94 46 124 49",
  "M 42 50 C 62 5 94 5 114 50",
  "M 40 50 C 60 8 98 10 124 46",
  "M 20 50 C 54 44 98 44 132 49",
  "M 24 50 C 56 46 94 46 124 49",
].join(";");

const HEAD_TRANSLATE_VALUES = [
  "124 49",
  "114 50",
  "124 46",
  "132 49",
  "124 49",
].join(";");

const CRAWL_KEY_TIMES = "0;0.30;0.54;0.78;1";
const CRAWL_KEY_SPLINES =
  "0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1";
const CRAWL_DURATION = "1.4s";

const PALETTE: Record<
  UletLoaderTone,
  {
    body: string;
    stripe: string;
    collar: string;
    outline: string;
    highlight: string;
    eye: string;
    eyeGlint: string;
    cheek: string;
    track: string;
    shadow: string;
    text: string;
    subtext: string;
  }
> = {
  brand: {
    body: "#7ed957",
    stripe: "#009339",
    collar: "#428696",
    outline: "#022f3a",
    highlight: "#ffffff",
    eye: "#022f3a",
    eyeGlint: "#ffffff",
    cheek: "#009339",
    track: "#81aeb9",
    shadow: "#022f3a",
    text: "#022f3a",
    subtext: "#5a7274",
  },
  "on-primary": {
    body: "#022f3a",
    stripe: "#009339",
    collar: "#428696",
    outline: "#022f3a",
    highlight: "#81aeb9",
    eye: "#7ed957",
    eyeGlint: "#ffffff",
    cheek: "#428696",
    track: "#022f3a",
    shadow: "#022f3a",
    text: "#022f3a",
    subtext: "#18493c",
  },
  "on-dark": {
    body: "#ffffff",
    stripe: "#7ed957",
    collar: "#81aeb9",
    outline: "#022f3a",
    highlight: "#ffffff",
    eye: "#022f3a",
    eyeGlint: "#ffffff",
    cheek: "#7ed957",
    track: "#81aeb9",
    shadow: "#000000",
    text: "#ffffff",
    subtext: "#cbe3dd",
  },
};

const FULL_SIZE_CLASS: Record<UletLoaderSize, string> = {
  sm: "w-16 h-8",
  md: "w-24 h-12",
  lg: "w-32 h-16",
};

const INLINE_SIZE_CLASS: Record<UletLoaderSize, string> = {
  sm: "w-6 h-3",
  md: "w-7 h-3.5",
  lg: "w-9 h-4.5",
};

/**
 * Grafis animasi ulet merayap resmi U-LET (diselaraskan dengan acuan U-LET
 * dan palette Brand Guidelines: #7ed957, #009339, #428696, #022f3a).
 * Bekerja baik pada Server Component (Suspense fallback) maupun Client Component.
 */
export const UletLoader: React.FC<UletLoaderProps> = ({
  label,
  sublabel,
  variant = "full",
  size = "md",
  tone = "brand",
  showTrack = variant === "full",
  className = "",
  labelClassName = "",
}) => {
  const colors = PALETTE[tone];
  const isInline = variant === "inline";
  const svgSizeClass = isInline
    ? INLINE_SIZE_CLASS[size]
    : FULL_SIZE_CLASS[size];

  const graphic = (
    <svg
      viewBox="0 0 156 76"
      fill="none"
      role="img"
      aria-label={label || "Memuat..."}
      className={`shrink-0 overflow-visible select-none ${svgSizeClass}`}
    >
      {/* Track merayap tipis bergaya U-LET */}
      {showTrack && (
        <line
          x1="16"
          y1="64"
          x2="140"
          y2="64"
          stroke={colors.track}
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="4 8"
        >
          <animate
            attributeName="stroke-dashoffset"
            from="0"
            to="24"
            dur={CRAWL_DURATION}
            repeatCount="indefinite"
          />
        </line>
      )}

      {/* Bayangan halus di tanah yang menyesuaikan lengkungan tubuh */}
      {!isInline && (
        <ellipse
          cx="76"
          cy="62"
          rx="48"
          ry="4.5"
          fill={colors.shadow}
          fillOpacity="0.08"
        >
          <animate
            attributeName="rx"
            values="48;36;41;53;48"
            keyTimes={CRAWL_KEY_TIMES}
            calcMode="spline"
            keySplines={CRAWL_KEY_SPLINES}
            dur={CRAWL_DURATION}
            repeatCount="indefinite"
          />
          <animate
            attributeName="fill-opacity"
            values="0.08;0.05;0.06;0.09;0.08"
            keyTimes={CRAWL_KEY_TIMES}
            calcMode="spline"
            keySplines={CRAWL_KEY_SPLINES}
            dur={CRAWL_DURATION}
            repeatCount="indefinite"
          />
        </ellipse>
      )}

      {/* Outline lembut agar kontras rapi di segala latar */}
      <path
        d="M 24 50 C 56 46 94 46 124 49"
        stroke={colors.outline}
        strokeOpacity={tone === "brand" ? "0.1" : "0.18"}
        strokeWidth="25"
        strokeLinecap="round"
        fill="none"
      >
        <animate
          attributeName="d"
          values={CRAWL_PATH_VALUES}
          keyTimes={CRAWL_KEY_TIMES}
          calcMode="spline"
          keySplines={CRAWL_KEY_SPLINES}
          dur={CRAWL_DURATION}
          repeatCount="indefinite"
        />
      </path>

      {/* Tubuh dasar ulet (#7ed957 pada brand mode) */}
      <path
        d="M 24 50 C 56 46 94 46 124 49"
        stroke={colors.body}
        strokeWidth="22"
        strokeLinecap="round"
        fill="none"
      >
        <animate
          attributeName="d"
          values={CRAWL_PATH_VALUES}
          keyTimes={CRAWL_KEY_TIMES}
          calcMode="spline"
          keySplines={CRAWL_KEY_SPLINES}
          dur={CRAWL_DURATION}
          repeatCount="indefinite"
        />
      </path>

      {/* Belang melingkar hijau zamrud (#009339) mengikuti lengkungan tubuh */}
      <path
        d="M 24 50 C 56 46 94 46 124 49"
        pathLength={100}
        stroke={colors.stripe}
        strokeWidth="22"
        strokeLinecap="butt"
        strokeDasharray="0 10 9.5 10.5 9.5 10.5 9.5 10.5 9.5 999"
        fill="none"
      >
        <animate
          attributeName="d"
          values={CRAWL_PATH_VALUES}
          keyTimes={CRAWL_KEY_TIMES}
          calcMode="spline"
          keySplines={CRAWL_KEY_SPLINES}
          dur={CRAWL_DURATION}
          repeatCount="indefinite"
        />
      </path>

      {/* Aksen kerah teal U-LET (#428696) dekat kepala */}
      <path
        d="M 24 50 C 56 46 94 46 124 49"
        pathLength={100}
        stroke={colors.collar}
        strokeWidth="22"
        strokeLinecap="butt"
        strokeDasharray="0 80 4.5 999"
        fill="none"
      >
        <animate
          attributeName="d"
          values={CRAWL_PATH_VALUES}
          keyTimes={CRAWL_KEY_TIMES}
          calcMode="spline"
          keySplines={CRAWL_KEY_SPLINES}
          dur={CRAWL_DURATION}
          repeatCount="indefinite"
        />
      </path>

      {/* Kilau punggung halus mengikuti gerakan */}
      <path
        d="M 24 50 C 56 46 94 46 124 49"
        pathLength={100}
        stroke={colors.highlight}
        strokeOpacity="0.24"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="0 8 68 999"
        transform="translate(0 -5.5)"
        fill="none"
      >
        <animate
          attributeName="d"
          values={CRAWL_PATH_VALUES}
          keyTimes={CRAWL_KEY_TIMES}
          calcMode="spline"
          keySplines={CRAWL_KEY_SPLINES}
          dur={CRAWL_DURATION}
          repeatCount="indefinite"
        />
      </path>

      {/* Kepala ulet membulat dengan ekspresi ramah (terkunci ke ujung kepala) */}
      <g transform="translate(124 49)">
        <animateTransform
          attributeName="transform"
          type="translate"
          values={HEAD_TRANSLATE_VALUES}
          keyTimes={CRAWL_KEY_TIMES}
          calcMode="spline"
          keySplines={CRAWL_KEY_SPLINES}
          dur={CRAWL_DURATION}
          repeatCount="indefinite"
        />
        <circle
          cx="0"
          cy="-1"
          r="13.5"
          fill={colors.outline}
          fillOpacity={tone === "brand" ? "0.09" : "0.16"}
        />
        <circle cx="0" cy="-1" r="12.5" fill={colors.body} />
        <ellipse
          cx="-3"
          cy="-7.5"
          rx="4.2"
          ry="1.8"
          transform="rotate(-18 -3 -7.5)"
          fill={colors.highlight}
          fillOpacity="0.32"
        />
        {/* Dua mata + kilau + senyum kecil ramah */}
        <circle cx="2" cy="-2.5" r="2.1" fill={colors.eye} />
        <circle cx="2.7" cy="-3.2" r="0.7" fill={colors.eyeGlint} />
        <circle cx="8" cy="-1.5" r="2.1" fill={colors.eye} />
        <circle cx="8.7" cy="-2.2" r="0.7" fill={colors.eyeGlint} />
        <circle
          cx="-1.5"
          cy="2"
          r="1.9"
          fill={colors.cheek}
          fillOpacity="0.28"
        />
        <path
          d="M 2.5 2.8 Q 5.2 5 7.8 2.6"
          stroke={colors.eye}
          strokeWidth="1.65"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );

  if (isInline) {
    return (
      <span
        className={`inline-flex items-center justify-center gap-1.5 ${className}`}
      >
        {graphic}
        {label ? (
          <span className={labelClassName}>{label}</span>
        ) : null}
      </span>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center text-center gap-2 ${className}`}
    >
      {graphic}
      {label ? (
        <span
          className={
            labelClassName ||
            `text-xs font-bold tracking-tight ${
              tone === "on-dark" ? "text-white" : "text-[#022f3a]"
            }`
          }
        >
          {label}
        </span>
      ) : null}
      {sublabel ? (
        <span
          className={`text-[11px] max-w-xs leading-relaxed ${
            tone === "on-dark" ? "text-[#cbe3dd]" : "text-[#5a7274]"
          }`}
        >
          {sublabel}
        </span>
      ) : null}
    </div>
  );
};

export default UletLoader;
