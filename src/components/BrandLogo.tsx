import React from 'react';
import { useStore } from '../context/StoreContext';

export const BrandLogo: React.FC<{ size?: 'sm' | 'md'; showText?: boolean }> = ({
  size = 'md',
  showText = true,
}) => {
  const { settings } = useStore();
  const dim = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const customDim = size === 'sm' ? 'h-7 max-w-[120px] w-auto' : 'h-9 max-w-[150px] w-auto';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {settings.customLogo ? (
        <img
          src={settings.customLogo}
          alt={settings.storeName}
          className={`${customDim} rounded-lg object-contain`}
          referrerPolicy="no-referrer"
        />
      ) : (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={dim}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="zmLogoGrad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6D28D9" />
              <stop offset="65%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="32" height="32" rx="9" fill="url(#zmLogoGrad)" />
          <path
            d="M11 12.5H25L12.5 23.5H25"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24.5" cy="12.5" r="2" fill="#FDBA74" />
        </svg>
      )}
      {showText && (
        <span className="font-display font-bold tracking-tight text-lg text-slate-900 dark:text-slate-100">
          {settings.storeName || 'Zenova Mart'}
        </span>
      )}
    </span>
  );
};
