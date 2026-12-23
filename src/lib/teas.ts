/**
 * Mulwa Brews — Cocktail Catalog & Bar Metadata
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

export type RGB = readonly [number, number, number];

export type DrinkCategory = 'Signature' | 'Spirit-Forward' | 'Refreshing' | 'Zero-Proof';

export type DrinkId =
  | 'hibiscus'
  | 'blue-pea'
  | 'ginger'
  | 'green-tea'
  | 'mango-chilli'
  | 'passion-spritz'
  | 'tamarind-espresso'
  | 'baobab-cooler'
  | 'rift-valley-fizz'
  | 'cardamom-negroni'
  | 'naivasha-paloma'
  | 'lamu-pineapple-mule'
  | 'lemongrass-gimlet'
  | 'smoked-chai-old-fashioned'
  | 'meru-plum-bellini'
  | 'coastal-coconut-sour'
  | 'kirinyaga-espresso'
  | 'turmeric-citrus-tonic'
  | 'guava-thyme-spritz'
  | 'elgon-honey-fizz'
  | 'karen-rosemary-sour'
  | 'mombasa-tamarind-colada'
  | 'nakuru-berry-spritz'
  | 'kisumu-ginger-lime-mule'
  | 'kericho-bergamot-martini'
  | 'tsavo-smoked-mezcal'
  | 'nanyuki-spiced-rum-punch'
  | 'watamu-passion-ginger-cooler'
  | 'limuru-cucumber-mint-tonic';

export interface TeaTint {
  readonly hue: number; // degrees [0, 360)
  readonly sat: number; // saturation multiplier
  readonly bright: number; // brightness multiplier
}

export interface TeaGlassSpec {
  readonly src: string;
  readonly aspect: number; // width / height of trimmed PNG
  readonly clipHeight: number; // height in 1920x1080 clip coordinates
  readonly offsetX: number; // horizontal shift relative to glass center X
  readonly shadowScale: number; // contact shadow width multiplier
  readonly cardScale: number; // miniature visual height ratio inside card
}

export interface TeaDefinition {
  readonly id: DrinkId;
  readonly slug: string;
  readonly name: string;
  readonly shortLabel: string;
  readonly category: DrinkCategory;
  readonly heroIndex?: number; // 0..3 for house signature highlights
  readonly glassType: string;
  readonly cardSub: string;
  readonly backdrop: RGB;
  readonly tint: TeaTint;
  readonly priceCents: number; // KES in cents (e.g. 85000 = KSh 850)
  readonly origin: string;
  readonly strength: string;
  readonly notes: string;
  readonly ingredients: string;
  readonly ingredientList: readonly string[];
  readonly garnish: string;
  readonly serveStyle: string;
  readonly pairing: string;
  readonly glass: TeaGlassSpec;
}

/**
 * The four house signature cocktails featured in Story & Menu quick jumps.
 */
export const TEAS: readonly TeaDefinition[] = [
  {
    id: 'hibiscus',
    slug: 'hibiscus-sour',
    name: 'Hibiscus Sour',
    shortLabel: 'Hibiscus',
    category: 'Signature',
    heroIndex: 0,
    glassType: 'Crystal Coupe',
    cardSub: 'Hibiscus, lime & gin',
    backdrop: [239, 169, 118],
    tint: { hue: 355, sat: 1.0, bright: 1.02 },
    priceCents: 85000,
    origin: 'Kilimani Bar',
    strength: 'Gin · 14% ABV',
    notes:
      'Tart hibiscus petals steeped slow and shaken hard with fresh lime, Nairobi botanical gin, and a silky velvet foam finish.',
    ingredients: 'Gin, hibiscus petals, lime, cane',
    ingredientList: [
      'Nairobi botanical dry gin',
      'Sun-dried hibiscus calyces',
      'Cold-pressed lime juice',
      'Raw Kenyan cane syrup',
      'Silky aquafaba foam',
    ],
    garnish: 'Dehydrated lime wheel & crimson hibiscus petal',
    serveStyle: 'Hard shaken, double-strained neat',
    pairing: 'Citrus-marinated olives or spiced coastal prawns',
    glass: {
      src: '/cocktails/hibiscus.webp',
      aspect: 444 / 760,
      clipHeight: 580,
      offsetX: -32,
      shadowScale: 0.62,
      cardScale: 0.96,
    },
  },
  {
    id: 'blue-pea',
    slug: 'blue-pea-spritz',
    name: 'Blue Pea Spritz',
    shortLabel: 'Blue Pea',
    category: 'Signature',
    heroIndex: 1,
    glassType: 'Balloon Glass',
    cardSub: 'Butterfly pea & tonic',
    backdrop: [241, 208, 142],
    tint: { hue: 240, sat: 0.74, bright: 0.9 },
    priceCents: 95000,
    origin: 'Kilimani Bar',
    strength: 'Vodka · 11% ABV',
    notes:
      'Twilight butterfly pea blossom lifted with sparkling botanical tonic, charred rosemary aroma, and a crisp lemon twist that turns dusk violet on the pour.',
    ingredients: 'Butterfly pea, vodka, tonic, rosemary',
    ingredientList: [
      'Butterfly pea blossom vodka',
      'Dry botanical tonic water',
      'Fresh lemon expression',
      'Torched garden rosemary sprig',
    ],
    garnish: 'Fresh rosemary sprig & bright lemon peel twist',
    serveStyle: 'Built over crystal clear ice cubes',
    pairing: 'Whipped feta flatbread or grilled courgette skewers',
    glass: {
      src: '/cocktails/blue-pea.webp',
      aspect: 325 / 760,
      clipHeight: 640,
      offsetX: -36,
      shadowScale: 0.6,
      cardScale: 1.0,
    },
  },
  {
    id: 'ginger',
    slug: 'kilimani-dawa',
    name: 'Kilimani Dawa',
    shortLabel: 'Dawa',
    category: 'Signature',
    heroIndex: 2,
    glassType: 'Cut Rocks',
    cardSub: 'Ginger, honey & lime',
    backdrop: [169, 208, 226],
    tint: { hue: 40, sat: 0.97, bright: 1.22 },
    priceCents: 90000,
    origin: 'Nairobi Classic',
    strength: 'Vodka · 15% ABV',
    notes:
      'Our bright house homage to Nairobi’s favourite cocktail — muddled fiery ginger root, highland acacia honey, charred lime, and a clean golden finish.',
    ingredients: 'Vodka, ginger, acacia honey, lime',
    ingredientList: [
      'Crisp filtered vodka',
      'Muddled fresh ginger root',
      'Highland acacia honey',
      'Quartered green lime',
    ],
    garnish: 'Wooden honey dipper & charred lime wheel',
    serveStyle: 'Muddled & stirred briskly over cracked ice',
    pairing: 'Charcoal-grilled chicken skewers or roasted cashews',
    glass: {
      src: '/cocktails/ginger.webp',
      aspect: 516 / 760,
      clipHeight: 482,
      offsetX: -24,
      shadowScale: 0.78,
      cardScale: 0.84,
    },
  },
  {
    id: 'green-tea',
    slug: 'savannah-mint',
    name: 'Savannah Mint',
    shortLabel: 'Mint',
    category: 'Signature',
    heroIndex: 3,
    glassType: 'Fluted Collins',
    cardSub: 'Green tea, mint & rum',
    backdrop: [225, 176, 170],
    tint: { hue: 98, sat: 0.76, bright: 0.78 },
    priceCents: 88000,
    origin: 'Limuru Mint',
    strength: 'Rum · 12% ABV',
    notes:
      'Cold-brewed highland green tea poured tall over crushed ice with bruised Limuru spearmint, clean white rum, and lively lime acidity.',
    ingredients: 'White rum, green tea, spearmint, lime',
    ingredientList: [
      'White cane rum',
      'Cold-brewed Kenyan green tea',
      'Fresh Limuru spearmint leaves',
      'Fresh lime juice',
    ],
    garnish: 'Bouquet of fresh spearmint & thin lime slice',
    serveStyle: 'Swizzled tall over crushed crystal ice',
    pairing: 'Crispy plantain crisps with green chilli dip',
    glass: {
      src: '/cocktails/green-tea.webp',
      aspect: 310 / 760,
      clipHeight: 655,
      offsetX: -92,
      shadowScale: 0.56,
      cardScale: 1.02,
    },
  },
];

