"use client";
/* Pages de contenu : notre histoire, FAQ, compte, informations, page introuvable */
import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { DELIVERY, FREE_SHIPPING_FROM } from "@/lib/data";
import { useShop } from "@/lib/store";
import { fcfa } from "@/lib/utils";
import { Icon } from "./Icon";
import { Media } from "./Media";

const Crumbs = ({ label, center, light }: { label: string; center?: boolean; light?: boolean }) => (
  <nav className="crumbs" style={{ ...(center ? { justifyContent: "center" } : {}), ...(light ? { color: "rgba(250,247,242,.7)" } : {}) }}>
    <Link href="/">Accueil</Link><span>/</span><span>{label}</span>
  </nav>
);

/* ---------- Notre histoire ---------- */
const CHAPTERS: [string, string, string, string, string][] = [
  ["01 — La passion", "Une passion née entre les mains de grand-mère", "Bonnemamankasugu est née d'un souvenir : celui des fumées de thiouraye qui embaumaient la maison familiale, des flacons d'huile précieusement rangés, des parfums qui accompagnaient chaque fête. Nous avons voulu faire de cet héritage une maison moderne.", "photo:d4a6d0", "Thiouraye"],
  ["02 — La sélection", "Chaque senteur est choisie, sentie, approuvée", "Nous ne gardons que ce que nous aimerions porter. Chaque parfum, chaque oud, chaque encens est testé sur la peau et dans la maison, sous notre climat, avant de rejoindre la boutique.", "photo:af61e1", "Huiles parfumées et thiouraye"],
  ["03 — L'ouverture", "De la tradition à la modernité", "Thiouraye et wusulan de nos grands-mères, oud d'Arabie, musc, mais aussi fraîcheurs contemporaines : nous aimons faire dialoguer les traditions et les écritures modernes de la parfumerie.", "photo:54b8f0", "Flacons de parfum"],
];

export function AboutPage() {
  return (
    <>
      <section className="ab-hero">
        <Media src="photo:efd033" alt="Encensoir doré suspendu" eager sizes="100vw" />
        <div className="w">
          <Crumbs label="Notre histoire" light />
          <span className="eyebrow h-in">Notre maison</span>
          <h1 className="h1 h-in d1" style={{ marginTop: 16 }}>Le parfum, un héritage que l&apos;on transmet.</h1>
        </div>
      </section>
      <section className="sec"><div className="w"><p className="quote rv">« Chez nous, on reconnaît une maison à son <em>parfum</em> avant même d&apos;en franchir la porte. »</p></div></section>
      {CHAPTERS.map(([num, t, d, img, alt], i) => (
        <section key={num} style={{ paddingBottom: "clamp(64px,9vw,128px)" }}><div className={`w split ${i % 2 ? "rev" : ""}`}>
          <div className="pic rv"><Media src={img} alt={alt} sizes="(max-width: 860px) 100vw, 50vw" /></div>
          <div className="rv d1"><span className="num">{num}</span><h2 className="h2">{t}</h2><p className="lead">{d}</p></div>
        </div></section>
      ))}
      <section style={{ paddingBottom: 0 }}><div className="w">
        <div className="shead rv"><div><span className="eyebrow">Notre engagement</span><h2 className="h2" style={{ marginTop: 12 }}>Une expérience premium, au Mali</h2></div></div>
        <div className="vals">
          <div className="rv"><Icon name="gem" /><b>Authenticité</b><span>Des produits contrôlés et une traçabilité claire sur chaque senteur.</span></div>
          <div className="rv d1"><Icon name="headset" /><b>Conseil</b><span>Une équipe à l&apos;écoute, en boutique comme sur WhatsApp, pour trouver votre signature.</span></div>
          <div className="rv d2"><Icon name="gift" /><b>Attention</b><span>Un emballage soigné et une livraison rapide à Bamako, comme un cadeau à chaque commande.</span></div>
        </div>
        <div className="center rv" style={{ marginTop: 48 }}><Link className="btn" href="/boutique">Découvrir la boutique <Icon name="arrow" className="mv" /></Link></div>
      </div></section>
    </>
  );
}

