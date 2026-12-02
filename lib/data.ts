/* =========================================================
   Bonnemamankasugu — données de la boutique
   Produits, prix, marques et avis de DÉMONSTRATION, à remplacer.
   ========================================================= */
import type { CategoryPage, Product, Review, ShipMode } from "./types";

/** Numéro WhatsApp au format international, sans + ni espaces */
export const WHATSAPP = "22370000000";

export const BRANDS = ["Maison Sahel", "Djoliba Parfums", "Atelier Kôrè", "Nour & Ambre", "Bonnemamankasugu"];

export const FAMILIES = ["Boisé", "Oriental", "Floral", "Fruité", "Ambré", "Musqué", "Épicé", "Frais"];

/* Catégories de filtre (page boutique) */
export const FILTER_CATS: { id: string; n: string }[] = [
  { id: "thiouraye", n: "Thiouraye" }, { id: "wusulan", n: "Wusulan" },
  { id: "homme", n: "Homme" }, { id: "femme", n: "Femme" }, { id: "unisexe", n: "Unisexe" },
  { id: "oud", n: "Oud" }, { id: "musc", n: "Musc" }, { id: "encens", n: "Encens" }, { id: "bakhoor", n: "Bakhoor" },
  { id: "huiles", n: "Huiles & brumes" }, { id: "maison", n: "Diffuseurs & accessoires" }, { id: "coffrets", n: "Coffrets" }
];

