/**
 * Mulwa Brews — Brand Mark & Interface Icons
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Mulwa Brews brand mark: a cheeky tall cocktail glass crowned with a bright
 * Nairobi citrus sun slice and a curly chameleon-tail straw.
 */
export const MulwaLogo: React.FC<IconProps> = ({ className }) => (
  <svg
    viewBox="0 0 40 34"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Citrus sun slice perched on the right rim */}
    <path
      d="M22.5 11.5C22.5 6.80558 26.3056 3 31 3C35.6944 3 39.5 6.80558 39.5 11.5"
      fill="currentColor"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    {/* Curly chameleon-tail straw rising from glass */}
    <path
      d="M15.5 12L12.8 4.2C12 2.1 8.8 2.4 8.7 4.7C8.6 6.2 10.1 7.1 11.3 6.2"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Bold highball cocktail glass body */}
    <path
      d="M9 11.5H27L24.9 28.4C24.7 30 23.3 31.2 21.7 31.2H14.3C12.7 31.2 11.3 30 11.1 28.4L9 11.5Z"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Liquid wave & ice sparkle inside */}
    <path
      d="M10.8 18.8C13.6 17 16.4 20.6 19.3 18.8C21.5 17.4 23.4 17.8 25.2 18.9L24.2 27.6C24.1 28.5 23.3 29.2 22.3 29.2H13.7C12.7 29.2 11.9 28.5 11.8 27.6L10.8 18.8Z"
      fill="currentColor"
    />
    <circle cx="15.2" cy="23.6" r="1.4" fill="#fff1de" fillOpacity="0.82" />
    <circle cx="20.6" cy="22.1" r="1.1" fill="#fff1de" fillOpacity="0.82" />
  </svg>
);

export const BasketIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M8 10C8 6.9 9.7 4.5 12 4.5C14.3 4.5 16 6.9 16 10"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M4.2 10.5H19.8L18.1 19.2C17.9 20.1 17.1 20.8 16.2 20.8H7.8C6.9 20.8 6.1 20.1 5.9 19.2L4.2 10.5Z"
      fill="currentColor"
    />
    <rect x="3" y="9.4" width="18" height="2.4" rx="1.2" fill="currentColor" />
    <line x1="9.2" y1="14" x2="9.6" y2="17.6" stroke="#d45022" strokeWidth="1.35" strokeLinecap="round" />
    <line x1="12" y1="14" x2="12" y2="17.6" stroke="#d45022" strokeWidth="1.35" strokeLinecap="round" />
    <line x1="14.8" y1="14" x2="14.4" y2="17.6" stroke="#d45022" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

/**
 * Front lip of the basket rendered above the flying glass so the miniature
 * drink visibly drops behind the rim into the basket.
 */
export const BasketFrontIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M4.2 11.4H19.8L18.1 19.2C17.9 20.1 17.1 20.8 16.2 20.8H7.8C6.9 20.8 6.1 20.1 5.9 19.2L4.2 11.4Z"
      fill="#fff1de"
    />
    <rect x="3" y="9.8" width="18" height="2.1" rx="1.05" fill="#fff1de" />
    <line x1="9.2" y1="14" x2="9.6" y2="17.6" stroke="#d45022" strokeWidth="1.35" strokeLinecap="round" />
    <line x1="12" y1="14" x2="12" y2="17.6" stroke="#d45022" strokeWidth="1.35" strokeLinecap="round" />
    <line x1="14.8" y1="14" x2="14.4" y2="17.6" stroke="#d45022" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);
