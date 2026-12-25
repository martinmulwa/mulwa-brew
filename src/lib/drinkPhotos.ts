/**
 * Mulwa Brews — Dark-Field Studio Cocktail Photography Map
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import baobabCoolerImg from '../assets/images/pro_baobab_cooler_1798182150782.webp';
import bluePeaSpritzImg from '../assets/images/pro_blue_pea_spritz_1798182055800.webp';
import cardamomNegroniImg from '../assets/images/pro_cardamom_negroni_1798182150742.webp';
import coastalCoconutSourImg from '../assets/images/pro_coastal_coconut_sour_1798182105317.webp';
import elgonHoneyFizzImg from '../assets/images/pro_elgon_honey_fizz_1798182081250.webp';
import guavaThymeSpritzImg from '../assets/images/pro_guava_thyme_spritz_1798182056872.webp';
import hibiscusSourImg from '../assets/images/pro_hibiscus_sour_1798182127170.webp';
import karenRosemarySourImg from '../assets/images/pro_karen_rosemary_sour_1798182107800.webp';
import kerichoBergamotMartiniImg from '../assets/images/pro_kericho_bergamot_martini_1798182080369.webp';
import kilimaniDawaImg from '../assets/images/pro_kilimani_dawa_1798182151067.webp';
import kirinyagaEspressoImg from '../assets/images/pro_kirinyaga_espresso_1798182152081.webp';
import kisumuGingerMuleImg from '../assets/images/pro_kisumu_ginger_mule_1798182150984.webp';
import lamuPineappleMuleImg from '../assets/images/pro_lamu_pineapple_mule_1798182129003.webp';
import lemongrassGimletImg from '../assets/images/pro_lemongrass_gimlet_1798182059107.webp';
import limuruCucumberTonicImg from '../assets/images/pro_limuru_cucumber_tonic_1798182079961.webp';
import mangoChilliSourImg from '../assets/images/pro_mango_chilli_sour_1798182128352.webp';
import meruPlumBelliniImg from '../assets/images/pro_meru_plum_bellini_1798182057073.webp';
import mombasaTamarindColadaImg from '../assets/images/pro_mombasa_tamarind_colada_1798182103011.webp';
import naivashaPalomaImg from '../assets/images/pro_naivasha_paloma_1798182107476.webp';
import nakuruBerrySpritzImg from '../assets/images/pro_nakuru_berry_spritz_1798182058000.webp';
import nanyukiSpicedPunchImg from '../assets/images/pro_nanyuki_spiced_punch_1798182170263.webp';
import passionSpritzImg from '../assets/images/pro_passion_spritz_1798182103918.webp';
import riftValleyFizzImg from '../assets/images/pro_rift_valley_fizz_1798182078382.webp';
import savannahMintImg from '../assets/images/pro_savannah_mint_1798182170794.webp';
import smokedChaiOldFashionedImg from '../assets/images/pro_smoked_chai_old_fashioned_1798182173354.webp';
import tamarindEspressoImg from '../assets/images/pro_tamarind_espresso_1798182172922.webp';
import tsavoSmokedMezcalImg from '../assets/images/pro_tsavo_smoked_mezcal_1798182174220.webp';
import turmericCitrusTonicImg from '../assets/images/pro_turmeric_citrus_tonic_1798182128542.webp';
import watamuPassionCoolerImg from '../assets/images/pro_watamu_passion_cooler_1798182079839.webp';
import aberdareElderflowerFizzImg from '../assets/images/pro_aberdare_elderflower_fizz_1798184057437.webp';
import dianiLycheeSpritzImg from '../assets/images/pro_diani_lychee_spritz_1798184041460.webp';
import eldoretEspressoNegroniImg from '../assets/images/pro_eldoret_espresso_negroni_1798184041088.webp';
import kakamegaHibiscusTonicImg from '../assets/images/pro_kakamega_hibiscus_tonic_1798184059548.webp';
import kitalePeachVerbenaImg from '../assets/images/pro_kitale_peach_verbena_1798184058113.webp';
import laikipiaRosemaryCoolerImg from '../assets/images/pro_laikipia_rosemary_cooler_1798184060194.webp';
import malindiMangoHighballImg from '../assets/images/pro_malindi_mango_highball_1798184040917.webp';
import narokBloodOrangeMuleImg from '../assets/images/pro_narok_blood_orange_mule_1798184057929.webp';
import nyeriHoneyBelliniImg from '../assets/images/pro_nyeri_honey_bellini_1798184039113.webp';
import samburuSpicedSourImg from '../assets/images/pro_samburu_spiced_sour_1798184039614.webp';
import type { DrinkId, TeaDefinition } from './teas';

export interface DrinkVisualTheme {
  readonly photoSrc: string;
  readonly baseHex: string;
  readonly stageGradient: string;
  readonly imgScale: number;
  readonly imgPosition: string;
  readonly imgFilter: string;
  readonly alt: string;
}

export const DRINK_VISUAL_THEMES: Record<DrinkId, DrinkVisualTheme> = {
  hibiscus: {
    photoSrc: hibiscusSourImg,
    baseHex: '#e3a264',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Hibiscus Sour in a ribbed crystal coupe with silky ivory foam, crimson bitters drops, dehydrated lime wheel, and hibiscus petal',
  },
  'blue-pea': {
    photoSrc: bluePeaSpritzImg,
    baseHex: '#cd9c51',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Blue Pea Spritz in a tall stemmed crystal balloon glass with violet butterfly pea tonic over faceted ice, rosemary sprig, and lemon twist',
  },
  ginger: {
    photoSrc: kilimaniDawaImg,
    baseHex: '#91baca',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Kilimani Dawa in a fluted crystal rocks tumbler with honey-amber cocktail, wooden honey dipper dripping golden honey, and charred lime wheel',
  },
  'green-tea': {
    photoSrc: savannahMintImg,
    baseHex: '#cb8e75',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Savannah Mint in a fluted crystal Collins glass with emerald green tea cocktail over crushed ice, fresh spearmint bouquet, and lime slice',
  },
  'mango-chilli': {
    photoSrc: mangoChilliSourImg,
    baseHex: '#e59750',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Mango Chilli Sour in a gold-rimmed crystal coupe topped with silky foam, crimson chilli flakes, and a dehydrated mango ribbon',
  },
  'passion-spritz': {
    photoSrc: passionSpritzImg,
    baseHex: '#cc9a4e',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Passion Spritz in a stemmed crystal balloon glass with passion fruit seeds, fresh half passion fruit, and rosemary sprig',
  },
  'tamarind-espresso': {
    photoSrc: tamarindEspressoImg,
    baseHex: '#d8a36e',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Tamarind Espresso in a cut-crystal rocks tumbler over clear cube ice with orange twist and three roasted coffee beans',
  },
  'baobab-cooler': {
    photoSrc: baobabCoolerImg,
    baseHex: '#c2857a',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Baobab Rose Cooler in a fluted crystal Collins glass with crushed ice, fresh mint, lime wheel, and dried pink rosebud',
  },
  'rift-valley-fizz': {
    photoSrc: riftValleyFizzImg,
    baseHex: '#e47e68',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Rift Valley Fizz in a stemmed crystal balloon glass with ruby grapefruit half-wheel, rosemary sprig, and crystal ice sphere',
  },
  'cardamom-negroni': {
    photoSrc: cardamomNegroniImg,
    baseHex: '#bd6745',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Cardamom Negroni in a cut-crystal rocks glass over clear ice with blood orange peel twist and pale green cardamom pods',
  },
  'naivasha-paloma': {
    photoSrc: naivashaPalomaImg,
    baseHex: '#d38568',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Naivasha Paloma in a pink sea-salt rimmed crystal highball glass with glowing ruby grapefruit slice over sparkling clear ice',
  },
  'lamu-pineapple-mule': {
    photoSrc: lamuPineappleMuleImg,
    baseHex: '#d8a95e',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Lamu Pineapple Mule in a brass-banded crystal highball glass with crushed ice, dehydrated pineapple fan, mint sprig, and ginger coin',
  },
  'lemongrass-gimlet': {
    photoSrc: lemongrassGimletImg,
    baseHex: '#86906d',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Lemongrass Gimlet served neat in a stemmed crystal Nick and Nora glass garnished with a slender blanched lemongrass stalk',
  },
  'smoked-chai-old-fashioned': {
    photoSrc: smokedChaiOldFashionedImg,
    baseHex: '#cd9e6b',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Smoked Chai Old Fashioned in a faceted cut-crystal rocks tumbler with charred orange peel, star anise, and cinnamon stick',
  },
  'meru-plum-bellini': {
    photoSrc: meruPlumBelliniImg,
    baseHex: '#a97f91',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Meru Plum Bellini sparkling cocktail in a slender stemmed crystal tulip flute garnished with a glossy purple plum crescent',
  },
  'coastal-coconut-sour': {
    photoSrc: coastalCoconutSourImg,
    baseHex: '#86988f',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Coastal Coconut Sour in a stemmed crystal coupe with velvety pearl-white foam, toasted coconut flake, and lime zest ribbon',
  },
  'kirinyaga-espresso': {
    photoSrc: kirinyagaEspressoImg,
    baseHex: '#ca9660',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Kirinyaga Espresso Martini in a stemmed crystal coupe topped with golden crema and three roasted Nyeri coffee beans',
  },
  'turmeric-citrus-tonic': {
    photoSrc: turmericCitrusTonicImg,
    baseHex: '#dfb469',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Turmeric Citrus Tonic zero-proof cooler in a fluted crystal Collins glass with blood orange wheel, turmeric coin, and fresh thyme',
  },
  'guava-thyme-spritz': {
    photoSrc: guavaThymeSpritzImg,
    baseHex: '#d79577',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Guava Thyme Spritz zero-proof cooler in a stemmed crystal balloon glass with fresh pink guava crescent and aromatic green thyme sprigs',
  },
  'elgon-honey-fizz': {
    photoSrc: elgonHoneyFizzImg,
    baseHex: '#88a599',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Elgon Honey Fizz in a tall fluted crystal Collins glass over clear ice with sparkling golden honey gin, spiral lemon twist, and wild thyme sprig',
  },
  'karen-rosemary-sour': {
    photoSrc: karenRosemarySourImg,
    baseHex: '#a3736e',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Karen Rosemary Sour in a ribbed crystal coupe with silky ivory foam, charred rosemary sprig, and dehydrated pear slice',
  },
  'mombasa-tamarind-colada': {
    photoSrc: mombasaTamarindColadaImg,
    baseHex: '#dfaa71',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Mombasa Tamarind Colada in a stemmed crystal balloon glass with swirled clarified coconut and amber tamarind, lime wheel, and toasted coconut shard',
  },
  'nakuru-berry-spritz': {
    photoSrc: nakuruBerrySpritzImg,
    baseHex: '#e9b87d',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Nakuru Berry Spritz in a stemmed crystal balloon glass with luminous ruby-magenta blackberry spritz, fresh blackberries on a brass pick, and basil leaf',
  },
  'kisumu-ginger-lime-mule': {
    photoSrc: kisumuGingerMuleImg,
    baseHex: '#829bb0',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Kisumu Ginger Mule in a brass-banded crystal highball glass with emerald cucumber ribbon, crushed ice, lime wheel, and ginger slice',
  },
  'kericho-bergamot-martini': {
    photoSrc: kerichoBergamotMartiniImg,
    baseHex: '#8c8555',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Kericho Bergamot Martini served neat in a slender stemmed crystal Nick and Nora glass with glowing amber Earl Grey vodka and lemon peel twist',
  },
  'tsavo-smoked-mezcal': {
    photoSrc: tsavoSmokedMezcalImg,
    baseHex: '#ca7f54',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Tsavo Smoked Mezcal in a cut-crystal rocks glass over clear ice with charred lime wheel and toasted rosemary sprig',
  },
  'nanyuki-spiced-rum-punch': {
    photoSrc: nanyukiSpicedPunchImg,
    baseHex: '#bc6c56',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Nanyuki Spiced Punch in a ribbed crystal coupe crowned with silky foam, dehydrated citrus wheel, and crimson petal',
  },
  'watamu-passion-ginger-cooler': {
    photoSrc: watamuPassionCoolerImg,
    baseHex: '#dbad61',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Watamu Passion Cooler zero-proof pour in a stemmed crystal balloon glass with passion fruit seeds, rosemary sprig, and spiral lemon twist',
  },
  'limuru-cucumber-mint-tonic': {
    photoSrc: limuruCucumberTonicImg,
    baseHex: '#8da898',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Limuru Cucumber Tonic zero-proof cooler in a tall fluted crystal glass over crushed ice with cucumber ribbon, fresh spearmint, and lime wheel',
  },
  'nyeri-honey-bellini': {
    photoSrc: nyeriHoneyBelliniImg,
    baseHex: '#dcb076',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Nyeri Honey Bellini sparkling cocktail in a slender crystal tulip flute with pale lemon twist and golden honeycomb shard',
  },
  'malindi-mango-highball': {
    photoSrc: malindiMangoHighballImg,
    baseHex: '#d98f4b',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Malindi Mango Highball in a fluted crystal Collins glass over stacked clear ice with fresh mango crescent and spearmint sprig',
  },
  'samburu-spiced-sour': {
    photoSrc: samburuSpicedSourImg,
    baseHex: '#b5613e',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Samburu Spiced Sour in a ribbed crystal coupe with velvety nutmeg foam, whole star anise pod, and orange zest curl',
  },
  'eldoret-espresso-negroni': {
    photoSrc: eldoretEspressoNegroniImg,
    baseHex: '#bc7751',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Eldoret Espresso Negroni in a cut-crystal rocks tumbler over a giant clear ice cube with orange peel twist and three coffee beans',
  },
  'diani-lychee-spritz': {
    photoSrc: dianiLycheeSpritzImg,
    baseHex: '#cb968f',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Diani Lychee Spritz in a stemmed crystal balloon glass over faceted clear ice with peeled lychee on a brass pick and pink rose petal',
  },
  'aberdare-elderflower-fizz': {
    photoSrc: aberdareElderflowerFizzImg,
    baseHex: '#97afa2',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Aberdare Elderflower Fizz in a stemmed crystal balloon glass over clear ice with cucumber coin and delicate white elderflower blossom',
  },
  'narok-blood-orange-mule': {
    photoSrc: narokBloodOrangeMuleImg,
    baseHex: '#d27f54',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Narok Blood Orange Mule in a brass-banded crystal highball glass packed with pebble ice, blood orange wheel, and lime wedge',
  },
  'kakamega-hibiscus-tonic': {
    photoSrc: kakamegaHibiscusTonicImg,
    baseHex: '#c68182',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Kakamega Hibiscus Tonic zero-proof pour in a fluted crystal Collins glass over stacked ice with lime wheel and crimson hibiscus petal',
  },
  'kitale-peach-verbena': {
    photoSrc: kitalePeachVerbenaImg,
    baseHex: '#e0a882',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Kitale Peach Verbena zero-proof spritz in a stemmed crystal balloon glass over clear ice with ripe peach crescent and lemon verbena sprig',
  },
  'laikipia-rosemary-cooler': {
    photoSrc: laikipiaRosemaryCoolerImg,
    baseHex: '#91a99c',
    stageGradient: 'none',
    imgScale: 1.0,
    imgPosition: '50% 52%',
    imgFilter: 'none',
    alt: 'Laikipia Rosemary Cooler zero-proof drink in a cut-crystal rocks tumbler over a giant clear ice cube with charred rosemary and lemon wheel',
  },
};

export function getDrinkVisualTheme(drink: TeaDefinition): DrinkVisualTheme {
  return DRINK_VISUAL_THEMES[drink.id];
}