/**
 * Complete 29-drink menu across signature pours, spirit-forward classics,
 * refreshing spritzers, and zero-proof botanical coolers.
 */
export const ALL_DRINKS: readonly TeaDefinition[] = [
  ...TEAS,
  {
    id: 'mango-chilli',
    slug: 'mango-chilli-sour',
    name: 'Mango Chilli Sour',
    shortLabel: 'Mango',
    category: 'Spirit-Forward',
    glassType: 'Crystal Coupe',
    cardSub: 'Alphonso mango & chilli',
    backdrop: [238, 181, 118],
    tint: { hue: 28, sat: 1.02, bright: 1.1 },
    priceCents: 92000,
    origin: 'Mombasa Coast',
    strength: 'Tequila · 13% ABV',
    notes:
      'Sun-ripened coastal mango purée shaken with agave-forward blanco tequila, a slow warmth of bird’s eye chilli, and airy citrus foam.',
    ingredients: 'Blanco tequila, mango, chilli, lime',
    ingredientList: [
      '100% agave blanco tequila',
      'Ripe coastal mango purée',
      'Bird’s eye chilli tincture',
      'Fresh lime juice',
      'Silky citrus foam',
    ],
    garnish: 'Dehydrated mango ribbon & smoked chilli flake',
    serveStyle: 'Dry shaken, wet shaken & double-strained',
    pairing: 'Charred corn ribs or sea-salt guacamole',
    glass: {
      src: '/cocktails/mango-chilli.webp',
      aspect: 444 / 760,
      clipHeight: 580,
      offsetX: -32,
      shadowScale: 0.62,
      cardScale: 0.96,
    },
  },
  {
    id: 'passion-spritz',
    slug: 'passion-spritz',
    name: 'Passion Spritz',
    shortLabel: 'Passion',
    category: 'Refreshing',
    glassType: 'Balloon Glass',
    cardSub: 'Passion fruit & prosecco',
    backdrop: [233, 199, 143],
    tint: { hue: 34, sat: 1.05, bright: 1.08 },
    priceCents: 98000,
    origin: 'Rift Valley',
    strength: 'Prosecco · 10% ABV',
    notes:
      'Fragrant Kenyan passion fruit lifted with dry sparkling prosecco, delicate rosemary oil, and a lively splash of chilled soda.',
    ingredients: 'Prosecco, passion fruit, soda, rosemary',
    ingredientList: [
      'Extra-dry Italian prosecco',
      'Fresh Rift Valley passion pulp',
      'Sparkling mineral soda',
      'Rosemary aroma mist',
    ],
    garnish: 'Half passion fruit & fresh rosemary tip',
    serveStyle: 'Gently lifted over large clear ice',
    pairing: 'Goat cheese tartlets or crispy calamari',
    glass: {
      src: '/cocktails/passion-spritz.webp',
      aspect: 325 / 760,
      clipHeight: 640,
      offsetX: -36,
      shadowScale: 0.6,
      cardScale: 1.0,
    },
  },
  {
    id: 'tamarind-espresso',
    slug: 'tamarind-espresso',
    name: 'Tamarind Espresso',
    shortLabel: 'Tamarind',
    category: 'Spirit-Forward',
    glassType: 'Cut Rocks',
    cardSub: 'Aged rum, tamarind & roast',
    backdrop: [198, 164, 129],
    tint: { hue: 22, sat: 0.9, bright: 0.88 },
    priceCents: 105000,
    origin: 'Nyeri Roast',
    strength: 'Dark Rum · 16% ABV',
    notes:
      'Velvety spiced dark rum balanced with tangy coastal tamarind reduction, single-origin Nyeri cold-drip espresso, and charred orange peel.',
    ingredients: 'Dark rum, tamarind, espresso, orange peel',
    ingredientList: [
      'Aged spiced dark rum',
      'House tamarind reduction',
      'Nyeri cold-drip espresso',
      'Demerara cane syrup',
      'Expressed orange peel',
    ],
    garnish: 'Orange peel twist & three roasted coffee beans',
    serveStyle: 'Stirred silky cold over a large clear cube',
    pairing: 'Dark chocolate sea-salt tart or smoked almonds',
    glass: {
      src: '/cocktails/tamarind-espresso.webp',
      aspect: 516 / 760,
      clipHeight: 482,
      offsetX: -24,
      shadowScale: 0.78,
      cardScale: 0.84,
    },
  },
  {
    id: 'baobab-cooler',
    slug: 'baobab-rose-cooler',
    name: 'Baobab Rose Cooler',
    shortLabel: 'Baobab',
    category: 'Zero-Proof',
    glassType: 'Fluted Collins',
    cardSub: 'Baobab, rose & mint',
    backdrop: [212, 163, 163],
    tint: { hue: 332, sat: 0.92, bright: 1.0 },
    priceCents: 65000,
    origin: 'Kilifi Harvest',
    strength: 'Zero-Proof · 0% ABV',
    notes:
      'Tangy wild Kilifi baobab pulp layered with soft rosewater infusion, crisp lime soda, crushed ice, and freshly slapped Limuru spearmint.',
    ingredients: 'Baobab pulp, rosewater, mint, lime soda',
    ingredientList: [
      'Wild Kilifi baobab pulp',
      'Distilled rosewater infusion',
      'Crisp lime soda',
      'Fresh Limuru spearmint',
    ],
    garnish: 'Mint crown, lime wheel & dried pink rosebud',
    serveStyle: 'Built tall over crushed ice',
    pairing: 'Warm sesame flatbread or pistachio baklava',
    glass: {
      src: '/cocktails/baobab-cooler.webp',
      aspect: 310 / 760,
      clipHeight: 655,
      offsetX: -92,
      shadowScale: 0.56,
      cardScale: 1.02,
    },
  },
  {
    id: 'rift-valley-fizz',
    slug: 'rift-valley-fizz',
    name: 'Rift Valley Fizz',
    shortLabel: 'Fizz',
    category: 'Zero-Proof',
    glassType: 'Balloon Glass',
    cardSub: 'Ruby grapefruit & botanicals',
    backdrop: [245, 186, 176],
    tint: { hue: 344, sat: 0.88, bright: 1.04 },
    priceCents: 62000,
    origin: 'Naivasha Farms',
    strength: 'Zero-Proof · 0% ABV',
    notes:
      'Bright ruby grapefruit shrub lengthened with dry tonic bubbles, cool rosemary mist, and a sunny slice of fresh citrus.',
    ingredients: 'Grapefruit shrub, rosemary, tonic, lemon',
    ingredientList: [
      'Naivasha ruby grapefruit shrub',
      'Sparkling dry tonic water',
      'Fresh lemon twist',
      'Garden rosemary sprig',
    ],
    garnish: 'Ruby grapefruit half-wheel & fresh rosemary',
    serveStyle: 'Lifted gently over clear sphere ice',
    pairing: 'Marinated artichokes or herb-roasted nuts',
    glass: {
      src: '/cocktails/rift-valley-fizz.webp',
      aspect: 325 / 760,
      clipHeight: 640,
      offsetX: -36,
      shadowScale: 0.6,
      cardScale: 1.0,
    },
  },
  {
    id: 'cardamom-negroni',
    slug: 'cardamom-negroni',
    name: 'Cardamom Negroni',
    shortLabel: 'Negroni',
    category: 'Spirit-Forward',
    glassType: 'Cut Rocks',
    cardSub: 'Green cardamom, gin & bitters',
    backdrop: [207, 140, 107],
    tint: { hue: 14, sat: 1.0, bright: 0.94 },
    priceCents: 102000,
    origin: 'Kilimani Bar',
    strength: 'Gin · 22% ABV',
    notes:
      'Classic bitter-sweet negroni infused overnight with bruised green cardamom pods, sweet vermouth, and expressed blood orange oils.',
    ingredients: 'Gin, sweet vermouth, bitter aperitivo, cardamom',
    ingredientList: [
      'Cardamom-infused Nairobi gin',
      'Italian bitter aperitivo',
      'Small-batch sweet vermouth',
      'Expressed blood orange peel',
    ],
    garnish: 'Blood orange peel twist & green cardamom pods',
    serveStyle: 'Stirred over a giant hand-cut ice block',
    pairing: 'Aged manchego slices or rosemary olives',
    glass: {
      src: '/cocktails/ginger.webp',
      aspect: 516 / 760,
      clipHeight: 482,
      offsetX: -24,
      shadowScale: 0.78,
      cardScale: 0.84,
    },
  },
  {
    id: 'naivasha-paloma',
    slug: 'naivasha-paloma',
    name: 'Naivasha Paloma',
    shortLabel: 'Paloma',
    category: 'Refreshing',
    glassType: 'Highball',
    cardSub: 'Grapefruit, tequila & pink salt',
    backdrop: [241, 176, 155],
    tint: { hue: 10, sat: 0.95, bright: 1.05 },
    priceCents: 94000,
    origin: 'Naivasha Farms',
    strength: 'Tequila · 12% ABV',
    notes:
      'Crisp reposado tequila stretched with freshly pressed Naivasha ruby grapefruit, lively lime soda, and a delicate flaky pink sea-salt rim.',
    ingredients: 'Tequila, ruby grapefruit, lime, soda',
    ingredientList: [
      'Reposado agave tequila',
      'Fresh Naivasha grapefruit juice',
      'Cold-pressed lime juice',
      'Mineral soda water',
      'Flaky pink sea salt',
    ],
    garnish: 'Ruby grapefruit slice & pink salt rim',
    serveStyle: 'Built tall over clear carved ice',
    pairing: 'Ceviche tostadas or salted plantain chips',
    glass: {
      src: '/cocktails/green-tea.webp',
      aspect: 310 / 760,
      clipHeight: 655,
      offsetX: -92,
      shadowScale: 0.56,
      cardScale: 1.02,
    },
  },
  {
    id: 'lamu-pineapple-mule',
    slug: 'lamu-pineapple-mule',
    name: 'Lamu Pineapple Mule',
    shortLabel: 'Pineapple',
    category: 'Refreshing',
    glassType: 'Brass Highball',
    cardSub: 'Roasted pineapple & ginger beer',
    backdrop: [237, 208, 149],
    tint: { hue: 42, sat: 0.98, bright: 1.12 },
    priceCents: 96000,
    origin: 'Lamu Coast',
    strength: 'Spiced Rum · 13% ABV',
    notes:
      'Caramelised coastal pineapple meets aged spiced rum, house-fermented fiery ginger beer, and fresh crushed lime over mountain ice.',
    ingredients: 'Spiced rum, roasted pineapple, ginger beer, lime',
    ingredientList: [
      'Coastal spiced cane rum',
      'Roasted pineapple juice',
      'House-brewed ginger beer',
      'Fresh lime squeeze',
    ],
    garnish: 'Dehydrated pineapple fan, mint & ginger coin',
    serveStyle: 'Swizzled cold over crushed ice',
    pairing: 'Grilled coconut prawns or spiced peanuts',
    glass: {
      src: '/cocktails/ginger.webp',
      aspect: 516 / 760,
      clipHeight: 482,
      offsetX: -24,
      shadowScale: 0.78,
      cardScale: 0.84,
    },
  },
  {
    id: 'lemongrass-gimlet',
    slug: 'lemongrass-gimlet',
    name: 'Lemongrass Gimlet',
    shortLabel: 'Lemongrass',
    category: 'Signature',
    glassType: 'Nick & Nora',
    cardSub: 'Lemongrass cordial & dry gin',
    backdrop: [174, 188, 156],
    tint: { hue: 88, sat: 0.65, bright: 1.08 },
    priceCents: 93000,
    origin: 'Kiambu Gardens',
    strength: 'Gin · 15% ABV',
    notes:
      'Ultra-clean stirred gimlet marrying bright dry botanical gin with fragrant house lemongrass cordial and crisp clarified lime.',
    ingredients: 'Botanical gin, lemongrass cordial, clarified lime',
    ingredientList: [
      'Nairobi dry botanical gin',
      'Fresh lemongrass cordial',
      'Clarified green lime juice',
      'Chilled aromatic saline drop',
    ],
    garnish: 'Blanched lemongrass stalk & lime oil mist',
    serveStyle: 'Stirred ice-cold and poured neat',
    pairing: 'Herbed goat cheese crostini or green olives',
    glass: {
      src: '/cocktails/hibiscus.webp',
      aspect: 444 / 760,
      clipHeight: 580,
      offsetX: -32,
      shadowScale: 0.62,
      cardScale: 0.96,
    },
  },
  {
    id: 'smoked-chai-old-fashioned',
    slug: 'smoked-chai-old-fashioned',
    name: 'Smoked Chai Old Fashioned',
    shortLabel: 'Chai',
    category: 'Spirit-Forward',
    glassType: 'Cut Rocks',
    cardSub: 'Bourbon, spiced chai & orange',
    backdrop: [223, 190, 151],
    tint: { hue: 30, sat: 0.92, bright: 0.96 },
    priceCents: 112000,
    origin: 'Kericho Estate',
    strength: 'Bourbon · 24% ABV',
    notes:
      'Rich small-batch bourbon sweetened lightly with Kericho spiced black-tea chai syrup, aromatic bitters, and a whisper of charred cinnamon smoke.',
    ingredients: 'Bourbon, spiced chai syrup, bitters, orange peel',
    ingredientList: [
      'Small-batch Kentucky bourbon',
      'Kericho black-tea chai reduction',
      'Aromatic Angostura bitters',
      'Charred orange peel oil',
    ],
    garnish: 'Charred orange peel, star anise & cinnamon stick',
    serveStyle: 'Slow-stirred over a crystal ice cube',
    pairing: 'Smoked beef skewers or dark pecan brittle',
    glass: {
      src: '/cocktails/tamarind-espresso.webp',
      aspect: 516 / 760,
      clipHeight: 482,
      offsetX: -24,
      shadowScale: 0.78,
      cardScale: 0.84,
    },
  },
  {
    id: 'meru-plum-bellini',
    slug: 'meru-plum-bellini',
    name: 'Meru Plum Bellini',
    shortLabel: 'Plum',
    category: 'Refreshing',
    glassType: 'Tulip Flute',
    cardSub: 'Highland plum & sparkling wine',
    backdrop: [212, 181, 211],
    tint: { hue: 312, sat: 0.65, bright: 1.02 },
    priceCents: 99000,
    origin: 'Meru Highlands',
    strength: 'Sparkling · 10% ABV',
    notes:
      'Velvety late-harvest Meru red plum purée topped with crisp dry sparkling wine for a luminous, floral sunset aperitif.',
    ingredients: 'Meru plum purée, dry sparkling wine, lemon',
    ingredientList: [
      'Fresh Meru red plum purée',
      'Brut sparkling white wine',
      'Touch of fresh lemon juice',
    ],
    garnish: 'Slender crescent slice of deep purple plum',
    serveStyle: 'Poured chilled straight into a tulip flute',
    pairing: 'Brie & fig flatbread or salted marcona almonds',
    glass: {
      src: '/cocktails/blue-pea.webp',
      aspect: 325 / 760,
      clipHeight: 640,
      offsetX: -36,
      shadowScale: 0.6,
      cardScale: 1.0,
    },
  },
  {
    id: 'coastal-coconut-sour',
    slug: 'coastal-coconut-sour',
    name: 'Coastal Coconut Sour',
    shortLabel: 'Coconut',
    category: 'Signature',
    glassType: 'Crystal Coupe',
    cardSub: 'Toasted coconut, lime & rum',
    backdrop: [177, 198, 192],
    tint: { hue: 165, sat: 0.25, bright: 1.18 },
    priceCents: 95000,
    origin: 'Diani Coast',
    strength: 'White Rum · 13% ABV',
    notes:
      'Silky toasted Diani coconut cream washed into crisp white rum, brightened with zesty green lime and finished under a cloud of micro-foam.',
    ingredients: 'White rum, coconut cream, lime, aquafaba',
    ingredientList: [
      'Crisp Caribbean white rum',
      'House toasted coconut cream',
      'Cold-pressed lime juice',
      'Silky aquafaba foam',
    ],
    garnish: 'Toasted coconut shard & fine lime zest ribbon',
    serveStyle: 'Hard shaken and double-strained neat',
    pairing: 'Crispy calamari rings or chilli-lime cassava',
    glass: {
      src: '/cocktails/hibiscus.webp',
      aspect: 444 / 760,
      clipHeight: 580,
      offsetX: -32,
      shadowScale: 0.62,
      cardScale: 0.96,
    },
  },
  {
    id: 'kirinyaga-espresso',
    slug: 'kirinyaga-espresso',
    name: 'Kirinyaga Espresso',
    shortLabel: 'Espresso',
    category: 'Spirit-Forward',
    glassType: 'Martini Coupe',
    cardSub: 'Single-origin espresso & vodka',
    backdrop: [200, 163, 129],
    tint: { hue: 26, sat: 0.85, bright: 0.86 },
    priceCents: 108000,
    origin: 'Kirinyaga Hills',
    strength: 'Vodka · 17% ABV',
    notes:
      'Freshly pulled Kirinyaga double espresso shaken hard with smooth vodka, coffee liqueur, and raw cane syrup for a glossy golden crema.',
    ingredients: 'Vodka, espresso, coffee liqueur, cane',
    ingredientList: [
      'Filtered neutral vodka',
      'Kirinyaga double-shot espresso',
      'Artisanal coffee liqueur',
      'Demerara cane syrup',
    ],
    garnish: 'Three glossy dark roasted Nyeri coffee beans',
    serveStyle: 'Vigorously shaken & double-strained neat',
    pairing: 'Espresso chocolate ganache or tiramisu bite',
    glass: {
      src: '/cocktails/tamarind-espresso.webp',
      aspect: 516 / 760,
      clipHeight: 482,
      offsetX: -24,
      shadowScale: 0.78,
      cardScale: 0.84,
    },
  },
  {
    id: 'turmeric-citrus-tonic',
    slug: 'turmeric-citrus-tonic',
    name: 'Turmeric Citrus Tonic',
    shortLabel: 'Turmeric',
    category: 'Zero-Proof',
    glassType: 'Fluted Collins',
    cardSub: 'Fresh turmeric, orange & tonic',
    backdrop: [238, 208, 149],
    tint: { hue: 46, sat: 1.05, bright: 1.1 },
    priceCents: 68000,
    origin: 'Murang’a Farms',
    strength: 'Zero-Proof · 0% ABV',
    notes:
      'Bright pressed golden turmeric root lifted with sweet blood orange, crisp quinine tonic, and fragrant garden thyme over tall ice.',
    ingredients: 'Turmeric root, blood orange, thyme, tonic',
    ingredientList: [
      'Cold-pressed golden turmeric',
      'Fresh blood orange juice',
      'Dry botanical tonic water',
      'Garden thyme sprig',
    ],
    garnish: 'Blood orange wheel, turmeric coin & thyme',
    serveStyle: 'Layered bright over clear Collins ice',
    pairing: 'Hummus with warm pita or roasted carrots',
    glass: {
      src: '/cocktails/green-tea.webp',
      aspect: 310 / 760,
      clipHeight: 655,
      offsetX: -92,
      shadowScale: 0.56,
      cardScale: 1.02,
    },
  },
  {
    id: 'guava-thyme-spritz',
    slug: 'guava-thyme-spritz',
    name: 'Guava Thyme Spritz',
    shortLabel: 'Guava',
    category: 'Zero-Proof',
    glassType: 'Balloon Glass',
    cardSub: 'Pink guava, thyme & fizz',
    backdrop: [235, 190, 166],
    tint: { hue: 14, sat: 0.86, bright: 1.08 },
    priceCents: 64000,
    origin: 'Machakos Orchard',
    strength: 'Zero-Proof · 0% ABV',
    notes:
      'Sun-sweet Machakos pink guava nectar brightened with sparkling soda, cool lemon verbena, and fresh garden thyme.',
    ingredients: 'Pink guava, fresh thyme, lemon, soda',
    ingredientList: [
      'Fresh Machakos pink guava nectar',
      'Cold-pressed lemon juice',
      'Chilled sparkling mineral soda',
      'Aromatic garden thyme sprigs',
    ],
    garnish: 'Pink guava crescent & two thyme sprigs',
    serveStyle: 'Gently stirred over crystal ice cubes',
    pairing: 'Fresh mango salsa or soft herbed cheese',
    glass: {
      src: '/cocktails/rift-valley-fizz.webp',
      aspect: 325 / 760,
      clipHeight: 640,
      offsetX: -36,
      shadowScale: 0.6,
      cardScale: 1.0,
    },
  },
  {
    id: 'elgon-honey-fizz',
    slug: 'elgon-honey-fizz',
    name: 'Elgon Honey Fizz',
    shortLabel: 'Elgon',
    category: 'Signature',
    glassType: 'Fluted Collins',
    cardSub: 'Mt. Elgon honey, gin & thyme',
    backdrop: [184, 209, 202],
    tint: { hue: 46, sat: 0.72, bright: 1.12 },
    priceCents: 94000,
    origin: 'Mount Elgon',
    strength: 'Gin · 12% ABV',
    notes:
      'Wild highland honey from Mount Elgon folded with Nairobi botanical gin, crisp lemon, elderflower mist, and sparkling soda over clear ice.',
    ingredients: 'Botanical gin, Mt. Elgon honey, lemon, thyme, soda',
    ingredientList: [
      'Nairobi botanical dry gin',
      'Raw Mount Elgon forest honey',
      'Fresh elderflower liqueur',
      'Cold-pressed lemon juice',
      'Sparkling mineral soda',
    ],
    garnish: 'Spiral lemon peel twist & wild thyme sprig',
    serveStyle: 'Built tall over stacked crystal ice cubes',
    pairing: 'Honey-glazed halloumi bites or toasted almonds',
    glass: {
      src: '/cocktails/green-tea.webp',
      aspect: 310 / 760,
      clipHeight: 655,
      offsetX: -92,
      shadowScale: 0.56,
      cardScale: 1.02,
    },
  },
  {
    id: 'karen-rosemary-sour',
    slug: 'karen-rosemary-sour',
    name: 'Karen Rosemary Sour',
    shortLabel: 'Rosemary',
    category: 'Signature',
    glassType: 'Crystal Coupe',
    cardSub: 'Spiced pear, rosemary & gin',
    backdrop: [203, 181, 190],
    tint: { hue: 36, sat: 0.65, bright: 1.05 },
    priceCents: 96000,
    origin: 'Karen Gardens',
    strength: 'Gin · 14% ABV',
    notes:
      'Poached orchard pear and fragrant garden rosemary shaken silky with crisp botanical gin, fresh lemon, and velvet aquafaba foam.',
    ingredients: 'Dry gin, spiced pear, rosemary, lemon, foam',
    ingredientList: [
      'Nairobi botanical dry gin',
      'House spiced pear reduction',
      'Garden rosemary syrup',
      'Fresh lemon juice',
      'Silky aquafaba foam',
    ],
    garnish: 'Charred rosemary sprig & dehydrated pear crisp',
    serveStyle: 'Dry shaken, wet shaken & double-strained neat',
    pairing: 'Caramelised pear tartlet or aged white cheddar',
    glass: {
      src: '/cocktails/mango-chilli.webp',
      aspect: 444 / 760,
      clipHeight: 580,
      offsetX: -32,
      shadowScale: 0.62,
      cardScale: 0.96,
    },
  },
  {
    id: 'mombasa-tamarind-colada',
    slug: 'mombasa-tamarind-colada',
    name: 'Mombasa Tamarind Colada',
    shortLabel: 'Colada',
    category: 'Refreshing',
    glassType: 'Balloon Glass',
    cardSub: 'Clarified coconut, tamarind & rum',
    backdrop: [228, 195, 158],
    tint: { hue: 28, sat: 0.85, bright: 1.0 },
    priceCents: 97000,
    origin: 'Mombasa Coast',
    strength: 'White Rum · 12% ABV',
    notes:
      'Coastal white rum swirled gently with silky clarified coconut milk, bright tangy tamarind nectar, and fresh squeezed green lime over clear ice.',
    ingredients: 'White rum, coconut milk, tamarind, lime',
    ingredientList: [
      'Coastal cane white rum',
      'Clarified toasted coconut milk',
      'Mombasa tamarind reduction',
      'Cold-pressed green lime',
    ],
    garnish: 'Dehydrated lime wheel & toasted coconut shard',
    serveStyle: 'Swirled cold over large crystal ice cubes',
    pairing: 'Grilled Swahili chicken skewers or crispy cassava',
    glass: {
      src: '/cocktails/passion-spritz.webp',
      aspect: 325 / 760,
      clipHeight: 640,
      offsetX: -36,
      shadowScale: 0.6,
      cardScale: 1.0,
    },
  },
  {
    id: 'nakuru-berry-spritz',
    slug: 'nakuru-berry-spritz',
    name: 'Nakuru Berry Spritz',
    shortLabel: 'Berry',
    category: 'Refreshing',
    glassType: 'Balloon Glass',
    cardSub: 'Blackberry, rosé & sweet basil',
    backdrop: [240, 207, 168],
    tint: { hue: 336, sat: 0.96, bright: 0.95 },
    priceCents: 99000,
    origin: 'Nakuru Highlands',
    strength: 'Rosé · 10% ABV',
    notes:
      'Crushed highland blackberries steeped with hibiscus and poured luminous over dry sparkling rosé, bright lemon, and aromatic sweet basil.',
    ingredients: 'Blackberry, sparkling rosé, hibiscus, basil',
    ingredientList: [
      'Muddled Nakuru blackberries',
      'Dry sparkling rosé wine',
      'Hibiscus blossom reduction',
      'Fresh sweet basil leaf',
    ],
    garnish: 'Blackberries on a brass pick & sweet basil leaf',
    serveStyle: 'Lifted gently over sparkling clear ice',
    pairing: 'Whipped ricotta bruschetta or soft berry galette',
    glass: {
      src: '/cocktails/rift-valley-fizz.webp',
      aspect: 325 / 760,
      clipHeight: 640,
      offsetX: -36,
      shadowScale: 0.6,
      cardScale: 1.0,
    },
  },
  {
    id: 'kisumu-ginger-lime-mule',
    slug: 'kisumu-ginger-lime-mule',
    name: 'Kisumu Ginger Mule',
    shortLabel: 'Kisumu',
    category: 'Refreshing',
    glassType: 'Brass Highball',
    cardSub: 'Lakefront lime, cucumber & ginger',
    backdrop: [194, 210, 227],
    tint: { hue: 72, sat: 0.8, bright: 1.1 },
    priceCents: 92000,
    origin: 'Kisumu Lakefront',
    strength: 'Vodka · 12% ABV',
    notes:
      'Crisp filtered vodka lifted with house-brewed ginger beer, bright lakefront lime, and a cooling emerald cucumber ribbon wound around crushed ice.',
    ingredients: 'Vodka, ginger beer, cucumber, lime',
    ingredientList: [
      'Filtered neutral vodka',
      'House-fermented ginger beer',
      'Thin English cucumber ribbon',
      'Fresh lakefront lime juice',
    ],
    garnish: 'Fresh lime wheel & sliver of young ginger',
    serveStyle: 'Built tall over crushed crystal ice',
    pairing: 'Crisp tilapia bites or chilli-lime peanuts',
    glass: {
      src: '/cocktails/green-tea.webp',
      aspect: 310 / 760,
      clipHeight: 655,
      offsetX: -92,
      shadowScale: 0.56,
      cardScale: 1.02,
    },
  },
  {
    id: 'kericho-bergamot-martini',
    slug: 'kericho-bergamot-martini',
    name: 'Kericho Bergamot Martini',
    shortLabel: 'Bergamot',
    category: 'Spirit-Forward',
    glassType: 'Nick & Nora',
    cardSub: 'Earl Grey tea, vermouth & vodka',
    backdrop: [193, 195, 163],
    tint: { hue: 34, sat: 0.82, bright: 0.96 },
    priceCents: 106000,
    origin: 'Kericho Estate',
    strength: 'Vodka · 19% ABV',
    notes:
      'Silky highland black tea infused with aromatic bergamot zest, stirred crystal clear with filtered vodka, dry vermouth, and lemon oil.',
    ingredients: 'Earl Grey vodka, dry vermouth, bergamot, lemon oil',
    ingredientList: [
      'Kericho Earl Grey infused vodka',
      'French dry vermouth',
      'Bergamot citrus distillate',
      'Expressed lemon oil',
    ],
    garnish: 'Curly expressed yellow lemon peel twist',
    serveStyle: 'Stirred ice-cold and poured neat',
    pairing: 'Green olives or smoked salmon blinis',
    glass: {
      src: '/cocktails/hibiscus.webp',
      aspect: 444 / 760,
      clipHeight: 580,
      offsetX: -32,
      shadowScale: 0.62,
      cardScale: 0.96,
    },
  },
  {
    id: 'tsavo-smoked-mezcal',
    slug: 'tsavo-smoked-mezcal',
    name: 'Tsavo Smoked Mezcal',
    shortLabel: 'Tsavo',
    category: 'Spirit-Forward',
    glassType: 'Cut Rocks',
    cardSub: 'Mezcal, charred pineapple & chilli',
    backdrop: [220, 169, 140],
    tint: { hue: 20, sat: 0.94, bright: 0.94 },
    priceCents: 114000,
    origin: 'Tsavo Sun-Dried',
    strength: 'Mezcal · 18% ABV',
    notes:
      'Earthy artisanal mezcal layered with flame-charred pineapple syrup, crisp green chilli heat, bright lime, and warm acacia honey.',
    ingredients: 'Mezcal, charred pineapple, green chilli, honey, lime',
    ingredientList: [
      'Small-batch espadín mezcal',
      'Flame-charred pineapple reduction',
      'Green chilli tincture',
      'Raw acacia honey',
      'Fresh lime juice',
    ],
    garnish: 'Wooden honey stirrer & charred lime wheel',
    serveStyle: 'Stirred cold over a hand-cut clear ice block',
    pairing: 'Wood-fired nyama choma bites or smoked cashews',
    glass: {
      src: '/cocktails/tamarind-espresso.webp',
      aspect: 516 / 760,
      clipHeight: 482,
      offsetX: -24,
      shadowScale: 0.78,
      cardScale: 0.84,
    },
  },
  {
    id: 'nanyuki-spiced-rum-punch',
    slug: 'nanyuki-spiced-rum-punch',
    name: 'Nanyuki Spiced Punch',
    shortLabel: 'Nanyuki',
    category: 'Spirit-Forward',
    glassType: 'Crystal Coupe',
    cardSub: 'Aged rum, clove & blood orange',
    backdrop: [230, 169, 156],
    tint: { hue: 14, sat: 1.0, bright: 0.98 },
    priceCents: 104000,
    origin: 'Nanyuki Highlands',
    strength: 'Aged Rum · 17% ABV',
    notes:
      'Velvety spiced aged rum shaken briskly with bright blood orange, crushed clove syrup, fresh lime, and a micro-velvet foam crown.',
    ingredients: 'Aged rum, blood orange, clove, nutmeg, lime',
    ingredientList: [
      'Barrel-aged dark rum',
      'Fresh blood orange juice',
      'Crushed Zanzibar clove syrup',
      'Fresh lime juice',
      'Silky aquafaba foam',
    ],
    garnish: 'Dehydrated citrus wheel & crimson petal',
    serveStyle: 'Hard shaken and double-strained neat',
    pairing: 'Spiced lamb samosas or dark orange chocolate',
    glass: {
      src: '/cocktails/mango-chilli.webp',
      aspect: 444 / 760,
      clipHeight: 580,
      offsetX: -32,
      shadowScale: 0.62,
      cardScale: 0.96,
    },
  },
  {
    id: 'watamu-passion-ginger-cooler',
    slug: 'watamu-passion-ginger-cooler',
    name: 'Watamu Passion Cooler',
    shortLabel: 'Watamu',
    category: 'Zero-Proof',
    glassType: 'Balloon Glass',
    cardSub: 'Passion fruit, ginger & tonic',
    backdrop: [242, 216, 154],
    tint: { hue: 40, sat: 1.04, bright: 1.06 },
    priceCents: 66000,
    origin: 'Watamu Coast',
    strength: 'Zero-Proof · 0% ABV',
    notes:
      'Bright coastal passion nectar lengthened with cold-pressed ginger zing, crisp dry tonic bubbles, and aromatic garden rosemary.',
    ingredients: 'Passion fruit, pressed ginger, rosemary, tonic',
    ingredientList: [
      'Fresh coastal passion fruit pulp',
      'Cold-pressed ginger juice',
      'Botanical dry tonic water',
      'Fresh rosemary sprig',
    ],
    garnish: 'Fresh rosemary sprig & curly lemon twist',
    serveStyle: 'Built over sparkling clear ice cubes',
    pairing: 'Grilled pineapple salsa or salted plantain crisps',
    glass: {
      src: '/cocktails/passion-spritz.webp',
      aspect: 325 / 760,
      clipHeight: 640,
      offsetX: -36,
      shadowScale: 0.6,
      cardScale: 1.0,
    },
  },
  {
    id: 'limuru-cucumber-mint-tonic',
    slug: 'limuru-cucumber-mint-tonic',
    name: 'Limuru Cucumber Tonic',
    shortLabel: 'Limuru',
    category: 'Zero-Proof',
    glassType: 'Fluted Collins',
    cardSub: 'Cucumber, spearmint & crisp tonic',
    backdrop: [189, 216, 204],
    tint: { hue: 112, sat: 0.72, bright: 1.02 },
    priceCents: 63000,
    origin: 'Limuru Farms',
    strength: 'Zero-Proof · 0% ABV',
    notes:
      'Pressed garden cucumber and cool Limuru spearmint poured tall over crushed ice with zesty green lime and crisp sparkling tonic.',
    ingredients: 'Cucumber, spearmint, lime, sparkling tonic',
    ingredientList: [
      'Pressed English cucumber juice',
      'Fresh Limuru spearmint leaves',
      'Cold-pressed lime juice',
      'Sparkling quinine tonic',
    ],
    garnish: 'Fresh spearmint bouquet & crisp lime wheel',
    serveStyle: 'Swizzled cold over crushed crystal ice',
    pairing: 'Avocado crostini or citrus-marinated green olives',
    glass: {
      src: '/cocktails/green-tea.webp',
      aspect: 310 / 760,
      clipHeight: 655,
      offsetX: -92,
      shadowScale: 0.56,
      cardScale: 1.02,
    },
  },
];

