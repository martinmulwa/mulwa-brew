/**
 * Mulwa Brews — Unified Medium-Format Cocktail Studio Photography Map
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import baobabCoolerImg from '../assets/images/mb_baobab_cooler_1798036376216.webp';
import bluePeaSpritzImg from '../assets/images/mb_blue_pea_spritz_1798036350759.webp';
import cardamomNegroniImg from '../assets/images/mb_cardamom_negroni_1798036377817.webp';
import coastalCoconutSourImg from '../assets/images/mb_coastal_coconut_sour_1798036428554.webp';
import elgonHoneyFizzImg from '../assets/images/mb_elgon_honey_fizz_1798039876961.webp';
import guavaThymeSpritzImg from '../assets/images/mb_guava_thyme_spritz_1798036430916.webp';
import hibiscusSourImg from '../assets/images/mb_hibiscus_sour_1798036350073.webp';
import karenRosemarySourImg from '../assets/images/mb_karen_rosemary_sour_1798039877294.webp';
import kerichoBergamotMartiniImg from '../assets/images/mb_kericho_bergamot_martini_1798039879052.webp';
import kilimaniDawaImg from '../assets/images/mb_kilimani_dawa_1798036350848.webp';
import kirinyagaEspressoImg from '../assets/images/mb_kirinyaga_espresso_1798036429800.webp';
import kisumuGingerMuleImg from '../assets/images/mb_kisumu_ginger_mule_1798039879330.webp';
import lamuPineappleMuleImg from '../assets/images/mb_lamu_pineapple_mule_1798036399722.webp';
import lemongrassGimletImg from '../assets/images/mb_lemongrass_gimlet_1798036400638.webp';
import mangoChilliSourImg from '../assets/images/mb_mango_chilli_sour_1798036352723.webp';
import meruPlumBelliniImg from '../assets/images/mb_meru_plum_bellini_1798036402121.webp';
import mombasaTamarindColadaImg from '../assets/images/mb_mombasa_tamarind_colada_1798039878461.webp';
import naivashaPalomaImg from '../assets/images/mb_naivasha_paloma_1798036399200.webp';
import nakuruBerrySpritzImg from '../assets/images/mb_nakuru_berry_spritz_1798039878926.webp';
import passionSpritzImg from '../assets/images/mb_passion_spritz_1798036376236.webp';
import riftValleyFizzImg from '../assets/images/mb_rift_valley_fizz_1798036377450.webp';
import savannahMintImg from '../assets/images/mb_savannah_mint_1798036351564.webp';
import smokedChaiOldFashionedImg from '../assets/images/mb_smoked_chai_old_fashioned_1798036403006.webp';
import tamarindEspressoImg from '../assets/images/mb_tamarind_espresso_1798036376405.webp';
import turmericCitrusTonicImg from '../assets/images/mb_turmeric_citrus_tonic_1798036430101.webp';
import type { DrinkId, TeaDefinition } from './teas';

export interface DrinkVisualTheme {
  readonly photoSrc: string;
  readonly baseHex: string;
  readonly stageGradient: string;
  readonly imgScale: number;
  readonly imgPosition: string;
  readonly imgFilter: string;
  readonly alt: string;
  readonly caption: string;
  readonly isCutout?: boolean;
  readonly causticColor?: string;
}

export const DRINK_VISUAL_THEMES: Record<DrinkId, DrinkVisualTheme> = {
  hibiscus: {
    photoSrc: hibiscusSourImg,
    baseHex: '#efa976',
    stageGradient:
      'linear-gradient(to right, rgba(241, 171, 120, 0.42) 0%, rgba(236, 163, 110, 0.42) 100%), linear-gradient(to bottom, #eca571 0%, #f1aa76 100%)',
    imgScale: 1.06,
    imgPosition: '50% 62%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Hibiscus Sour in a ribbed crystal coupe with silky ivory foam, crimson bitters drops, dehydrated lime wheel, and hibiscus petal',
    caption: '“Technically floral, legally a very persuasive reason to stay past nine.”',
  },
  'blue-pea': {
    photoSrc: bluePeaSpritzImg,
    baseHex: '#f1d08e',
    stageGradient:
      'linear-gradient(to right, rgba(247, 217, 161, 0.42) 0%, rgba(231, 195, 130, 0.42) 100%), linear-gradient(to bottom, #edd090 0%, #f3d295 100%)',
    imgScale: 1.04,
    imgPosition: '50% 54%',
    imgFilter: 'contrast(1.04) saturate(1.1)',
    alt: 'Blue Pea Spritz in a tall balloon glass with dusk-violet butterfly pea tonic over clear ice, rosemary sprig, and lemon twist',
    caption: '“Changes colour with citrus, unlike your ex who only changes stories.”',
  },
  ginger: {
    photoSrc: kilimaniDawaImg,
    baseHex: '#a9d0e2',
    stageGradient:
      'linear-gradient(to right, rgba(171, 211, 229, 0.42) 0%, rgba(164, 206, 223, 0.42) 100%), linear-gradient(to bottom, #a3ccd8 0%, #afd4e6 100%)',
    imgScale: 1.05,
    imgPosition: '50% 60%',
    imgFilter: 'contrast(1.04) saturate(1.09)',
    alt: 'Kilimani Dawa in a fluted rocks tumbler with honey-amber cocktail, wooden honey dipper dripping golden honey, and charred lime wheel',
    caption: '“Technically called ‘medicine.’ Your pharmacist did not sign off on round three.”',
  },
  'green-tea': {
    photoSrc: savannahMintImg,
    baseHex: '#e1b0aa',
    stageGradient:
      'linear-gradient(to right, rgba(225, 176, 170, 0.4) 0%, rgba(226, 176, 170, 0.4) 100%), linear-gradient(to bottom, #e2b1aa 0%, #e0afaa 100%)',
    imgScale: 1.05,
    imgPosition: '50% 56%',
    imgFilter: 'contrast(1.04) saturate(1.09)',
    alt: 'Savannah Mint in a fluted Collins glass with emerald green tea cocktail over crushed ice, fresh spearmint bouquet, and lime slice',
    caption: '“Green tea antioxidants doing God’s work against the rest of this menu.”',
  },
  'mango-chilli': {
    photoSrc: mangoChilliSourImg,
    baseHex: '#eeb576',
    stageGradient:
      'linear-gradient(to right, rgba(243, 188, 126, 0.42) 0%, rgba(233, 174, 110, 0.42) 100%), linear-gradient(to bottom, #ebb072 0%, #f2bc80 100%)',
    imgScale: 1.06,
    imgPosition: '50% 60%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Mango Chilli Sour in a gold-rimmed crystal coupe topped with silky foam, crimson chilli flakes, and a dehydrated mango ribbon',
    caption: '“Sweet at first, then mildly threatening — like every good Nairobi romance.”',
  },
  'passion-spritz': {
    photoSrc: passionSpritzImg,
    baseHex: '#e9c78f',
    stageGradient:
      'linear-gradient(to right, rgba(237, 204, 151, 0.42) 0%, rgba(228, 190, 129, 0.42) 100%), linear-gradient(to bottom, #e5be82 0%, #eed09c 100%)',
    imgScale: 1.04,
    imgPosition: '50% 54%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Passion Spritz in a crystal balloon glass with passion fruit seeds, fresh half passion fruit, and rosemary sprig',
    caption: '“One sip in and you’re already volunteering to host brunch you won’t wake up for.”',
  },
  'tamarind-espresso': {
    photoSrc: tamarindEspressoImg,
    baseHex: '#c6a481',
    stageGradient:
      'linear-gradient(to bottom, #997350 0%, #9b7451 44%, #e9caa7 56%, #eccaa4 100%)',
    imgScale: 1.04,
    imgPosition: '50% 58%',
    imgFilter: 'contrast(1.04) saturate(1.06)',
    alt: 'Tamarind Espresso in a cut-crystal rocks tumbler over clear cube ice with orange twist and three roasted coffee beans',
    caption: '“For nights when you want to stay awake long enough to regret your screen time.”',
  },
  'baobab-cooler': {
    photoSrc: baobabCoolerImg,
    baseHex: '#d4a3a3',
    stageGradient:
      'linear-gradient(to right, rgba(210, 162, 161, 0.35) 0%, rgba(214, 166, 166, 0.35) 100%), linear-gradient(to bottom, #d1a09c 0%, #d6a8ab 100%)',
    imgScale: 1.05,
    imgPosition: '50% 56%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Baobab Rose Cooler in a fluted Collins glass with crushed ice, fresh mint, lime wheel, and dried pink rosebud',
    caption: '“Zero proof, full main-character energy — your liver just sent a thank-you note.”',
  },
  'rift-valley-fizz': {
    photoSrc: riftValleyFizzImg,
    baseHex: '#f5bab0',
    stageGradient:
      'linear-gradient(to right, rgba(247, 192, 174, 0.4) 0%, rgba(241, 178, 159, 0.4) 100%), linear-gradient(to bottom, #f2b9a8 0%, #f6b9a5 100%)',
    imgScale: 1.04,
    imgPosition: '50% 54%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Rift Valley Fizz in a balloon glass with ruby grapefruit half-wheel, rosemary sprig, and crystal ice sphere',
    caption: '“All the sparkle of bad decisions, none of the 8 a.m. apology texts.”',
  },
  'cardamom-negroni': {
    photoSrc: cardamomNegroniImg,
    baseHex: '#cf8c6b',
    stageGradient:
      'linear-gradient(to right, rgba(219, 153, 122, 0.42) 0%, rgba(200, 128, 94, 0.42) 100%), linear-gradient(to bottom, #ca8260 0%, #da9979 100%)',
    imgScale: 1.05,
    imgPosition: '50% 60%',
    imgFilter: 'contrast(1.05) saturate(1.09)',
    alt: 'Cardamom Negroni in a cut-crystal rocks glass over clear ice with blood orange peel twist and pale green cardamom pods',
    caption: '“Bitter, complicated, and oddly proud of it. Basically a turtleneck in a glass.”',
  },
  'naivasha-paloma': {
    photoSrc: naivashaPalomaImg,
    baseHex: '#f1b09b',
    stageGradient:
      'linear-gradient(to right, rgba(241, 178, 158, 0.4) 0%, rgba(241, 172, 152, 0.4) 100%), linear-gradient(to bottom, #f2b29d 0%, #f1ac99 100%)',
    imgScale: 1.04,
    imgPosition: '50% 56%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Naivasha Paloma in a pink sea-salt rimmed highball glass with glowing ruby grapefruit slice over sparkling clear ice',
    caption: '“A salted rim so subtle it almost counts as electrolyte recovery.”',
  },
  'lamu-pineapple-mule': {
    photoSrc: lamuPineappleMuleImg,
    baseHex: '#edd095',
    stageGradient:
      'linear-gradient(to right, rgba(235, 200, 142, 0.4) 0%, rgba(239, 204, 147, 0.4) 100%), linear-gradient(to bottom, #edc990 0%, #edcb8f 100%)',
    imgScale: 1.05,
    imgPosition: '50% 56%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Lamu Pineapple Mule in a brass-banded highball glass with crushed ice, dehydrated pineapple fan, mint sprig, and ginger coin',
    caption: '“Smells like a weekend in Lamu; costs significantly less than the flight.”',
  },
  'lemongrass-gimlet': {
    photoSrc: lemongrassGimletImg,
    baseHex: '#aebc9c',
    stageGradient:
      'linear-gradient(to right, rgba(175, 189, 155, 0.4) 0%, rgba(167, 182, 149, 0.4) 100%), linear-gradient(to bottom, #b7c5a1 0%, #a1b290 100%)',
    imgScale: 1.05,
    imgPosition: '50% 58%',
    imgFilter: 'contrast(1.04) saturate(1.07)',
    alt: 'Lemongrass Gimlet served neat in a Nick and Nora crystal glass garnished with a slender blanched lemongrass stalk',
    caption: '“Tastes like a spa day with considerably looser boundaries.”',
  },
  'smoked-chai-old-fashioned': {
    photoSrc: smokedChaiOldFashionedImg,
    baseHex: '#dfbe97',
    stageGradient:
      'linear-gradient(to right, rgba(224, 190, 152, 0.4) 0%, rgba(222, 189, 150, 0.4) 100%), linear-gradient(to bottom, #e1bf99 0%, #ddbc95 100%)',
    imgScale: 1.05,
    imgPosition: '50% 58%',
    imgFilter: 'contrast(1.05) saturate(1.09)',
    alt: 'Smoked Chai Old Fashioned in a faceted rocks tumbler with charred orange peel, star anise, and cinnamon stick',
    caption: '“Served under smoke because subtlety never earned a man his own armchair.”',
  },
  'meru-plum-bellini': {
    photoSrc: meruPlumBelliniImg,
    baseHex: '#d4b5d3',
    stageGradient:
      'linear-gradient(to right, rgba(219, 193, 218, 0.4) 0%, rgba(203, 171, 198, 0.4) 100%), linear-gradient(to bottom, #d3b8d0 0%, #d3b4d2 100%)',
    imgScale: 1.04,
    imgPosition: '50% 54%',
    imgFilter: 'contrast(1.04) saturate(1.09)',
    alt: 'Meru Plum Bellini sparkling cocktail in a slender tulip flute garnished with a crescent slice of deep purple plum',
    caption: '“Bubbly enough to justify celebrating literally replying to an email on time.”',
  },
  'coastal-coconut-sour': {
    photoSrc: coastalCoconutSourImg,
    baseHex: '#b1c6c0',
    stageGradient:
      'linear-gradient(to right, rgba(177, 197, 191, 0.4) 0%, rgba(178, 198, 193, 0.4) 100%), linear-gradient(to bottom, #aec2ba 0%, #b4cbc5 100%)',
    imgScale: 1.05,
    imgPosition: '50% 60%',
    imgFilter: 'contrast(1.04) saturate(1.06)',
    alt: 'Coastal Coconut Sour in a crystal coupe with velvety pearl-white foam, toasted coconut flake, and lime zest ribbon',
    caption: '“Velvet foam, coastal breeze, and a sudden urge to mute your Slack.”',
  },
  'kirinyaga-espresso': {
    photoSrc: kirinyagaEspressoImg,
    baseHex: '#c8a381',
    stageGradient:
      'linear-gradient(to right, rgba(201, 164, 129, 0.4) 0%, rgba(200, 162, 127, 0.4) 100%), linear-gradient(to bottom, #c09a78 0%, #d0ac87 100%)',
    imgScale: 1.05,
    imgPosition: '50% 58%',
    imgFilter: 'contrast(1.04) saturate(1.07)',
    alt: 'Kirinyaga Espresso Martini in a crystal coupe topped with golden crema and three roasted Nyeri coffee beans',
    caption: '“For the friend who says ‘I’ll just have a quiet coffee’ at 10:45 p.m.”',
  },
  'turmeric-citrus-tonic': {
    photoSrc: turmericCitrusTonicImg,
    baseHex: '#eed095',
    stageGradient:
      'linear-gradient(to right, rgba(241, 212, 155, 0.4) 0%, rgba(232, 199, 134, 0.4) 100%), linear-gradient(to bottom, #eecd8e 0%, #eccf93 100%)',
    imgScale: 1.04,
    imgPosition: '50% 54%',
    imgFilter: 'contrast(1.04) saturate(1.09)',
    alt: 'Turmeric Citrus Tonic zero-proof cooler in a fluted Collins glass with blood orange wheel, turmeric coin, and fresh thyme',
    caption: '“Golden, righteous, and zero-proof — please avoid wearing white shirts.”',
  },
  'guava-thyme-spritz': {
    photoSrc: guavaThymeSpritzImg,
    baseHex: '#ebbea6',
    stageGradient:
      'linear-gradient(to right, rgba(238, 192, 168, 0.4) 0%, rgba(233, 184, 160, 0.4) 100%), linear-gradient(to bottom, #ecbca4 0%, #ebbca5 100%)',
    imgScale: 1.04,
    imgPosition: '50% 54%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Guava Thyme Spritz zero-proof cooler in a balloon glass with fresh pink guava crescent and aromatic green thyme sprigs',
    caption: '“Zero alcohol, 100% chance you’ll still out-gossip the entire table.”',
  },
  'elgon-honey-fizz': {
    photoSrc: elgonHoneyFizzImg,
    baseHex: '#bed4cc',
    stageGradient:
      'linear-gradient(to right, rgba(186, 210, 202, 0.4) 0%, rgba(196, 216, 209, 0.4) 100%), linear-gradient(to bottom, #b8d1ca 0%, #c4d7d0 100%)',
    imgScale: 1.05,
    imgPosition: '50% 56%',
    imgFilter: 'contrast(1.04) saturate(1.07)',
    alt: 'Elgon Honey Fizz in a tall fluted Collins glass over clear ice with sparkling golden honey gin, spiral lemon twist, and wild thyme sprig',
    caption: '“Mountain honey and gin — basically how your grandparents survived the ’70s.”',
  },
  'karen-rosemary-sour': {
    photoSrc: karenRosemarySourImg,
    baseHex: '#cfb9c2',
    stageGradient:
      'linear-gradient(to right, rgba(203, 181, 190, 0.4) 0%, rgba(212, 191, 199, 0.4) 100%), linear-gradient(to bottom, #cbb5be 0%, #d4bfc7 100%)',
    imgScale: 1.05,
    imgPosition: '50% 58%',
    imgFilter: 'contrast(1.04) saturate(1.07)',
    alt: 'Karen Rosemary Sour in a ribbed crystal coupe with silky ivory foam, charred rosemary sprig, and dehydrated pear slice',
    caption: '“Smells like a well-funded herb garden and casually dropped boarding-school names.”',
  },
  'mombasa-tamarind-colada': {
    photoSrc: mombasaTamarindColadaImg,
    baseHex: '#e6c6a1',
    stageGradient:
      'linear-gradient(to right, rgba(228, 195, 158, 0.4) 0%, rgba(233, 202, 165, 0.4) 100%), linear-gradient(to bottom, #e4c39e 0%, #e9caa5 100%)',
    imgScale: 1.04,
    imgPosition: '50% 56%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Mombasa Tamarind Colada in a crystal balloon glass with swirled clarified coconut and amber tamarind, lime wheel, and toasted coconut shard',
    caption: '“Clarified like a vacation plan that actually survived the group chat.”',
  },
  'nakuru-berry-spritz': {
    photoSrc: nakuruBerrySpritzImg,
    baseHex: '#f1d2ab',
    stageGradient:
      'linear-gradient(to right, rgba(240, 207, 168, 0.4) 0%, rgba(244, 213, 176, 0.4) 100%), linear-gradient(to bottom, #f0cfa8 0%, #f4d5b0 100%)',
    imgScale: 1.04,
    imgPosition: '50% 56%',
    imgFilter: 'contrast(1.04) saturate(1.09)',
    alt: 'Nakuru Berry Spritz in a crystal balloon glass with luminous ruby-magenta blackberry spritz, fresh blackberries on a brass pick, and basil leaf',
    caption: '“Bright pink, faintly reckless, and already starring in someone’s close-friends story.”',
  },
  'kisumu-ginger-lime-mule': {
    photoSrc: kisumuGingerMuleImg,
    baseHex: '#c6d5e5',
    stageGradient:
      'linear-gradient(to right, rgba(194, 210, 227, 0.4) 0%, rgba(203, 217, 231, 0.4) 100%), linear-gradient(to bottom, #c2d2e3 0%, #cbd9e7 100%)',
    imgScale: 1.05,
    imgPosition: '50% 56%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Kisumu Ginger Mule in a brass-banded highball glass with emerald cucumber ribbon, crushed ice, lime wheel, and ginger slice',
    caption: '“Crisp cucumber for poise; unapologetic ginger for honest feedback.”',
  },
  'kericho-bergamot-martini': {
    photoSrc: kerichoBergamotMartiniImg,
    baseHex: '#c4c6a7',
    stageGradient:
      'linear-gradient(to right, rgba(193, 195, 163, 0.4) 0%, rgba(201, 202, 172, 0.4) 100%), linear-gradient(to bottom, #c1c3a3 0%, #c9caac 100%)',
    imgScale: 1.05,
    imgPosition: '50% 58%',
    imgFilter: 'contrast(1.04) saturate(1.08)',
    alt: 'Kericho Bergamot Martini served neat in a slender Nick and Nora crystal glass with glowing amber Earl Grey vodka and lemon peel twist',
    caption: '“Afternoon tea after it finally stopped pretending to like the neighbours.”',
  },
  'tsavo-smoked-mezcal': {
    photoSrc: '/cocktails/tamarind-espresso.webp',
    baseHex: '#dca98c',
    stageGradient:
      'radial-gradient(circle at 26% 18%, rgba(255, 240, 224, 0.34) 0%, transparent 56%), linear-gradient(to bottom, #d8a385 0%, #e1b296 100%)',
    imgScale: 0.72,
    imgPosition: '50% 54%',
    imgFilter: 'contrast(1.06) saturate(1.02) brightness(0.97)',
    alt: 'Tsavo Smoked Mezcal in a cut-crystal rocks glass over clear ice with charred lime wheel and wooden honey stirrer',
    caption: '“Tastes like a campfire where everyone is telling the truth a little too loudly.”',
    isCutout: true,
    causticColor: 'rgba(224, 128, 42, 0.62)',
  },
  'nanyuki-spiced-rum-punch': {
    photoSrc: '/cocktails/mango-chilli.webp',
    baseHex: '#e6a99c',
    stageGradient:
      'radial-gradient(circle at 26% 18%, rgba(255, 238, 228, 0.34) 0%, transparent 56%), linear-gradient(to bottom, #e2a294 0%, #eab2a6 100%)',
    imgScale: 0.78,
    imgPosition: '50% 52%',
    imgFilter: 'contrast(1.06) saturate(1.1) brightness(0.97)',
    alt: 'Nanyuki Spiced Punch in a ribbed crystal coupe crowned with silky foam, dehydrated citrus wheel, and crimson petal',
    caption: '“Warm enough for a chilly Nanyuki evening and two questionable karaoke picks.”',
    isCutout: true,
    causticColor: 'rgba(208, 92, 38, 0.58)',
  },
  'watamu-passion-ginger-cooler': {
    photoSrc: '/cocktails/passion-spritz.webp',
    baseHex: '#f2d89a',
    stageGradient:
      'radial-gradient(circle at 26% 18%, rgba(255, 248, 222, 0.36) 0%, transparent 56%), linear-gradient(to bottom, #efd391 0%, #f4dea6 100%)',
    imgScale: 0.84,
    imgPosition: '50% 52%',
    imgFilter: 'contrast(1.06) saturate(1.08) brightness(1.02)',
    alt: 'Watamu Passion Cooler zero-proof pour in a crystal balloon glass with rosemary sprig and spiral lemon twist',
    caption: '“Designated driver luxury — you still get the best glassware and all the gossip.”',
    isCutout: true,
    causticColor: 'rgba(235, 166, 36, 0.55)',
  },
  'limuru-cucumber-mint-tonic': {
    photoSrc: '/cocktails/green-tea.webp',
    baseHex: '#bdd8cc',
    stageGradient:
      'radial-gradient(circle at 26% 18%, rgba(242, 255, 248, 0.36) 0%, transparent 56%), linear-gradient(to bottom, #b7d4c7 0%, #c6dfd4 100%)',
    imgScale: 0.86,
    imgPosition: '50% 52%',
    imgFilter: 'contrast(1.05) saturate(1.04) brightness(1.02)',
    alt: 'Limuru Cucumber Tonic zero-proof cooler in a tall fluted glass over crushed ice with fresh spearmint and green lime wheel',
    caption: '“So aggressively refreshing you’ll briefly consider answering your texts kindly.”',
    isCutout: true,
    causticColor: 'rgba(54, 178, 98, 0.5)',
  },
};

export function getDrinkVisualTheme(drink: TeaDefinition): DrinkVisualTheme {
  return DRINK_VISUAL_THEMES[drink.id];
}
