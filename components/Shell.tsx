"use client";
/* En-tête, menu mobile, pied de page, panier latéral, recherche, WhatsApp, notifications et effets globaux. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORY_PAGES, FREE_SHIPPING_FROM, POPULAR_SEARCHES, PRODUCTS, byId } from "@/lib/data";
import { useShop } from "@/lib/store";
import type { CartLine } from "@/lib/types";
import { fcfa, norm, priceOf, sizeLabel, wa, waOrder } from "@/lib/utils";
import { Icon } from "./Icon";
import { Media } from "./Media";
import { ProductCard } from "./ProductCard";

const NAV: [string, string][] = [
  ["/", "Accueil"], ["/boutique", "Boutique"], ["/categorie/thiouraye", "Thiouraye"], ["/categorie/encens-oud", "Encens & Oud"],
  ["/categorie/parfums", "Parfums"], ["/categorie/coffrets", "Coffrets"], ["/a-propos", "Notre histoire"],
];

function Logo() {
  return <><b>Bonnemamankasugu</b><small>Maison de senteurs</small></>;
}

/* ---------- En-tête ---------- */
export function Header() {
  const { qty, favs, bump, setPanel } = useShop();
  const path = usePathname();
  return (
    <>
      <div className="ann"><div className="w">
        <span className="l">Livraison offerte à Bamako dès <b>{fcfa(FREE_SHIPPING_FROM)}</b></span>
        <span className="c">Le parfum de la maison, depuis grand-mère</span>
        <span className="r">Commande sur WhatsApp · Paiement à la livraison</span>
      </div></div>
      <header className="hdr" id="hdr">
        <div className="w">
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <button className="iconbtn burger" aria-label="Ouvrir le menu" onClick={() => setPanel("menu")}><Icon name="menu" /></button>
            <Link href="/" className="logo"><Logo /></Link>
          </div>
          <nav className="nav" aria-label="Navigation principale">
            {NAV.map(([h, l]) => <Link key={h} href={h} className={path === h ? "on" : ""}>{l}</Link>)}
          </nav>
          <div className="tools">
            <button className="iconbtn" aria-label="Rechercher" onClick={() => setPanel("search")}><Icon name="search" /></button>
            <Link className="iconbtn t-acc" href="/compte" aria-label="Mon compte"><Icon name="user" /></Link>
            <Link className="iconbtn t-fav" href="/favoris" aria-label="Mes favoris"><Icon name="heart" /><span className={`badge-c ${bump === "fav" ? "bump" : ""}`}>{favs.length || ""}</span></Link>
            <button className="iconbtn" id="cartBtn" aria-label="Ouvrir le panier" onClick={() => setPanel("cart")}><Icon name="bag" /><span className={`badge-c ${bump === "cart" ? "bump" : ""}`}>{qty || ""}</span></button>
          </div>
        </div>
      </header>
    </>
  );
}