/* ---------- FAQ ---------- */
const FAQS: [string, ReactNode][] = [
  ["Livrez-vous partout au Mali ?", <p key="a">Nous livrons aujourd&apos;hui principalement à Bamako et dans ses environs (Kati, Kalaban Coro, Senou). Pour les autres villes (Ségou, Sikasso, Kayes, Mopti…), nous expédions par transporteur : contactez-nous sur WhatsApp pour connaître le délai et le tarif.</p>],
  ["Combien coûte la livraison ?", <p key="a">À Bamako : livraison standard en 24 à 48 h à {fcfa(DELIVERY.standard.p)}, offerte dès {fcfa(FREE_SHIPPING_FROM)} d&apos;achat. Livraison express le jour même à {fcfa(DELIVERY.express.p)}. Le retrait en boutique est gratuit.</p>],
  ["Comment utiliser le thiouraye ?", <p key="a">Allumez un charbon ardent dans l&apos;encensoir, attendez qu&apos;il soit couvert de cendre blanche, puis déposez une petite pincée de thiouraye. Passez vos vêtements au-dessus de la fumée pour les parfumer durablement.</p>],
  ["Comment choisir mon parfum ?", <p key="a">Pensez d&apos;abord à ce que vous aimez : le bois, les fleurs, les épices, la fraîcheur ? Utilisez le filtre « Famille olfactive » de la boutique, puis regardez les notes de chaque produit. Le plus simple reste de nous écrire sur WhatsApp : nous vous proposons deux ou trois senteurs adaptées à vos goûts et à votre budget.</p>],
  ["Quels moyens de paiement acceptez-vous ?", <p key="a">Le paiement à la livraison (espèces ou mobile money), Orange Money et Moov Money.</p>],
  ["Puis-je retourner un produit ?", <p key="a">Pour des raisons d&apos;hygiène, les produits ouverts ne sont ni repris ni échangés. Un produit non ouvert, dans son emballage d&apos;origine, peut être échangé sous 7 jours. Un produit abîmé à la livraison est remplacé sans frais.</p>],
  ["Quelle est la différence entre extrait, eau de parfum et eau de toilette ?", <div key="a"><p>C&apos;est la concentration en essences parfumées qui change, et donc la tenue :</p>
    <table><thead><tr><th>Type</th><th>Concentration</th><th>Tenue</th></tr></thead><tbody>
      <tr><td>Extrait de parfum</td><td>20 à 30 %</td><td>8 h et plus</td></tr>
      <tr><td>Eau de parfum</td><td>15 à 20 %</td><td>6 à 8 h</td></tr>
      <tr><td>Eau de toilette</td><td>5 à 15 %</td><td>3 à 5 h</td></tr></tbody></table></div>],
];

function Faq({ q, children, i }: { q: string; children: ReactNode; i: number }) {
  const ref = useRef<HTMLDetailsElement>(null), ans = useRef<HTMLDivElement>(null);
  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const d = ref.current!, a = ans.current!;
    if (d.open) {
      a.style.height = a.scrollHeight + "px";
      requestAnimationFrame(() => (a.style.height = "0px"));
      setTimeout(() => { d.open = false; a.style.height = ""; }, 400);
    } else {
      d.open = true;
      const h = a.scrollHeight;
      a.style.height = "0px";
      requestAnimationFrame(() => (a.style.height = h + "px"));
      setTimeout(() => (a.style.height = ""), 400);
    }
  };
  return (
    <details ref={ref} className={`rv d${(i % 3) + 1}`}>
      <summary onClick={toggle}>{q}<span className="pm"><Icon name="plus" /></span></summary>
      <div className="ans" ref={ans}><div>{children}</div></div>
    </details>
  );
}

export function FaqPage() {
  const { setPanel } = useShop();
  return (
    <>
      <section className="phead"><div className="w center">
        <Crumbs label="FAQ" center />
        <span className="eyebrow rv">Aide</span><h1 className="h1 rv d1" style={{ marginTop: 14 }}>Questions fréquentes</h1>
        <p className="lead rv d2" style={{ marginTop: 16 }}>Tout ce qu&apos;il faut savoir pour commander sereinement.</p>
      </div></section>
      <section><div className="w">
        <div className="faq">{FAQS.map(([q, a], i) => <Faq key={q} q={q} i={i}>{a}</Faq>)}</div>
        <div className="news rv" style={{ marginTop: 72 }}><h2 className="h2">Une autre question ?</h2><p className="lead">Notre équipe vous répond sur WhatsApp, du lundi au samedi.</p><button className="btn" onClick={() => setPanel("wa")}><Icon name="chat" />Nous écrire</button></div>
      </div></section>
    </>
  );
}

