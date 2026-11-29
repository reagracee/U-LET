import React from "react";
import Image from "next/image";

export interface BrandLogoProps {
  className?: string;
  imgClassName?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  variant?: "default" | "on-dark";
  alt?: string;
}

/**
 * Reusable Brand Logo Component for U-LET
 * Matches specification: U-LET_Brand Logo.png (ratio 1080x437)
 * Usable across Landing Page, Registrasi, Login, Dashboard, Top Up Receipt, etc.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = "",
  imgClassName = "",
  width = 145,
  height = 58,
  priority = false,
  variant = "default",
  alt = "U-LET Brand Logo",
}) => {
  if (variant === "on-dark") {
    return (
      <div
        className={`inline-flex items-center justify-center bg-white px-3.5 py-2 rounded-xl shadow-sm border border-white/20 ${className}`}
      >
        <Image
          src="/brand/U-LET_Brand_Logo.png"
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          className={`h-auto w-auto max-h-[44px] object-contain ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <Image
        src="/brand/U-LET_Brand_Logo.png"
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className={`h-auto w-auto max-h-[48px] object-contain ${imgClassName}`}
      />
    </div>
  );
};

export default BrandLogo;
