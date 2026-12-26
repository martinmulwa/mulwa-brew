# Mulwa Brews

Web app for **Mulwa Brews**, a botanical cocktail bar on Argwings Kodhek Road in Kilimani, Nairobi.

Features an infinitely swipeable cocktail showcase with studio photography and damped liquid-slosh transitions, a 39-drink menu (10 Signature, 10 Spirit-Forward, 10 Refreshing, 9 Zero-Proof), vintage *Andy Capp*-style comic panels on the Story page, a local order tab with receipts, and a table reservation form.

![Mulwa Brews cocktail showcase showing the Mango Chilli Sour with seamless swipe arrows](public/assets/aistudio/image_9e13d3c2.png)

## Features

- **Bar showcase (`/`)**
  - Seamless infinite carousel across all 39 drinks with live adjacent-slide peeking and backdrop cross-fade.
  - Touch drag, trackpad/shift-wheel swipe, keyboard arrows (`←` / `→`), and zero-overlap ≥44px ink-blended arrow buttons from `320px` phones through widescreen displays.
  - 39 dark-field studio photographs blended seamlessly on flat solid matte backdrops with softly balanced glass outlines and liquid-slosh transitions.
  - Clickable drink names open the drink's detail page with context-aware `Back to bar` navigation returning to the same pour.
  - Quick `Add to tab` action with parabolic flying-glass animation and reduced-motion support.
- **Cocktails menu (`/cocktails`)** — Searchable, category-filtered grid (`All`, `Signature`, `Spirit-Forward`, `Refreshing`, `Zero-Proof`) showing studio photography, prices, and direct tab actions.
- **Drink detail (`/cocktails/:slug`)** — Glassware, strength/base, ingredients, garnish, origin, serve style, pairing note, quantity picker, smart back navigation, and related pours.
- **Our Story (`/story`)** — Fast WebP bar interior photograph, a rotating pool of 6 Kenyan-character vintage newspaper comic panels picked randomly on each reload, sourcing notes, bar stats, and house signature cards.
- **Guest Voices (`/voices`)** — Regular reviews linked directly to featured drinks.
- **Visit & Reserve (`/visit`)** — Address, hours, phone/email, social links, accepted payment badges (`M-Pesa`, `Visa`, `Mastercard`), and a validated booking form storing confirmation codes (`KL-XXX`) locally.
- **My Tab (`/tab`)** — Persistent cart with quantity controls, subtotals, payment selection (`M-Pesa`, `Card`, `Cash`), receipts, and recent order history.
- **Routing & SEO** — Clean History API URLs with legacy alias support (`/drinks`, `/menu`, `/about`, `/reviews`, `/book`, `/contact`, `/cart`) and `#/...` hash upgrade, custom SVG favicon, web manifest, per-route titles/descriptions, OpenGraph/Twitter cards, and `BarOrPub` JSON-LD.

## Drink Catalog (39 Pours)

| Drink | Slug | Category | Glassware | Price |
| --- | --- | --- | --- | --- |
| Hibiscus Sour | `hibiscus-sour` | Signature | Crystal Coupe | KSh 850 |
| Blue Pea Spritz | `blue-pea-spritz` | Signature | Balloon Glass | KSh 950 |
| Kilimani Dawa | `kilimani-dawa` | Signature | Cut Rocks | KSh 900 |
| Savannah Mint | `savannah-mint` | Signature | Fluted Collins | KSh 880 |
| Mango Chilli Sour | `mango-chilli-sour` | Spirit-Forward | Crystal Coupe | KSh 920 |
| Passion Spritz | `passion-spritz` | Refreshing | Balloon Glass | KSh 980 |
| Tamarind Espresso | `tamarind-espresso` | Spirit-Forward | Cut Rocks | KSh 1,050 |
| Baobab Rose Cooler | `baobab-rose-cooler` | Zero-Proof | Fluted Collins | KSh 650 |
| Rift Valley Fizz | `rift-valley-fizz` | Zero-Proof | Balloon Glass | KSh 620 |
| Cardamom Negroni | `cardamom-negroni` | Spirit-Forward | Cut Rocks | KSh 1,020 |
| Naivasha Paloma | `naivasha-paloma` | Refreshing | Highball | KSh 940 |
| Lamu Pineapple Mule | `lamu-pineapple-mule` | Refreshing | Brass Highball | KSh 960 |
| Lemongrass Gimlet | `lemongrass-gimlet` | Signature | Nick & Nora | KSh 930 |
| Smoked Chai Old Fashioned | `smoked-chai-old-fashioned` | Spirit-Forward | Cut Rocks | KSh 1,120 |
| Meru Plum Bellini | `meru-plum-bellini` | Refreshing | Tulip Flute | KSh 990 |
| Coastal Coconut Sour | `coastal-coconut-sour` | Signature | Crystal Coupe | KSh 950 |
| Kirinyaga Espresso | `kirinyaga-espresso` | Spirit-Forward | Martini Coupe | KSh 1,080 |
| Turmeric Citrus Tonic | `turmeric-citrus-tonic` | Zero-Proof | Fluted Collins | KSh 680 |
| Guava Thyme Spritz | `guava-thyme-spritz` | Zero-Proof | Balloon Glass | KSh 640 |
| Elgon Honey Fizz | `elgon-honey-fizz` | Signature | Fluted Collins | KSh 940 |
| Karen Rosemary Sour | `karen-rosemary-sour` | Signature | Crystal Coupe | KSh 960 |
| Mombasa Tamarind Colada | `mombasa-tamarind-colada` | Refreshing | Balloon Glass | KSh 970 |
| Nakuru Berry Spritz | `nakuru-berry-spritz` | Refreshing | Balloon Glass | KSh 990 |
| Kisumu Ginger Mule | `kisumu-ginger-lime-mule` | Refreshing | Brass Highball | KSh 920 |
| Kericho Bergamot Martini | `kericho-bergamot-martini` | Spirit-Forward | Nick & Nora | KSh 1,060 |
| Tsavo Smoked Mezcal | `tsavo-smoked-mezcal` | Spirit-Forward | Cut Rocks | KSh 1,140 |
| Nanyuki Spiced Punch | `nanyuki-spiced-rum-punch` | Spirit-Forward | Crystal Coupe | KSh 1,040 |
| Watamu Passion Cooler | `watamu-passion-ginger-cooler` | Zero-Proof | Balloon Glass | KSh 660 |
| Limuru Cucumber Tonic | `limuru-cucumber-mint-tonic` | Zero-Proof | Fluted Collins | KSh 630 |
| Nyeri Honey Bellini | `nyeri-honey-bellini` | Signature | Tulip Flute | KSh 980 |
| Malindi Mango Highball | `malindi-mango-highball` | Signature | Fluted Collins | KSh 940 |
| Samburu Spiced Sour | `samburu-spiced-sour` | Spirit-Forward | Crystal Coupe | KSh 1,090 |
| Eldoret Espresso Negroni | `eldoret-espresso-negroni` | Spirit-Forward | Cut Rocks | KSh 1,100 |
| Diani Lychee Spritz | `diani-lychee-spritz` | Refreshing | Balloon Glass | KSh 970 |
| Aberdare Elderflower Fizz | `aberdare-elderflower-fizz` | Refreshing | Balloon Glass | KSh 950 |
| Narok Blood Orange Mule | `narok-blood-orange-mule` | Refreshing | Brass Highball | KSh 960 |
| Kakamega Hibiscus Tonic | `kakamega-hibiscus-tonic` | Zero-Proof | Fluted Collins | KSh 660 |
| Kitale Peach Verbena | `kitale-peach-verbena` | Zero-Proof | Balloon Glass | KSh 650 |
| Laikipia Rosemary Cooler | `laikipia-rosemary-cooler` | Zero-Proof | Cut Rocks | KSh 680 |

