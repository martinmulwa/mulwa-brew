/**
 * Mulwa Brews — Sharp Editorial Top Navigation Bar
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React from 'react';
import { formatCartAccessibleLabel } from '../lib/cart';
import type { SceneLayout } from '../lib/math';
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_HREF } from '../lib/teas';
import { getRoutePath } from '../lib/routes';
import type { PageRoute } from './Footer';
import { BasketIcon, MulwaLogo } from './Icons';

interface NavbarProps {
  layout: SceneLayout;
  currentRoute: PageRoute | 'cocktail-detail';
  menuOpen: boolean;
  cartCount: number;
  basketSquashKey: number;
  badgePopKey: number;
  badgeIsFirst: boolean;
  basketRef: React.RefObject<HTMLSpanElement | null>;
  onNavigate: (route: PageRoute) => void;
  onPrefetchRoute?: (route: PageRoute) => void;
  onToggleMenu: () => void;
}

const NAV_LINKS: readonly { id: PageRoute; label: string }[] = [
  { id: 'cocktails', label: 'Cocktails' },
  { id: 'story', label: 'Story' },
  { id: 'voices', label: 'Voices' },
  { id: 'visit', label: 'Visit' },
];

export const Navbar: React.FC<NavbarProps> = ({
  layout,
  currentRoute,
  menuOpen,
  cartCount,
  basketSquashKey,
  badgePopKey,
  badgeIsFirst,
  basketRef,
  onNavigate,
  onPrefetchRoute,
  onToggleMenu,
}) => {
  const { isUpright, u, navHeight, width, height } = layout;
  const isSubpage = currentRoute !== 'home';
  const isShortLandscape = !isUpright && height < 520;
  const showDesktopLinks = !isUpright && width >= 820 && !isShortLandscape;
  const showPhone = !isUpright && width >= 1180 && !isShortLandscape;
  const fontSize = isUpright ? 13 : Math.max(12.5, Math.min(14.5, 13.5 * u));
  const barHeight = isUpright ? Math.min(58, navHeight + 6) : Math.max(54, Math.min(72, navHeight));
  const cartBtnHeight = isUpright || isShortLandscape ? 36 : 40;
  const basketSize = isUpright || isShortLandscape ? 16 : 17;

  return (
    <header
      className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between bb-anim-nav"
      style={{
        height: `calc(${barHeight}px + env(safe-area-inset-top))`,
        paddingTop: 'env(safe-area-inset-top)',
        paddingLeft: isUpright ? '16px' : `${Math.max(22, 42 * u)}px`,
        paddingRight: isUpright ? '16px' : `${Math.max(22, 42 * u)}px`,
        backgroundColor: isSubpage ? 'rgba(255, 246, 234, 0.94)' : 'transparent',
        borderBottom: isSubpage
          ? '1.5px solid #2b0d07'
          : '1px solid rgba(43, 13, 7, 0.14)',
        backdropFilter: isSubpage ? 'blur(12px)' : undefined,
        WebkitBackdropFilter: isSubpage ? 'blur(12px)' : undefined,
      }}
    >
      {/* Left brand mark */}
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('home');
        }}
        aria-label="Mulwa Brews home"
        className="flex items-center gap-2 shrink-0 cursor-pointer py-1 transition-opacity hover:opacity-75 no-underline"
        style={{ color: '#2b0d07' }}
      >
        <MulwaLogo className={isUpright ? 'w-7 h-6' : 'w-8 h-7'} />
        <span
          className="font-display font-extrabold uppercase tracking-[0.04em] leading-none whitespace-nowrap"
          style={{ fontSize: isUpright ? '14px' : '15.5px' }}
        >
          Mulwa
        </span>
      </a>

      {/* Center links */}
      {showDesktopLinks && (
        <nav
          aria-label="Primary navigation"
          className="flex items-center"
          style={{ gap: `${Math.max(28, 46 * u)}px` }}
        >
          {NAV_LINKS.map((item) => {
            const active =
              currentRoute === item.id ||
              (currentRoute === 'cocktail-detail' && item.id === 'cocktails');
            return (
              <a
                key={item.id}
                href={getRoutePath(item.id)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id);
                }}
                onMouseEnter={() => onPrefetchRoute?.(item.id)}
                onFocus={() => onPrefetchRoute?.(item.id)}
                aria-current={active ? 'page' : undefined}
                data-active={active ? 'true' : undefined}
                className="bb-nav-link font-display font-bold uppercase tracking-[0.08em] cursor-pointer no-underline whitespace-nowrap"
                style={{ fontSize: `${Math.max(11.5, Math.min(13, fontSize - 1))}px`, color: '#2b0d07' }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}

      {/* Right actions */}
      <div className="flex items-center shrink-0 gap-3 sm:gap-5">
        {showPhone && (
          <a
            href={CONTACT_PHONE_HREF}
            className="bb-nav-link font-display font-semibold text-xs tracking-[0.04em] whitespace-nowrap"
            style={{ color: '#2b0d07' }}
          >
            {CONTACT_PHONE_DISPLAY}
          </a>
        )}

        <button
          type="button"
          onClick={() => onNavigate('tab')}
          onMouseEnter={() => onPrefetchRoute?.('tab')}
          onFocus={() => onPrefetchRoute?.('tab')}
          aria-label={formatCartAccessibleLabel(cartCount)}
          aria-current={currentRoute === 'tab' ? 'page' : undefined}
          className="bb-btn-coral relative flex items-center justify-center cursor-pointer font-display font-bold uppercase tracking-[0.07em] whitespace-nowrap shrink-0"
          style={{
            height: `${cartBtnHeight}px`,
            paddingLeft: isUpright ? '12px' : '16px',
            paddingRight: isUpright ? '12px' : '16px',
            gap: '7px',
            fontSize: isUpright ? '11.5px' : '12px',
          }}
        >
          <span
            key={`basket-${basketSquashKey}`}
            ref={basketRef}
            className={`relative inline-flex items-center justify-center shrink-0 ${
              basketSquashKey > 0 ? 'bb-basket-squash' : ''
            }`}
            style={{ width: `${basketSize}px`, height: `${basketSize}px` }}
          >
            <BasketIcon className="w-full h-full" />
          </span>
          <span>Tab</span>
          {cartCount > 0 && (
            <span
              key={`badge-${badgePopKey}`}
              aria-hidden="true"
              className={`ml-0.5 px-1.5 py-0.5 bg-[#2b0d07] text-[#fff6ea] text-[10px] font-bold leading-none tabular-nums ${
                badgePopKey > 0
                  ? badgeIsFirst
                    ? 'bb-badge-pop-first'
                    : 'bb-badge-pop-repeat'
                  : ''
              }`}
            >
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="relative flex items-center justify-center cursor-pointer shrink-0 border-0 bg-transparent transition-opacity hover:opacity-65"
          style={{
            width: '34px',
            height: '34px',
            color: '#2b0d07',
          }}
        >
          <span
            className="absolute block h-[2px] w-6 transition-transform duration-300"
            style={{
              backgroundColor: '#2b0d07',
              transform: menuOpen ? 'translateY(0) rotate(45deg)' : 'translateY(-4px)',
            }}
          />
          <span
            className="absolute block h-[2px] w-6 transition-transform duration-300"
            style={{
              backgroundColor: '#2b0d07',
              transform: menuOpen ? 'translateY(0) rotate(-45deg)' : 'translateY(4px)',
            }}
          />
        </button>
      </div>
    </header>
  );
};
