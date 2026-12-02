/** Dessin de flacon généré (pour les produits sans photo) */
export interface BottleSpec {
  bg: string;
  bg2?: string;
  liq: string;
  cap: string;
  cap2?: string;
  name?: string;
  brand?: string;
  shape?: "tall" | "square" | "round";
}

/**
 * Image d'un produit :
 * - "photo:xxx"  → public/img/xxx.jpg
 * - "draw:xxx"   → dessin vectoriel intégré (ex. "draw:batonnets")
 * - "svg:id"     → 1re image du produit `id`
 * - objet        → flacon dessiné
 */
export type ImageSrc = string | BottleSpec;

export type Badge = "Bestseller" | "Nouveau" | "Promotion";

export interface Product {
  id: string;
  n: string; // nom
  b: string; // marque
  cat: string; // catégorie (voir FILTER_CATS)
  type: string;
  p: number; // prix FCFA (pour les parfums : prix du 50 ml)
  old?: number; // ancien prix (promotion)
  imgs: ImageSrc[];
  vol: string;
  sizes: boolean; // true = choix 30 / 50 / 100 ml
  fam: string[];
  top: string[];
  heart: string[];
  base: string[];
  noNotes?: boolean;
  r: number; // note sur 5
  rv: number; // nombre d'avis
  stock: number;
  pop: number; // popularité (tri)
  isNew: boolean;
  badge?: Badge;
  d: string; // description
}

export interface CategoryPage {
  t: string;
  s: string;
  img: ImageSrc;
  f: (p: Product) => boolean;
}

export interface CartLine {
  id: string;
  size: number | null;
  q: number;
}

export type ShipMode = "standard" | "express" | "retrait";
export type PayMode = "cod" | "om" | "mm";

export interface Order {
  no: string;
  items: CartLine[];
  sub: number;
  ship: number;
  total: number;
  mode: ShipMode;
  pay: PayMode;
  name: string;
  tel: string;
  addr: string;
  rep: string;
  date: string;
}

export interface Review {
  n: string;
  city: string;
  r: number;
  t: string;
}
