/**
 * Mulwa Brews — Guest Voices Page
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getCocktailPath } from '../lib/routes';
import { CUSTOMER_VOICES } from '../lib/teas';
import { Footer, type PageRoute } from '../components/Footer';

interface VoicesPageProps {
  onNavigate: (route: PageRoute) => void;
  onSelectDrink: (slug: string) => void;
}

export const VoicesPage: React.FC<VoicesPageProps> = ({ onNavigate, onSelectDrink }) => (
  <main
    className="min-h-[100dvh] w-full flex flex-col"
    style={{ backgroundColor: '#fff6ea', color: '#2b0d07' }}
  >
    {/* Clean open pull quotes */}
    <section className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-10 pt-[68px] sm:pt-[76px] pb-14">
      <h1 className="sr-only">Guest voices</h1>
      <div className="flex flex-col">
        {CUSTOMER_VOICES.map((entry) => (
          <blockquote
            key={entry.name}
            className="m-0 py-10 sm:py-12 first:pt-4 sm:first:pt-5 border-b border-[#2b0d07]/15 grid grid-cols-1 lg:grid-cols-12 gap-6 items-baseline"
          >
            <div className="lg:col-span-3">
              <a
                href={getCocktailPath(entry.slug)}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectDrink(entry.slug);
                }}
                className="font-display font-bold text-sm text-[#e04d1f] no-underline hover:underline underline-offset-4"
              >
                {entry.drink}
              </a>
            </div>
            <p className="lg:col-span-6 font-display font-bold text-2xl sm:text-3xl leading-[1.2] tracking-tight m-0">
              “{entry.quote}”
            </p>
            <footer className="lg:col-span-3 lg:text-right">
              <div className="font-display font-semibold text-sm">{entry.name}</div>
              <div className="text-xs opacity-60 mt-0.5">{entry.role}</div>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>

    <section
      className="w-full border-y border-[#2b0d07]/20"
      style={{ backgroundColor: '#e04d1f', color: '#fff6ea' }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-10 py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight m-0">
            Pull up a stool
          </h2>
          <p className="text-sm sm:text-base opacity-90 mt-2 mb-0">
            Walk-ins welcome every afternoon, or reserve a patio table for the evening.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('visit')}
          className="bg-[#2b0d07] text-[#fff6ea] hover:bg-[#fff6ea] hover:text-[#2b0d07] transition-colors inline-flex items-center justify-center gap-2 px-8 py-3.5 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer border-0 shrink-0 whitespace-nowrap"
        >
          <span>Reserve a table</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>

    <Footer onNavigate={onNavigate} />
  </main>
);
