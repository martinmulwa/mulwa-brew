/**
 * Mulwa Brews — Rotating Kenyan-Character Story Comic Pool
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import cleanBreakComic from '../assets/images/kenyan_comic_cleanbreak_1798271227777.webp';
import dawaComic from '../assets/images/kenyan_comic_dawa_1798271222893.webp';
import espressoComic from '../assets/images/kenyan_comic_espresso_1798271224201.webp';
import negroniComic from '../assets/images/kenyan_comic_negroni_1798271225703.webp';
import saltedComic from '../assets/images/kenyan_comic_salted_1798271227326.webp';
import zeroProofComic from '../assets/images/kenyan_comic_zeroproof_1798271224484.webp';

export interface StoryComic {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
}

export const KENYAN_STORY_COMICS: readonly StoryComic[] = [
  {
    id: 'dawa',
    src: dawaComic,
    alt: "Andy Capp-style vintage newspaper comic panel with Kenyan characters at a Kilimani bar. A grinning uncle holds a honey-dipper Dawa beside four empty glasses and says: It's only for my throat. A deadpan bartender replies: Aye. That's your fourth prescription.",
  },
  {
    id: 'espresso',
    src: espressoComic,
    alt: 'Andy Capp-style vintage newspaper comic panel with Kenyan characters at a Nairobi bar table. A wide-eyed man holding an espresso martini says: Just one quick drink, I swear. His exhausted friend pointing at his watch replies: You said that on Friday.',
  },
  {
    id: 'zero-proof',
    src: zeroProofComic,
    alt: 'Andy Capp-style vintage newspaper comic panel with Kenyan characters on a sunny Nairobi patio. A smugly grinning woman holding a zero-proof cooler says: Zero proof. I remember everything. A sweating man loosening his collar replies: How much for your silence?',
  },
  {
    id: 'negroni',
    src: negroniComic,
    alt: 'Andy Capp-style vintage newspaper comic panel with Kenyan characters at a Nairobi bar counter. A glum office worker looking at a Negroni says: Bitter, strong, ruins my sleep. A deadpan bartender replies: Just like your boss, then?',
  },
  {
    id: 'salted',
    src: saltedComic,
    alt: 'Andy Capp-style vintage newspaper comic panel with Kenyan characters at a Kilimani bar counter. A skeptical woman holding a salted Paloma asks: Why is the rim salted? A smirking bartender replies: Saves time on the Uber.',
  },
  {
    id: 'clean-break',
    src: cleanBreakComic,
    alt: "Andy Capp-style vintage newspaper comic panel with Kenyan characters at a Nairobi neighborhood bar. A deadpan bartender beside five stacked empty glasses says: She said one more, she's gone. A grinning regular in a flat cap raising a pink coupe replies: Pour two. I hate goodbyes.",
  },
];

const LAST_COMIC_STORAGE_KEY = 'mulwa-brews-last-story-comic';

/**
 * Picks a random comic index from the pool, avoiding repeating the previous
 * page-load selection when more than one comic is available.
 */
export function pickNextStoryComicIndex(): number {
  const count = KENYAN_STORY_COMICS.length;
  if (count <= 1) return 0;

  let previous = -1;
  try {
    const raw = window.sessionStorage.getItem(LAST_COMIC_STORAGE_KEY);
    if (raw !== null) {
      const parsed = Number.parseInt(raw, 10);
      if (Number.isInteger(parsed) && parsed >= 0 && parsed < count) {
        previous = parsed;
      }
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }

  let next = Math.floor(Math.random() * count);
  if (previous >= 0 && next === previous) {
    next = (next + 1 + Math.floor(Math.random() * (count - 1))) % count;
  }

  try {
    window.sessionStorage.setItem(LAST_COMIC_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage write errors.
  }

  return next;
}
