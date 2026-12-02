"use client";
/* Page d'accueil cinématique : hero en arche, manifeste, rituels horizontaux, collection Oud… */
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CATEGORY_PAGES, DEMO_REVIEWS, FREE_SHIPPING_FROM, PRODUCTS, byId } from "@/lib/data";
import { initScrollFX } from "@/lib/scrollfx";
import { fcfa, wa } from "@/lib/utils";
import { Icon } from "./Icon";
import { Media } from "./Media";
import { ProductCard, Rail, Stars } from "./ProductCard";

const MEDALS: [string, string, string][] = [
  ["thiouraye", "Thiouraye", "photo:bedb51"], ["wusulan", "Wusulan", "photo:a4a683"], ["bakhoor", "Bakhoor & oud", "photo:3eec0b"],
  ["encens", "Encens", "photo:9fc2bb"], ["parfums", "Parfums", "photo:2be21a"], ["musc", "Musc", "photo:af61e1"],
  ["huiles", "Huiles & brumes", "photo:043edb"], ["coffrets", "Coffrets", "photo:b81c97"],
];
const RITUALS: [string, string, string, string, string][] = [
  ["Embaumer", "Le thiouraye de la maison", "Une pincée sur le charbon, et toute la maison se souvient de grand-mère. Nos thiouraye sont préparés lentement, à la main.", "photo:d4a6d0", "thiouraye"],
  ["Brûler", "Encensoirs et fumée douce", "Bakhoor, wusulan, résines : la fumée qui accueille les invités et parfume les tenues des grands jours.", "photo:ce73a8", "encens"],
  ["Envoûter", "Parfums et huiles", "Des sillages ambrés, boisés ou floraux, choisis flacon par flacon pour révéler votre signature.", "photo:2be21a", "parfums"],
  ["Offrir", "Coffrets pour toutes les occasions", "Mariage, baptême, Tabaski : des coffrets composés avec soin, prêts à offrir avec votre message.", "photo:b81c97", "coffrets"],
];
/* les mots entre * sont mis en valeur */
const MANIFESTO = "Bonnemamankasugu est née d'un *héritage* familial : l'art de *parfumer* la maison, transmis de *grand-mère* en petite-fille. Thiouraye, wusulan, oud et parfums choisis avec soin, pour une maison qui *embaume* et des tenues qui *envoûtent.*";

function Split({ text }: { text: string }) {
  return <>{[...text].map((c, i) => (c === " " ? " " : <span key={i} className="ch" style={{ ["--i" as string]: i }}>{c}</span>))}</>;
}
function Ring({ text, id }: { text: string; id: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs><path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
      <text><textPath href={`#${id}`}>{text}</textPath></text>
    </svg>
  );
}

