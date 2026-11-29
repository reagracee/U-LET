import React from "react";
import Image from "next/image";

export interface BrandIconProps {
  className?: string;
  size?: number;
  priority?: boolean;
  alt?: string;
}

/**
 * Reusable Brand Icon Component for U-LET
 * Matches specification: U-LET_Brand_Icon.png (1:1 square icon 1080x1080)
 * Usable across Landing Page hero/chatbot, mobile headers, avatars, and future features.
 */
export const BrandIcon: React.FC<BrandIconProps> = ({
  className = "",
  size = 40,
  priority = false,
  alt = "U-LET Brand Icon",
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/brand/U-LET_Brand_Icon.png"
        alt={alt}
        width={size}
        height={size}
        priority={priority}
        className="w-full h-full object-contain"
      />
    </div>
  );
};

export default BrandIcon;