## Project Structure

```text
├── public/
│   ├── assets/aistudio/image_9e13d3c2.png # Showcase screenshot used in this README
│   ├── cocktails/              # Studio glass cutouts (used as fallback assets)
│   ├── body-mask.png           # Mask asset for archived WebGL stage
│   ├── favicon.svg             # Vector favicon and touch icon
│   ├── first-frame.webp        # OpenGraph / Twitter preview image
│   └── site.webmanifest        # Web app manifest
├── src/
│   ├── assets/images/          # 39 studio drink photos + bar interior WebP + 6 Kenyan comic panels
│   ├── components/
│   │   ├── BrandIcons.tsx      # Social and payment badges
│   │   ├── CocktailShowcase.tsx # Infinite swipeable home stage
│   │   ├── DrinkPhoto.tsx      # Studio photo & fallback renderer
│   │   ├── FlyingGlass.tsx     # Add-to-tab parabolic glass animation
│   │   ├── Footer.tsx          # Shared footer & PageRoute type
│   │   ├── Icons.tsx           # Brand mark and UI icons
│   │   ├── Navbar.tsx          # Top navigation bar
│   │   ├── OverlayPanels.tsx   # Mobile/desktop site drawer
│   │   ├── MulwaScene.tsx      # Archived WebGL chameleon stage
│   │   └── ProductCard.tsx     # Archived WebGL order card
│   ├── lib/
│   │   ├── carousel.ts         # Wraparound, swipe velocity & responsive arrow geometry
│   │   ├── cart.ts             # Tab state, totals, receipts & localStorage helpers
│   │   ├── drinkPhotos.ts      # Photo map, flat backdrop colors & alt text
│   │   ├── frames.ts           # Frame calibration constants (covered by math.test.ts)
│   │   ├── math.ts             # Layout, interpolation, color & price helpers
│   │   ├── reservations.ts     # Booking validation & localStorage helpers
│   │   ├── routes.ts           # Clean path & legacy hash routing helpers
│   │   ├── teas.ts             # 39-drink catalog, bar metadata & filter helpers
│   │   └── *.test.ts           # Unit tests (carousel, cart, drinks, math)
│   ├── pages/
│   │   ├── CocktailDetailPage.tsx
│   │   ├── CocktailsPage.tsx
│   │   ├── StoryPage.tsx
│   │   ├── TabPage.tsx
│   │   ├── VisitPage.tsx
│   │   └── VoicesPage.tsx
│   ├── scene3d/                # Archived 3D mixer modules & cocktailSpecs.test.ts
│   ├── webgl/                  # Archived WebGL frame cache & shaders
│   ├── App.tsx                 # Router, tab/order state & page metadata
│   ├── index.css               # Tailwind v4 entry, font tokens & motion styles
│   └── main.tsx                # React mount point
├── index.html                  # Metadata, fonts (Lexend + Newsreader), JSON-LD & boot icon
├── package.json
├── tsconfig.json
└── vite.config.ts
```

> **Client-side storage:** Tabs, order receipts, and reservations are stored in `localStorage` under `mulwa-brews-cart-v2`, `mulwa-brews-orders-v1`, and `mulwa-brews-reservations-v1`. No backend or API keys are required to run locally.

## Getting Started

Requires Node.js 20+ and npm 10+.

```bash
npm install
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts Vite on `http://localhost:3000` |
| `npm run build` | Builds production bundle into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs `tsc --noEmit` |
| `npm test` | Runs all 38 unit tests via `tsx --test` |
| `npm run clean` | Removes `dist/` and `server.js` |

## Credits

Built by **MULWA** — Argwings Kodhek Rd, Kilimani, Nairobi, Kenya.
