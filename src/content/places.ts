/** The places of the Travel app. Pictures: tv-<id> in src/content/photos.ts. */
import type { L } from "@/lib/types";

export type Spot = {
  id: string;
  name: string;
  region: L;
  lat: number;
  lon: number;
  tag: "city" | "nature" | "history";
  text: L;
  /** Sights, each with its own photo: tv-<id>-1, tv-<id>-2… */
  see: L[];
};

export const SPOTS: Spot[] = [
  {
    id: "istanbul",
    name: "İstanbul",
    region: { tr: "Marmara", en: "Marmara" },
    lat: 41.0082,
    lon: 28.9784,
    tag: "city",
    text: {
      tr: "İki kıtaya yayılan şehir; Bizans ve Osmanlı'nın başkenti. Tarihi yarımada, Boğaz kıyıları ve semt semt değişen mutfağıyla birkaç güne sığmaz.",
      en: "A city spread over two continents, capital of the Byzantine and Ottoman empires. The historic peninsula, the Bosphorus shores and a cuisine that changes from district to district won't fit in a few days.",
    },
    see: [
      { tr: "Ayasofya ve Sultanahmet", en: "Hagia Sophia and Sultanahmet" },
      { tr: "Topkapı Sarayı", en: "Topkapı Palace" },
      { tr: "Boğaz'da vapur yolculuğu", en: "A ferry ride on the Bosphorus" },
    ],
  },
  {
    id: "kapadokya",
    name: "Kapadokya",
    region: { tr: "Nevşehir", en: "Nevşehir" },
    lat: 38.6431,
    lon: 34.8289,
    tag: "nature",
    text: {
      tr: "Volkanik tüflerin aşınmasıyla oluşan peri bacaları, kayaya oyulmuş kiliseler ve yeraltı şehirleri. Sabahları gökyüzü sıcak hava balonlarıyla dolar.",
      en: "Fairy chimneys carved by erosion from volcanic tuff, rock-cut churches and underground cities. In the mornings the sky fills with hot-air balloons.",
    },
    see: [
      { tr: "Göreme Açık Hava Müzesi", en: "Göreme Open-Air Museum" },
      { tr: "Derinkuyu yeraltı şehri", en: "Derinkuyu underground city" },
      { tr: "Uçhisar Kalesi", en: "Uçhisar Castle" },
    ],
  },
  {
    id: "pamukkale",
    name: "Pamukkale",
    region: { tr: "Denizli", en: "Denizli" },
    lat: 37.9204,
    lon: 29.1187,
    tag: "nature",
    text: {
      tr: "Kalsiyumlu termal suların bıraktığı bembeyaz traverten basamakları ve hemen üstünde Hierapolis antik kenti. İkisi birlikte UNESCO Dünya Mirası listesinde.",
      en: "Snow-white travertine terraces left by calcium-rich thermal water, with the ancient city of Hierapolis right above. Together they are a UNESCO World Heritage site.",
    },
    see: [
      { tr: "Travertenler", en: "The travertines" },
      { tr: "Hierapolis tiyatrosu", en: "Hierapolis theatre" },
      { tr: "Antik havuz", en: "The Antique Pool" },
    ],
  },
  {
    id: "efes",
    name: "Efes",
    region: { tr: "İzmir, Selçuk", en: "İzmir, Selçuk" },
    lat: 37.9395,
    lon: 27.3417,
    tag: "history",
    text: {
      tr: "Akdeniz'in en iyi korunmuş antik kentlerinden biri. Mermer caddeleri, Celsus Kütüphanesi'nin cephesi ve 24 bin kişilik büyük tiyatrosuyla bir Roma şehrinde yürür gibi gezilir.",
      en: "One of the best-preserved ancient cities in the Mediterranean. With its marble streets, the façade of the Library of Celsus and the great theatre, it feels like walking through a Roman city.",
    },
    see: [
      { tr: "Celsus Kütüphanesi", en: "Library of Celsus" },
      { tr: "Büyük Tiyatro", en: "The Great Theatre" },
      { tr: "Yamaç Evler", en: "Terrace Houses" },
    ],
  },
  {
    id: "antalya",
    name: "Antalya",
    region: { tr: "Akdeniz", en: "Mediterranean" },
    lat: 36.8841,
    lon: 30.7056,
    tag: "city",
    text: {
      tr: "Toros Dağları'nın denize indiği kıyıda tarihi Kaleiçi, falezler ve uzun plajlar. Çevresinde Perge, Aspendos ve Olimpos gibi antik kentler var.",
      en: "Where the Taurus Mountains meet the sea: the old town of Kaleiçi, cliffs and long beaches, with ancient cities such as Perge, Aspendos and Olympos nearby.",
    },
    see: [
      { tr: "Kaleiçi ve Hadrian Kapısı", en: "Kaleiçi and Hadrian's Gate" },
      { tr: "Düden Şelalesi", en: "Düden Waterfalls" },
      { tr: "Aspendos Tiyatrosu", en: "Aspendos Theatre" },
    ],
  },
  {
    id: "mardin",
    name: "Mardin",
    region: { tr: "Güneydoğu Anadolu", en: "Southeastern Anatolia" },
    lat: 37.3122,
    lon: 40.7351,
    tag: "history",
    text: {
      tr: "Mezopotamya ovasına bakan bir yamaca kurulmuş, sarı taştan evleri ve dar sokaklarıyla. Camiler, kiliseler ve medreseler aynı silüette yan yana durur.",
      en: "Built on a slope overlooking the Mesopotamian plain, with honey-coloured stone houses and narrow lanes. Mosques, churches and madrasas share one skyline.",
    },
    see: [
      { tr: "Zinciriye Medresesi", en: "Zinciriye Madrasa" },
      { tr: "Deyrulzafaran Manastırı", en: "Deyrulzafaran Monastery" },
      { tr: "Midyat", en: "Midyat" },
    ],
  },
  {
    id: "uzungol",
    name: "Uzungöl",
    region: { tr: "Trabzon", en: "Trabzon" },
    lat: 40.6197,
    lon: 40.2869,
    tag: "nature",
    text: {
      tr: "Doğu Karadeniz'in ladin ormanlarıyla çevrili dağ gölü. Yaylalara açılan yürüyüş yolları ve sisli sabahlarıyla bilinir.",
      en: "A mountain lake ringed by the spruce forests of the eastern Black Sea, known for misty mornings and trails up to the high pastures.",
    },
    see: [
      { tr: "Göl çevresi yürüyüşü", en: "The lakeside walk" },
      { tr: "Demirkapı yaylası", en: "Demirkapı plateau" },
      { tr: "Sümela Manastırı (Maçka)", en: "Sumela Monastery (Maçka)" },
    ],
  },
  {
    id: "nemrut",
    name: "Nemrut Dağı",
    region: { tr: "Adıyaman", en: "Adıyaman" },
    lat: 37.9806,
    lon: 38.7408,
    tag: "history",
    text: {
      tr: "Kommagene Kralı I. Antiokhos'un 2.100 metreyi aşan zirvedeki mezar anıtı ve dev taş başları. Gün doğumu ve gün batımı burada ayrı bir tören gibidir.",
      en: "The mountain-top tomb sanctuary of King Antiochus I of Commagene, above 2,100 metres, with its giant stone heads. Sunrise and sunset here feel like a ceremony.",
    },
    see: [
      { tr: "Doğu ve Batı terasları", en: "The east and west terraces" },
      { tr: "Arsameia", en: "Arsameia" },
      { tr: "Cendere Köprüsü", en: "Cendere Bridge" },
    ],
  },
];
