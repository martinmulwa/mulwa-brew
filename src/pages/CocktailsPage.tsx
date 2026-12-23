/**
 * Mulwa Brews — Minimalist Cocktails Shop
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import React, { useMemo, useState } from 'react';
import { Plus, RotateCcw, Search } from 'lucide-react';
import { getDrinkVisualTheme } from '../lib/drinkPhotos';
import { formatPrice } from '../lib/math';
import { getCocktailPath } from '../lib/routes';
import {
  ALL_DRINKS,
  DRINK_CATEGORIES,
  filterDrinks,
  type DrinkCategory,
  type TeaDefinition,
} from '../lib/teas';
import { DrinkPhoto } from '../components/DrinkPhoto';
import { Footer, type PageRoute } from '../components/Footer';

interface CocktailsPageProps {
  onAddDrink: (drink: TeaDefinition) => void;
  onSelectDrink: (slug: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export const CocktailsPage: React.FC<CocktailsPageProps> = ({
  onAddDrink,
  onSelectDrink,
  onNavigate,
}) => {
  const [category, setCategory] = useState<'All' | DrinkCategory>('All');
  const [query, setQuery] = useState('');
  const [addedId, setAddedId] = useState<string | null>(null);

  const visibleDrinks = useMemo(
    () => filterDrinks(ALL_DRINKS, category, query),
    [category, query]
  );

  const handleAdd = (drink: TeaDefinition) => {
    onAddDrink(drink);
    setAddedId(drink.id);
    window.setTimeout(() => setAddedId((cur) => (cur === drink.id ? null : cur)), 900);
  };

  return (
    <main
      className="min-h-[100dvh] w-full flex flex-col"
      style={{ backgroundColor: '#fff6ea', color: '#2b0d07' }}
    >
      <div className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-10 pt-24 sm:pt-28 pb-6">
        <h1 className="sr-only">Cocktails</h1>
        {/* Wrapping filter tabs + clean search line */}
        <section
          aria-label="Filter cocktails"
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 mb-10 border-b border-[#2b0d07]/15"
        >
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Drink categories"
          >
            {DRINK_CATEGORIES.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(item)}
                  className="font-display font-semibold text-xs px-4 py-2 cursor-pointer whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: active ? '#2b0d07' : 'transparent',
                    color: active ? '#fff6ea' : '#2b0d07',
                    border: active ? '1.5px solid #2b0d07' : '1.5px solid rgba(43, 13, 7, 0.22)',
                  }}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 w-full lg:w-auto">
            <label className="relative flex items-center w-full lg:w-72">
              <Search className="w-4 h-4 absolute left-0 opacity-45 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search drinks or ingredients…"
                aria-label="Search cocktails"
                className="bb-input-line pl-7 pr-2 text-sm placeholder:text-[#2b0d07]/45"
              />
            </label>
            {(category !== 'All' || query.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setQuery('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer bg-transparent border-0 p-0 whitespace-nowrap hover:underline"
                style={{ color: '#e04d1f' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </section>

        {/* Minimalist product grid: glass + name + price + add button */}
        {visibleDrinks.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display font-bold text-2xl m-0">No pours match your search</p>
            <p className="text-sm opacity-70 mt-2 mb-6">
              Try another ingredient or browse the full menu.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setQuery('');
              }}
              className="bb-btn-sharp px-7 py-3 text-xs font-display font-bold uppercase tracking-[0.1em] cursor-pointer"
            >
              Show all drinks
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {visibleDrinks.map((drink) => {
              const isAdded = addedId === drink.id;
              const href = getCocktailPath(drink.slug);
              const theme = getDrinkVisualTheme(drink);
              return (
                <article key={drink.id} className="group flex flex-col h-full">
                  <figure className="m-0 flex flex-col">
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectDrink(drink.slug);
                      }}
                      className="aspect-[4/5] overflow-hidden p-0 block no-underline"
                      style={{
                        backgroundColor: theme.baseHex,
                        backgroundImage: theme.isCutout ? theme.stageGradient : undefined,
                      }}
                      aria-label={`View ${drink.name} details`}
                    >
                      <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                        <DrinkPhoto
                          theme={theme}
                          fallbackSrc={drink.glass.src}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </a>
                    <figcaption className="font-caption text-[14.5px] leading-snug text-[#2b0d07]/82 pt-2.5 pb-2 border-b border-[#2b0d07]/12 min-h-[2.8rem]">
                      {theme.caption}
                    </figcaption>
                  </figure>

                  <div className="pt-3 flex flex-col gap-3 flex-1">
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectDrink(drink.slug);
                      }}
                      className="flex items-baseline justify-between gap-3 no-underline"
                      style={{ color: '#2b0d07' }}
                    >
                      <h2 className="font-display font-bold text-xl tracking-tight m-0 leading-tight group-hover:text-[#e04d1f] transition-colors">
                        {drink.name}
                      </h2>
                      <span className="font-display font-bold text-base tabular-nums shrink-0 opacity-85">
                        {formatPrice(drink.priceCents)}
                      </span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleAdd(drink)}
                      className="bb-btn-sharp mt-auto w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-display font-bold uppercase tracking-[0.08em] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isAdded ? 'Added to tab' : 'Add to tab'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      <Footer onNavigate={onNavigate} />
    </main>
  );
};