export const DRINK_CATEGORIES: readonly ('All' | DrinkCategory)[] = [
  'All',
  'Signature',
  'Spirit-Forward',
  'Refreshing',
  'Zero-Proof',
];

export function getDrinkBySlug(slug: string): TeaDefinition | undefined {
  return ALL_DRINKS.find((drink) => drink.slug === slug || drink.id === slug);
}

export const CUSTOMER_VOICES = [
  {
    quote: 'The Kilimani Dawa hits that ginger-honey sweet spot every Friday evening.',
    name: 'Wanjiku Mwangi',
    role: 'Regular · Kilimani',
    drink: 'Kilimani Dawa',
    slug: 'kilimani-dawa',
  },
  {
    quote: 'Blue Pea Spritz looks unreal under the patio lights, and the patio music never overwhelms conversation.',
    name: 'Brian Otieno',
    role: 'Designer · Westlands',
    drink: 'Blue Pea Spritz',
    slug: 'blue-pea-spritz',
  },
  {
    quote: 'Playful energy, clever botanical drinks, zero pretension. Our favourite Saturday table.',
    name: 'Amina Hassan',
    role: 'Architect · Lavington',
    drink: 'Hibiscus Sour',
    slug: 'hibiscus-sour',
  },
  {
    quote: 'The Baobab Rose Cooler proves zero-proof pours can feel just as special as the house signatures.',
    name: 'David Kamau',
    role: 'Founder · Kileleshwa',
    drink: 'Baobab Rose Cooler',
    slug: 'baobab-rose-cooler',
  },
] as const;

