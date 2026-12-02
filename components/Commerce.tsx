"use client";
/* Panier, favoris, commande (checkout) et confirmation */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { DELIVERY, byId } from "@/lib/data";
import { defSize, useShop } from "@/lib/store";
import type { CartLine, Order, PayMode, ShipMode } from "@/lib/types";
import { fcfa, priceOf, shippingFor, sizeLabel, store, waOrder } from "@/lib/utils";
import { Icon } from "./Icon";
import { Media } from "./Media";
import { ProductCard } from "./ProductCard";
import { CartLineRow, ShipBar } from "./Shell";

const Crumbs = ({ items }: { items: [string, string?][] }) => (
  <nav className="crumbs" aria-label="Fil d'Ariane">
    {items.map(([l, h], i) => <span key={l} style={{ display: "contents" }}>{i > 0 && <span>/</span>}{h ? <Link href={h}>{l}</Link> : <span>{l}</span>}</span>)}
  </nav>
);

function OrderItem({ l }: { l: CartLine }) {
  const p = byId(l.id)!;
  return (
    <div className="oitem">
      <div className="th"><div><Media src={p.imgs[0]} alt={p.n} sizes="96px" /></div><em>{l.q}</em></div>
      <div><b>{p.n}</b><small>{sizeLabel(p, l.size)}</small></div>
      <span className="price">{fcfa(priceOf(p, l.size) * l.q)}</span>
    </div>
  );
}

function EmptyCart() {
  return <div className="empty rv" style={{ padding: "40px 0" }}><Icon name="bag" /><p className="h3" style={{ marginTop: 16 }}>Votre panier est vide</p><p>Découvrez nos thiouraye, oud et parfums.</p><Link className="btn" style={{ marginTop: 24 }} href="/boutique">Découvrir la boutique</Link></div>;
}

/* ---------- Panier ---------- */
export function CartPage() {
  const { cart, subtotal, qty, ready } = useShop();
  const ship = shippingFor("standard", subtotal);
  return (
    <>
      <section className="phead"><div className="w"><Crumbs items={[["Accueil", "/"], ["Panier"]]} /><h1 className="h1 rv">Votre panier</h1></div></section>
      <section><div className="w">{!ready ? null : cart.length ? (
        <div className="cartpage">
          <div className="rv">
            <ShipBar sub={subtotal} flat />
            <div style={{ borderTop: "1px solid var(--li)" }}>{cart.map((l, i) => <CartLineRow key={l.id + l.size} l={l} i={i} page />)}</div>
            <Link className="link" style={{ marginTop: 26 }} href="/boutique"><Icon name="left" />Continuer mes achats</Link>
          </div>
          <aside className="sumbox rv d1">
            <h2>Récapitulatif</h2>
            <div className="sumrow"><span>Sous-total ({qty} article{qty > 1 ? "s" : ""})</span><b>{fcfa(subtotal)}</b></div>
            <div className="sumrow"><span>Livraison standard Bamako</span><b>{ship ? fcfa(ship) : "Offerte"}</b></div>
            <div className="sumrow tt"><span>Total</span><span>{fcfa(subtotal + ship)}</span></div>
            <Link className="btn block" href="/commande">Passer la commande <Icon name="arrow" className="mv" /></Link>
            <a className="btn wab block" style={{ marginTop: 10 }} href={waOrder(cart)} target="_blank" rel="noopener"><Icon name="chat" />Commander sur WhatsApp</a>
            <div className="trust"><span><Icon name="shield" />Paiement à la livraison</span><span>·</span><span>Orange Money</span><span>·</span><span>Moov Money</span></div>
          </aside>
        </div>
      ) : <EmptyCart />}</div></section>
    </>
  );
}