/* ---------- Menu mobile ---------- */
export function MobileNav() {
  const { panel, setPanel } = useShop();
  const open = panel === "menu";
  const close = () => setPanel(null);
  return (
    <div className={`mnav ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="veil" onClick={close} />
      <div className="pan" role="dialog" aria-label="Menu">
        <div className="top"><span className="logo"><Logo /></span><button className="iconbtn" aria-label="Fermer le menu" onClick={close}><Icon name="x" /></button></div>
        <nav>
          {[...NAV, ["/faq", "FAQ"] as [string, string]].map(([h, l]) => <Link key={h} href={h} onClick={close}>{l} <Icon name="arrow" /></Link>)}
        </nav>
        <div className="foot">
          <Link href="/compte" onClick={close}><Icon name="user" />Mon compte</Link>
          <Link href="/favoris" onClick={close}><Icon name="heart" />Mes favoris</Link>
          <span style={{ display: "flex", gap: 10 }}><Icon name="pin" />Bamako, Mali</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Pied de page ---------- */
export function Footer() {
  const { setPanel } = useShop();
  return (
    <footer className="ftr">
      <div className="w">
        <div className="fgrid">
          <div>
            <Link href="/" className="logo"><Logo /></Link>
            <p className="about">Une maison de senteurs à Bamako : thiouraye, wusulan, oud et parfums. Des fragrances choisies pour révéler votre signature, et l&apos;art de parfumer la maison transmis de grand-mère en petite-fille.</p>
            <div className="soc">
              <a href="#" aria-label="Instagram"><Icon name="insta" /></a>
              <a href="#" aria-label="Facebook"><Icon name="fb" /></a>
              <a href="#" aria-label="TikTok"><Icon name="tiktok" /></a>
              <button onClick={() => setPanel("wa")} aria-label="WhatsApp" style={{ background: "none", border: 0, color: "inherit" }}><Icon name="chat" /></button>
            </div>
          </div>
          <div><h4>Boutique</h4><ul>
            {[["thiouraye", "Thiouraye"], ["wusulan", "Wusulan"], ["parfums-homme", "Parfums homme"], ["parfums-femme", "Parfums femme"], ["oud", "Oud"], ["encens", "Encens"], ["coffrets", "Coffrets"], ["nouveautes", "Nouveautés"]].map(([s, l]) => <li key={s}><Link href={`/categorie/${s}`}>{l}</Link></li>)}
          </ul></div>
          <div><h4>Informations</h4><ul>
            <li><Link href="/a-propos">Notre histoire</Link></li>
            <li><Link href="/livraison">Livraison</Link></li>
            <li><Link href="/faq">FAQ</Link></li>
            <li><Link href="/conditions">Conditions générales</Link></li>
            <li><Link href="/confidentialite">Politique de confidentialité</Link></li>
          </ul></div>
          <div className="ct"><h4>Contact</h4><ul>
            <li><Icon name="pin" />ACI 2000, Bamako, Mali</li>
            <li><Icon name="phone" />+223 70 00 00 00</li>
            <li><Icon name="mail" />contact@bonnemamankasugu.ml</li>
            <li><Icon name="clock" />Lun – Sam, 9 h – 20 h</li>
          </ul></div>
          <div><h4>Paiement</h4>
            <p>Paiement sécurisé à la livraison ou par mobile money.</p>
            <div className="paym"><span className="om">Orange Money</span><span className="mm">Moov Money</span><span>À la livraison</span></div>
          </div>
        </div>
        <div className="fwm" aria-hidden="true">Bonnemamankasugu</div>
        <div className="fbot">
          <span>© {new Date().getFullYear()} Bonnemamankasugu. Tous droits réservés.</span>
          <span>Produits, prix, avis et coordonnées de démonstration.</span>
        </div>
      </div>
    </footer>
  );
}

/* ---------- Panier : ligne + barre de livraison offerte ---------- */
export function ShipBar({ sub, flat }: { sub: number; flat?: boolean }) {
  const left = FREE_SHIPPING_FROM - sub;
  return (
    <div className="ship" style={flat ? { padding: "0 0 18px", border: 0 } : undefined}>
      {left > 0 ? <>Plus que <b>{fcfa(left)}</b> pour la livraison offerte à Bamako</> : <><Icon name="check" /> <b>Livraison standard offerte</b> à Bamako</>}
      <div className="bar"><i style={{ width: `${Math.min(100, (sub / FREE_SHIPPING_FROM) * 100)}%` }} /></div>
    </div>
  );
}

export function CartLineRow({ l, i, page }: { l: CartLine; i: number; page?: boolean }) {
  const { setLineQty, removeLine, setPanel } = useShop();
  const [leaving, setLeaving] = useState(false);
  const p = byId(l.id)!, pr = priceOf(p, l.size);
  const rm = () => { setLeaving(true); setTimeout(() => removeLine(i), 280); };
  const close = () => setPanel(null);
  return (
    <div className="line" style={{ animationDelay: `${i * 60}ms`, ...(leaving ? { transition: "opacity .3s, transform .3s", opacity: 0, transform: "translateX(20px)" } : {}) }}>
      <Link className="th" href={`/produit/${p.id}`} onClick={close}><Media src={p.imgs[0]} alt={p.n} sizes="96px" /></Link>
      <div>
        <Link className="nm" href={`/produit/${p.id}`} onClick={close}>{p.n}</Link>
        <div className="mt">{p.b} · {sizeLabel(p, l.size)}{page ? "" : " · " + fcfa(pr)}</div>
        {page && <div className="mt">{fcfa(pr)} l&apos;unité</div>}
        <div className="qty lq">
          <button aria-label="Diminuer" onClick={() => setLineQty(i, l.q - 1)}><Icon name="minus" /></button>
          <span>{l.q}</span>
          <button aria-label="Augmenter" onClick={() => setLineQty(i, l.q + 1)}><Icon name="plus" /></button>
        </div>
      </div>
      {page && <span className="price ltot">{fcfa(pr * l.q)}</span>}
      <div className="rt">{!page && <span className="price">{fcfa(pr * l.q)}</span>}<button className="rm" onClick={rm}><Icon name="trash" />Supprimer</button></div>
    </div>
  );
}

export function CartDrawer() {
  const { panel, setPanel, cart, qty, subtotal } = useShop();
  const open = panel === "cart";
  const close = () => setPanel(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) setTimeout(() => closeBtn.current?.focus(), 60); }, [open]);
  return (
    <div className={`drawer ${open ? "open" : ""}`} aria-hidden={!open}>
      <div className="veil" onClick={close} />
      <aside className="pan" role="dialog" aria-label="Panier">
        <div className="dhead"><h2>Panier <small>{qty ? `(${qty} article${qty > 1 ? "s" : ""})` : ""}</small></h2><button ref={closeBtn} className="iconbtn" aria-label="Fermer le panier" onClick={close}><Icon name="x" /></button></div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
          {cart.length ? (
            <>
              <ShipBar sub={subtotal} />
              <div className="dlist">{cart.map((l, i) => <CartLineRow key={l.id + l.size} l={l} i={i} />)}</div>
              <div className="dfoot">
                <div className="sumrow"><span>Sous-total</span><b>{fcfa(subtotal)}</b></div>
                <div className="sumrow"><span>Livraison</span><span>calculée à l&apos;étape suivante</span></div>
                <Link className="btn block" href="/commande" onClick={close}>Passer la commande <Icon name="arrow" className="mv" /></Link>
                <a className="btn wab block" href={waOrder(cart)} target="_blank" rel="noopener"><Icon name="chat" />Commander sur WhatsApp</a>
                <Link className="link" style={{ justifySelf: "center" }} href="/panier" onClick={close}>Voir le panier</Link>
              </div>
            </>
          ) : (
            <div className="dempty"><Icon name="bag" /><p className="h3" style={{ color: "var(--ink)" }}>Votre panier est vide</p><p>Laissez-vous tenter par nos incontournables.</p><Link className="btn" href="/boutique" onClick={close}>Découvrir la boutique</Link></div>
          )}
        </div>
      </aside>
    </div>
  );
}

/* ---------- Recherche ---------- */
export function searchProducts(q: string) {
  const s = norm(q.trim());
  const words = s.replace(/parfums?/g, "").split(/\s+/).filter(Boolean);
  return PRODUCTS.filter(p => {
    const t = norm([p.n, p.b, p.type, p.cat, ...p.fam, ...p.top, ...p.heart, ...p.base, CATEGORY_PAGES["parfums-" + p.cat] ? "parfum " + p.cat : ""].join(" "));
    return (words.length ? words : [s]).every(w => t.includes(w));
  });
}

export function SearchOverlay() {
  const { panel, setPanel } = useShop();
  const router = useRouter();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const open = panel === "search";
  useEffect(() => { if (open) setTimeout(() => input.current?.focus(), 80); }, [open]);
  const res = q.trim() ? searchProducts(q) : [];
  const all = () => { setPanel(null); router.push(`/boutique?q=${encodeURIComponent(q.trim())}`); };
  return (
    <div className={`srch ${open ? "open" : ""}`} role="dialog" aria-label="Recherche" aria-hidden={!open}>
      <button className="iconbtn close" aria-label="Fermer la recherche" onClick={() => setPanel(null)}><Icon name="x" /></button>
      <div className="w">
        <span className="eyebrow">Recherche</span>
        <h2>Que recherchez-vous ?</h2>
        <div className="sbig">
          <label htmlFor="sq" className="sr">Rechercher un produit</label>
          <input id="sq" ref={input} type="search" placeholder="Thiouraye, oud, une note, une marque…" autoComplete="off" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && q.trim()) all(); }} />
          <Icon name="search" />
        </div>
        <div className="pop"><small>Recherches populaires</small>{POPULAR_SEARCHES.map(t => <button key={t} className="chip" onClick={() => setQ(t)}>{t}</button>)}</div>
        <div className="sres">
          {!q.trim() ? (
            <><p className="count" style={{ textAlign: "center", marginBottom: 18 }}>Suggestions</p><div className="grid">{PRODUCTS.filter(p => p.badge === "Bestseller").slice(0, 4).map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div></>
          ) : res.length ? (
            <>
              <p className="count">{res.length} résultat{res.length > 1 ? "s" : ""} pour « {q} »</p>
              <div className="grid">{res.slice(0, 8).map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
              {res.length > 8 && <div className="center" style={{ marginTop: 28 }}><button className="btn ghost" onClick={all}>Voir les {res.length} résultats</button></div>}
            </>
          ) : (
            <div className="empty"><p className="h3">Aucun résultat pour « {q} »</p><p>Essayez « thiouraye », « oud » ou « coffret ».</p></div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- WhatsApp + notification ---------- */
export function WhatsAppWidget() {
  const { panel, setPanel } = useShop();
  const open = panel === "wa";
  return (
    <div className={`wa ${open ? "open" : ""}`}>
      <div className="card" role="dialog" aria-label="Aide WhatsApp">
        <div className="hd"><span className="av">B</span><div><b>Bonnemamankasugu</b><small>Répond en général en quelques minutes</small></div></div>
        <div className="bd">
          <div className="bubble"><b>Besoin d&apos;aide pour choisir ?</b>Dites-nous ce que vous aimez, nous vous conseillons avec plaisir.</div>
          <a className="btn go block" href={wa("Bonjour Bonnemamankasugu, j'aimerais un conseil pour choisir.")} target="_blank" rel="noopener"><Icon name="chat" />Discuter sur WhatsApp</a>
        </div>
      </div>
      <button className="fab" aria-label="Aide sur WhatsApp" aria-expanded={open} onClick={() => setPanel(open ? null : "wa")}><Icon name="chat" /></button>
    </div>
  );
}

export function Toast() {
  const { toast, setPanel } = useShop();
  return (
    <div className={`toast ${toast ? "on" : ""}`} role="status" aria-live="polite">
      {toast && <>
        <Icon name={toast.icon} />
        {toast.text}
        {toast.action?.cart && <button onClick={() => setPanel("cart")}>{toast.action.label}</button>}
        {toast.action?.href && <Link href={toast.action.href}>{toast.action.label}</Link>}
      </>}
    </div>
  );
}

/* ---------- Effets globaux : apparition au défilement, en-tête, barre de progression, Échap ---------- */
export function GlobalEffects() {
  const path = usePathname();
  const { setPanel } = useShop();

  /* fermer les panneaux et remonter en haut à chaque changement de page */
  useEffect(() => { setPanel(null); }, [path, setPanel]);

  /* en-tête transparent sur les pages à grande image */
  useEffect(() => {
    const hero = path === "/" || path === "/a-propos" || path.startsWith("/categorie/");
    document.body.classList.toggle("on-hero", hero);
    document.body.classList.toggle("has-sticky", path.startsWith("/produit/"));
  }, [path]);

  /* .rv : apparition douce des éléments quand ils entrent à l'écran (y compris ceux ajoutés plus tard) */
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    const scan = () => document.querySelectorAll(".rv:not(.in)").forEach(el => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById("app")!, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  /* en-tête : verre sombre sur le hero, masqué en descendant ; barre de progression */
  useEffect(() => {
    let last = 0;
    const annH = () => document.documentElement.style.setProperty("--annh", (document.querySelector(".ann") as HTMLElement).offsetHeight + "px");
    const onScroll = () => {
      const y = window.scrollY, b = document.body, hx = document.querySelector(".hx") as HTMLElement | null, h = document.getElementById("hdr")!;
      b.classList.toggle("scrolled", y > 60);
      b.classList.toggle("in-dark", !!hx && y > 60 && y < hx.offsetHeight - 90);
      if (!document.querySelector(".mnav.open")) h.classList.toggle("hide", y > 500 && y > last + 2 ? true : y < last - 2 ? false : h.classList.contains("hide"));
      last = y;
      const sp = document.getElementById("sprog");
      if (sp) sp.style.transform = `scaleX(${Math.min(1, y / (document.documentElement.scrollHeight - innerHeight || 1))})`;
    };
    annH();
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", annH);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", annH); };
  }, []);

  /* raccourcis clavier : Échap ferme, « / » ou Ctrl+K ouvre la recherche */
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
      if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? "")) { e.preventDefault(); setPanel("search"); }
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [setPanel]);

  return <div id="sprog" aria-hidden="true" />;
}

/* ---------- Intro (1re visite de la session) ---------- */
export function Intro() {
  const [state, setState] = useState<"hidden" | "in" | "out">("hidden");
  useEffect(() => {
    let seen: string | null = "1";
    try { seen = sessionStorage.getItem("bmk-intro"); sessionStorage.setItem("bmk-intro", "1"); } catch {}
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setState("in");
    document.documentElement.classList.add("intro");
    const t1 = setTimeout(() => { setState("out"); document.documentElement.classList.remove("intro"); }, 1900);
    const t2 = setTimeout(() => setState("hidden"), 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); document.documentElement.classList.remove("intro"); };
  }, []);
  if (state === "hidden") return null;
  return (
    <div id="intro" className={state === "out" ? "out" : ""} aria-hidden="true">
      <div className="in-c">
        <div className="in-logo">{[..."Bonnemamankasugu"].map((c, i) => <span key={i} style={{ ["--i" as string]: i }}>{c}</span>)}</div>
        <i className="in-line" />
        <small>Maison de senteurs · Bamako</small>
      </div>
    </div>
  );
}

/* ---------- Curseur premium (souris uniquement) ---------- */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null), ring = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!matchMedia("(pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
    document.documentElement.classList.add("has-cur");
    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0;
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; if (dot.current) dot.current.style.transform = `translate3d(${mx}px,${my}px,0)`; };
    const over = (e: PointerEvent) => {
      const t = e.target as Element;
      ring.current?.classList.toggle("big", !!t.closest("a,button,label,select,input,[data-media]"));
      ring.current?.classList.toggle("view", !!t.closest("[data-media],.hz-p .im,.medal"));
    };
    const loop = () => { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`; raf = requestAnimationFrame(loop); };
    addEventListener("pointermove", move);
    document.addEventListener("pointerover", over);
    loop();
    return () => { removeEventListener("pointermove", move); document.removeEventListener("pointerover", over); cancelAnimationFrame(raf); document.documentElement.classList.remove("has-cur"); };
  }, []);
  if (!on) return null;
  return <><div className="cur" ref={dot} /><div className="cur-r" ref={ring}><span>Voir</span></div></>;
}
