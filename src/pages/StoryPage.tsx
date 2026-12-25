/**
 * Mulwa Brews — Minimalist Story Page
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getDrinkVisualTheme } from '../lib/drinkPhotos';
import { getCocktailPath } from '../lib/routes';
import { ALL_DRINKS, TEAS } from '../lib/teas';
import comicStoryBarSceneImg from '../assets/images/andy_capp_patio_v1_1798185491795.webp';
import comicStoryBotanicalsImg from '../assets/images/andy_capp_prep_v1_1798185491377.webp';
import { DrinkPhoto } from '../components/DrinkPhoto';
import { Footer, type PageRoute } from '../components/Footer';

interface StoryPageProps {
  onNavigate: (route: PageRoute) => void;
  onSelectDrink: (slug: string) => void;
}

export const StoryPage: React.FC<StoryPageProps> = ({ onNavigate, onSelectDrink }) => (
  <main
    className="min-h-[100dvh] w-full flex flex-col"
    style={{ backgroundColor: '#fff6ea', color: '#2b0d07' }}
  >
    {/* Calm editorial intro with fine-art courtyard chameleon print */}
    <section className="max-w-7xl w-full mx-auto px-5 sm:px-10 pt-24 sm:pt-32 pb-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
      <div className="lg:col-span-6 flex flex-col justify-center">
        <h1 className="font-display font-extrabold text-4xl sm:text-6xl tracking-tight leading-[0.98] m-0 [text-wrap:balance]">
          Warm brass, wild colour, zero pretension
        </h1>
        <p className="text-base opacity-80 leading-relaxed mt-6 mb-0 max-w-xl">
          Mulwa Brews opened on Argwings Kodhek Road in Kilimani with a simple belief: a great
          Nairobi cocktail should taste bright, look unhurried in afternoon sunlight, and honour
          ingredients grown within a few hours of our bar.
        </p>
        <p className="text-base opacity-80 leading-relaxed mt-3 mb-8 max-w-xl">
          From Limuru spearmint and highland acacia honey to coastal mangoes and Nyeri espresso,
          every pour shifts with the seasons.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('cocktails')}
            className="bb-btn-coral inline-flex items-center gap-2 px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
          >
            <span>Explore cocktails</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('visit')}
            className="bb-btn-outline px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
          >
            Book a table
          </button>
        </div>
      </div>
      <div className="lg:col-span-6">
        <div className="w-full aspect-[4/3] bg-[#f7f2e3] border border-[#2b0d07]/14 overflow-hidden">
          <img
            src={comicStoryBarSceneImg}
            alt="Andy Capp-style vintage newspaper comic panel set on a sunny Kilimani garden patio with traffic peeking over the hedge. A woman in sunglasses holding a coupe points at a tiny potted mint plant and asks: Grown hours away from here? A bartender holding a brass watering can gestures toward the traffic and replies: From Limuru, in traffic, yes."
            className="w-full h-full object-contain block"
          />
        </div>
      </div>
    </section>

    {/* Clean warm amber band */}
    <section
      className="w-full border-y border-[#2b0d07]/20"
      style={{ backgroundColor: '#f7d55a', color: '#2b0d07' }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-10 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div>
          <div className="font-display font-extrabold text-5xl sm:text-6xl leading-none tabular-nums">
            {ALL_DRINKS.length}
          </div>
          <div className="text-sm font-medium mt-2 opacity-80">
            House cocktails &amp; zero-proof coolers
          </div>
        </div>
        <div>
          <div className="font-display font-extrabold text-5xl sm:text-6xl leading-none tabular-nums">
            {ALL_DRINKS.length}
          </div>
          <div className="text-sm font-medium mt-2 opacity-80">
            Swipeable pours on the bar
          </div>
        </div>
        <div>
          <div className="font-display font-extrabold text-5xl sm:text-6xl leading-none tabular-nums">
            3pm
          </div>
          <div className="text-sm font-medium mt-2 opacity-80">
            Tuesday through Sunday until 2am
          </div>
        </div>
      </div>
    </section>

    {/* Botanical fine-art study + calm craft notes */}
    <section className="max-w-7xl w-full mx-auto px-5 sm:px-10 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      <div className="lg:col-span-5">
        <div className="w-full aspect-[4/3] bg-[#f7f2e3] border border-[#2b0d07]/14 overflow-hidden">
          <img
            src={comicStoryBotanicalsImg}
            alt="Andy Capp-style vintage newspaper comic panel set in a sunlit botanical prep kitchen filled with crates of mangoes, limes, ginger, and hanging herbs. A proud mixologist beside a coiled glass clarifier dripping one clear drop says: Six hours. Clarified crystal clear. A skeptical Kenyan farmer in a sunhat and rubber boots replies: My tap does that free."
            className="w-full h-full object-contain block"
          />
        </div>
      </div>
      <div className="lg:col-span-7 flex flex-col">
        {[
          {
            title: 'Kenyan harvests first',
            body: 'We partner with growers across Limuru, Naivasha, Nyeri, and Kilifi for whole citrus, wild baobab, honey, ginger, and aromatic tea leaves.',
          },
          {
            title: 'Pressed daily, clarified clean',
            body: 'Every syrup and shrub is prepared in small batches before doors open — poured over clear ice inside considered glassware.',
          },
          {
            title: 'Equal craft, zero proof',
            body: 'Drinks like the Baobab Rose Cooler and Rift Valley Fizz receive the same botanical care and garnish balance as our spirited signatures.',
          },
        ].map((item) => (
          <div key={item.title} className="py-5 border-b border-[#2b0d07]/15 first:pt-0">
            <h2 className="font-display font-bold text-xl m-0 tracking-tight">{item.title}</h2>
            <p className="text-sm sm:text-base opacity-75 leading-relaxed mt-1.5 mb-0">
              {item.body}
            </p>
          </div>
        ))}
      </div>
    </section>

    {/* Edge-to-edge signature showcase linking directly to each drink page */}
    <section className="w-full">
      <div className="max-w-7xl mx-auto px-5 sm:px-10 mb-6">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight m-0">
          House signatures
        </h2>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#2b0d07]/20">
        {TEAS.map((tea) => {
          const theme = getDrinkVisualTheme(tea);
          return (
            <a
              key={tea.id}
              href={getCocktailPath(tea.slug)}
              onClick={(e) => {
                e.preventDefault();
                onSelectDrink(tea.slug);
              }}
              className="group flex flex-col text-center no-underline border-r last:border-r-0 border-[#2b0d07]/15 overflow-hidden"
              style={{
                backgroundColor: theme.baseHex,
                color: '#2b0d07',
              }}
            >
              <div className="w-full aspect-[4/5] overflow-hidden p-0">
                <div className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.04]">
                  <DrinkPhoto theme={theme} fallbackSrc={tea.glass.src} loading="lazy" />
                </div>
              </div>
              <div className="px-4 py-4 flex flex-col justify-center flex-1">
                <span className="font-display font-bold text-base tracking-tight">
                  {tea.name}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>

    <Footer onNavigate={onNavigate} />
  </main>
);