function Newsletter() {
  const [msg, setMsg] = useState<null | boolean>(null);
  const [v, setV] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || v.replace(/\D/g, "").length >= 8;
    setMsg(ok);
    if (ok) setV("");
  };
  return (
    <div className="news rv">
      <span className="eyebrow">Nouveautés sur WhatsApp</span>
      <h2 className="h2" style={{ marginTop: 14 }}>Entrez dans notre univers</h2>
      <p className="lead">Recevez nos nouveaux arrivages, collections privées et offres sur WhatsApp ou par email.</p>
      <form className="nform" noValidate onSubmit={submit}>
        <label className="sr" htmlFor="nmail">Votre numéro WhatsApp ou email</label>
        <input id="nmail" placeholder="Votre numéro WhatsApp ou email" value={v} onChange={e => setV(e.target.value)} />
        <button className="btn">Je m&apos;inscris</button>
      </form>
      {msg === true && <p className="nmsg"><Icon name="check" />Merci ! Vous faites désormais partie de notre univers.</p>}
      {msg === false && <p className="nmsg" style={{ color: "var(--bx)" }}>Merci d&apos;entrer un numéro WhatsApp ou un email valide.</p>}
    </div>
  );
}

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => initScrollFX(root.current!), []);

  const best = PRODUCTS.filter(p => p.badge === "Bestseller" || p.pop >= 90).sort((a, b) => b.pop - a.pop);
  const news = PRODUCTS.filter(p => p.isNew).slice(0, 8);
  const hero = byId("thiouraye-signature")!;

  return (
    <div ref={root}>
      <section className="hx" data-scrub="hero" aria-label="Bienvenue">
        <div className="stk">
          <div className="hx-amb"><Media src="photo:ce73a8" sizes="200px" /></div>
          <div className="hx-arch"><Media src="photo:ce73a8" alt="Encensoir doré et fumée d'encens" eager sizes="(max-width: 860px) 100vw, 75vh" /><span className="shade" /></div>
          <canvas className="smoke" aria-hidden="true" />
          <div className="hx-badge" aria-hidden="true"><Ring text="Le parfum de la maison · depuis grand-mère · " id="rg1" /><span>B</span></div>
          <h1 className="hx-t"><span className="l1"><Split text="Le parfum" /></span><span className="l2"><Split text="de la maison" /></span></h1>
          <div className="hx-c">
            <span className="eyebrow">Maison de senteurs · Bamako</span>
            <h2 className="h1">Laissez une empreinte <em>avant même de parler.</em></h2>
            <p className="lead">Thiouraye, wusulan, oud et parfums choisis avec soin, pour une maison qui embaume et des tenues qui envoûtent.</p>
            <div className="cta">
              <Link className="btn gold" href="/boutique">Acheter maintenant <Icon name="arrow" className="mv" /></Link>
              <Link className="btn ghost-l" href="/categorie/thiouraye">Découvrir le thiouraye</Link>
            </div>
            <div className="meta"><span><Icon name="truck" />Livraison à Bamako</span><span><Icon name="wallet" />Orange & Moov Money</span><span><Icon name="chat" />Conseil WhatsApp</span></div>
          </div>
          <Link className="hcard hx-card" href={`/produit/${hero.id}`}>
            <div className="th"><Media src={hero.imgs[0]} alt={hero.n} sizes="96px" /></div>
            <div><small>La signature</small><b>{hero.n}</b><span>{fcfa(hero.p)}</span></div>
          </Link>
          <div className="hx-cue" aria-hidden="true"><span>Faites défiler</span><i /></div>
        </div>
      </section>

      <div className="mq" aria-hidden="true">
        <div className="mq-row" data-dir="1"><div>{"Thiouraye ✦ Oud ✦ Musc ✦ Wusulan ✦ Bakhoor ✦ Encens ✦ Parfums ✦ ".repeat(3)}</div></div>
        <div className="mq-row o" data-dir="-1"><div>{"Le parfum de la maison — depuis grand-mère — ".repeat(4)}</div></div>
      </div>

      <section className="sec"><div className="w">
        <div className="shead center rv" style={{ justifyContent: "center" }}><div><span className="eyebrow">Nos univers</span><h2 className="h2" style={{ marginTop: 12 }}>Acheter par catégorie</h2></div></div>
        <div className="medals">
          {MEDALS.map(([s, n, img], i) => (
            <Link key={s} className={`medal rv d${(i % 4) + 1}`} href={`/categorie/${s}`}>
              <span className="o"><span className="dash" /><span className="in"><Media src={img} alt={n} sizes="150px" /></span></span>
              <b>{n}</b><small>{PRODUCTS.filter(CATEGORY_PAGES[s].f).length} produits</small>
            </Link>
          ))}
        </div>
      </div></section>

      <section className="mf" data-scrub="manifesto" aria-label="Notre héritage">
        <div className="stk"><div className="w">
          <div className="mf-pic"><div className="disc"><Media src="photo:bedb51" alt="Thiouraye" sizes="260px" /></div><Ring text="Préparé avec soin · savoir-faire transmis · " id="rg2" /></div>
          <span className="eyebrow">Notre héritage</span>
          <p className="mf-tx">
            {MANIFESTO.split(" ").map((w, i) => (
              <span key={i}>{w.startsWith("*") ? <em className="wd">{w.replace(/\*/g, "")}</em> : <span className="wd">{w}</span>} </span>
            ))}
          </p>
          <Link className="link mf-link" href="/a-propos">Lire notre histoire <Icon name="arrow" /></Link>
        </div></div>
      </section>

      <section className="hz" data-scrub="hz" aria-label="L'expérience Bonnemamankasugu">
        <div className="stk">
          <div className="hz-track">
            <div className="hz-intro">
              <span className="eyebrow">L&apos;expérience Bonnemamankasugu</span>
              <h2 className="h1">Quatre rituels, <em>une maison qui embaume.</em></h2>
              <p className="lead">Du charbon ardent au flacon précieux, chaque geste a son parfum.</p>
              <span className="hz-hint"><span className="dsk">Faites défiler</span><span className="mob">Faites glisser</span> <Icon name="arrow" /></span>
            </div>
            {RITUALS.map(([t, s, d, img, cat], i) => (
              <article key={t} className="hz-p">
                <Link className="im" href={`/categorie/${cat}`} aria-label={`${t} : ${s}`}><span className="par"><Media src={img} alt={s} sizes="(max-width: 860px) 80vw, 45vh" /></span></Link>
                <div className="tx"><span className="num">0{i + 1}</span><h3>{t}</h3><small>{s}</small><p>{d}</p><Link className="link" href={`/categorie/${cat}`}>Explorer <Icon name="arrow" /></Link></div>
              </article>
            ))}
            <div className="hz-end"><h2 className="h2">Tout l&apos;univers<br /><em>Bonnemamankasugu</em></h2><Link className="btn gold" href="/boutique">Entrer dans la boutique <Icon name="arrow" className="mv" /></Link></div>
          </div>
          <div className="hz-bar"><i /></div>
        </div>
      </section>

      <section className="sec"><div className="w"><Rail products={best} eyebrow="Les préférés" title="Meilleures ventes" /></div></section>

      <section className="ox" data-scrub="oud" data-enter="" aria-label="Collection Oud">
        <div className="stk"><span className="glow" /><div className="w">
          <div className="ox-vis">
            <div className="arch"><Media src="photo:66f602" alt="Bois d'oud et flacons anciens" sizes="(max-width: 860px) 78vw, 440px" /></div>
            <div className="disc"><Media src="photo:3eec0b" alt="Oudh muattar" sizes="190px" /></div>
            <div className="seal" aria-hidden="true"><Ring text="Édition Oud · en quantité limitée · " id="rg3" /><b>Oud</b></div>
          </div>
          <div className="ox-tx">
            <span className="eyebrow">Collection exclusive</span>
            <h2 className="h1">Collection <em>Oud</em></h2>
            <p className="lead">Bois d&apos;oud, bakhoor et résines : des senteurs profondes et chaudes, pour les grandes occasions comme pour le quotidien.</p>
            <div className="opyr"><span className="line"><i /></span>
              <div><small>Tête</small><b>Safran & bergamote</b></div>
              <div><small>Cœur</small><b>Bois d&apos;oud & rose</b></div>
              <div><small>Fond</small><b>Ambre, santal & musc</b></div>
            </div>
            <Link className="btn gold" href="/categorie/oud">Découvrir la collection <Icon name="arrow" className="mv" /></Link>
          </div>
        </div></div>
      </section>

      <section className="sec"><div className="w">
        <div className="shead rv"><div><span className="eyebrow">Fraîchement arrivés</span><h2 className="h2" style={{ marginTop: 12 }}>Nouveautés</h2></div>
          <Link className="link" href="/categorie/nouveautes">Voir toutes les nouveautés <Icon name="arrow" /></Link></div>
        <div className="grid">{news.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
      </div></section>

      <section className="why2"><div className="w">
        <div className="shead center rv" style={{ justifyContent: "center" }}><div><span className="eyebrow">Pourquoi nous choisir</span><h2 className="h2" style={{ marginTop: 12 }}>Pourquoi Bonnemamankasugu&nbsp;?</h2></div></div>
        <div className="stats rv">
          <div><b data-count={PRODUCTS.length}>0</b><span>senteurs en boutique</span></div>
          <div><b data-count="3">0</b><span>générations de savoir-faire</span></div>
          <div><b data-count="48" data-suf=" h">0</b><span>pour être livré à Bamako</span></div>
          <div><b data-count={FREE_SHIPPING_FROM / 1000} data-suf=" k">0</b><span>FCFA : livraison offerte</span></div>
        </div>
        <div className="why">
          <div className="rv d1"><Icon name="leaf" /><b>Senteurs authentiques</b><span>Des produits choisis pour leur qualité.</span></div>
          <div className="rv d2"><Icon name="flame" /><b>Préparé avec soin</b><span>Le savoir-faire transmis par grand-mère.</span></div>
          <div className="rv d3"><Icon name="wallet" /><b>Paiement facile</b><span>Orange Money, Moov Money ou à la livraison.</span></div>
          <div className="rv d4"><Icon name="truck" /><b>Livraison</b><span>À domicile, avec soin.</span></div>
          <div className="rv d5"><Icon name="gift" /><b>Idéal à offrir</b><span>Des coffrets pour toutes les occasions.</span></div>
        </div>
      </div></section>

      <section className="sec"><div className="w gift">
        <div className="pics">
          <div className="rv"><span className="par" data-speed="-0.06"><Media src="photo:b81c97" alt="Coffret cadeau" /></span></div>
          <div className="rv d2"><span className="par" data-speed="0.08"><Media src="photo:b2bead" alt="Coffret de soins parfumés" /></span></div>
        </div>
        <div className="rv d1">
          <span className="eyebrow">Coffrets cadeaux</span>
          <h2 className="h2" style={{ marginTop: 14 }}>Le cadeau qui ne s&apos;oublie pas.</h2>
          <p className="lead">Mariage, baptême, Tabaski, anniversaire : des coffrets composés avec soin, emballés avec élégance et accompagnés d&apos;une carte personnalisée.</p>
          <ul><li><Icon name="check" />Emballage cadeau offert</li><li><Icon name="check" />Carte avec votre message</li><li><Icon name="check" />Livraison directe à la personne</li></ul>
          <Link className="btn" href="/categorie/coffrets">Découvrir les coffrets <Icon name="arrow" className="mv" /></Link>
        </div>
      </div></section>

      <section className="ban">
        <div className="im l"><span className="par" data-speed="-0.1"><Media src="photo:efd033" alt="Encensoir doré suspendu" sizes="(max-width: 860px) 50vw, 33vw" /></span></div>
        <div className="tx rv">
          <span className="eyebrow">Notre histoire</span>
          <h2 className="h2">Un héritage, <em>de grand-mère en petite-fille.</em></h2>
          <p>Bonnemamankasugu est née d&apos;un héritage familial : l&apos;art de parfumer la maison, transmis de génération en génération.</p>
          <div className="cta">
            <Link className="btn gold" href="/a-propos">Lire notre histoire</Link>
            <a className="btn ghost-l" href={wa("Bonjour Bonnemamankasugu, j'aimerais avoir des conseils.")} target="_blank" rel="noopener"><Icon name="chat" />Nous écrire</a>
          </div>
        </div>
        <div className="im r"><span className="par" data-speed="0.1"><Media src="photo:af61e1" alt="Huiles parfumées et pots de thiouraye" sizes="(max-width: 860px) 50vw, 33vw" /></span></div>
      </section>

      <section className="sec"><div className="w">
        <div className="shead rv"><div><span className="eyebrow">Ils nous font confiance</span><h2 className="h2" style={{ marginTop: 12 }}>Ce qu&apos;en disent nos clientes</h2></div></div>
        <div className="revs">
          {DEMO_REVIEWS.map((r, i) => (
            <figure key={r.n} className={`rev rv d${i + 1}`}><span className="q">“</span><Stars r={r.r} /><blockquote>{r.t}</blockquote><figcaption><b>{r.n}</b><small>{r.city}</small></figcaption></figure>
          ))}
        </div>
      </div></section>

      <section style={{ paddingBottom: "clamp(20px,4vw,40px)" }}><div className="w"><Newsletter /></div></section>
    </div>
  );
}
