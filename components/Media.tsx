import { getImageProps } from "next/image";
import { useId } from "react";
import { byId } from "@/lib/data";
import type { BottleSpec, ImageSrc } from "@/lib/types";

const SHAPES = {
  tall: { x: 215, y: 190, w: 170, h: 280, r: 22, nx: 268, nw: 64 },
  square: { x: 190, y: 230, w: 220, h: 230, r: 30, nx: 262, nw: 76 },
  round: { x: 200, y: 215, w: 200, h: 255, r: 100, nx: 268, nw: 64 },
};

/** Flacon dessiné, pour les produits sans photo */
function Bottle({ o, label, className }: { o: BottleSpec; label: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const s = SHAPES[o.shape ?? "tall"];
  const lt = s.y + s.h * 0.28;
  return (
    <svg className={className} viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label={label || "Flacon de parfum"}>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={o.bg} /><stop offset="1" stopColor={o.bg2 ?? o.bg} /></linearGradient>
        <linearGradient id={`${id}lq`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={o.liq} stopOpacity=".95" /><stop offset=".5" stopColor={o.liq} stopOpacity=".7" /><stop offset="1" stopColor={o.liq} stopOpacity=".98" /></linearGradient>
        <linearGradient id={`${id}cp`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={o.cap} /><stop offset=".45" stopColor={o.cap2 ?? "#f1d9a6"} /><stop offset="1" stopColor={o.cap} /></linearGradient>
        <radialGradient id={`${id}gl`} cx=".5" cy=".35" r=".6"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="600" height="600" fill={`url(#${id}bg)`} />
      <circle cx="300" cy="300" r="210" fill={`url(#${id}gl)`} />
      <ellipse cx="300" cy={s.y + s.h + 18} rx={s.w * 0.72} ry="16" fill="#000" opacity=".14" />
      <rect x={s.nx} y={s.y - 34} width={s.nw} height="40" rx="6" fill="#d9d2c6" opacity=".9" />
      <rect x={s.nx - 10} y={s.y - 118} width={s.nw + 20} height="88" rx="10" fill={`url(#${id}cp)`} />
      <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.r} fill="#ffffff" opacity=".38" stroke="#fff" strokeOpacity=".7" strokeWidth="3" />
      <rect x={s.x + 10} y={lt} width={s.w - 20} height={s.y + s.h - lt - 10} rx={Math.max(12, s.r - 10)} fill={`url(#${id}lq)`} />
      <rect x={s.x + 18} y={s.y + 16} width="12" height={s.h - 40} rx="6" fill="#fff" opacity=".45" />
      <rect x={s.x + s.w * 0.18} y={s.y + s.h * 0.44} width={s.w * 0.64} height={s.h * 0.3} rx="4" fill="#fbf7f1" opacity=".94" />
      <text x="300" y={s.y + s.h * 0.56} textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize={o.shape === "square" ? 28 : 24} fill="#1b1613">{o.name ?? ""}</text>
      <text x="300" y={s.y + s.h * 0.66} textAnchor="middle" fontFamily="Manrope, Arial, sans-serif" fontSize="11" letterSpacing="3" fill="#7a6a5c">{(o.brand ?? "").toUpperCase()}</text>
    </svg>
  );
}

/** Dessin de bâtonnets d'encens */
function Batonnets({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 300" role="img" aria-label="Bâtonnets d'encens">
      <rect width="300" height="300" fill="#F4E8E1" />
      <circle cx="150" cy="150" r="108" fill="#EAD8CD" />
      <g stroke="#B98A6E" strokeWidth="2" fill="none" opacity=".85"><path d="M118 92c-12-16 10-24 0-40s8-22 4-34" /><path d="M152 80c-12-16 10-24 0-40s8-22 4-30" /><path d="M186 92c-12-16 10-24 0-40" /></g>
      <g stroke="#4A3422" strokeWidth="6" strokeLinecap="round"><path d="M118 100 132 232" /><path d="M152 88v144" /><path d="M186 100 172 232" /></g>
      <g fill="#E0782F"><circle cx="118" cy="100" r="4" /><circle cx="152" cy="88" r="4" /><circle cx="186" cy="100" r="4" /></g>
      <path d="M96 228h108l-10 34h-88z" fill="#141110" />
      <rect x="90" y="222" width="120" height="10" rx="5" fill="#C9A27A" />
    </svg>
  );
}

/* Dimensions des photos de public/img (largeur, hauteur). Une photo ajoutée sans entrée ici
   s'affiche quand même, mais sans les versions allégées pour mobile. */
const DIMS: Record<string, [number, number]> = {
  "043edb": [544, 768], "2be21a": [736, 847], "3eec0b": [720, 900], "54b8f0": [736, 736], "66f602": [808, 900],
  "90dd30": [564, 736], "9fc2bb": [675, 900], a4a683: [675, 900], aa4f8d: [900, 900], adbb48: [588, 900],
  af61e1: [675, 900], b2bead: [640, 480], b7c0eb: [507, 900], b81c97: [506, 900], bedb51: [675, 900],
  cbb5cf: [675, 900], ce73a8: [685, 900], d4a6d0: [720, 900], ee1821: [675, 900], efd033: [720, 900],
};

/** Image produit : photo, dessin ou flacon généré.
 *  `sizes` indique la largeur affichée : le navigateur télécharge alors une version adaptée à l'écran (WebP/AVIF). */
export function Media({ src, alt = "", className, eager = false, sizes = "(max-width: 720px) 50vw, 25vw" }: { src: ImageSrc; alt?: string; className?: string; eager?: boolean; sizes?: string }) {
  if (typeof src === "string" && src.startsWith("svg:")) src = byId(src.slice(4))!.imgs[0];
  if (typeof src === "string" && src.startsWith("draw:")) return <Batonnets className={className} />;
  if (typeof src === "string" && src.startsWith("photo:")) {
    const name = src.slice(6), d = DIMS[name];
    if (!d)
      // eslint-disable-next-line @next/next/no-img-element
      return <img className={className} src={`/img/${name}.jpg`} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />;
    const { props } = getImageProps({ src: `/img/${name}.jpg`, alt, width: d[0], height: d[1], sizes, quality: 78, priority: eager });
    /* le CSS gère la taille : on retire largeur/hauteur/style imposés */
    const { width: _w, height: _h, style: _s, ...rest } = props;
    void _w; void _h; void _s;
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...rest} className={className} decoding="async" />;
  }
  if (typeof src === "string") return null;
  return <Bottle o={src} label={alt} className={className} />;
}