/* Images : "photo:xxx" = vraie photo du dossier img/, sinon objet = dessin de flacon */
export const PRODUCTS: Product[] = [
  { id: "oud-royal", n: "Oud Royal", b: "Maison Sahel", cat: "oud", type: "Eau de parfum", p: 45000, old: 52000,
    imgs: ["photo:66f602", "photo:3eec0b", "photo:ce73a8"], vol: "50 ml", sizes: true, fam: ["Boisé", "Oriental"],
    top: ["Safran", "Bergamote"], heart: ["Bois d'oud", "Rose de Taïf"], base: ["Ambre", "Santal", "Musc"],
    r: 4.9, rv: 42, stock: 8, pop: 98, isNew: false, badge: "Bestseller",
    d: "Un oud profond et lumineux, adouci par la rose et réchauffé d'ambre. La signature de la maison, pour ceux qui veulent marquer les esprits." },
  { id: "ambre-nuit", n: "Ambre Nuit", b: "Djoliba Parfums", cat: "homme", type: "Eau de parfum", p: 35000,
    imgs: ["photo:2be21a", { bg: "#efe2cf", bg2: "#e2cfb3", liq: "#8a3b12", cap: "#8a6a2e", name: "Ambre Nuit", brand: "Djoliba", shape: "tall" }], vol: "100 ml", sizes: true,
    fam: ["Ambré", "Épicé"], top: ["Cardamome", "Poivre rose"], heart: ["Cuir", "Tabac blond"], base: ["Ambre", "Vanille", "Benjoin"],
    r: 4.8, rv: 36, stock: 12, pop: 94, isNew: false, badge: "Bestseller",
    d: "Un ambré chaud et enveloppant, pensé pour les soirées. Épices douces en ouverture, puis un fond vanillé qui tient toute la nuit." },
  { id: "trio-signature", n: "Trio Signature", b: "Atelier Kôrè", cat: "unisexe", type: "Extraits de parfum", p: 65000, old: 75000,
    imgs: ["photo:54b8f0", "photo:2be21a"], vol: "3 × 30 ml", sizes: false, fam: ["Fruité", "Boisé"],
    top: ["Fruit de la passion", "Hibiscus"], heart: ["Oud", "Rose"], base: ["Bois de cèdre", "Musc"],
    r: 4.7, rv: 19, stock: 5, pop: 88, isNew: true, badge: "Promotion",
    d: "Trois extraits à porter seuls ou à superposer : un oud fruité, un hibiscus solaire et un boisé profond. Le cadeau idéal pour découvrir." },
  { id: "rose-de-segou", n: "Rose de Ségou", b: "Nour & Ambre", cat: "femme", type: "Eau de parfum", p: 32000,
    imgs: [{ bg: "#f4e4e1", bg2: "#e9cfca", liq: "#d47c8a", cap: "#b08a5a", name: "Rose de Ségou", brand: "Nour & Ambre", shape: "round" },
           { bg: "#efe0d8", bg2: "#e3cbc0", liq: "#c8697a", cap: "#9b7746", name: "Rose de Ségou", brand: "Nour & Ambre", shape: "tall" }],
    vol: "50 ml", sizes: true, fam: ["Floral", "Musqué"], top: ["Litchi", "Poire"], heart: ["Rose", "Pivoine"], base: ["Musc blanc", "Cèdre"],
    r: 4.8, rv: 28, stock: 14, pop: 90, isNew: false, badge: "Bestseller",
    d: "Une rose fraîche et poudrée, portée par un musc blanc très doux. Élégante au quotidien, inoubliable le soir." },
  { id: "bleu-niger", n: "Bleu Niger", b: "Djoliba Parfums", cat: "homme", type: "Eau de toilette", p: 28000,
    imgs: [{ bg: "#e3e8ea", bg2: "#cfd8dc", liq: "#2f5d7c", cap: "#1d1d1d", cap2: "#5a5a5a", name: "Bleu Niger", brand: "Djoliba", shape: "square" }],
    vol: "100 ml", sizes: true, fam: ["Frais", "Boisé"], top: ["Citron vert", "Menthe"], heart: ["Lavande", "Géranium"], base: ["Vétiver", "Bois flotté"],
    r: 4.6, rv: 22, stock: 20, pop: 80, isNew: false,
    d: "Une fraîcheur aquatique et boisée, parfaite sous la chaleur de Bamako. Légère le matin, toujours présente le soir." },
  { id: "musc-blanc", n: "Musc Blanc", b: "Nour & Ambre", cat: "musc", type: "Huile parfumée", p: 18000,
    imgs: [{ bg: "#f3efe9", bg2: "#e6ded2", liq: "#efe6d8", cap: "#b8925a", name: "Musc Blanc", brand: "Nour & Ambre", shape: "round" }],
    vol: "12 ml", sizes: false, fam: ["Musqué", "Floral"], top: ["Aldéhydes"], heart: ["Fleur de coton", "Iris"], base: ["Musc blanc"],
    r: 4.9, rv: 51, stock: 25, pop: 96, isNew: false, badge: "Bestseller",
    d: "Le musc propre et doux par excellence, en huile concentrée sans alcool. Quelques gouttes suffisent pour toute la journée." },
  { id: "musc-tahara", n: "Musc Tahara", b: "Maison Sahel", cat: "musc", type: "Huile parfumée", p: 12000,
    imgs: [{ bg: "#f1e9e6", bg2: "#e5d3cf", liq: "#f2c9cf", cap: "#b8925a", name: "Musc Tahara", brand: "Maison Sahel", shape: "round" }],
    vol: "12 ml", sizes: false, fam: ["Musqué"], top: ["Poudre de riz"], heart: ["Musc rose"], base: ["Vanille", "Musc"],
    r: 4.7, rv: 33, stock: 30, pop: 85, isNew: true, badge: "Nouveau",
    d: "Un musc crémeux, légèrement sucré, à poser sur la peau ou les vêtements. Une sensation de propreté qui dure." },
  { id: "velours-iris", n: "Velours d'Iris", b: "Atelier Kôrè", cat: "femme", type: "Eau de parfum", p: 38000,
    imgs: [{ bg: "#ece4ec", bg2: "#dcd0de", liq: "#8b6a9c", cap: "#a8865a", name: "Velours d'Iris", brand: "Atelier Kôrè", shape: "tall" }],
    vol: "50 ml", sizes: true, fam: ["Floral", "Ambré"], top: ["Mandarine", "Violette"], heart: ["Iris", "Jasmin"], base: ["Ambre", "Fève tonka"],
    r: 4.8, rv: 14, stock: 9, pop: 78, isNew: true, badge: "Nouveau",
    d: "Un iris poudré et velouté, sublimé par le jasmin et une touche de tonka. Raffiné, sensuel, très tenace." },
  { id: "cuir-sahel", n: "Cuir du Sahel", b: "Maison Sahel", cat: "homme", type: "Extrait de parfum", p: 42000,
    imgs: [{ bg: "#e6ddd3", bg2: "#cdbfae", liq: "#3b2418", cap: "#1d1d1d", cap2: "#7a6a52", name: "Cuir du Sahel", brand: "Maison Sahel", shape: "square" }],
    vol: "50 ml", sizes: true, fam: ["Épicé", "Boisé"], top: ["Poivre noir", "Safran"], heart: ["Cuir", "Encens"], base: ["Oud", "Patchouli"],
    r: 4.7, rv: 17, stock: 6, pop: 82, isNew: true, badge: "Nouveau",
    d: "Un cuir fumé et épicé, inspiré des caravanes du désert. Puissant et noble, pour les grandes occasions." },
  { id: "oudh-muattar", n: "Oudh Muattar", b: "Bonnemamankasugu", cat: "bakhoor", type: "Bakhoor", p: 12000,
    imgs: ["photo:3eec0b", "photo:ce73a8"], vol: "40 g", sizes: false, fam: ["Oriental", "Boisé"],
    top: ["Safran"], heart: ["Bois d'oud", "Rose"], base: ["Ambre", "Résines"],
    r: 4.9, rv: 47, stock: 18, pop: 95, isNew: false, badge: "Bestseller",
    d: "Copeaux de bois imprégnés d'huile d'oud et de rose, à brûler sur charbon. Une fumée riche qui parfume toute la maison." },
  { id: "nuit-ambre", n: "Bakhoor Nuit d'ambre", b: "Bonnemamankasugu", cat: "bakhoor", type: "Bakhoor", p: 6500,
    imgs: ["photo:d4a6d0", "photo:bedb51"], vol: "Pot moyen", sizes: false, fam: ["Ambré", "Oriental"],
    top: ["Clou de girofle"], heart: ["Ambre", "Musc"], base: ["Bois de santal"],
    r: 4.8, rv: 31, stock: 22, pop: 87, isNew: false,
    d: "Un bakhoor ambré et doux, préparé selon la tradition. Idéal pour accueillir vos invités ou parfumer vos tenues." },
  { id: "thiouraye-signature", n: "Thiouraye Signature", b: "Bonnemamankasugu", cat: "thiouraye", type: "Thiouraye", p: 5000,
    imgs: ["photo:bedb51", "photo:90dd30", "photo:b7c0eb"], vol: "Pot moyen", sizes: false, fam: ["Oriental", "Épicé"],
    top: ["Épices douces"], heart: ["Gommes", "Résines"], base: ["Musc", "Bois"],
    r: 5.0, rv: 64, stock: 40, pop: 99, isNew: false, badge: "Bestseller",
    d: "Le thiouraye de la maison, préparé avec patience selon la recette de grand-mère. Une fumée envoûtante et durable." },
  { id: "encens-noir-or", n: "Encens noir et or", b: "Atelier Kôrè", cat: "encens", type: "Encens en grains", p: 7500,
    imgs: ["photo:9fc2bb"], vol: "Boîte 80 g", sizes: false, fam: ["Boisé", "Ambré"],
    top: ["Oliban"], heart: ["Myrrhe"], base: ["Benjoin", "Ambre"],
    r: 4.6, rv: 12, stock: 15, pop: 70, isNew: true, badge: "Nouveau",
    d: "Grains de résine noirs et dorés, pour une fumée sacrée et apaisante. À brûler sur charbon ardent." },
  { id: "resine-oliban", n: "Résine d'oliban", b: "Nour & Ambre", cat: "encens", type: "Résine", p: 4500,
    imgs: ["photo:ee1821"], vol: "Sachet 100 g", sizes: false, fam: ["Boisé", "Frais"],
    top: ["Citron"], heart: ["Oliban"], base: ["Résines"],
    r: 4.7, rv: 20, stock: 35, pop: 72, isNew: false,
    d: "Larmes d'oliban pures, à la fumée claire et citronnée. Purifie l'air et apaise l'esprit." },
  { id: "thiouraye-pot", n: "Thiouraye en pot", b: "Bonnemamankasugu", cat: "thiouraye", type: "Thiouraye", p: 3500,
    imgs: ["photo:b7c0eb", "photo:90dd30"], vol: "Petit pot", sizes: false, fam: ["Oriental", "Musqué"],
    top: ["Fleurs blanches"], heart: ["Gommes", "Musc"], base: ["Bois de santal"],
    r: 4.8, rv: 27, stock: 30, pop: 89, isNew: true, badge: "Nouveau",
    d: "Le petit pot pour découvrir notre thiouraye ou l'emporter partout. Une fumée douce, ronde et persistante." },
  { id: "thiouraye-maison", n: "Thiouraye maison", b: "Bonnemamankasugu", cat: "thiouraye", type: "Thiouraye", p: 2500,
    imgs: ["photo:90dd30", "photo:bedb51"], vol: "Petit pot", sizes: false, fam: ["Oriental"],
    top: ["Épices"], heart: ["Résines"], base: ["Musc"],
    r: 4.7, rv: 38, stock: 45, pop: 86, isNew: false,
    d: "Le thiouraye du quotidien, pour embaumer la maison chaque jour. Simple, généreux, authentique." },
  { id: "thiouraye-dore", n: "Thiouraye doré", b: "Bonnemamankasugu", cat: "thiouraye", type: "Thiouraye", p: 4000,
    imgs: ["photo:aa4f8d", "photo:bedb51"], vol: "Pot moyen", sizes: false, fam: ["Ambré", "Oriental"],
    top: ["Ambre"], heart: ["Gommes dorées"], base: ["Musc", "Vanille"],
    r: 4.8, rv: 21, stock: 20, pop: 83, isNew: false,
    d: "Une recette ambrée aux reflets dorés, préparée pour les fêtes et les grandes occasions." },
  { id: "wusulan", n: "Wusulan traditionnel", b: "Bonnemamankasugu", cat: "wusulan", type: "Wusulan", p: 3000,
    imgs: ["photo:a4a683"], vol: "Sachet", sizes: false, fam: ["Boisé", "Épicé"],
    top: ["Écorces"], heart: ["Racines parfumées"], base: ["Bois"],
    r: 4.9, rv: 44, stock: 35, pop: 93, isNew: false, badge: "Bestseller",
    d: "Le wusulan de nos grands-mères : un mélange de bois et de racines à brûler, au parfum chaud et enveloppant." },
  { id: "bois-oud", n: "Bois d'oud", b: "Bonnemamankasugu", cat: "bakhoor", type: "Copeaux d'oud", p: 25000,
    imgs: ["photo:66f602"], vol: "Copeaux", sizes: false, fam: ["Boisé", "Oriental"],
    top: ["Bois sec"], heart: ["Oud"], base: ["Résines"],
    r: 4.9, rv: 15, stock: 6, pop: 84, isNew: false,
    d: "Des copeaux de bois d'oud naturel, à brûler pur sur charbon. Le plus précieux des encens." },
  { id: "batonnets-musc", n: "Bâtonnets au musc", b: "Bonnemamankasugu", cat: "encens", type: "Bâtonnets d'encens", p: 1500,
    imgs: ["draw:batonnets"], vol: "Paquet", sizes: false, fam: ["Musqué"],
    top: ["Musc"], heart: ["Fleurs blanches"], base: ["Bois"],
    r: 4.5, rv: 18, stock: 60, pop: 64, isNew: false,
    d: "Des bâtonnets d'encens au musc doux, à allumer en un geste. Parfaits pour une ambiance rapide et légère." },
  { id: "encensoir-suspendu", n: "Encensoir suspendu", b: "Bonnemamankasugu", cat: "maison", type: "Accessoire", p: 10000,
    imgs: ["photo:efd033", "photo:ce73a8"], vol: "Avec chaîne", sizes: false, fam: ["Oriental"],
    top: ["—"], heart: ["—"], base: ["—"], noNotes: true,
    r: 4.7, rv: 8, stock: 5, pop: 62, isNew: true, badge: "Nouveau",
    d: "Un encensoir doré à suspendre, pour faire circuler la fumée dans toute la pièce." },
  { id: "savon-parfume", n: "Savon parfumé", b: "Nour & Ambre", cat: "coffrets", type: "Soin du corps", p: 5000,
    imgs: ["photo:adbb48"], vol: "Flacon pompe", sizes: false, fam: ["Floral", "Musqué"],
    top: ["Fleur d'oranger"], heart: ["Musc"], base: ["Ambre"],
    r: 4.6, rv: 13, stock: 25, pop: 60, isNew: false,
    d: "Un savon liquide doux qui laisse sur la peau un sillage musqué délicat." },
  { id: "huiles-orient", n: "Coffret d'huiles d'Orient", b: "Maison Sahel", cat: "huiles", type: "Huiles parfumées", p: 22000, old: 26000,
    imgs: ["photo:af61e1"], vol: "4 × 6 ml", sizes: false, fam: ["Oriental", "Musqué"],
    top: ["Rose"], heart: ["Oud", "Jasmin"], base: ["Musc", "Ambre"],
    r: 4.8, rv: 16, stock: 7, pop: 76, isNew: false, badge: "Promotion",
    d: "Quatre huiles concentrées sans alcool : oud, musc, rose et ambre. À superposer selon votre humeur." },
  { id: "brumes-corps", n: "Brume corporelle", b: "Djoliba Parfums", cat: "huiles", type: "Brume", p: 4000, old: 5000,
    imgs: ["photo:cbb5cf"], vol: "250 ml", sizes: false, fam: ["Fruité", "Frais"],
    top: ["Fruits rouges"], heart: ["Fleur d'oranger"], base: ["Musc"],
    r: 4.5, rv: 25, stock: 50, pop: 74, isNew: false, badge: "Promotion",
    d: "Une brume légère pour le corps et les cheveux, à vaporiser généreusement. Plusieurs senteurs disponibles." },
  { id: "diffuseur-rose", n: "Diffuseur à la rose", b: "Nour & Ambre", cat: "maison", type: "Diffuseur", p: 9000,
    imgs: ["photo:043edb"], vol: "120 ml", sizes: false, fam: ["Floral"],
    top: ["Rose fraîche"], heart: ["Pétales de rose"], base: ["Musc"],
    r: 4.6, rv: 11, stock: 12, pop: 66, isNew: true, badge: "Nouveau",
    d: "Un diffuseur à bâtonnets pour un parfum de rose constant dans votre salon ou votre chambre, pendant des semaines." },
  { id: "encensoir-dore", n: "Encensoir doré", b: "Bonnemamankasugu", cat: "maison", type: "Accessoire", p: 8000,
    imgs: ["photo:ce73a8", "photo:efd033"], vol: "Métal doré", sizes: false, fam: ["Oriental"],
    top: ["—"], heart: ["—"], base: ["—"], noNotes: true,
    r: 4.8, rv: 23, stock: 10, pop: 79, isNew: false,
    d: "Un encensoir en métal doré ciselé, pour brûler bakhoor et thiouraye avec élégance. Livré avec son plateau." },
  { id: "coffret-signature", n: "Coffret Signature", b: "Bonnemamankasugu", cat: "coffrets", type: "Coffret cadeau", p: 25000,
    imgs: ["photo:b81c97"], vol: "Boîte garnie", sizes: false, fam: ["Oriental", "Musqué"],
    top: ["Musc"], heart: ["Oud"], base: ["Ambre"],
    r: 4.9, rv: 29, stock: 6, pop: 91, isNew: false, badge: "Bestseller",
    d: "Une boîte élégante avec bakhoor, huile parfumée et soin pour le corps. Prête à offrir, avec carte personnalisée." },
  { id: "coffret-rituel", n: "Coffret Rituel du soir", b: "Atelier Kôrè", cat: "coffrets", type: "Coffret cadeau", p: 30000,
    imgs: ["photo:b2bead"], vol: "5 produits", sizes: false, fam: ["Ambré", "Floral"],
    top: ["Fleur d'oranger"], heart: ["Jasmin"], base: ["Ambre", "Vanille"],
    r: 4.7, rv: 9, stock: 4, pop: 68, isNew: true, badge: "Nouveau",
    d: "Un rituel complet : lait pour le corps, gommage, huile et brume, aux notes d'ambre et de jasmin." }
];

