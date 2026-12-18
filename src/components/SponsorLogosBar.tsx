import React from 'react';
import {
  SPONSOR_BSJ_URL,
  SPONSOR_KREATIVORA_URL,
  SPONSOR_WILDZIBRIL_URL,
} from '../data/cities';
import { ResilientImage } from './ResilientImage';

interface SponsorLogosBarProps {
  label?: string;
  variant?: 'dark' | 'light';
  compact?: boolean;
  className?: string;
}

export const SponsorLogosBar: React.FC<SponsorLogosBarProps> = ({
  label = 'Dipersembahkan oleh',
  variant = 'dark',
  compact = false,
  className = '',
}) => {
  const isLight = variant === 'light';

  return (
    <div
      className={`rounded-xl px-4 py-3 border ${
        isLight
          ? 'bg-[#042F24] border-emerald-900/30 text-white'
          : 'bg-black/30 backdrop-blur-xs border-white/15 text-white'
      } ${className}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-[11px] font-semibold tracking-wide text-amber-300 shrink-0">
          {label}
        </span>

        <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
          <ResilientImage
            src={SPONSOR_KREATIVORA_URL}
            alt="Sponsor Kreativora Event Organizer"
            className={`${compact ? 'h-5 sm:h-6' : 'h-6 sm:h-7'} w-auto object-contain`}
            fallbackLabel="Kreativora"
          />
          <ResilientImage
            src={SPONSOR_WILDZIBRIL_URL}
            alt="Sponsor Wildzibril"
            className={`${compact ? 'h-5' : 'h-5 sm:h-6'} w-auto object-contain rounded`}
            fallbackLabel="Wildzibril"
          />
          <ResilientImage
            src={SPONSOR_BSJ_URL}
            alt="Sponsor Bikers Subuhan Jayapura"
            className={`${compact ? 'h-7 sm:h-8' : 'h-8 sm:h-9'} w-auto object-contain`}
            fallbackLabel="BSJ Jayapura"
          />
        </div>
      </div>
    </div>
  );
};
