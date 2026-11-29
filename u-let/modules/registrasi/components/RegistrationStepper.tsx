"use client";

import React from "react";
import { Check } from "lucide-react";
import { RegistrationStep } from "../types";

interface RegistrationStepperProps {
  currentStep: RegistrationStep;
}

const STEPS: { key: RegistrationStep; label: string; number: number }[] = [
  { key: "data-diri", label: "Data Diri", number: 1 },
  { key: "otp", label: "Verifikasi", number: 2 },
  { key: "pin", label: "PIN", number: 3 },
  { key: "ekyc", label: "e-KYC", number: 4 },
];

export default function RegistrationStepper({ currentStep }: RegistrationStepperProps) {
  const currentIdx = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between gap-1 sm:gap-2">
        {STEPS.map((step, idx) => {
          const isDone = idx < currentIdx;
          const isActive = idx === currentIdx;

          return (
            <React.Fragment key={step.key}>
              {/* Step item */}
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <div
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-all ${
                    isDone
                      ? "bg-[#009339] text-white shadow-sm"
                      : isActive
                      ? "bg-[#7ed957] text-[#022f3a] font-extrabold ring-4 ring-[#7ed957]/20 shadow-md"
                      : "bg-[#edf2ed] text-[#8ba09b]"
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.number}
                </div>
                <span
                  className={`text-[11px] sm:text-xs truncate transition-colors ${
                    isActive
                      ? "font-extrabold text-[#022f3a]"
                      : isDone
                      ? "font-semibold text-[#009339]"
                      : "font-medium text-[#879895]"
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {/* Connecting line */}
              {idx < STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-1 sm:mx-2 rounded-full transition-colors ${
                    idx < currentIdx ? "bg-[#009339]" : "bg-[#e6eee5]"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