/* Pages catégorie */
export const CATEGORY_PAGES: Record<string, CategoryPage> = {
  "parfums-homme":   { t: "Parfums Homme", s: "Boisés, épicés, ambrés : des sillages affirmés.", img: "photo:2be21a", f: p => p.cat === "homme" },
  "parfums-femme":   { t: "Parfums Femme", s: "Floraux, poudrés, envoûtants : des signatures élégantes.", img: "svg:rose-de-segou", f: p => p.cat === "femme" },
  "parfums-unisexes":{ t: "Parfums Unisexes", s: "Des fragrances libres, à partager.", img: "photo:54b8f0", f: p => p.cat === "unisexe" || p.cat === "oud" },
  "oud":             { t: "Oud & parfums orientaux", s: "Le bois le plus précieux du monde, en parfum et en fumée.", img: "photo:66f602", f: p => p.cat === "oud" || (p.fam.includes("Oriental") && ["homme","femme","unisexe","bakhoor"].includes(p.cat)) },
  "musc":            { t: "Musc", s: "Doux, propre, sensuel : la caresse du parfum.", img: "photo:af61e1", f: p => p.cat === "musc" || p.fam.includes("Musqué") && p.cat !== "coffrets" },
  "thiouraye":       { t: "Thiouraye", s: "Préparé avec patience, selon la recette de grand-mère.", img: "photo:d4a6d0", f: p => p.cat === "thiouraye" },
  "wusulan":         { t: "Wusulan", s: "Bois et racines à brûler, le parfum chaud des maisons d'autrefois.", img: "photo:a4a683", f: p => p.cat === "wusulan" },
  "encens":          { t: "Encens & Bakhoor", s: "Thiouraye, bakhoor, résines : l'art de parfumer la maison.", img: "photo:bedb51", f: p => ["encens", "bakhoor", "thiouraye", "wusulan"].includes(p.cat) },
  "bakhoor":         { t: "Bakhoor", s: "Copeaux parfumés à brûler, pour accueillir avec élégance.", img: "photo:3eec0b", f: p => p.cat === "bakhoor" },
  "coffrets":        { t: "Coffrets cadeaux", s: "Le cadeau qui ne s'oublie pas.", img: "photo:b81c97", f: p => p.cat === "coffrets" },
  "nouveautes":      { t: "Nouveautés", s: "Les dernières fragrances arrivées à la boutique.", img: "photo:9fc2bb", f: p => p.isNew },
  "huiles":          { t: "Huiles & brumes", s: "Huiles sans alcool, brumes et diffuseurs pour la peau et la maison.", img: "photo:043edb", f: p => p.cat === "huiles" || p.cat === "musc" },
  "maison":          { t: "Maison & accessoires", s: "Diffuseurs, brumes et encensoirs.", img: "photo:043edb", f: p => p.cat === "maison" || p.cat === "huiles" }
};

