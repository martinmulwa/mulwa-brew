/**
 * Mulwa Brews — Minimalist Site Menu Drawer
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React from 'react';
import { X } from 'lucide-react';
import { getDrinkVisualTheme } from '../lib/drinkPhotos';
import { getRoutePath } from '../lib/routes';
import { SOCIAL_LINKS, TEAS } from '../lib/teas';
import {
  InstagramIcon,
  MastercardBadge,
  MpesaBadge,
  TikTokIcon,
  VisaBadge,
  WhatsAppIcon,
  XSocialIcon,
} from './BrandIcons';
import type { PageRoute } from './Footer';
import { MulwaLogo } from './Icons';

interface MenuPanelProps {
  open: boolean;
  currentRoute: PageRoute | 'cocktail-detail';
  activeTeaIndex: number;
  cartCount: number;
  navBottom: number;
  isUpright: boolean;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
  onSelectHeroDrink: (idx: number) => void;
}

const MENU_ROUTES: readonly { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Bar' },
  { id: 'cocktails', label: 'Cocktails' },
  { id: 'story', label: 'Our Story' },
  { id: 'voices', label: 'Voices' },
  { id: 'visit', label: 'Visit & Book' },
];

export const MenuPanel: React.FC<MenuPanelProps> = ({
  open,
  currentRoute,
  activeTeaIndex,
  cartCount,
  onClose,
  onNavigate,
  onSelectHeroDrink,
}) => {
  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-[#2b0d07]/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Site menu"
        className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[380px] flex flex-col justify-between p-5 sm:p-7"
        style={{
          backgroundColor: '#fff6ea',
          borderLeft: '1.5px solid #2b0d07',
          color: '#2b0d07',
          paddingBottom: 'max(20px, env(safe-area-inset-bottom))',
        }}
      >
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#2b0d07]/20">
            <span className="inline-flex items-center gap-2 font-display font-extrabold uppercase tracking-[0.05em] text-sm">
              <MulwaLogo className="w-6 h-5" />
              <span>Mulwa Brews</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="w-9 h-9 flex items-center justify-center cursor-pointer bg-transparent border border-[#2b0d07]/20 hover:bg-[#2b0d07] hover:text-[#fff6ea] transition-colors"
              style={{ color: '#2b0d07' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav aria-label="Menu navigation" className="flex flex-col mt-2">
            {MENU_ROUTES.map((item) => {
              const active =
                currentRoute === item.id ||
                (currentRoute === 'cocktail-detail' && item.id === 'cocktails');
              return (
                <a
                  key={item.id}
                  href={getRoutePath(item.id)}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onClose();
                    onNavigate(item.id);
                  }}
                  className="group flex items-center justify-between text-left py-3 border-b border-[#2b0d07]/12 no-underline transition-colors hover:text-[#e04d1f]"
                  style={{ color: active ? '#e04d1f' : '#2b0d07' }}
                >
                  <span className="font-display font-bold text-2xl tracking-tight leading-none">
                    {item.label}
                  </span>
                </a>
              );
            })}
            <a
              href={getRoutePath('tab')}
              aria-current={currentRoute === 'tab' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onClose();
                onNavigate('tab');
              }}
              className="flex items-center justify-between text-left py-3 border-b border-[#2b0d07]/12 no-underline hover:opacity-75 transition-opacity"
              style={{ color: '#e04d1f' }}
            >
              <span className="font-display font-bold text-2xl tracking-tight leading-none">
                My tab
              </span>
              {cartCount > 0 && (
                <span className="text-sm font-bold tabular-nums">{cartCount}</span>
              )}
            </a>
          </nav>

          {/* Compact signature jumps */}
          <div className="mt-5 grid grid-cols-4 gap-2">
            {TEAS.map((tea, idx) => {
              const theme = getDrinkVisualTheme(tea);
              return (
                <button
                  key={tea.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectHeroDrink(idx);
                  }}
                  className="p-0 flex flex-col items-center cursor-pointer border-0 transition-transform hover:-translate-y-0.5 overflow-hidden"
                  style={{
                    backgroundColor: theme.baseHex,
                    outline:
                      currentRoute === 'home' && activeTeaIndex === idx
                        ? '1.5px solid #2b0d07'
                        : 'none',
                    color: '#2b0d07',
                  }}
                >
                  <div className="w-full aspect-[4/5] overflow-hidden">
                    <img
                      src={theme.photoSrc}
                      alt=""
                      className="w-full h-full object-cover block"
                      style={{ objectPosition: theme.imgPosition }}
                    />
                  </div>
                  <span className="text-[11px] font-medium truncate w-full text-center px-1 py-1.5">
                    {tea.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-[#2b0d07]/12 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="group w-8 h-8 inline-flex items-center justify-center border border-[#2b0d07]/20 text-[#2b0d07] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:text-[#fff6ea] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(224,77,31,0.28)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <InstagramIcon className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
              </a>
              <a
                href={SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
                className="group w-8 h-8 inline-flex items-center justify-center border border-[#2b0d07]/20 text-[#2b0d07] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:text-[#fff6ea] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(224,77,31,0.28)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <TikTokIcon className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
              </a>
              <a
                href={SOCIAL_LINKS.x}
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="group w-8 h-8 inline-flex items-center justify-center border border-[#2b0d07]/20 text-[#2b0d07] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:text-[#fff6ea] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(224,77,31,0.28)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <XSocialIcon className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
              </a>
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="group w-8 h-8 inline-flex items-center justify-center border border-[#2b0d07]/20 text-[#2b0d07] hover:bg-[#e04d1f] hover:border-[#e04d1f] hover:text-[#fff6ea] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(224,77,31,0.28)] active:translate-y-0 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e04d1f] transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:scale-110 motion-reduce:transition-none" />
              </a>
            </div>
            <div className="flex items-center gap-1.5" aria-label="Accepted payments">
              <MpesaBadge className="h-5 w-auto" />
              <VisaBadge className="h-5 w-auto" />
              <MastercardBadge className="h-5 w-auto" />
            </div>
          </div>
          <div className="text-xs opacity-55">
            By <strong className="font-semibold">MULWA</strong>
          </div>
        </div>
      </aside>
    </>
  );
};
