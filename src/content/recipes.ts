/** The cookbook of the Food & Drink app. Pictures: fd-<id> in src/content/photos.ts. */
import type { L } from "@/lib/types";

const l = (tr: string, en: string): L => ({ tr, en });

export type Kind = "soup" | "main" | "sweet";
export type Item = { n?: number; unit?: L; what: L };
export type Recipe = {
  id: string;
  kind: Kind;
  name: L;
  note: L;
  minutes: number;
  serves: number;
  items: Item[];
  steps: L[];
};

const cup = l("su bardağı", "cups");
const tbsp = l("yemek kaşığı", "tbsp");
const tsp = l("tatlı kaşığı", "tsp");
const g = l("g", "g");
const i = (n: number | undefined, unit: L | undefined, tr: string, en: string): Item => ({ n, unit, what: l(tr, en) });

export const RECIPES: Recipe[] = [
  {
    id: "menemen",
    kind: "main",
    name: l("Menemen", "Menemen"),
    note: l("Domatesli, biberli, yumuşak yumurta", "Soft eggs with tomato and peppers"),
    minutes: 20,
    serves: 2,
    items: [
      i(3, undefined, "domates, rendelenmiş", "tomatoes, grated"),
      i(3, undefined, "sivri biber, doğranmış", "green peppers, chopped"),
      i(4, undefined, "yumurta", "eggs"),
      i(2, tbsp, "tereyağı", "butter"),
      i(undefined, undefined, "tuz, karabiber, pul biber", "salt, pepper, chili flakes"),
    ],
    steps: [
      l(
        "Tereyağını sahanda eritip biberleri yumuşayana kadar kavur.",
        "Melt the butter in a pan and fry the peppers until soft.",
      ),
      l(
        "Domatesi ve tuzu ekle, suyunu çekene kadar pişir.",
        "Add the tomatoes and salt; cook until the liquid is mostly gone.",
      ),
      l("Yumurtaları kır, kısık ateşte arada bir karıştır.", "Crack in the eggs and stir now and then over low heat."),
      l(
        "Yumurta hâlâ nemliyken ocaktan al, sıcak ekmekle ye.",
        "Take it off while still moist and eat with warm bread.",
      ),
    ],
  },
  {
    id: "mercimek",
    kind: "soup",
    name: l("Mercimek çorbası", "Lentil soup"),
    note: l("Limonlu, naneli tereyağlı", "With lemon and mint butter"),
    minutes: 40,
    serves: 4,
    items: [
      i(1, cup, "kırmızı mercimek", "red lentils"),
      i(1, undefined, "soğan", "onion"),
      i(1, undefined, "havuç", "carrot"),
      i(1, undefined, "patates", "potato"),
      i(1, tbsp, "domates salçası", "tomato paste"),
      i(6, cup, "su", "water"),
      i(2, tbsp, "tereyağı", "butter"),
      i(1, tsp, "kuru nane", "dried mint"),
    ],
    steps: [
      l(
        "Soğanı yağda pembeleştir, salçayı ekleyip bir dakika çevir.",
        "Soften the onion in oil, then stir in the paste for a minute.",
      ),
      l("Mercimeği, doğranmış sebzeleri ve suyu ekle.", "Add the lentils, chopped vegetables and water."),
      l(
        "Sebzeler yumuşayana kadar, yaklaşık 25 dakika pişir.",
        "Simmer for about 25 minutes, until everything is soft.",
      ),
      l("Blenderdan geçir, tuzunu ayarla.", "Blend until smooth and season with salt."),
      l(
        "Tereyağında naneyi kızdırıp üzerine gezdir; limonla ver.",
        "Sizzle the mint in butter, drizzle it over and serve with lemon.",
      ),
    ],
  },
  {
    id: "kofte",
    kind: "main",
    name: l("Izgara köfte", "Grilled meatballs"),
    note: l("Közlenmiş biber ve domatesle", "With charred peppers and tomato"),
    minutes: 45,
    serves: 4,
    items: [
      i(500, g, "dana kıyma", "ground beef"),
      i(1, undefined, "soğan, rendelenip suyu sıkılmış", "onion, grated and squeezed"),
      i(1, cup, "bayat ekmek içi", "stale breadcrumbs"),
      i(1, undefined, "yumurta", "egg"),
      i(1, tsp, "kimyon", "cumin"),
      i(undefined, undefined, "tuz, karabiber", "salt, pepper"),
    ],
    steps: [
      l(
        "Tüm malzemeyi 5 dakika yoğur, buzdolabında 30 dakika dinlendir.",
        "Knead everything for 5 minutes and chill for 30.",
      ),
      l("Islak elle parmak kalınlığında köfteler yap.", "Shape finger-thick patties with wet hands."),
      l(
        "Kızgın ızgarada her yüzünü 3–4 dakika, içi tamamen pişene kadar pişir.",
        "Grill 3–4 minutes a side on high heat, until cooked through.",
      ),
      l(
        "Biber ve domatesi aynı ızgarada közle, birlikte ver.",
        "Char the peppers and tomato on the same grill and serve together.",
      ),
    ],
  },
  {
    id: "yayla",
    kind: "soup",
    name: l("Yayla çorbası", "Yogurt soup"),
    note: l("Yoğurtlu, pirinçli, naneli", "With yogurt, rice and mint"),
    minutes: 35,
    serves: 4,
    items: [
      i(0.5, cup, "pirinç", "rice"),
      i(2, cup, "yoğurt", "yogurt"),
      i(1, undefined, "yumurta sarısı", "egg yolk"),
      i(2, tbsp, "un", "flour"),
      i(6, cup, "su", "water"),
      i(2, tbsp, "tereyağı", "butter"),
      i(1, tbsp, "kuru nane", "dried mint"),
    ],
    steps: [
      l("Pirinci suda yumuşayana kadar haşla.", "Boil the rice in the water until tender."),
      l("Yoğurt, yumurta sarısı ve unu pürüzsüz olana kadar çırp.", "Whisk the yogurt, yolk and flour until smooth."),
      l(
        "Çorbanın sıcak suyundan kepçe kepçe ekleyerek karışımı ılıştır.",
        "Loosen it with ladlefuls of the hot broth.",
      ),
      l(
        "Tencereye dök, kaynayana kadar sürekli karıştır; tuzu en son at.",
        "Pour it back, stir constantly until it bubbles, and salt it last.",
      ),
      l("Naneli tereyağını üzerine gezdir.", "Drizzle with mint butter."),
    ],
  },
  {
    id: "sutlac",
    kind: "sweet",
    name: l("Fırın sütlaç", "Baked rice pudding"),
    note: l("Üstü kızarmış, içi muhallebi gibi", "Browned on top, creamy inside"),
    minutes: 60,
    serves: 6,
    items: [
      i(1, l("litre", "liter"), "süt", "milk"),
      i(0.5, cup, "pirinç", "rice"),
      i(1, cup, "şeker", "sugar"),
      i(2, tbsp, "nişasta", "starch"),
      i(1, undefined, "yumurta sarısı", "egg yolk"),
      i(1, l("paket", "packet"), "vanilya", "vanilla sugar"),
    ],
    steps: [
      l("Pirinci az suda haşla, suyunu çeksin.", "Boil the rice in a little water until it's absorbed."),
      l("Sütü ve şekeri ekle, karıştırarak kaynat.", "Add the milk and sugar; bring to a boil, stirring."),
      l(
        "Az sütle açtığın nişastayı ve vanilyayı ekle, koyulaşana kadar pişir.",
        "Add the starch dissolved in a little milk, and the vanilla; cook until thick.",
      ),
      l(
        "Bir kepçesini yumurta sarısıyla karıştır; hepsini kaselere paylaştırıp bunu üstüne sür.",
        "Mix a ladleful with the yolk; fill the bowls and spread this on top.",
      ),
      l(
        "Tepsiye biraz su koy, 220 °C üst ızgarada kızarana kadar pişir.",
        "Set the bowls in a tray with a little water and brown under a 220 °C grill.",
      ),
    ],
  },
  {
    id: "karniyarik",
    kind: "main",
    name: l("Karnıyarık", "Stuffed eggplant"),
    note: l("Kıymalı patlıcan, yanında pilav", "Eggplant with ground beef, rice on the side"),
    minutes: 75,
    serves: 4,
    items: [
      i(4, undefined, "patlıcan", "eggplants"),
      i(300, g, "kıyma", "ground beef"),
      i(2, undefined, "soğan", "onions"),
      i(3, undefined, "domates", "tomatoes"),
      i(2, undefined, "yeşil biber", "green peppers"),
      i(1, tbsp, "domates salçası", "tomato paste"),
      i(3, l("diş", "cloves"), "sarımsak", "garlic"),
    ],
    steps: [
      l(
        "Patlıcanları alacalı soy, tuzlu suda 20 dakika beklet, kurula ve kızart.",
        "Peel stripes off the eggplants, soak in salted water for 20 minutes, dry and fry.",
      ),
      l(
        "Soğan, sarımsak ve biberi kavur; kıymayı ekleyip suyunu çekene kadar pişir.",
        "Fry the onion, garlic and peppers; add the beef and cook until dry.",
      ),
      l(
        "Doğranmış domatesi ve baharatı ekle, 5 dakika daha pişir.",
        "Add the chopped tomato and spices for 5 more minutes.",
      ),
      l(
        "Patlıcanların ortasını yar, harçla doldur; üzerine domates ve biber koy.",
        "Slit the eggplants, fill them and top with tomato and pepper.",
      ),
      l(
        "Salçalı bir bardak suyu tepsiye dök, 180 °C fırında 30 dakika pişir.",
        "Pour in a cup of water mixed with the paste and bake at 180 °C for 30 minutes.",
      ),
    ],
  },
  {
    id: "revani",
    kind: "sweet",
    name: l("Revani", "Revani"),
    note: l("Şerbetli irmik tatlısı", "Semolina cake in syrup"),
    minutes: 60,
    serves: 8,
    items: [
      i(3, undefined, "yumurta", "eggs"),
      i(1, cup, "şeker", "sugar"),
      i(1, cup, "yoğurt", "yogurt"),
      i(1, cup, "irmik", "semolina"),
      i(1, cup, "un", "flour"),
      i(0.5, cup, "sıvı yağ", "vegetable oil"),
      i(1, l("paket", "packet"), "kabartma tozu", "baking powder"),
      i(3, cup, "şerbet için şeker", "sugar for the syrup"),
      i(3, cup, "şerbet için su", "water for the syrup"),
    ],
    steps: [
      l(
        "Şerbetin su ve şekerini 10 dakika kaynat, limon sıkıp soğut.",
        "Boil the syrup water and sugar for 10 minutes, add lemon juice and let it cool.",
      ),
      l(
        "Yumurta ve şekeri köpürene kadar çırp; yoğurdu ve yağı ekle.",
        "Beat the eggs and sugar until foamy; add the yogurt and oil.",
      ),
      l(
        "İrmik, un ve kabartma tozunu karıştırarak ekle, yağlı tepsiye dök.",
        "Fold in the semolina, flour and baking powder; pour into a greased tin.",
      ),
      l(
        "180 °C fırında üzeri kızarana kadar, yaklaşık 35 dakika pişir.",
        "Bake at 180 °C for about 35 minutes, until golden.",
      ),
      l(
        "Sıcak kekin üstüne soğuk şerbeti dök, çekince dilimle.",
        "Pour the cold syrup over the hot cake and slice once absorbed.",
      ),
    ],
  },
  {
    id: "kisir",
    kind: "main",
    name: l("Kısır", "Bulgur salad"),
    note: l("Nar ekşili, bol yeşillikli", "With pomegranate molasses and herbs"),
    minutes: 30,
    serves: 6,
    items: [
      i(2, cup, "ince bulgur", "fine bulgur"),
      i(2, cup, "sıcak su", "hot water"),
      i(2, tbsp, "domates salçası", "tomato paste"),
      i(6, undefined, "taze soğan", "spring onions"),
      i(1, l("demet", "bunch"), "maydanoz", "parsley"),
      i(4, tbsp, "nar ekşisi", "pomegranate molasses"),
      i(6, tbsp, "zeytinyağı", "olive oil"),
    ],
    steps: [
      l(
        "Bulguru sıcak suyla ıslat, kapağını kapatıp 15 dakika beklet.",
        "Soak the bulgur in the hot water, covered, for 15 minutes.",
      ),
      l(
        "Salçayı zeytinyağında kısaca kavur, bulgura yedir.",
        "Fry the paste briefly in the oil and rub it into the bulgur.",
      ),
      l(
        "İnce kıyılmış yeşillikleri ve nar ekşisini ekle, tuzunu ayarla.",
        "Add the finely chopped herbs and molasses, and salt to taste.",
      ),
      l("Soğutup marul yapraklarıyla ver.", "Chill and serve with lettuce leaves."),
    ],
  },
];
