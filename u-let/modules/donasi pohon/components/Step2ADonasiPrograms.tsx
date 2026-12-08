"use client";

import React from "react";
import { DonasiProgramItem } from "../types";
import { ProgramArtSvg } from "./ProgramArtSvg";

interface Step2ADonasiProgramsProps {
  programs: DonasiProgramItem[];
  onSelectProgram: (program: DonasiProgramItem) => void;
}

export const Step2ADonasiPrograms: React.FC<Step2ADonasiProgramsProps> = ({
  programs,
  onSelectProgram,
}) => {
  return (
    <div className="max-w-[920px] mx-auto animate-fadeIn">
      <div className="mb-5">
        <h2 className="font-raleway text-[22px] font-bold text-[#022f3a]">
          Pilih Tujuan Donasi
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {programs.map((program) => (
          <article
            key={program.id}
            className="flex flex-col rounded-[20px] border border-[#dce8de] bg-white overflow-hidden shadow-[0_6px_20px_rgba(2,47,58,0.04)] transition-all hover:border-[#7ed957] hover:shadow-[0_12px_28px_rgba(0,147,57,0.08)]"
          >
            <div className="aspect-video w-full overflow-hidden bg-[#edf6ea]">
              <ProgramArtSvg
                slug={program.slug}
                programName={program.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col flex-1 p-4">
              <span className="self-start inline-flex items-center rounded-full bg-[#eef8e8] border border-[#d6ebd0] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.06em] text-[#009339] uppercase mb-2.5">
                {program.tag}
              </span>

              <h3 className="font-raleway text-[16px] font-bold text-[#022f3a] leading-snug mb-1.5">
                {program.name}
              </h3>

              <p className="text-[12.5px] leading-relaxed text-[#5e777b] mb-3 flex-1">
                {program.description}
              </p>

              <div className="border-t border-[#eef4ee] pt-2.5 mb-3.5 text-[11.5px]">
                <b className="block text-[#022f3a] font-semibold">
                  {program.partnerName}
                </b>
                <span className="text-[#698084]">
                  {program.location} · {program.focus}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectProgram(program)}
                className="w-full rounded-[12px] bg-[#7ed957] hover:bg-[#6fcb47] active:scale-[0.99] text-[#022f3a] font-bold text-[13.5px] py-2.5 px-4 transition-all cursor-pointer"
              >
                Pilih program
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
