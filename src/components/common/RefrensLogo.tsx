import React from 'react';

interface RefrensLogoProps {
  variant?: 'light' | 'dark' | 'official';
  className?: string;
}

export const RefrensLogo: React.FC<RefrensLogoProps> = ({ variant = 'light', className = '' }) => {
  if (variant === 'official') {
    return (
      <img
        src="/assets/aistudio/WhatsApp_Image_2026-12-16_at_1.37.00_PM_a43a3051.jpeg"
        alt="Refrens official logo"
        referrerPolicy="no-referrer"
        className={`h-9 w-auto rounded-md object-contain ${className}`}
      />
    );
  }

  const isDarkBg = variant === 'dark';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <span
        className="inline-flex h-8 w-8 items-center justify-center rounded-md shrink-0"
        style={{ backgroundColor: '#7138D8' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 32" className="h-5 w-5" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16.5 3L3 27.5H9.2L17.6 11.5L16.5 3Z" fill="#FFFFFF" />
          <path d="M18.4 3L11.5 28.5H33L18.4 3Z" fill="#FFFFFF" />
        </svg>
      </span>
      <span
        className={`font-display text-xl font-bold tracking-tight ${
          isDarkBg ? 'text-white' : 'text-[#111827]'
        }`}
      >
        Refrens
      </span>
    </span>
  );
};
