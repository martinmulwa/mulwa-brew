/**
 * Mulwa Brews — Social & Payment Brand Vector Icons
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React from 'react';

interface BrandIconProps {
  className?: string;
}

export const InstagramIcon: React.FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.9" />
    <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.9" />
    <circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" />
  </svg>
);

export const TikTokIcon: React.FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.5 3h-2.8v11.6a2.7 2.7 0 1 1-1.9-2.6V9.1a5.6 5.6 0 1 0 4.7 5.5V8.3a7.2 7.2 0 0 0 4.1 1.3V6.9a4.3 4.3 0 0 1-4.1-3.9Z" />
  </svg>
);

export const XSocialIcon: React.FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.8 3.5h2.9l-6.3 7.2 7.4 9.8h-5.8l-4.6-6-5.2 6H3.3l6.8-7.7L3 3.5h6l4.1 5.5 4.7-5.5Zm-1 15.3h1.6L8.2 5.1H6.5l10.3 13.7Z" />
  </svg>
);

export const WhatsAppIcon: React.FC<BrandIconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 21l4.8-1.2A8.8 8.8 0 1 0 12 3.2Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M9.1 8.9c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c.5.9 1.2 1.6 2.1 2.1l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.5.3-1.4.4-2.5 0-1.6-.6-3.3-2.3-3.9-3.9-.4-1.1-.3-2 0-2.8Z"
      fill="currentColor"
    />
  </svg>
);

export const VisaBadge: React.FC<BrandIconProps> = ({ className = 'h-6 w-auto' }) => (
  <svg viewBox="0 0 56 32" className={className} role="img" aria-label="Visa">
    <rect x="0.5" y="0.5" width="55" height="31" rx="6" fill="#ffffff" stroke="#e4d6c7" />
    <text
      x="28"
      y="21"
      textAnchor="middle"
      fill="#1a1f71"
      fontSize="13.5"
      fontWeight="900"
      fontStyle="italic"
      fontFamily="system-ui, -apple-system, sans-serif"
      letterSpacing="0.5"
    >
      VISA
    </text>
  </svg>
);

export const MastercardBadge: React.FC<BrandIconProps> = ({ className = 'h-6 w-auto' }) => (
  <svg viewBox="0 0 56 32" className={className} role="img" aria-label="Mastercard">
    <rect x="0.5" y="0.5" width="55" height="31" rx="6" fill="#ffffff" stroke="#e4d6c7" />
    <circle cx="22.5" cy="16" r="8.2" fill="#eb001b" />
    <circle cx="33.5" cy="16" r="8.2" fill="#f79e1b" fillOpacity="0.92" />
  </svg>
);

export const MpesaBadge: React.FC<BrandIconProps> = ({ className = 'h-6 w-auto' }) => (
  <svg viewBox="0 0 68 32" className={className} role="img" aria-label="M-Pesa">
    <rect x="0.5" y="0.5" width="67" height="31" rx="6" fill="#43b02a" stroke="#369420" />
    <text
      x="34"
      y="20.5"
      textAnchor="middle"
      fill="#ffffff"
      fontSize="11.5"
      fontWeight="800"
      fontFamily="system-ui, -apple-system, sans-serif"
      letterSpacing="0.4"
    >
      M-PESA
    </text>
  </svg>
);
