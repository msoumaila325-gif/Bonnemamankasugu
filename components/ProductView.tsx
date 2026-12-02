"use client";
/* Page produit : galerie avec zoom, contenance, quantité, achat, notes olfactives, avis, produits similaires */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { DELIVERY, DEMO_REVIEWS, FREE_SHIPPING_FROM, PRODUCTS } from "@/lib/data";
import { useShop } from "@/lib/store";
import type { Product } from "@/lib/types";
import { SIZES, defSize, fcfa, oldOf, priceOf } from "@/lib/utils";
import { Icon } from "./Icon";
import { Media } from "./Media";
import { ProductCard, Stars } from "./ProductCard";

const NOTE_ROWS: [string, string, keyof Pick<Product, "top" | "heart" | "base">][] = [
  ["Notes de tête", "Les premières minutes", "top"], ["Notes de cœur", "De 30 minutes à 3 heures", "heart"], ["Notes de fond", "Jusqu'à 8 heures et plus", "base"],
];

export default function ProductView({ p }: { p: Product }) {
  const { favs, toggleFav, addToCart, cart, setCart } = useShop();
  const router = useRouter();
  const [size, setSize] = useState(defSize(p));
  const [q, setQ] = useState(1);
  const [img, setImg] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [lv, setLv] = useState<number | null>(null);
  const [sticky, setSticky] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);
  const on = favs.includes(p.id);
  const price = priceOf(p, size), old = oldOf(p, size);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(buyRef.current!);
    return () => io.disconnect();
  }, []);

  const similar = PRODUCTS.filter(x => x.id !== p.id)
    .map(x => ({ x, s: (x.cat === p.cat ? 3 : 0) + x.fam.filter(f => p.fam.includes(f)).length }))
    .sort((a, b) => b.s - a.s || b.x.pop - a.x.pop).slice(0, 4).map(o => o.x);
  const five = Math.round(p.rv * (p.r - 4)), three = p.r < 4.7 ? 1 : 0;
  const dist: [number, number][] = [[5, five], [4, p.rv - five - three], [3, three], [2, 0], [1, 0]];
  const isPerf = ["homme", "femme", "unisexe", "oud"].includes(p.cat);
  const tips = isPerf ? "Vaporisez à 15 cm de la peau, sur les points chauds : poignets, cou, derrière les oreilles. Ne frottez pas, laissez le parfum se déposer. Pour plus de tenue, appliquez aussi sur les vêtements."
    : ["bakhoor", "encens", "thiouraye", "wusulan"].includes(p.cat) ? "Allumez un charbon ardent dans l'encensoir, attendez qu'il soit couvert de cendre blanche, puis déposez une petite pincée. Passez vos vêtements au-dessus de la fumée pour les parfumer durablement."
    : p.cat === "musc" || p.cat === "huiles" ? "Déposez une à deux gouttes sur les poignets et dans le cou. Sans alcool, l'huile se marie à merveille avec un parfum en spray."
    : "Conservez à l'abri de la chaleur et de la lumière. Pour un coffret, pensez à nous laisser votre message pour la carte.";

  const add = () => addToCart(p.id, size, q, mainRef.current?.querySelector(".slide.on"));
  const buyNow = () => {
    const sz = p.sizes ? size : null;
    const i = cart.findIndex(x => x.id === p.id && x.size === sz);
    setCart(i < 0 ? [...cart, { id: p.id, size: sz, q }] : cart.map((l, j) => (j === i ? { ...l, q: Math.max(l.q, q) } : l)));
    router.push("/commande");
  };
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <>
      <section className="phead" style={{ paddingBottom: 0 }}><div className="w">
        <nav className="crumbs" aria-label="Fil d'Ariane"><Link href="/">Accueil</Link><span>/</span><Link href="/boutique">Boutique</Link><span>/</span><span>{p.n}</span></nav>
      </div></section>
      <section><div className="w pp">
        <div className="gal">
          <div className="thumbs" style={p.imgs.length < 2 ? { display: "none" } : undefined}>
            {p.imgs.map((im, i) => <button key={i} className={i === img ? "on" : ""} aria-label={`Image ${i + 1}`} onClick={() => setImg(i)}><Media src={im} alt={p.n} sizes="96px" /></button>)}
          </div>
          <div className={`main-im ${zoom ? "zoom" : ""}`} id="mainIm" data-media ref={mainRef} onClick={() => setZoom(!zoom)} onMouseMove={move} onMouseLeave={() => setZoom(false)}>
            {p.badge && <span className={`tag ${p.badge}`}>{p.badge}</span>}
            {p.imgs.map((im, i) => (
              <div key={i} className={`slide ${i === img ? "on" : ""}`}>
                <ZoomOrigin origin={origin}><Media src={im} alt={p.n} eager={i === 0} sizes="(max-width: 900px) 100vw, 55vw" /></ZoomOrigin>
              </div>
            ))}
          </div>
        </div>
        <div className="pinfo">
          <span className="br h-in">{p.b}</span>
          <h1 className="h-in d1">{p.n}</h1>
          <div className="rate h-in d2"><Stars r={p.r} /><span>{p.r.toFixed(1).replace(".", ",")} / 5</span><a href="#reviews">{p.rv} avis</a></div>
          <div className="pz h-in d2">
            <span className="price">{fcfa(price)}</span><span className="old">{old ? fcfa(old) : ""}</span>
            {old > 0 && <span className="save">−{Math.round((1 - price / old) * 100)} %</span>}
          </div>
          <p className="short h-in d3">{p.d}</p>
          {p.sizes ? (
            <>
              <div className="olabel">Contenance <span>{size} ml</span></div>
              <div className="sizes" role="radiogroup" aria-label="Contenance">
                {SIZES.map(s => <button key={s.ml} role="radio" aria-checked={s.ml === size} className={s.ml === size ? "on" : ""} onClick={() => setSize(s.ml)}>{s.ml} ml<small>{fcfa(priceOf(p, s.ml))}</small></button>)}
              </div>
            </>
          ) : <div className="olabel">Format <span>{p.vol}</span></div>}
          <div className="olabel">Quantité</div>
          <div className="buy" ref={buyRef}>
            <div className="qty">
              <button aria-label="Diminuer" onClick={() => setQ(Math.max(1, q - 1))}><Icon name="minus" /></button>
              <span>{q}</span>
              <button aria-label="Augmenter" onClick={() => setQ(Math.min(p.stock, q + 1))}><Icon name="plus" /></button>
            </div>
            <button className="btn" onClick={add}><Icon name="bag" />Ajouter au panier</button>
            <button className={`pfav ${on ? "on" : ""}`} aria-pressed={on} aria-label="Ajouter aux favoris" onClick={() => toggleFav(p.id)}><Icon name="heart" /></button>
          </div>
          <button className="btn gold block" onClick={buyNow}>Acheter maintenant</button>
          <div className={`stockl ${p.stock <= 6 ? "low" : ""}`}><i />{p.stock <= 6 ? `Plus que ${p.stock} en stock` : "En stock, prêt à être livré"}</div>
          <div className="perks">
            <div><Icon name="truck" />Livraison à Bamako en 24 à 48 h, ou express le jour même</div>
            <div><Icon name="wallet" />Paiement à la livraison, Orange Money ou Moov Money</div>
            <div><Icon name="shield" />Produit authentique, contrôlé avant envoi</div>
          </div>
          <div className="acc">
            <details open><summary>Description<Icon name="plus" /></summary><div className="body"><p>{p.d}</p><p>{p.type} · {p.sizes ? "30, 50 ou 100 ml" : p.vol} · Famille {p.fam.join(", ").toLowerCase()}.</p></div></details>
            <details><summary>Conseils d&apos;utilisation<Icon name="plus" /></summary><div className="body"><p>{tips}</p></div></details>
            <details><summary>Livraison & retours<Icon name="plus" /></summary><div className="body"><p>Standard à Bamako : {fcfa(DELIVERY.standard.p)}, offerte dès {fcfa(FREE_SHIPPING_FROM)}. Express le jour même : {fcfa(DELIVERY.express.p)}. Retrait gratuit en boutique.</p><p>Produit non ouvert : échange possible sous 7 jours.</p></div></details>
          </div>
        </div>
      </div></section>

      {!p.noNotes && (
        <section className="sec"><div className="w">
          <div className="shead rv"><div><span className="eyebrow">Pyramide olfactive</span><h2 className="h2" style={{ marginTop: 12 }}>Notes olfactives</h2></div><p className="lead">Un parfum se dévoile en trois temps. Survolez chaque étage pour découvrir son histoire.</p></div>
          <div className="pyr">
            <div className="tri rv">
              <svg viewBox="0 0 400 360" role="img" aria-label="Pyramide olfactive">
                <defs>
                  <linearGradient id="pg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9D8B8" /><stop offset="1" stopColor="#D8BE90" /></linearGradient>
                  <linearGradient id="pg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9A06A" /><stop offset="1" stopColor="#A97E48" /></linearGradient>
                  <linearGradient id="pg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6B4A32" /><stop offset="1" stopColor="#3a271b" /></linearGradient>
                </defs>
                {["M200 10 268 128H132z", "M128 136h144l64 110H64z", "M60 254h280l52 96H8z"].map((d, i) => (
                  <path key={i} className="lv" d={d} fill={`url(#pg${i + 1})`} style={{ opacity: lv !== null && lv !== i ? 0.45 : 1 }} onMouseEnter={() => setLv(i)} onMouseLeave={() => setLv(null)} />
                ))}
                <text x="200" y="100" textAnchor="middle" fontFamily="Manrope" fontSize="12" letterSpacing="3" fill="#3a271b">TÊTE</text>
                <text x="200" y="200" textAnchor="middle" fontFamily="Manrope" fontSize="12" letterSpacing="3" fill="#fff">CŒUR</text>
                <text x="200" y="310" textAnchor="middle" fontFamily="Manrope" fontSize="12" letterSpacing="3" fill="#F3ECE1">FOND</text>
              </svg>
            </div>
            <div className="nlist">
              {NOTE_ROWS.map(([t, d, k], i) => (
                <div key={k} className={`nrow rv d${i + 1} ${lv === i ? "on" : ""}`} onMouseEnter={() => setLv(i)} onMouseLeave={() => setLv(null)}>
                  <div><small>{t}</small><span className="dur">{d}</span></div>
                  <div className="nt">{p[k].map(x => <span key={x}>{x}</span>)}</div>
                </div>
              ))}
            </div>
          </div>
        </div></section>
      )}

      <section className="sec" id="reviews" style={p.noNotes ? undefined : { paddingTop: 0 }}><div className="w">
        <div className="rsum">
          <div className="rv"><span className="eyebrow">Avis clients</span>
            <div className="rbig" style={{ marginTop: 14 }}>{p.r.toFixed(1).replace(".", ",")}</div><Stars r={p.r} /><p style={{ color: "var(--mu)", marginTop: 6 }}>Basé sur {p.rv} avis</p>
            <div className="bars">{dist.map(([s, n]) => <div key={s}><span>{s} ★</span><i><b style={{ width: `${p.rv ? (n / p.rv) * 100 : 0}%` }} /></i><span>{n}</span></div>)}</div>
            <span className="demo"><Icon name="info" />Avis de démonstration</span>
          </div>
          <div className="rlist">
            {DEMO_REVIEWS.map((r, i) => <div key={r.n} className={`rv-card rv d${i + 1}`}><div className="top"><div><b>{r.n}</b><br /><small>{r.city}</small></div><Stars r={r.r} /></div><p>{r.t}</p></div>)}
          </div>
        </div>
      </div></section>

      <section className="sec" style={{ paddingTop: 0 }}><div className="w">
        <div className="shead rv"><div><span className="eyebrow">Vous aimerez aussi</span><h2 className="h2" style={{ marginTop: 12 }}>Produits similaires</h2></div><Link className="link" href="/boutique">Toute la boutique <Icon name="arrow" /></Link></div>
        <div className="grid">{similar.map((x, i) => <ProductCard key={x.id} p={x} i={i} />)}</div>
      </div></section>

      <div className={`sticky-buy ${sticky ? "show" : ""}`}>
        <div className="nm"><small style={{ color: "var(--mu)", fontSize: 12 }}>{p.b}</small><b>{p.n}</b></div>
        <span className="price">{fcfa(price)}</span>
        <button className="btn sm" onClick={add}><Icon name="bag" />Ajouter</button>
      </div>
    </>
  );
}

/** applique le point de zoom (transform-origin) à l'image */
function ZoomOrigin({ origin, children }: { origin: string; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current?.firstElementChild as HTMLElement | null;
    if (el) el.style.transformOrigin = origin;
  }, [origin]);
  return <span ref={ref} style={{ display: "contents" }}>{children}</span>;
}
