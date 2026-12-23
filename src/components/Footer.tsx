/**
 * Mulwa Brews — High-Contrast Editorial Footer
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React from 'react';
import {
  BAR_ADDRESS,
  BAR_HOURS,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  SOCIAL_LINKS,
} from '../lib/teas';
import {
  InstagramIcon,
  MastercardBadge,
  MpesaBadge,
  TikTokIcon,
  VisaBadge,
  WhatsAppIcon,
  XSocialIcon,
} from './BrandIcons';
import { getRoutePath } from '../lib/routes';
import { MulwaLogo } from './Icons';

export type PageRoute = 'home' | 'cocktails' | 'story' | 'voices' | 'visit' | 'tab';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const navItems: readonly { id: PageRoute; label: string }[] = [
    { id: 'home', label: 'Bar' },
    { id: 'cocktails', label: 'Cocktails' },
    { id: 'story', label: 'Our Story' },
    { id: 'voices', label: 'Voices' },
    { id: 'visit', label: 'Visit Us' },
    { id: 'tab', label: 'My Tab' },
  ];

  return (
    <footer
      className="w-full mt-20"
      style={{
        backgroundColor: '#240b06',
        color: '#fff6ea',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-10 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Brand column */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2.5 w-fit cursor-pointer bg-transparent border-0 p-0 text-left"
            style={{ color: '#fff6ea' }}
          >
            <MulwaLogo className="w-8 h-7" />
            <span className="font-display font-extrabold uppercase tracking-[0.05em] text-lg">
              Mulwa Brews
            </span>
          </button>
          <p className="text-sm leading-relaxed opacity-75 max-w-sm m-0">
            Kilimani’s playful botanical cocktail bar — colour-shifting pours, wild Kenyan harvests,
            and warm late-night energy on Argwings Kodhek Road.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Mulwa Brews on Instagram"
              className="group w-9 h-9 inline-flex items-center justify-center border border-[#fff6ea]/25 text-[#fff6ea] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:-translate-y-0.5 hover:shadow-[0_4px_14px_rgba(224,77,31,0.34)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <InstagramIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
            </a>
            <a
              href={SOCIAL_LINKS.tiktok}
              target="_blank"
              rel="noreferrer"
              aria-label="Mulwa Brews on TikTok"
              className="group w-9 h-9 inline-flex items-center justify-center border border-[#fff6ea]/25 text-[#fff6ea] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:-translate-y-0.5 hover:shadow-[0_4px_14px_rgba(224,77,31,0.34)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <TikTokIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
            </a>
            <a
              href={SOCIAL_LINKS.x}
              target="_blank"
              rel="noreferrer"
              aria-label="Mulwa Brews on X"
              className="group w-9 h-9 inline-flex items-center justify-center border border-[#fff6ea]/25 text-[#fff6ea] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:-translate-y-0.5 hover:shadow-[0_4px_14px_rgba(224,77,31,0.34)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <XSocialIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
            </a>
            <a
              href={SOCIAL_LINKS.whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat with Mulwa Brews on WhatsApp"
              className="group w-9 h-9 inline-flex items-center justify-center border border-[#fff6ea]/25 text-[#fff6ea] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:-translate-y-0.5 hover:shadow-[0_4px_14px_rgba(224,77,31,0.34)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <WhatsAppIcon className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div className="md:col-span-3">
          <h3 className="font-display font-semibold text-sm opacity-60 m-0 mb-4">
            Explore
          </h3>
          <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={getRoutePath(item.id)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className="text-sm font-medium no-underline opacity-85 hover:opacity-100 hover:text-[#ff8f61] transition-colors"
                  style={{ color: '#fff6ea' }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact & payments */}
        <div className="md:col-span-4 flex flex-col gap-2.5 text-sm">
          <h3 className="font-display font-semibold text-sm opacity-60 m-0 mb-2">
            Visit &amp; pay
          </h3>
          <div className="opacity-85">{BAR_ADDRESS}</div>
          <div className="opacity-70">{BAR_HOURS}</div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1">
            <a
              href={CONTACT_PHONE_HREF}
              className="font-bold hover:underline underline-offset-4"
              style={{ color: '#ff8f61' }}
            >
              {CONTACT_PHONE_DISPLAY}
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="opacity-80 hover:opacity-100 hover:underline underline-offset-4"
              style={{ color: '#fff6ea' }}
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <div className="flex items-center gap-2 pt-3" aria-label="Accepted payment methods">
            <MpesaBadge className="h-6 w-auto" />
            <VisaBadge className="h-6 w-auto" />
            <MastercardBadge className="h-6 w-auto" />
          </div>
        </div>
      </div>

      {/* Developer credit */}
      <div className="border-t border-[#fff6ea]/12 py-4 px-5 sm:px-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs opacity-60">
          <span>© 2026 Mulwa Brews · Kilimani, Nairobi</span>
          <span>
            Designed &amp; developed by <strong className="font-bold text-[#fff6ea]">MULWA</strong>
          </span>
        </div>
      </div>
    </footer>
  );
};
