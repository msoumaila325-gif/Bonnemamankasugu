"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useShop } from "@/lib/store";
import type { Product } from "@/lib/types";
import { defSize, fcfa } from "@/lib/utils";
import { Icon } from "./Icon";
import { Media } from "./Media";

export function Stars({ r, n }: { r: number; n?: number }) {
  return (
    <span className="stars">
      <span className="s" aria-label={`Note ${r} sur 5`}>
        {[1, 2, 3, 4, 5].map(i => <Icon key={i} name="star" className={r >= i - 0.25 ? "" : "e"} />)}
      </span>
      {n != null && <span>{r.toFixed(1).replace(".", ",")} ({n})</span>}
    </span>
  );
}

export function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const { favs, toggleFav, addToCart } = useShop();
  const mediaRef = useRef<HTMLAnchorElement>(null);
  const on = favs.includes(p.id);
  return (
    <article className={`pcard rv d${(i % 4) + 1}`}>
      <div className="ph">
        {p.badge && <span className={`tag ${p.badge}`}>{p.badge}</span>}
        <button className={`fav ${on ? "on" : ""}`} aria-pressed={on} aria-label={`Ajouter ${p.n} aux favoris`} onClick={() => toggleFav(p.id)}>
          <Icon name="heart" />
        </button>
        <Link href={`/produit/${p.id}`} aria-label={p.n} data-media ref={mediaRef}>
          <Media src={p.imgs[0]} alt={p.n} />
          {p.imgs[1] && <Media src={p.imgs[1]} alt={p.n} className="alt" />}
        </Link>
        <button className="qadd" aria-label={`Ajouter ${p.n} au panier`} onClick={() => addToCart(p.id, defSize(p), 1, mediaRef.current)}>
          <Icon name="bag" />
          <span>Ajouter au panier</span>
        </button>
      </div>
      <div className="inf">
        <span className="br">{p.b}</span>
        <h3><Link href={`/produit/${p.id}`}>{p.n}</Link></h3>
        <span className="ty">{p.type} · {p.sizes ? "50 ml" : p.vol}</span>
        <div className="prow">
          <span><span className="price">{fcfa(p.p)}</span>{p.old && <span className="old">{fcfa(p.old)}</span>}</span>
          <Stars r={p.r} n={p.rv} />
        </div>
      </div>
    </article>
  );
}

/** Carrousel horizontal avec flèches et barre de progression */
export function Rail({ products, title, eyebrow }: { products: Product[]; title: string; eyebrow: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [st, setSt] = useState({ w: 25, x: 0, start: true, end: false });
  useEffect(() => {
    const el = rail.current!;
    const upd = () => {
      const max = el.scrollWidth - el.clientWidth, vis = el.clientWidth / el.scrollWidth;
      setSt({ w: vis * 100, x: max > 0 ? (el.scrollLeft / max) * (1 / vis - 1) * 100 : 0, start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 });
    };
    el.addEventListener("scroll", upd, { passive: true });
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    upd();
    return () => { el.removeEventListener("scroll", upd); ro.disconnect(); };
  }, []);
  const go = (d: number) => rail.current?.scrollBy({ left: d * rail.current.clientWidth * 0.75, behavior: "smooth" });
  return (
    <>
      <div className="shead rv">
        <div><span className="eyebrow">{eyebrow}</span><h2 className="h2" style={{ marginTop: 12 }}>{title}</h2></div>
        <div className="rnav">
          <button aria-label="Précédent" disabled={st.start} onClick={() => go(-1)}><Icon name="left" /></button>
          <button aria-label="Suivant" disabled={st.end} onClick={() => go(1)}><Icon name="right" /></button>
        </div>
      </div>
      <div className="rail-wrap">
        <div className="rail" ref={rail} tabIndex={0} onKeyDown={e => { if (e.key === "ArrowRight") { e.preventDefault(); go(1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } }}>
          {products.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
        <div className="prog"><i style={{ width: `${st.w}%`, transform: `translateX(${st.x}%)` }} /></div>
      </div>
    </>
  );
}