export const BAR_ADDRESS = 'Argwings Kodhek Rd, Kilimani, Nairobi';
export const BAR_HOURS = 'Tue–Sun · 3:00pm – 2:00am';
export const CONTACT_PHONE_DISPLAY = '+254 712 345 678';
export const CONTACT_PHONE_HREF = 'tel:+254712345678';
export const CONTACT_EMAIL = 'hello@mulwabrews.co.ke';

export const SOCIAL_LINKS = {
  instagram: 'https://instagram.com/mulwabrews',
  tiktok: 'https://tiktok.com/@mulwabrews',
  x: 'https://x.com/mulwabrews',
  whatsapp: 'https://wa.me/254712345678',
} as const;

export function filterDrinks(
  drinks: readonly TeaDefinition[],
  category: 'All' | DrinkCategory,
  query: string
): TeaDefinition[] {
  const q = query.trim().toLowerCase();
  return drinks.filter((drink) => {
    const matchCategory = category === 'All' || drink.category === category;
    if (!matchCategory) return false;
    if (!q) return true;
    return (
      drink.name.toLowerCase().includes(q) ||
      drink.notes.toLowerCase().includes(q) ||
      drink.ingredients.toLowerCase().includes(q) ||
      drink.category.toLowerCase().includes(q) ||
      drink.glassType.toLowerCase().includes(q)
    );
  });
}