/* ---------- Compte ---------- */
export function AccountPage() {
  const [reg, setReg] = useState(false);
  const [msg, setMsg] = useState(false);
  const submit = (e: FormEvent) => { e.preventDefault(); setMsg(true); };
  return (
    <section className="phead"><div className="w">
      <Crumbs label="Mon compte" center />
      <div className="acct">
        <h1 className="h2 center rv">Mon compte</h1>
        <p className="lead center rv d1" style={{ margin: "12px auto 32px" }}>Suivez vos commandes et retrouvez vos favoris.</p>
        <div className="tabs rv d1">
          <button className={reg ? "" : "on"} onClick={() => { setReg(false); setMsg(false); }}>Connexion</button>
          <button className={reg ? "on" : ""} onClick={() => { setReg(true); setMsg(false); }}>Créer un compte</button>
        </div>
        <form className="rv d2" noValidate onSubmit={submit}>
          {reg && <div className="fld"><label htmlFor="aname">Nom complet</label><input id="aname" autoComplete="name" /></div>}
          <div className="fld"><label htmlFor="atel">Téléphone ou email</label><input id="atel" autoComplete="username" /></div>
          <div className="fld"><label htmlFor="apw">Mot de passe</label><input id="apw" type="password" autoComplete="current-password" /></div>
          <button className="btn block">{reg ? "Créer mon compte" : "Se connecter"}</button>
          {msg && <p className="nmsg"><Icon name="info" />L&apos;espace client sera activé avec le futur serveur.</p>}
        </form>
        <div className="note rv d3"><Icon name="info" /><span>Vos favoris et votre panier sont déjà gardés sur cet appareil.</span></div>
      </div>
    </div></section>
  );
}

/* ---------- Pages d'information ---------- */
export const INFO: Record<string, [string, ReactNode]> = {
  livraison: ["Livraison", <>
    <p>Nous livrons à Bamako du lundi au samedi, de 9 h à 20 h.</p>
    <h2>Tarifs à Bamako</h2><p>Standard (24 à 48 h) : {fcfa(DELIVERY.standard.p)}, offerte dès {fcfa(FREE_SHIPPING_FROM)}. Express (le jour même pour toute commande avant 14 h) : {fcfa(DELIVERY.express.p)}. Retrait en boutique : gratuit, sous 2 h.</p>
    <h2>Hors de Bamako</h2><p>Expédition par transporteur vers les principales villes du Mali. Délai et tarif communiqués sur WhatsApp.</p></>],
  conditions: ["Conditions générales", <>
    <p>Les présentes conditions encadrent les ventes réalisées sur le site Bonnemamankasugu.</p>
    <h2>Commandes</h2><p>Toute commande est confirmée par téléphone ou WhatsApp avant préparation. Les prix sont indiqués en francs CFA, toutes taxes comprises.</p>
    <h2>Paiement</h2><p>Paiement à la livraison, Orange Money ou Moov Money.</p>
    <h2>Retours</h2><p>Échange possible sous 7 jours pour tout produit non ouvert.</p></>],
  confidentialite: ["Politique de confidentialité", <>
    <p>Vos informations (nom, téléphone, adresse) servent uniquement à traiter et livrer vos commandes.</p>
    <h2>Vos données</h2><p>Elles ne sont jamais vendues ni partagées avec des tiers, en dehors du livreur pour la remise du colis.</p>
    <h2>Vos droits</h2><p>Vous pouvez demander à tout moment la consultation ou la suppression de vos données en nous écrivant.</p></>],
};

export function InfoPage({ k }: { k: keyof typeof INFO }) {
  const [t, body] = INFO[k];
  return (
    <>
      <section className="phead"><div className="w"><Crumbs label={t} /><h1 className="h1 rv">{t}</h1></div></section>
      <section><div className="w"><div className="prose rv">{body}<div className="note"><Icon name="info" /><span>Texte de démonstration, à valider avant la mise en ligne.</span></div></div></div></section>
    </>
  );
}

export function NotFoundPage() {
  return <section className="sec"><div className="w conf"><span className="eyebrow">Page introuvable</span><h1 className="h1" style={{ margin: "14px 0 20px" }}>Ce sillage s&apos;est évaporé.</h1><Link className="btn" href="/">Retour à l&apos;accueil</Link></div></section>;
}
