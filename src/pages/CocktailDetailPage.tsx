/**
 * Mulwa Brews — Dedicated Cocktail Detail Page
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus } from 'lucide-react';
import { getDrinkVisualTheme } from '../lib/drinkPhotos';
import { formatPrice } from '../lib/math';
import { getCocktailPath } from '../lib/routes';
import { ALL_DRINKS, type TeaDefinition } from '../lib/teas';
import { DrinkPhoto } from '../components/DrinkPhoto';
import { Footer, type PageRoute } from '../components/Footer';

interface CocktailDetailPageProps {
  drink: TeaDefinition;
  onAddDrink: (drink: TeaDefinition, qty: number) => void;
  onSelectDrink: (slug: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const CocktailDetailPage: React.FC<CocktailDetailPageProps> = ({
  drink,
  onAddDrink,
  onSelectDrink,
  onNavigate,
}) => {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQty(1);
    setAdded(false);
    document.title = `${drink.name} — Mulwa Brews`;
  }, [drink.id, drink.name]);

  const related = ALL_DRINKS.filter((d) => d.id !== drink.id).slice(0, 3);
  const heroTheme = getDrinkVisualTheme(drink);

  const handleAdd = () => {
    onAddDrink(drink, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const specs: readonly { label: string; value: string }[] = [
    { label: 'Category', value: drink.category },
    { label: 'Base & strength', value: drink.strength },
    { label: 'Glassware', value: drink.glassType },
    { label: 'Serve', value: drink.serveStyle },
    { label: 'Garnish', value: drink.garnish },
    { label: 'Source', value: drink.origin },
    { label: 'Pairs well with', value: drink.pairing },
  ];

  return (
    <main
      className="min-h-[100dvh] w-full flex flex-col"
      style={{ backgroundColor: '#fff6ea', color: '#2b0d07' }}
    >
      <div className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-10 pt-24 sm:pt-32 pb-8">
        <a
          href="/cocktails"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('cocktails');
          }}
          className="inline-flex items-center gap-2 text-sm font-medium opacity-70 hover:opacity-100 hover:text-[#e04d1f] transition-colors mb-8 no-underline"
          style={{ color: '#2b0d07' }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All cocktails</span>
        </a>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sculptural studio photograph with editorial caption */}
          <figure className="lg:col-span-6 m-0">
            <div
              className="aspect-[4/5] overflow-hidden p-0"
              style={{
                backgroundColor: heroTheme.baseHex,
                backgroundImage: heroTheme.isCutout ? heroTheme.stageGradient : undefined,
              }}
            >
              <DrinkPhoto theme={heroTheme} fallbackSrc={drink.glass.src} />
            </div>
            <figcaption className="font-caption text-base sm:text-[17px] leading-snug text-[#2b0d07]/82 pt-3 pb-1 text-center">
              {heroTheme.caption}
            </figcaption>
          </figure>

          {/* Complete drink profile */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-[#2b0d07]/15">
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-[1.02] m-0">
                {drink.name}
              </h1>
              <span className="font-display font-extrabold text-xl sm:text-2xl tabular-nums shrink-0 text-[#e04d1f]">
                {formatPrice(drink.priceCents)}
              </span>
            </div>

            <p className="text-base sm:text-lg leading-relaxed opacity-85 mt-6 mb-8">
              {drink.notes}
            </p>

            {/* Quantity stepper + add to tab */}
            <div className="flex flex-nowrap items-center gap-3 pb-8 border-b border-[#2b0d07]/15">
              <div className="inline-flex items-center border-[1.5px] border-[#2b0d07] h-12 shrink-0">
                <button
                  type="button"
                  onClick={() => setQty((n) => Math.max(1, n - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 sm:w-11 h-full flex items-center justify-center cursor-pointer bg-transparent border-0 hover:bg-[#2b0d07] hover:text-[#fff6ea] transition-colors"
                  style={{ color: '#2b0d07' }}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 sm:w-10 text-center text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((n) => Math.min(20, n + 1))}
                  aria-label="Increase quantity"
                  className="w-10 sm:w-11 h-full flex items-center justify-center cursor-pointer bg-transparent border-0 hover:bg-[#2b0d07] hover:text-[#fff6ea] transition-colors"
                  style={{ color: '#2b0d07' }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="bb-btn-coral flex-1 min-w-0 h-12 inline-flex items-center justify-center gap-2 px-4 sm:px-7 text-[11px] sm:text-xs font-display font-bold uppercase tracking-[0.07em] sm:tracking-[0.1em] whitespace-nowrap cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Added to tab</span>
                  </>
                ) : (
                  <span>Add to tab · {formatPrice(drink.priceCents * qty)}</span>
                )}
              </button>
            </div>

            {/* Clean specification list */}
            <dl className="m-0 pt-2">
              {specs.map((row) => (
                <div
                  key={row.label}
                  className="py-3.5 border-b border-[#2b0d07]/12 flex items-baseline justify-between gap-6 text-sm"
                >
                  <dt className="opacity-60 font-medium shrink-0">{row.label}</dt>
                  <dd className="m-0 text-right font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>

            {/* Full ingredients */}
            <div className="pt-7">
              <h2 className="font-display font-bold text-base m-0 mb-3">Ingredients</h2>
              <ul className="list-none p-0 m-0 flex flex-wrap gap-2">
                {drink.ingredientList.map((item) => (
                  <li
                    key={item}
                    className="px-3 py-1.5 text-xs font-medium border border-[#2b0d07]/20"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Minimalist related pours */}
        <section className="mt-20 pt-10 border-t border-[#2b0d07]/15">
          <div className="flex items-baseline justify-between gap-4 mb-8">
            <h2 className="font-display font-extrabold text-2xl tracking-tight m-0">
              More pours
            </h2>
            <a
              href="/cocktails"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('cocktails');
              }}
              className="text-sm font-medium underline underline-offset-4 hover:text-[#e04d1f]"
              style={{ color: '#2b0d07' }}
            >
              View all
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-10">
            {related.map((item) => {
              const itemTheme = getDrinkVisualTheme(item);
              return (
                <a
                  key={item.id}
                  href={getCocktailPath(item.slug)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectDrink(item.slug);
                  }}
                  className="group block no-underline"
                  style={{ color: '#2b0d07' }}
                >
                  <figure className="m-0">
                    <div
                      className="aspect-[4/5] overflow-hidden p-0"
                      style={{
                        backgroundColor: itemTheme.baseHex,
                        backgroundImage: itemTheme.isCutout ? itemTheme.stageGradient : undefined,
                      }}
                    >
                      <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                        <DrinkPhoto
                          theme={itemTheme}
                          fallbackSrc={item.glass.src}
                          loading="lazy"
                        />
                      </div>
                    </div>
                    <figcaption className="font-caption text-[14px] leading-snug text-[#2b0d07]/78 pt-2.5">
                      {itemTheme.caption}
                    </figcaption>
                  </figure>
                  <div className="pt-2.5 flex items-baseline justify-between gap-3">
                    <span className="font-display font-bold text-lg tracking-tight group-hover:text-[#e04d1f] transition-colors">
                      {item.name}
                    </span>
                    <span className="font-display font-bold text-sm tabular-nums opacity-80 shrink-0">
                      {formatPrice(item.priceCents)}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      </div>
      <Footer onNavigate={onNavigate} />
    </main>
  );
};