/* ---------- Favoris ---------- */
export function WishlistPage() {
  const { favs, cart, setCart, setPanel, ready } = useShop();
  const list = favs.map(byId).filter(Boolean) as NonNullable<ReturnType<typeof byId>>[];
  const allToCart = () => {
    let c = [...cart];
    list.forEach(p => {
      const sz = defSize(p), i = c.findIndex(x => x.id === p.id && x.size === sz);
      c = i < 0 ? [...c, { id: p.id, size: sz, q: 1 }] : c.map((l, j) => (j === i ? { ...l, q: l.q + 1 } : l));
    });
    setCart(c);
    setPanel("cart");
  };
  const n = list.length;
  return (
    <>
      <section className="phead"><div className="w">
        <Crumbs items={[["Accueil", "/"], ["Favoris"]]} />
        <h1 className="h1 rv">Mes favoris</h1>
        <p className="lead rv d1" style={{ marginTop: 14 }}>{n ? `${n} produit${n > 1 ? "s" : ""} gardé${n > 1 ? "s" : ""} pour plus tard.` : "Gardez ici les produits qui vous font envie."}</p>
      </div></section>
      <section><div className="w">{!ready ? null : n ? (
        <>
          <div className="grid">{list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
          <div style={{ marginTop: 40, display: "flex", gap: 12, flexWrap: "wrap" }}><button className="btn" onClick={allToCart}><Icon name="bag" />Tout ajouter au panier</button><Link className="btn ghost" href="/boutique">Continuer mes achats</Link></div>
        </>
      ) : (
        <div className="empty rv" style={{ padding: "40px 0 20px" }}><Icon name="heart" /><p className="h3" style={{ marginTop: 16 }}>Aucun favori pour le moment</p><p>Touchez le cœur sur un produit pour l&apos;ajouter ici.</p><Link className="btn" style={{ marginTop: 24 }} href="/boutique">Découvrir la boutique</Link></div>
      )}</div></section>
    </>
  );
}

/* ---------- Commande ---------- */
const VILLES = ["Bamako", "Kati", "Koulikoro", "Ségou", "Sikasso", "Kayes", "Mopti"];
type Field = "nom" | "prenom" | "tel" | "email" | "quartier" | "repere" | "notes" | "ville";

export function CheckoutPage() {
  const { cart, subtotal, clearCart, showToast, ready } = useShop();
  const router = useRouter();
  const [ship, setShip] = useState<ShipMode>("standard");
  const [pay, setPay] = useState<PayMode>("cod");
  const [v, setV] = useState<Record<Field, string>>({ nom: "", prenom: "", tel: "", email: "", quartier: "", repere: "", notes: "", ville: "Bamako" });
  const [err, setErr] = useState<Partial<Record<Field, boolean>>>({});
  const sh = shippingFor(ship, subtotal);
  const set = (k: Field, val: string) => { setV(x => ({ ...x, [k]: val })); setErr(e => ({ ...e, [k]: false })); };

  if (!ready) return null;
  if (!cart.length) return <CartPage />;

  const fld = (id: Field, label: string, opts: { type?: string; req?: boolean; ph?: string; ac?: string; msg?: string } = {}) => {
    const { type = "text", req = true, ph, ac, msg = "Ce champ est obligatoire." } = opts;
    return (
      <div className={`fld ${err[id] ? "err" : ""}`}>
        <label htmlFor={id}>{label}{req && <> <i>*</i></>}</label>
        <input id={id} name={id} type={type} required={req} placeholder={ph} autoComplete={ac} inputMode={type === "tel" ? "tel" : undefined} value={v[id]} onChange={e => set(id, e.target.value)} />
        <span className="em">{msg}</span>
      </div>
    );
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const bad: Partial<Record<Field, boolean>> = {};
    (["nom", "prenom", "quartier", "repere"] as Field[]).forEach(k => { if (!v[k].trim()) bad[k] = true; });
    const tel = v.tel.replace(/\D/g, "").replace(/^223/, "");
    if (tel.length !== 8) bad.tel = true;
    if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) bad.email = true;
    setErr(bad);
    const first = Object.keys(bad)[0];
    if (first) {
      const el = document.getElementById(first);
      el?.focus(); el?.scrollIntoView({ block: "center" });
      showToast({ icon: "info", text: <span>Merci de compléter les champs indiqués.</span> });
      return;
    }
    const order: Order = {
      no: "BMK-" + new Date().getFullYear().toString().slice(2) + String(Math.floor(100000 + Math.random() * 900000)),
      items: cart.map(l => ({ ...l })), sub: subtotal, ship: sh, total: subtotal + sh, mode: ship, pay,
      name: `${v.prenom.trim()} ${v.nom.trim()}`, tel: "+223 " + tel.replace(/(\d{2})(?=\d)/g, "$1 "),
      addr: `${v.quartier.trim()}, ${v.ville}`, rep: v.repere.trim(),
      date: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }),
    };
    store.set("bmk-order", order);
    clearCart();
    router.push("/confirmation");
  };

  return (
    <>
      <section className="phead" style={{ paddingBottom: 30 }}><div className="w"><Crumbs items={[["Accueil", "/"], ["Panier", "/panier"], ["Commande"]]} /><h1 className="h1 rv">Finaliser la commande</h1></div></section>
      <section><div className="w">
        <div className="steps"><span>Panier</span><i /><b>Informations</b><i /><span>Confirmation</span></div>
        <div className="co">
          <form noValidate onSubmit={submit}>
            <fieldset className="fs"><legend><i>1</i>Informations personnelles</legend>
              <div className="frow">{fld("nom", "Nom", { ac: "family-name" })}{fld("prenom", "Prénom", { ac: "given-name" })}</div>
              <div className="frow">{fld("tel", "Téléphone", { type: "tel", ac: "tel", ph: "+223 XX XX XX XX", msg: "Entrez un numéro valide (8 chiffres)." })}{fld("email", "Email", { type: "email", req: false, ac: "email", ph: "facultatif", msg: "Adresse email invalide." })}</div>
            </fieldset>
            <fieldset className="fs"><legend><i>2</i>Adresse de livraison</legend>
              <div className="frow">
                <div className="fld"><label htmlFor="ville">Ville <i>*</i></label><select id="ville" value={v.ville} onChange={e => set("ville", e.target.value)}>{VILLES.map(x => <option key={x}>{x}</option>)}</select></div>
                {fld("quartier", "Quartier", { ph: "ex : ACI 2000, Badalabougou…" })}
              </div>
              {fld("repere", "Point de repère", { ph: "ex : près de la pharmacie…" })}
              <div className="fld"><label htmlFor="notes">Instructions (facultatif)</label><textarea id="notes" placeholder="Message pour le livreur ou carte cadeau" value={v.notes} onChange={e => set("notes", e.target.value)} /></div>
            </fieldset>
            <fieldset className="fs"><legend><i>3</i>Mode de livraison</legend>
              <div className="radios">{(Object.keys(DELIVERY) as ShipMode[]).map(k => {
                const s = shippingFor(k, subtotal);
                return <label key={k} className="rad"><input type="radio" name="ship" value={k} checked={ship === k} onChange={() => setShip(k)} /><span><b>{DELIVERY[k].n}</b><small>{DELIVERY[k].d}</small></span><span className="pr">{s ? fcfa(s) : "Gratuit"}</span></label>;
              })}</div>
            </fieldset>
            <fieldset className="fs"><legend><i>4</i>Paiement</legend>
              <div className="radios">
                <label className="rad"><input type="radio" name="pay" checked={pay === "cod"} onChange={() => setPay("cod")} /><span><b>Paiement à la livraison</b><small>Espèces ou mobile money à la réception</small></span><span className="logo-pay cod"><Icon name="wallet" /></span></label>
                <label className="rad"><input type="radio" name="pay" checked={pay === "om"} onChange={() => setPay("om")} /><span><b>Orange Money</b><small>Vous recevrez une demande de paiement</small></span><span className="logo-pay om">Orange<br />Money</span></label>
                <label className="rad"><input type="radio" name="pay" checked={pay === "mm"} onChange={() => setPay("mm")} /><span><b>Moov Money</b><small>Vous recevrez une demande de paiement</small></span><span className="logo-pay mm">Moov<br />Money</span></label>
              </div>
              <p className="paynote"><Icon name="info" /><span>Aucun paiement en ligne n&apos;est effectué : la commande est confirmée par téléphone ou sur WhatsApp.</span></p>
            </fieldset>
            <button className="btn block" style={{ minHeight: 58, fontSize: 14 }} type="submit">Valider la commande · {fcfa(subtotal + sh)}</button>
          </form>
          <aside className="osum">
            <h2>Votre commande</h2>
            {cart.map(l => <OrderItem key={l.id + l.size} l={l} />)}
            <div className="sumrow"><span>Sous-total</span><b>{fcfa(subtotal)}</b></div>
            <div className="sumrow"><span>Livraison</span><b>{sh ? fcfa(sh) : "Offerte"}</b></div>
            <div className="sumrow tt"><span>Total</span><span>{fcfa(subtotal + sh)}</span></div>
            <div className="trust" style={{ marginTop: 16 }}><span><Icon name="shield" />Vos informations restent privées</span></div>
          </aside>
        </div>
      </div></section>
    </>
  );
}

