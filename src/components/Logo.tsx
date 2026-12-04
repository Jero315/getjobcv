import React from "react";

export function GetJobLogo({ size = 38 }: { size?: number }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://w3.org" className="shrink-0 drop-shadow-sm">
        <defs>
          <linearGradient id="gjcGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        {/* Rounded App Tile */}
        <rect width="64" height="64" rx="16" fill="url(#gjcGrad)" />
        {/* Crisp CV Sheet */}
        <path d="M18 16C18 14.34 19.34 13 21 13H35L45 23V48C45 49.66 43.66 51 42 51H21C19.34 51 18 49.66 18 48V16Z" fill="white" />
        {/* Bold "G" & Resume Lines */}
        <rect x="23" y="23" width="12" height="3.2" rx="1.6" fill="#0f766e" />
        <rect x="23" y="29.5" width="16" height="2.6" rx="1.3" fill="#94a3b8" />
        <rect x="23" y="35" width="11" height="2.6" rx="1.3" fill="#cbd5e1" />
        {/* Golden "Get Job" Checkmark Badge */}
        <circle cx="45" cy="45" r="12" fill="#f59e0b" />
        <path d="M40 45.2L43.3 48.5L50.5 41.2" stroke="white" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="text-xl font-extrabold tracking-tight text-slate-900">
          GetJob<span className="text-teal-700">CV</span>
        </span>
        <span className="text-[10px] font-extrabold tracking-widest text-slate-400 mt-0.5">
          CV &amp; ATS STUDIO
        </span>
      </div>
    </div>
  );
}
