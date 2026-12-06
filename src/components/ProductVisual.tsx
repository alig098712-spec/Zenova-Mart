import React, { useState } from 'react';
import { ArtworkKind } from '../types';

interface ProductVisualProps {
  src?: string;
  alt: string;
  artworkKind: ArtworkKind;
  accent?: string;
  className?: string;
  imgClassName?: string;
}

export const ArtworkIcon: React.FC<{ kind: ArtworkKind; accent?: string; className?: string }> = ({
  kind,
  accent = '#6D28D9',
  className = 'w-20 h-20',
}) => {
  const stroke = accent;
  const soft = `${accent}26`;

  switch (kind) {
    case 'headphones':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M22 54V46C22 31.64 33.64 20 48 20C62.36 20 74 31.64 74 46V54" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
          <rect x="16" y="48" width="14" height="26" rx="7" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <rect x="66" y="48" width="14" height="26" rx="7" fill={soft} stroke={stroke} strokeWidth="3.5" />
        </svg>
      );
    case 'earbuds':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="24" y="26" width="48" height="46" rx="16" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M24 44H72" stroke={stroke} strokeWidth="3" />
          <circle cx="38" cy="36" r="4" fill={stroke} />
          <circle cx="58" cy="36" r="4" fill={stroke} />
        </svg>
      );
    case 'speaker':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="28" y="18" width="40" height="60" rx="12" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="48" cy="36" r="6" stroke={stroke} strokeWidth="3" />
          <circle cx="48" cy="58" r="11" stroke={stroke} strokeWidth="3.5" />
          <circle cx="48" cy="58" r="3" fill={stroke} />
        </svg>
      );
    case 'watch':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M36 16H60L62 28H34L36 16Z" fill={soft} stroke={stroke} strokeWidth="3" />
          <path d="M34 68H62L60 80H36L34 68Z" fill={soft} stroke={stroke} strokeWidth="3" />
          <circle cx="48" cy="48" r="20" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M48 37V48L55 53" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="20" y="24" width="56" height="38" rx="5" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M12 68H84L78 74H18L12 68Z" fill={stroke} fillOpacity="0.25" stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="30" width="68" height="36" rx="7" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M24 41H30M36 41H42M48 41H54M60 41H72M24 50H32M38 50H58M64 50H72M30 58H66" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'camera':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M20 34H34L39 26H57L62 34H76C78.76 34 81 36.24 81 39V68C81 70.76 78.76 73 76 73H20C17.24 73 15 70.76 15 68V39C15 36.24 17.24 34 20 34Z" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="48" cy="53" r="12" stroke={stroke} strokeWidth="3.5" />
          <circle cx="48" cy="53" r="4" fill={stroke} />
        </svg>
      );
    case 'charger':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="26" y="28" width="44" height="44" rx="10" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M50 38L41 51H49L46 62L55 49H47L50 38Z" fill={stroke} />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M26 44C26 28 36 20 48 20C60 20 70 28 70 44H26Z" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M48 44V74M34 74H62" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'chair':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M28 24C28 20 32 18 48 18C64 18 68 20 68 24V52H28V24Z" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M24 52H72V60H24V52Z" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M30 60L26 78M66 60L70 78" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'vase':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M38 22H58L55 34C64 42 66 60 58 76H38C30 60 32 42 41 34L38 22Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M26 36H62V62C62 70 55 76 44 76C33 76 26 70 26 62V36Z" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M62 42H68C72.4 42 76 45.6 76 50C76 54.4 72.4 58 68 58H62" stroke={stroke} strokeWidth="3.5" />
          <path d="M36 22C36 26 39 26 39 30M48 20C48 24 51 24 51 28" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'blender':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M32 22H64L59 56H37L32 22Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="33" y="56" width="30" height="20" rx="5" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="48" cy="66" r="4" fill={stroke} />
        </svg>
      );
    case 'pan':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <circle cx="40" cy="48" r="22" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="40" cy="48" r="14" stroke={stroke} strokeWidth="2.5" strokeDasharray="4 4" />
          <path d="M62 48H82" stroke={stroke} strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'jacket':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M34 22L20 34L26 48L32 44V74H64V44L70 48L76 34L62 22L48 28L34 22Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M48 28V74" stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case 'hoodie':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M36 20C42 16 54 16 60 20L76 34L70 50L64 46V74H32V46L26 50L20 34L36 20Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="38" y="52" width="20" height="14" rx="4" stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case 'sunglasses':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="38" width="28" height="20" rx="7" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <rect x="54" y="38" width="28" height="20" rx="7" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M42 46H54" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'sneakers':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M18 62C18 54 22 44 28 38L38 42C44 45 50 40 54 34L68 48C76 50 80 56 80 62V66H18V62Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M18 66H80" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'boots':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M26 24H52V52L72 56C76 57 78 60 78 66V72H26V24Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    case 'serum':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M44 16C44 13.8 45.8 12 48 12C50.2 12 52 13.8 52 16V26H44V16Z" fill={stroke} />
          <rect x="38" y="26" width="20" height="8" rx="2" stroke={stroke} strokeWidth="3" />
          <rect x="32" y="34" width="32" height="44" rx="8" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <rect x="38" y="48" width="20" height="16" rx="2" stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case 'perfume':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="38" y="18" width="20" height="12" rx="3" fill={stroke} fillOpacity="0.3" stroke={stroke} strokeWidth="3" />
          <rect x="26" y="34" width="44" height="44" rx="10" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="48" cy="56" r="10" stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case 'cream':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="24" y="32" width="48" height="12" rx="4" fill={stroke} fillOpacity="0.25" stroke={stroke} strokeWidth="3" />
          <path d="M26 44H70V66C70 71.5 65.5 76 60 76H36C30.5 76 26 71.5 26 66V44Z" fill={soft} stroke={stroke} strokeWidth="3.5" />
        </svg>
      );
    case 'dumbbell':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M32 48H64" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
          <rect x="20" y="32" width="12" height="32" rx="4" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <rect x="64" y="32" width="12" height="32" rx="4" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <rect x="13" y="38" width="7" height="20" rx="3" stroke={stroke} strokeWidth="3" />
          <rect x="76" y="38" width="7" height="20" rx="3" stroke={stroke} strokeWidth="3" />
        </svg>
      );
    case 'yogamat':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="22" y="28" width="52" height="40" rx="14" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="36" cy="48" r="10" stroke={stroke} strokeWidth="3.5" />
          <circle cx="36" cy="48" r="3" fill={stroke} />
        </svg>
      );
    case 'backpack':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M38 22C38 17.6 41.6 14 46 14H50C54.4 14 58 17.6 58 22V26H38V22Z" stroke={stroke} strokeWidth="3.5" />
          <rect x="26" y="26" width="44" height="52" rx="14" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <rect x="34" y="50" width="28" height="18" rx="6" stroke={stroke} strokeWidth="3" />
        </svg>
      );
    case 'luggage':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M40 16H56V28H40V16Z" stroke={stroke} strokeWidth="3.5" />
          <rect x="28" y="28" width="40" height="46" rx="8" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="36" cy="78" r="4" fill={stroke} />
          <circle cx="60" cy="78" r="4" fill={stroke} />
        </svg>
      );
    case 'dress':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M38 18L34 32L22 76H74L62 32L58 18C54 22 42 22 38 18Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M35 38H61" stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case 'shirt':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M34 20L20 30L26 44L34 40V74H62V40L70 44L76 30L62 20C58 25 38 25 34 20Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    case 'heels':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M18 38C26 50 42 58 76 62C79 62.5 80 68 74 68H48L30 48V68H22V38H18Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    case 'ring':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <circle cx="48" cy="54" r="20" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M38 28L48 18L58 28L48 36L38 28Z" fill={soft} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        </svg>
      );
    case 'wrench':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M62 20C54 20 48 26 48 34C48 36 48.5 38 49.5 39.5L23 66C20 69 20 73 23 76C26 79 30 79 33 76L59.5 49.5C61 50.5 63 51 65 51C73 51 79 45 79 37C79 34 78 31 76.5 29L68 37.5L60.5 30L69 21.5C67 20.5 64.5 20 62 20Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    case 'gamepad':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M26 36H70C76 36 81 42 82 50L84 64C84.5 69 80 73 75 73C71 73 68 70 65 65H31C28 70 25 73 21 73C16 73 11.5 69 12 64L14 50C15 42 20 36 26 36Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M28 48V56M24 52H32" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <circle cx="64" cy="49" r="2.5" fill={stroke} />
          <circle cx="70" cy="54" r="2.5" fill={stroke} />
        </svg>
      );
    case 'car':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M22 48L28 32H68L74 48H80V64H16V48H22Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="30" cy="66" r="7" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="66" cy="66" r="7" fill={soft} stroke={stroke} strokeWidth="3.5" />
        </svg>
      );
    case 'paw':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <ellipse cx="48" cy="58" rx="16" ry="13" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="28" cy="40" r="6" fill={soft} stroke={stroke} strokeWidth="3" />
          <circle cx="40" cy="28" r="6" fill={soft} stroke={stroke} strokeWidth="3" />
          <circle cx="56" cy="28" r="6" fill={soft} stroke={stroke} strokeWidth="3" />
          <circle cx="68" cy="40" r="6" fill={soft} stroke={stroke} strokeWidth="3" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M24 72C24 44 42 24 72 22C72 52 54 70 24 72Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M22 74L52 44" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'phone':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="30" y="16" width="36" height="64" rx="8" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M42 23H54" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <circle cx="48" cy="70" r="2.5" fill={stroke} />
        </svg>
      );
    case 'guitar':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <circle cx="38" cy="58" r="18" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M51 45L72 24M68 20L76 28" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          <circle cx="38" cy="58" r="5" stroke={stroke} strokeWidth="2.5" />
        </svg>
      );
    case 'baby':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M22 46H74C74 61 62 70 48 70C34 70 22 61 22 46Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M48 46V24H68" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="34" cy="76" r="5" stroke={stroke} strokeWidth="3" />
          <circle cx="62" cy="76" r="5" stroke={stroke} strokeWidth="3" />
        </svg>
      );
    case 'scissors':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <circle cx="30" cy="34" r="9" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="30" cy="62" r="9" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M38 38L74 64M38 58L74 32" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'appliance':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="24" y="18" width="48" height="60" rx="8" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="48" cy="52" r="14" stroke={stroke} strokeWidth="3.5" />
          <path d="M32 28H44" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M48 18L74 28V48C74 63 62 74 48 79C34 74 22 63 22 48V28L48 18Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M38 49L45 56L59 41" stroke={stroke} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <path d="M48 76C48 76 20 58 20 38C20 28 28 22 36 22C42 22 46 26 48 30C50 26 54 22 60 22C68 22 76 28 76 38C76 58 48 76 48 76Z" fill={soft} stroke={stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      );
    case 'notebook':
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="24" y="18" width="48" height="60" rx="6" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <path d="M34 18V78" stroke={stroke} strokeWidth="3" />
          <path d="M44 36H62M44 46H58" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'deskmat':
    default:
      return (
        <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="26" width="68" height="44" rx="8" fill={soft} stroke={stroke} strokeWidth="3.5" />
          <circle cx="64" cy="48" r="8" stroke={stroke} strokeWidth="3" />
          <path d="M24 38H46M24 48H42" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  src,
  alt,
  artworkKind,
  accent = '#6D28D9',
  className = '',
  imgClassName = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center relative overflow-hidden bg-slate-100 dark:bg-zinc-900 ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 30% 25%, ${accent}1F, transparent 62%), radial-gradient(circle at 80% 85%, ${accent}14, transparent 55%)`,
      }}
    >
      <div className="transition-transform duration-300 group-hover:scale-105">
        <ArtworkIcon kind={artworkKind} accent={accent} className="w-20 h-20 sm:w-24 sm:h-24" />
      </div>
    </div>
  );
};
