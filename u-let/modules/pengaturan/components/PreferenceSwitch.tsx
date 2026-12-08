"use client";

import React from "react";

interface PreferenceSwitchProps {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onToggle: () => void;
}

export const PreferenceSwitch: React.FC<PreferenceSwitchProps> = ({
  checked,
  label,
  disabled = false,
  onToggle,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className="inline-flex items-center gap-2.5 group cursor-pointer focus:outline-none disabled:opacity-60"
    >
      <span
        className={`text-[12px] font-bold min-w-[52px] text-right transition-colors ${
          checked ? "text-[#009339]" : "text-[#6b8185]"
        }`}
      >
        {checked ? "Aktif" : "Nonaktif"}
      </span>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
          checked
            ? "bg-[#7ed957] border-[#64c53f]"
            : "bg-[#e3ebe5] border-[#cbd8ce]"
        }`}
      >
        <span
          className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-[3px]"
          }`}
        />
      </span>
    </button>
  );
};