/* Avis de démonstration (fictifs, à remplacer par de vrais avis) */
export const DEMO_REVIEWS: Review[] = [
  { n: "Aïssata K.", city: "Bamako, ACI 2000", r: 5, t: "Tenue incroyable, on me demande toujours ce que je porte. Livraison rapide et emballage très soigné." },
  { n: "Moussa D.", city: "Bamako, Badalabougou", r: 5, t: "Exactement l'odeur que je cherchais. Le conseil sur WhatsApp m'a beaucoup aidé à choisir." },
  { n: "Fatoumata S.", city: "Kati", r: 4, t: "Très beau produit, sillage élégant. J'aurais aimé un plus grand format, je recommande quand même." }
];

export const POPULAR_SEARCHES = ["Thiouraye", "Oud", "Musc", "Wusulan", "Parfum homme", "Coffret cadeau"];

export const DELIVERY: Record<ShipMode, { n: string; d: string; p: number }> = {
  standard: { n: "Livraison standard", d: "24 à 48 h à Bamako", p: 2000 },
  express:  { n: "Livraison express", d: "Le jour même avant 18 h", p: 3500 },
  retrait:  { n: "Retrait en boutique", d: "Disponible sous 2 h", p: 0 }
};
export const FREE_SHIPPING_FROM = 75000;

