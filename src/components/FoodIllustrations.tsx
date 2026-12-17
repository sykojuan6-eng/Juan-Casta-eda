import React, { useState } from 'react';
import { CustomerProfile, DishBase, DrinkId, FillingId, SauceId } from '../types/game';
import { DRINKS, FILLINGS, SAUCES } from '../data/recipes';

export const CustomerAvatar: React.FC<{
  profile: CustomerProfile;
  sizeClass?: string;
}> = ({ profile, sizeClass = 'w-12 h-12' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (profile.avatarPath && !imgFailed) {
    return (
      <div className={`${sizeClass} rounded-xl overflow-hidden bg-[#2D1E17] border border-amber-200/15 shrink-0`}>
        <img
          src={profile.avatarPath}
          alt={profile.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // Custom expressive SVG portraits for customers beyond the 6-image asset cap
  const paletteMap: Record<CustomerProfile['avatarVariant'], { bg: string; skin: string; hair: string; shirt: string; accent: string }> = {
    valeria: { bg: '#334155', skin: '#C6865C', hair: '#291711', shirt: '#D97706', accent: '#FBBF24' },
    carlos: { bg: '#1E293B', skin: '#B9784E', hair: '#18181B', shirt: '#0D9488', accent: '#F59E0B' },
    carmen: { bg: '#451A03', skin: '#B87A56', hair: '#D4D4D8', shirt: '#BE123C', accent: '#FDE68A' },
    luis: { bg: '#1E3A5F', skin: '#9F623E', hair: '#18181B', shirt: '#2563EB', accent: '#FACC15' },
    sofia: { bg: '#3B2314', skin: '#D79E78', hair: '#451A03', shirt: '#059669', accent: '#FCD34D' },
    ramon: { bg: '#27272A', skin: '#C58C64', hair: '#A1A1AA', shirt: '#78350F', accent: '#F59E0B' },
  };

  const p = paletteMap[profile.avatarVariant];

  return (
    <div
      className={`${sizeClass} rounded-xl overflow-hidden border border-amber-200/15 shrink-0 flex items-center justify-center`}
      style={{ backgroundColor: p.bg }}
      aria-label={profile.name}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        {/* Shoulders / Guayabera */}
        <path d="M10 64 C12 48, 22 44, 32 44 C42 44, 52 48, 54 64 Z" fill={p.shirt} />
        <path d="M27 44 L32 52 L37 44" fill="none" stroke={p.accent} strokeWidth="2" />
        {/* Neck */}
        <rect x="27" y="37" width="10" height="10" rx="4" fill={p.skin} />
        {/* Head */}
        <circle cx="32" cy="28" r="13" fill={p.skin} />
        {/* Hair / Hat */}
        {profile.avatarVariant === 'ramon' ? (
          <>
            <path d="M16 23 C18 14, 46 14, 48 23 Z" fill="#D6D3D1" />
            <rect x="13" y="21" width="38" height="4" rx="2" fill="#A8A29E" />
            {/* Mustache */}
            <path d="M25 33 Q32 30 39 33" stroke={p.hair} strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        ) : profile.avatarVariant === 'luis' ? (
          <>
            <path d="M19 23 C19 13, 45 13, 45 23 Z" fill={p.accent} />
            <rect x="17" y="21" width="22" height="3.5" rx="1.5" fill="#1D4ED8" />
          </>
        ) : profile.avatarVariant === 'carmen' ? (
          <>
            <circle cx="32" cy="14" r="7" fill={p.hair} />
            <path d="M19 26 C19 14, 45 14, 45 26 C42 20, 22 20, 19 26 Z" fill={p.hair} />
            <circle cx="19" cy="31" r="2.2" fill={p.accent} />
            <circle cx="45" cy="31" r="2.2" fill={p.accent} />
          </>
        ) : (
          <path d="M18 28 C18 13, 46 13, 46 28 C44 19, 20 19, 18 28 Z" fill={p.hair} />
        )}
        {/* Eyes & Smile */}
        <circle cx="27" cy="27" r="1.8" fill="#1C1917" />
        <circle cx="37" cy="27" r="1.8" fill="#1C1917" />
        <path d="M27 33 Q32 37 37 33" stroke="#57261A" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
};

export const DishBaseVisual: React.FC<{
  base: DishBase;
  fillings?: FillingId[];
  cookProgress?: number; // undefined means already cooked on tray
  size?: 'sm' | 'md' | 'lg';
}> = ({ base, fillings = [], cookProgress, size = 'md' }) => {
  const sizeClass =
    size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-24 h-24' : 'w-16 h-16';

  const isRaw = cookProgress !== undefined && cookProgress < 35;
  const isCooking = cookProgress !== undefined && cookProgress >= 35 && cookProgress < 65;
  const isBurnt = cookProgress !== undefined && cookProgress >= 100;

  if (base === 'arepa') {
    const crust = isBurnt
      ? '#292524'
      : isRaw
        ? '#FDE68A'
        : isCooking
          ? '#FCD34D'
          : '#F59E0B';
    const inner = isBurnt ? '#1C1917' : '#FEF3C7';

    return (
      <svg viewBox="0 0 80 80" className={sizeClass} aria-hidden="true">
        {/* Shadow */}
        <ellipse cx="40" cy="64" rx="28" ry="8" fill="rgba(0,0,0,0.3)" />
        {/* Bottom / Back Arepa Disc */}
        <ellipse cx="40" cy="44" rx="28" ry="22" fill={crust} stroke="#78350F" strokeWidth="2.5" />
        <ellipse cx="40" cy="42" rx="23" ry="17" fill={inner} opacity={isBurnt ? 0.4 : 0.65} />
        {/* Budare grill marks */}
        {!isRaw && (
          <g stroke={isBurnt ? '#0C0A09' : '#92400E'} strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
            <line x1="25" y1="36" x2="36" y2="33" />
            <line x1="44" y1="45" x2="55" y2="42" />
            <line x1="29" y1="50" x2="41" y2="47" />
          </g>
        )}
        {/* Visible fillings when plated */}
        {fillings.length > 0 && (
          <g>
            {fillings.map((fid, idx) => {
              const offset = (idx - (fillings.length - 1) / 2) * 9;
              return (
                <ellipse
                  key={fid}
                  cx={40 + offset}
                  cy="38"
                  rx="11"
                  ry="7"
                  fill={FILLINGS[fid].color}
                  stroke="#1C1917"
                  strokeWidth="1.5"
                />
              );
            })}
            {/* Top half of split arepa */}
            <path
              d="M15 36 C18 20, 62 20, 65 36 C54 31, 26 31, 15 36 Z"
              fill={crust}
              stroke="#78350F"
              strokeWidth="2.2"
            />
          </g>
        )}
      </svg>
    );
  }

  if (base === 'empanada') {
    const shell = isBurnt
      ? '#292524'
      : isRaw
        ? '#FEF08A'
        : isCooking
          ? '#FACC15'
          : '#EA580C';
    const shellLight = isBurnt ? '#44403C' : isRaw ? '#FEF9C3' : '#F59E0B';

    return (
      <svg viewBox="0 0 80 80" className={sizeClass} aria-hidden="true">
        <ellipse cx="40" cy="62" rx="28" ry="7" fill="rgba(0,0,0,0.3)" />
        {/* Crescent shape */}
        <path
          d="M12 46 C14 22, 66 22, 68 46 C55 58, 25 58, 12 46 Z"
          fill={shell}
          stroke="#7C2D12"
          strokeWidth="2.5"
        />
        <path
          d="M18 44 C21 28, 59 28, 62 44 C51 52, 29 52, 18 44 Z"
          fill={shellLight}
        />
        {/* Crimped edge */}
        <path
          d="M15 46 Q22 53 30 53 Q40 56 50 53 Q58 53 65 46"
          fill="none"
          stroke="#7C2D12"
          strokeWidth="2"
          strokeDasharray="3 3"
        />
        {/* Crispy bubbles when fried */}
        {!isRaw && !isBurnt && (
          <g fill="#FDE68A" opacity="0.6">
            <circle cx="32" cy="38" r="2.2" />
            <circle cx="46" cy="35" r="1.8" />
            <circle cx="40" cy="43" r="2.5" />
          </g>
        )}
        {/* Filling indicator dots */}
        {fillings.length > 0 && (
          <g>
            {fillings.map((fid, idx) => (
              <circle
                key={fid}
                cx={30 + idx * 10}
                cy="42"
                r="4"
                fill={FILLINGS[fid].color}
                stroke="#1C1917"
                strokeWidth="1.2"
              />
            ))}
          </g>
        )}
      </svg>
    );
  }

  if (base === 'cachapa') {
    const corn = isBurnt
      ? '#292524'
      : isRaw
        ? '#FEF08A'
        : isCooking
          ? '#FDE047'
          : '#EAB308';
    const hasQueso = fillings.includes('queso_mano');

    return (
      <svg viewBox="0 0 80 80" className={sizeClass} aria-hidden="true">
        <ellipse cx="40" cy="63" rx="28" ry="7" fill="rgba(0,0,0,0.3)" />
        {/* Folded Cachapa */}
        <path
          d="M14 48 C18 24, 62 24, 66 48 L56 56 L24 56 Z"
          fill={corn}
          stroke="#854D0E"
          strokeWidth="2.5"
        />
        {/* Melted Queso de Mano peeking out */}
        {hasQueso && (
          <path
            d="M22 48 C28 56, 36 52, 42 57 C48 52, 54 55, 58 48 Z"
            fill="#FAFAF9"
            stroke="#D6D3D1"
            strokeWidth="1.5"
          />
        )}
        {/* Corn kernel speckles & butter pat */}
        {!isBurnt && (
          <g>
            <circle cx="30" cy="37" r="2" fill="#CA8A04" />
            <circle cx="48" cy="39" r="2" fill="#CA8A04" />
            <circle cx="39" cy="33" r="1.8" fill="#CA8A04" />
            {!isRaw && (
              <rect x="34" y="30" width="12" height="7" rx="2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.2" />
            )}
          </g>
        )}
      </svg>
    );
  }

  // Tequeños (4 golden cheese sticks)
  const stickColor = isBurnt
    ? '#292524'
    : isRaw
      ? '#FEF3C7'
      : isCooking
        ? '#FCD34D'
        : '#D97706';
  return (
    <svg viewBox="0 0 80 80" className={sizeClass} aria-hidden="true">
      <ellipse cx="40" cy="64" rx="26" ry="6" fill="rgba(0,0,0,0.3)" />
      {[-16, -5, 6, 17].map((xOffset, idx) => (
        <g key={xOffset} transform={`rotate(${idx % 2 === 0 ? -6 : 5} ${40 + xOffset} 42)`}>
          <rect
            x={35 + xOffset}
            y="22"
            width="10"
            height="36"
            rx="4"
            fill={stickColor}
            stroke="#78350F"
            strokeWidth="2"
          />
          <line
            x1={36 + xOffset}
            y1="32"
            x2={44 + xOffset}
            y2="36"
            stroke="#92400E"
            strokeWidth="1.5"
          />
          <line
            x1={36 + xOffset}
            y1="44"
            x2={44 + xOffset}
            y2="48"
            stroke="#92400E"
            strokeWidth="1.5"
          />
        </g>
      ))}
    </svg>
  );
};

export const SauceCupIcon: React.FC<{ sauceId: SauceId; className?: string }> = ({
  sauceId,
  className = 'w-5 h-5',
}) => {
  const s = SAUCES[sauceId];
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <path d="M5 13 L8 23 H20 L23 13 Z" fill="#44403C" stroke="#1C1917" strokeWidth="1.5" />
      <ellipse cx="14" cy="12" rx="9" ry="4" fill={s.color} stroke="#1C1917" strokeWidth="1.5" />
    </svg>
  );
};

export const DrinkCupIcon: React.FC<{ drinkId: DrinkId; className?: string }> = ({
  drinkId,
  className = 'w-6 h-6',
}) => {
  const d = DRINKS[drinkId];
  return (
    <svg viewBox="0 0 28 32" className={className} aria-hidden="true">
      {/* Straw */}
      <line x1="16" y1="3" x2="14" y2="11" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
      {/* Cup body */}
      <path
        d="M7 10 L9.5 28 H18.5 L21 10 Z"
        fill={d.color}
        stroke="#F5F5F4"
        strokeWidth="1.5"
      />
      {/* Ice or foam */}
      <ellipse cx="14" cy="10" rx="7" ry="2.2" fill="#FAFAF9" opacity="0.85" />
      {drinkId === 'papelon' && (
        <circle cx="19" cy="10" r="3" fill="#84CC16" stroke="#365314" strokeWidth="1" />
      )}
    </svg>
  );
};
