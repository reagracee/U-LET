"use client";

import React, { useId } from "react";

interface ProgramArtSvgProps {
  slug: string;
  programName?: string;
  className?: string;
}

export const ProgramArtSvg: React.FC<ProgramArtSvgProps> = ({
  slug,
  programName = "program penghijauan",
  className = "w-full h-full object-cover",
}) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `grad-${slug}-${uid}`;

  const renderScene = () => {
    switch (slug) {
      case "mangrove":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x2="0" y2="1">
                <stop stopColor="#bce5d6" />
                <stop offset="1" stopColor="#e9f3d4" />
              </linearGradient>
            </defs>
            <rect width="320" height="180" fill={`url(#${gradId})`} />
            <circle cx="258" cy="36" r="19" fill="#ffe39a" />
            <path d="M0 119Q70 99 137 119T320 112V180H0Z" fill="#65b6b0" />
            <path d="M0 142Q65 125 122 143T320 136V180H0Z" fill="#368e91" />
            <path
              d="M50 136V79m0 29-23-18m23 15 25-24m-25 34-25-7m25 7 29-5"
              stroke="#775b3d"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M50 84Q20 62 22 42q28-4 39 24 9-34 39-34 1 34-27 47 39-8 47 17-32 19-70-2Z"
              fill="#347d58"
            />
            <path
              d="M185 138V94m0 25-19-18m19 15 21-18m-21 28-17-5m17 5 21-4"
              stroke="#775b3d"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M185 96q-24-16-18-35 24-2 30 20 9-28 34-22 0 28-24 35 28-4 32 17-28 13-54-1Z"
              fill="#4a9661"
            />
            <path
              d="M0 153q40-8 80 0t80 0 80 0 80 0"
              stroke="#b7e9d7"
              strokeWidth="3"
              fill="none"
            />
          </>
        );
      case "urban":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x2="0" y2="1">
                <stop stopColor="#c9e9f0" />
                <stop offset="1" stopColor="#f4f0d7" />
              </linearGradient>
            </defs>
            <rect width="320" height="180" fill={`url(#${gradId})`} />
            <circle cx="260" cy="34" r="18" fill="#ffe3a0" />
            <path
              d="M0 108h48V59h35v49h24V43h42v65h27V68h38v40h26V53h44v55H0Z"
              fill="#89aeb7"
            />
            <path d="M0 119h320v61H0Z" fill="#8cbf85" />
            <path
              d="M0 148q75-18 145 0t175-1v33H0Z"
              fill="#5a9e72"
            />
            <path
              d="M85 144V87m0 28-19-17m19 17 21-19"
              stroke="#806247"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle cx="84" cy="81" r="27" fill="#357f55" />
            <circle cx="64" cy="92" r="17" fill="#4a9863" />
            <circle cx="105" cy="93" r="18" fill="#4a9863" />
            <path
              d="M227 157v-31m0 14-12-11m12 11 12-12"
              stroke="#806247"
              strokeWidth="5"
            />
            <circle cx="227" cy="120" r="20" fill="#43895d" />
            <path
              d="M154 132v-19h24v19m-27 0h30"
              stroke="#f9f4df"
              strokeWidth="5"
              fill="none"
            />
          </>
        );
      case "watershed":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x2="0" y2="1">
                <stop stopColor="#cbe8ed" />
                <stop offset="1" stopColor="#edf1d6" />
              </linearGradient>
            </defs>
            <rect width="320" height="180" fill={`url(#${gradId})`} />
            <circle cx="255" cy="34" r="17" fill="#ffe4a0" />
            <path
              d="M0 117 68 56l42 54 63-66 60 63 38-36 49 45v64H0Z"
              fill="#8ebc91"
            />
            <path
              d="m0 136 78-52 55 41 45-26 61 43 81-42v80H0Z"
              fill="#4a8e66"
            />
            <path
              d="M154 91q-30 28-5 48t4 41h69q-30-29-10-52t-7-43Z"
              fill="#76c5c7"
            />
            <path
              d="M164 93q-12 20-2 35t-4 45"
              stroke="#d4f1e8"
              strokeWidth="4"
              fill="none"
            />
            <g fill="#2f7651">
              <path d="M43 148V98h8v50Z" />
              <path d="M47 45 20 104h54Z" />
              <path d="M47 70 17 128h60Z" />
              <path d="M277 152V101h8v51Z" />
              <path d="m281 47-28 61h56Z" />
              <path d="m281 75-31 62h63Z" />
            </g>
            <path
              d="M0 161q65-10 128 0t192 0"
              stroke="#c9e5bb"
              strokeWidth="3"
              fill="none"
            />
          </>
        );
      case "community":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x2="0" y2="1">
                <stop stopColor="#cde8d8" />
                <stop offset="1" stopColor="#f3edcf" />
              </linearGradient>
            </defs>
            <rect width="320" height="180" fill={`url(#${gradId})`} />
            <circle cx="265" cy="35" r="17" fill="#ffe3a0" />
            <path d="M0 113q65-42 130 0t190-3v70H0Z" fill="#9ac58c" />
            <path d="M0 144q73-32 146 0t174-4v40H0Z" fill="#6eab72" />
            <path d="M52 115V78l29-21 30 21v37Z" fill="#f3e4c8" />
            <path
              d="M44 81 81 49l38 32"
              stroke="#b97e59"
              strokeWidth="8"
              fill="none"
            />
            <rect x="75" y="88" width="14" height="27" fill="#8eb4b6" />
            <path d="M181 142V94" stroke="#805d3c" strokeWidth="7" />
            <circle cx="181" cy="83" r="26" fill="#3c8757" />
            <circle cx="162" cy="94" r="16" fill="#559c66" />
            <circle cx="201" cy="96" r="17" fill="#559c66" />
            <path d="M250 147v-42" stroke="#805d3c" strokeWidth="6" />
            <circle cx="250" cy="97" r="23" fill="#488e5a" />
            <path
              d="M0 160q36-6 70 0t70 0 70 0 110 0"
              stroke="#e9efc7"
              strokeWidth="3"
              fill="none"
            />
          </>
        );
      case "biodiversity":
        return (
          <>
            <defs>
              <linearGradient id={gradId} x2="0" y2="1">
                <stop stopColor="#c4e3d1" />
                <stop offset="1" stopColor="#e7edc9" />
              </linearGradient>
            </defs>
            <rect width="320" height="180" fill={`url(#${gradId})`} />
            <circle cx="260" cy="33" r="17" fill="#ffe3a0" />
            <path
              d="M0 125 57 66l45 43 65-60 65 64 39-40 49 45v62H0Z"
              fill="#83b48a"
            />
            <path d="M0 146q69-26 130 0t190-2v36H0Z" fill="#4d8b61" />
            <g fill="#2f704d">
              <path d="M28 158V91h9v67Z" />
              <path d="M32 45 4 106h55Z" />
              <path d="M278 161V90h9v71Z" />
              <path d="m282 42-29 62h58Z" />
            </g>
            <path d="M120 138q13-15 29 0l-3 6h-22Z" fill="#b8794d" />
            <path
              d="M134 137v-22m0 9-12-10m12 8 12-10"
              stroke="#b8794d"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M190 140q16-24 34-4l-6 10h-24Z" fill="#d2b07d" />
            <path d="m220 134 8-8 4 3-7 9" fill="#d2b07d" />
            <circle cx="145" cy="126" r="3" fill="#022f3a" />
            <circle cx="211" cy="132" r="3" fill="#022f3a" />
          </>
        );
      case "tropical":
      default:
        return (
          <>
            <defs>
              <linearGradient id={gradId} x2="0" y2="1">
                <stop stopColor="#c3e4cf" />
                <stop offset="1" stopColor="#e3efca" />
              </linearGradient>
            </defs>
            <rect width="320" height="180" fill={`url(#${gradId})`} />
            <circle cx="262" cy="35" r="17" fill="#ffe49c" />
            <path
              d="M0 128 73 67l51 45 66-62 74 69 56-35v96H0Z"
              fill="#87b889"
            />
            <path
              d="m0 151 80-55 61 43 59-41 65 44 55-33v71H0Z"
              fill="#4e8b63"
            />
            <g fill="#276e4c">
              <path d="M47 142V80h10v62Z" />
              <circle cx="52" cy="76" r="29" />
              <circle cx="34" cy="87" r="18" />
              <circle cx="70" cy="91" r="20" />
              <path d="M138 154V88h11v66Z" />
              <circle cx="143" cy="82" r="34" />
              <circle cx="120" cy="99" r="19" />
              <circle cx="167" cy="100" r="20" />
              <path d="M245 155V91h10v64Z" />
              <circle cx="250" cy="83" r="31" />
              <circle cx="229" cy="98" r="19" />
              <circle cx="271" cy="99" r="19" />
            </g>
            <path
              d="M0 161q70-12 138 0t182-2v21H0Z"
              fill="#b2c984"
            />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 320 180"
      role="img"
      aria-label={`Ilustrasi ${programName}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {renderScene()}
    </svg>
  );
};