/* pages catégories complémentaires */
Object.assign(CATEGORY_PAGES, {
  parfums: { t: "Parfums", s: "Homme, femme, unisexe : trouvez la fragrance qui vous ressemble.", img: "photo:54b8f0", f: (p: Product) => ["homme", "femme", "unisexe", "oud"].includes(p.cat) },
  "encens-oud": { t: "Encens & Oud", s: "Oud, bakhoor, thiouraye et résines : le parfum de la maison.", img: "photo:ce73a8", f: (p: Product) => ["oud", "bakhoor", "encens", "musc", "thiouraye", "wusulan"].includes(p.cat) },
  promotions: { t: "Promotions", s: "Nos fragrances à prix doux, pour un temps limité.", img: "photo:ee1821", f: (p: Product) => !!p.old }
} satisfies Record<string, CategoryPage>);

export const CAT_LINKS: [string, string][] = [
  ["thiouraye", "Thiouraye"], ["wusulan", "Wusulan"], ["parfums-homme", "Homme"], ["parfums-femme", "Femme"], ["parfums-unisexes", "Unisexe"],
  ["oud", "Oud"], ["musc", "Musc"], ["encens", "Encens"], ["bakhoor", "Bakhoor"], ["huiles", "Huiles & brumes"],
  ["coffrets", "Coffrets"], ["nouveautes", "Nouveautés"], ["promotions", "Promotions"]
];

export const byId = (id: string): Product | undefined => PRODUCTS.find(p => p.id === id);