/* ---------- Confirmation ---------- */
export function ConfirmationPage() {
  const [o, setO] = useState<Order | null | undefined>(undefined);
  useEffect(() => setO(store.get<Order | null>("bmk-order", null)), []);
  if (o === undefined) return null;
  if (!o) return <section className="sec"><div className="w conf"><h1 className="h2">Aucune commande récente</h1><p className="lead" style={{ margin: "16px auto 28px" }}>Votre panier vous attend.</p><Link className="btn" href="/boutique">Retour à la boutique</Link></div></section>;
  const payN = { cod: "Paiement à la livraison", om: "Orange Money", mm: "Moov Money" }[o.pay];
  return (
    <section className="sec"><div className="w conf">
      <div className="tick"><Icon name="check" /></div>
      <span className="eyebrow h-in">Commande enregistrée</span>
      <h1 className="h1 h-in d1" style={{ marginTop: 14 }}>Merci pour votre commande.</h1>
      <p className="lead h-in d2" style={{ margin: "18px auto 0" }}>Merci {o.name.split(" ")[0]} ! Pour la confirmer tout de suite, envoyez-la-nous sur WhatsApp. Nous vous rappelons au {o.tel} pour organiser la livraison.</p>
      <div className="onum h-in d3">Numéro de commande <b>{o.no}</b></div>
      <div style={{ display: "flex", justifyContent: "center", margin: "6px 0 36px" }}><a className="btn wab" href={waOrder(o.items, o)} target="_blank" rel="noopener"><Icon name="chat" />Envoyer ma commande sur WhatsApp</a></div>
      <div className="timeline rv"><div className="on">Commande reçue</div><div>Préparation</div><div>En livraison</div><div>Livrée</div></div>
      <div className="cgrid">
        <div className="cbox rv"><h3>Livraison</h3><p><b>{o.name}</b><br />{o.addr}<br />{o.rep}<br />{o.tel}</p><p style={{ marginTop: 10 }}>{DELIVERY[o.mode].n} · {DELIVERY[o.mode].d}</p></div>
        <div className="cbox rv d1"><h3>Paiement</h3><p><b>{payN}</b><br />{o.pay === "cod" ? "À régler à la réception du colis." : "Une demande de paiement vous sera envoyée."}</p><p style={{ marginTop: 10 }}>Commande du {o.date}</p></div>
      </div>
      <div className="cbox rv" style={{ textAlign: "left", marginBottom: 36 }}><h3>Résumé</h3>
        {o.items.map(l => <OrderItem key={l.id + l.size} l={l} />)}
        <div className="sumrow" style={{ marginTop: 12 }}><span>Sous-total</span><b>{fcfa(o.sub)}</b></div>
        <div className="sumrow" style={{ marginTop: 8 }}><span>Livraison</span><b>{o.ship ? fcfa(o.ship) : "Offerte"}</b></div>
        <div className="sumrow tt" style={{ marginTop: 8 }}><span>Total</span><span>{fcfa(o.total)}</span></div>
      </div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}><Link className="btn" href="/boutique">Retour à la boutique</Link><Link className="btn ghost" href="/">Accueil</Link></div>
    </div></section>
  );
}
