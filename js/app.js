/* =========================================================
   Bonnemamankasugu — prototype e-commerce (front-end seul)
   Navigation par #route, panier et favoris dans localStorage.
   ========================================================= */
{
/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fcfa = n => Math.round(n).toLocaleString("fr-FR").replace(/[  ,]/g, " ") + " FCFA";
const icon = (id, cls = "") => `<svg class="ic ${cls}"><use href="#${id}"/></svg>`;
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const byId = id => PRODUCTS.find(p => p.id === id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* images : "photo:xxx" → photo réelle ; objet → dessin ; "svg:id" → 1re image du produit */
const DRAW = { batonnets: `<svg viewBox="0 0 300 300" role="img" aria-label="Bâtonnets d'encens"><rect width="300" height="300" fill="#F4E8E1"/><circle cx="150" cy="150" r="108" fill="#EAD8CD"/><g stroke="#B98A6E" stroke-width="2" fill="none" opacity=".85"><path d="M118 92c-12-16 10-24 0-40s8-22 4-34"/><path d="M152 80c-12-16 10-24 0-40s8-22 4-30"/><path d="M186 92c-12-16 10-24 0-40"/></g><g stroke="#4A3422" stroke-width="6" stroke-linecap="round"><path d="M118 100 132 232"/><path d="M152 88v144"/><path d="M186 100 172 232"/></g><g fill="#E0782F"><circle cx="118" cy="100" r="4"/><circle cx="152" cy="88" r="4"/><circle cx="186" cy="100" r="4"/></g><path d="M96 228h108l-10 34h-88z" fill="#141110"/><rect x="90" y="222" width="120" height="10" rx="5" fill="#C9A27A"/></svg>` };
const wa = msg => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
function media(src, alt = "", cls = "", lazy = true) {
  if (typeof src === "string" && src.startsWith("draw:")) return DRAW[src.slice(5)].replace("<svg ", `<svg class="${cls}" `);
  if (typeof src === "string" && src.startsWith("svg:")) src = byId(src.slice(4)).imgs[0];
  if (typeof src === "string" && src.startsWith("photo:"))
    return `<img class="${cls}" src="img/${src.slice(6)}.jpg" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ""}>`;
  return bottleSVG({ ...src, label: alt }).replace("<svg ", `<svg class="${cls}" `);
}

/* tailles de flacon */
const SIZES = [{ ml: 30, f: 0.62 }, { ml: 50, f: 1 }, { ml: 100, f: 1.65 }];
const priceOf = (p, size) => {
  if (!p.sizes || !size) return p.p;
  const s = SIZES.find(x => x.ml === size) || SIZES[1];
  return Math.round(p.p * s.f / 500) * 500;
};
const oldOf = (p, size) => p.old ? Math.round(p.old * (priceOf(p, size) / p.p) / 500) * 500 : 0;
const defSize = p => p.sizes ? 50 : null;
const sizeLabel = (p, size) => p.sizes ? size + " ml" : p.vol;

const stars = (r, n) => {
  let s = "";
  for (let i = 1; i <= 5; i++) s += icon("star", r >= i - 0.25 ? "" : "e");
  return `<span class="stars"><span class="s" aria-label="Note ${r} sur 5">${s}</span>${n != null ? `<span>${r.toFixed(1).replace(".", ",")} (${n})</span>` : ""}</span>`;
};

/* pages catégories complémentaires */
Object.assign(CATEGORY_PAGES, {
  "parfums": { t: "Parfums", s: "Homme, femme, unisexe : trouvez la fragrance qui vous ressemble.", img: "photo:54b8f0", f: p => ["homme", "femme", "unisexe", "oud"].includes(p.cat) },
  "encens-oud": { t: "Encens & Oud", s: "Oud, bakhoor, thiouraye et résines : le parfum de la maison.", img: "photo:ce73a8", f: p => ["oud", "bakhoor", "encens", "musc", "thiouraye", "wusulan"].includes(p.cat) },
  "promotions": { t: "Promotions", s: "Nos fragrances à prix doux, pour un temps limité.", img: "photo:ee1821", f: p => !!p.old }
});
const CAT_LINKS = [["thiouraye", "Thiouraye"], ["wusulan", "Wusulan"], ["parfums-homme", "Homme"], ["parfums-femme", "Femme"], ["parfums-unisexes", "Unisexe"], ["oud", "Oud"], ["musc", "Musc"], ["encens", "Encens"], ["bakhoor", "Bakhoor"], ["huiles", "Huiles & brumes"], ["coffrets", "Coffrets"], ["nouveautes", "Nouveautés"], ["promotions", "Promotions"]];

/* ---------- état ---------- */
let cart = store.get("bmk-cart2", []);       // [{id,size,q}]
let favs = store.get("bmk-favs", []);        // [id]
const saveCart = () => { store.set("bmk-cart2", cart); updateCounts(); };
const saveFavs = () => { store.set("bmk-favs", favs); updateCounts(); };
cart = cart.filter(l => byId(l.id));
favs = favs.filter(id => byId(id));

const cartQty = () => cart.reduce((a, l) => a + l.q, 0);
const subtotal = () => cart.reduce((a, l) => a + priceOf(byId(l.id), l.size) * l.q, 0);

function updateCounts(bump) {
  const c = $("#cartCount"), f = $("#favCount");
  c.textContent = cartQty() || "";
  f.textContent = favs.length || "";
  if (bump) { const el = bump === "fav" ? f : c; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
}

function addToCart(id, size, q = 1, srcEl) {
  const p = byId(id); size = p.sizes ? (size || 50) : null;
  const l = cart.find(x => x.id === id && x.size === size);
  if (l) l.q = Math.min(l.q + q, 20); else cart.push({ id, size, q });
  saveCart();
  if (srcEl) flyToCart(srcEl); else updateCounts(true);
  toast(`${icon("check")}<span><b>${esc(p.n)}</b> ajouté au panier</span><button data-cart-open>Voir le panier</button>`);
  renderDrawer();
}
function toggleFav(id, btn) {
  const i = favs.indexOf(id);
  if (i >= 0) favs.splice(i, 1); else favs.push(id);
  saveFavs(); updateCounts("fav");
  const on = favs.includes(id);
  $$(`[data-fav="${id}"]`).forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  toast(`${icon("heart")}<span>${on ? "Ajouté aux favoris" : "Retiré des favoris"}</span>${on ? '<a href="#wishlist">Voir</a>' : ""}`);
  if (location.hash === "#wishlist" && !on) setTimeout(route, 250);
}

/* animation : la photo vole jusqu'au panier */
function flyToCart(srcEl) {
  const from = srcEl.getBoundingClientRect(), to = $("#cartBtn").getBoundingClientRect();
  if (!from.width || matchMedia("(prefers-reduced-motion: reduce)").matches) { updateCounts(true); return; }
  const f = document.createElement("div");
  f.className = "fly";
  f.innerHTML = srcEl.innerHTML;
  const w = Math.min(from.width, 220), h = w * (from.height / from.width);
  Object.assign(f.style, { left: from.left + (from.width - w) / 2 + "px", top: from.top + (from.height - h) / 2 + "px", width: w + "px", height: h + "px" });
  document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
    f.style.transform = `translate(${dx}px,${dy}px) scale(.08)`; f.style.opacity = ".3";
  }));
  setTimeout(() => { f.remove(); updateCounts(true); }, 820);
}

let tt;
function toast(html) {
  const t = $("#toast"); t.innerHTML = html; t.classList.add("on");
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 3200);
}

/* ---------- carte produit ---------- */
function card(p, i = 0) {
  const on = favs.includes(p.id);
  const alt = p.imgs[1] ? media(p.imgs[1], p.n, "alt") : "";
  return `<article class="pcard rv d${i % 4 + 1}">
    <div class="ph">
      ${p.badge ? `<span class="tag ${p.badge}">${p.badge}</span>` : ""}
      <button class="fav ${on ? "on" : ""}" data-fav="${p.id}" aria-pressed="${on}" aria-label="Ajouter ${esc(p.n)} aux favoris">${icon("heart")}</button>
      <a href="#product-${p.id}" aria-label="${esc(p.n)}" data-media>${media(p.imgs[0], p.n)}${alt}</a>
      <button class="qadd" data-add="${p.id}" aria-label="Ajouter ${esc(p.n)} au panier">${icon("bag")}<span>Ajouter au panier</span></button>
    </div>
    <div class="inf">
      <span class="br">${esc(p.b)}</span>
      <h3><a href="#product-${p.id}">${esc(p.n)}</a></h3>
      <span class="ty">${esc(p.type)} · ${esc(p.sizes ? "50 ml" : p.vol)}</span>
      <div class="prow"><span><span class="price">${fcfa(p.p)}</span>${p.old ? `<span class="old">${fcfa(p.old)}</span>` : ""}</span>${stars(p.r, p.rv)}</div>
    </div>
  </article>`;
}

/* ================= PAGES ================= */
const pages = {};

/* ---------- Accueil (cinématique, animations liées au défilement) ---------- */
const MEDALS = [
  ["thiouraye", "Thiouraye", "photo:bedb51"], ["wusulan", "Wusulan", "photo:a4a683"], ["bakhoor", "Bakhoor & oud", "photo:3eec0b"],
  ["encens", "Encens", "photo:9fc2bb"], ["parfums", "Parfums", "photo:2be21a"], ["musc", "Musc", "photo:af61e1"],
  ["huiles", "Huiles & brumes", "photo:043edb"], ["coffrets", "Coffrets", "photo:b81c97"]
];
const RITUALS = [
  ["Embaumer", "Le thiouraye de la maison", "Une pincée sur le charbon, et toute la maison se souvient de grand-mère. Nos thiouraye sont préparés lentement, à la main.", "photo:d4a6d0", "thiouraye"],
  ["Brûler", "Encensoirs et fumée douce", "Bakhoor, wusulan, résines : la fumée qui accueille les invités et parfume les tenues des grands jours.", "photo:ce73a8", "encens"],
  ["Envoûter", "Parfums et huiles", "Des sillages ambrés, boisés ou floraux, choisis flacon par flacon pour révéler votre signature.", "photo:2be21a", "parfums"],
  ["Offrir", "Coffrets pour toutes les occasions", "Mariage, baptême, Tabaski : des coffrets composés avec soin, prêts à offrir avec votre message.", "photo:b81c97", "coffrets"]
];
const MANIFESTO = "Bonnemamankasugu est née d'un *héritage* familial : l'art de *parfumer* la maison, transmis de *grand-mère* en petite-fille. Thiouraye, wusulan, oud et parfums choisis avec soin, pour une maison qui *embaume* et des tenues qui *envoûtent.*";
const split = (t, cls = "ch") => [...t].map((c, i) => c === " " ? " " : `<span class="${cls}" style="--i:${i}">${c}</span>`).join("");
const ring = (txt, id) => `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="${id}" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs><text><textPath href="#${id}">${txt}</textPath></text></svg>`;

pages.home = () => {
  const best = PRODUCTS.filter(p => p.badge === "Bestseller" || p.pop >= 90).sort((a, b) => b.pop - a.pop);
  const news = PRODUCTS.filter(p => p.isNew).slice(0, 8);
  const hero = byId("thiouraye-signature");
  const words = MANIFESTO.split(" ").map(w => w.startsWith("*") ? `<em class="wd">${w.replace(/\*/g, "")}</em>` : `<span class="wd">${w}</span>`).join(" ");
  return `
  <section class="hx" data-scrub="hero" aria-label="Bienvenue">
    <div class="stk">
      <div class="hx-amb">${media("photo:ce73a8", "", "", false)}</div>
      <div class="hx-arch">${media("photo:ce73a8", "Encensoir doré et fumée d'encens", "", false)}<span class="shade"></span></div>
      <canvas class="smoke" aria-hidden="true"></canvas>
      <div class="hx-badge" aria-hidden="true">${ring("Le parfum de la maison · depuis grand-mère · ", "rg1")}<span>B</span></div>
      <h1 class="hx-t"><span class="l1">${split("Le parfum")}</span><span class="l2">${split("de la maison")}</span></h1>
      <div class="hx-c">
        <span class="eyebrow">Maison de senteurs · Bamako</span>
        <h2 class="h1">Laissez une empreinte <em>avant même de parler.</em></h2>
        <p class="lead">Thiouraye, wusulan, oud et parfums choisis avec soin, pour une maison qui embaume et des tenues qui envoûtent.</p>
        <div class="cta"><a class="btn gold" href="#shop">Acheter maintenant ${icon("arrow", "mv")}</a><a class="btn ghost-l" href="#category-thiouraye">Découvrir le thiouraye</a></div>
        <div class="meta"><span>${icon("truck")}Livraison à Bamako</span><span>${icon("wallet")}Orange & Moov Money</span><span>${icon("chat")}Conseil WhatsApp</span></div>
      </div>
      <a class="hcard hx-card" href="#product-${hero.id}">
        <div class="th">${media(hero.imgs[0], hero.n)}</div>
        <div><small>La signature</small><b>${hero.n}</b><span>${fcfa(hero.p)}</span></div>
      </a>
      <div class="hx-cue" aria-hidden="true"><span>Faites défiler</span><i></i></div>
    </div>
  </section>

  <div class="mq" aria-hidden="true">
    <div class="mq-row" data-dir="1"><div>${"Thiouraye ✦ Oud ✦ Musc ✦ Wusulan ✦ Bakhoor ✦ Encens ✦ Parfums ✦ ".repeat(3)}</div></div>
    <div class="mq-row o" data-dir="-1"><div>${"Le parfum de la maison — depuis grand-mère — ".repeat(4)}</div></div>
  </div>

  <section class="sec"><div class="w">
    <div class="shead center rv" style="justify-content:center"><div><span class="eyebrow">Nos univers</span><h2 class="h2" style="margin-top:12px">Acheter par catégorie</h2></div></div>
    <div class="medals">${MEDALS.map(([s, n, img], i) => `
      <a class="medal rv d${i % 4 + 1}" href="#category-${s}">
        <span class="o"><span class="dash"></span><span class="in">${media(img, n)}</span></span>
        <b>${n}</b><small>${PRODUCTS.filter(CATEGORY_PAGES[s].f).length} produits</small>
      </a>`).join("")}
    </div>
  </div></section>

  <section class="mf" data-scrub="manifesto" aria-label="Notre héritage">
    <div class="stk"><div class="w">
      <div class="mf-pic"><div class="disc">${media("photo:bedb51", "Thiouraye")}</div>${ring("Préparé avec soin · savoir-faire transmis · ", "rg2")}</div>
      <span class="eyebrow">Notre héritage</span>
      <p class="mf-tx">${words}</p>
      <a class="link mf-link" href="#about">Lire notre histoire ${icon("arrow")}</a>
    </div></div>
  </section>

  <section class="hz" data-scrub="hz" aria-label="L'expérience Bonnemamankasugu">
    <div class="stk">
      <div class="hz-track">
        <div class="hz-intro">
          <span class="eyebrow">L'expérience Bonnemamankasugu</span>
          <h2 class="h1">Quatre rituels, <em>une maison qui embaume.</em></h2>
          <p class="lead">Du charbon ardent au flacon précieux, chaque geste a son parfum.</p>
          <span class="hz-hint">Faites défiler ${icon("arrow")}</span>
        </div>
        ${RITUALS.map(([t, s, d, img, cat], i) => `
        <article class="hz-p">
          <a class="im" href="#category-${cat}" aria-label="${t} : ${s}"><span class="par">${media(img, s)}</span></a>
          <div class="tx"><span class="num">0${i + 1}</span><h3>${t}</h3><small>${s}</small><p>${d}</p><a class="link" href="#category-${cat}">Explorer ${icon("arrow")}</a></div>
        </article>`).join("")}
        <div class="hz-end"><h2 class="h2">Tout l'univers<br><em>Bonnemamankasugu</em></h2><a class="btn gold" href="#shop">Entrer dans la boutique ${icon("arrow", "mv")}</a></div>
      </div>
      <div class="hz-bar"><i></i></div>
    </div>
  </section>

  <section class="sec"><div class="w">
    <div class="shead rv"><div><span class="eyebrow">Les préférés</span><h2 class="h2" style="margin-top:12px">Meilleures ventes</h2></div>
      <div class="rnav"><button data-rail-prev aria-label="Précédent">${icon("left")}</button><button data-rail-next aria-label="Suivant">${icon("right")}</button></div></div>
    <div class="rail-wrap"><div class="rail">${best.map(card).join("")}</div><div class="prog"><i></i></div></div>
  </div></section>

  <section class="ox" data-scrub="oud" data-enter aria-label="Collection Oud">
    <div class="stk"><span class="glow"></span><div class="w">
      <div class="ox-vis">
        <div class="arch">${media("photo:66f602", "Bois d'oud et flacons anciens")}</div>
        <div class="disc">${media("photo:3eec0b", "Oudh muattar")}</div>
        <div class="seal" aria-hidden="true">${ring("Édition Oud · en quantité limitée · ", "rg3")}<b>Oud</b></div>
      </div>
      <div class="ox-tx">
        <span class="eyebrow">Collection exclusive</span>
        <h2 class="h1">Collection <em>Oud</em></h2>
        <p class="lead">Bois d'oud, bakhoor et résines : des senteurs profondes et chaudes, pour les grandes occasions comme pour le quotidien.</p>
        <div class="opyr"><span class="line"><i></i></span>
          <div><small>Tête</small><b>Safran & bergamote</b></div>
          <div><small>Cœur</small><b>Bois d'oud & rose</b></div>
          <div><small>Fond</small><b>Ambre, santal & musc</b></div>
        </div>
        <a class="btn gold" href="#category-oud">Découvrir la collection ${icon("arrow", "mv")}</a>
      </div>
    </div></div>
  </section>

  <section class="sec"><div class="w">
    <div class="shead rv"><div><span class="eyebrow">Fraîchement arrivés</span><h2 class="h2" style="margin-top:12px">Nouveautés</h2></div>
      <a class="link" href="#category-nouveautes">Voir toutes les nouveautés ${icon("arrow")}</a></div>
    <div class="grid">${news.map(card).join("")}</div>
  </div></section>

  <section class="why2"><div class="w">
    <div class="shead center rv" style="justify-content:center"><div><span class="eyebrow">Pourquoi nous choisir</span><h2 class="h2" style="margin-top:12px">Pourquoi Bonnemamankasugu&nbsp;?</h2></div></div>
    <div class="stats rv">
      <div><b data-count="${PRODUCTS.length}">0</b><span>senteurs en boutique</span></div>
      <div><b data-count="3">0</b><span>générations de savoir-faire</span></div>
      <div><b data-count="48" data-suf=" h">0</b><span>pour être livré à Bamako</span></div>
      <div><b data-count="${FREE_SHIPPING_FROM / 1000}" data-suf=" k">0</b><span>FCFA : livraison offerte</span></div>
    </div>
    <div class="why">
      <div class="rv d1">${icon("leaf")}<b>Senteurs authentiques</b><span>Des produits choisis pour leur qualité.</span></div>
      <div class="rv d2">${icon("flame")}<b>Préparé avec soin</b><span>Le savoir-faire transmis par grand-mère.</span></div>
      <div class="rv d3">${icon("wallet")}<b>Paiement facile</b><span>Orange Money, Moov Money ou à la livraison.</span></div>
      <div class="rv d4">${icon("truck")}<b>Livraison</b><span>À domicile, avec soin.</span></div>
      <div class="rv d5">${icon("gift")}<b>Idéal à offrir</b><span>Des coffrets pour toutes les occasions.</span></div>
    </div>
  </div></section>

  <section class="sec"><div class="w gift">
    <div class="pics"><div class="rv"><span class="par" data-speed="-0.06">${media("photo:b81c97", "Coffret cadeau")}</span></div><div class="rv d2"><span class="par" data-speed="0.08">${media("photo:b2bead", "Coffret de soins parfumés")}</span></div></div>
    <div class="rv d1">
      <span class="eyebrow">Coffrets cadeaux</span>
      <h2 class="h2" style="margin-top:14px">Le cadeau qui ne s'oublie pas.</h2>
      <p class="lead">Mariage, baptême, Tabaski, anniversaire : des coffrets composés avec soin, emballés avec élégance et accompagnés d'une carte personnalisée.</p>
      <ul><li>${icon("check")}Emballage cadeau offert</li><li>${icon("check")}Carte avec votre message</li><li>${icon("check")}Livraison directe à la personne</li></ul>
      <a class="btn" href="#category-coffrets">Découvrir les coffrets ${icon("arrow", "mv")}</a>
    </div>
  </div></section>

  <section class="ban">
    <div class="im l"><span class="par" data-speed="-0.1">${media("photo:efd033", "Encensoir doré suspendu")}</span></div>
    <div class="tx rv">
      <span class="eyebrow">Notre histoire</span>
      <h2 class="h2">Un héritage, <em>de grand-mère en petite-fille.</em></h2>
      <p>Bonnemamankasugu est née d'un héritage familial : l'art de parfumer la maison, transmis de génération en génération.</p>
      <div class="cta"><a class="btn gold" href="#about">Lire notre histoire</a><a class="btn ghost-l" href="${wa("Bonjour Bonnemamankasugu, j'aimerais avoir des conseils.")}" target="_blank" rel="noopener">${icon("chat")}Nous écrire</a></div>
    </div>
    <div class="im r"><span class="par" data-speed="0.1">${media("photo:af61e1", "Huiles parfumées et pots de thiouraye")}</span></div>
  </section>

  <section class="sec"><div class="w">
    <div class="shead rv"><div><span class="eyebrow">Ils nous font confiance</span><h2 class="h2" style="margin-top:12px">Ce qu'en disent nos clientes</h2></div></div>
    <div class="revs">${DEMO_REVIEWS.map((r, i) => `<figure class="rev rv d${i + 1}"><span class="q">“</span>${stars(r.r)}<blockquote>${esc(r.t)}</blockquote><figcaption><b>${esc(r.n)}</b><small>${esc(r.city)}</small></figcaption></figure>`).join("")}</div>
  </div></section>

  <section style="padding-bottom:clamp(20px,4vw,40px)"><div class="w">
    <div class="news rv">
      <span class="eyebrow">Nouveautés sur WhatsApp</span>
      <h2 class="h2" style="margin-top:14px">Entrez dans notre univers</h2>
      <p class="lead">Recevez nos nouveaux arrivages, collections privées et offres sur WhatsApp ou par email.</p>
      <form class="nform" id="nform" novalidate><label class="sr" for="nmail">Votre numéro WhatsApp ou email</label><input id="nmail" placeholder="Votre numéro WhatsApp ou email" required><button class="btn">Je m'inscris</button></form>
      <div id="nmsg"></div>
    </div>
  </div></section>`;
};

/* ================= MOTEUR D'ANIMATIONS AU DÉFILEMENT ================= */
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => 1 - Math.pow(1 - t, 3);
const eio = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a, b, t) => a + (b - a) * t;
let FXL = [], PAR = [], MQ = [], smokeFx = null;

const FX = {
  hero(el, p, st) {
    const vw = innerWidth, vh = el._vh, mob = vw < 860;
    const a = eio(seg(p, 0, .52)), b = eio(seg(p, .5, .8));
    const W1 = mob ? vw : Math.min(vw, vh * .74), H1 = vh;
    const W0 = mob ? Math.min(vw * .62, 300) : Math.min(vw * .26, 360), H0 = W0 * 1.32;
    const W = lerp(W0, W1, a), H = lerp(H0, H1, a);
    const Y = lerp((vh - H0) / 2 + vh * .06, 0, a);
    const shift = mob ? 0 : ((vw - W1) / 2) * .86 * b;
    const l = (W1 - W) / 2, r = W / 2;
    st.arch.style.width = W1 + "px";
    st.arch.style.transform = `translate3d(${(vw - W1) / 2 + shift}px,0,0)`;
    st.arch.style.clipPath = `inset(${Y}px ${l}px ${H1 - Y - H}px ${l}px round ${r}px ${r}px ${lerp(6, 0, a)}px ${lerp(6, 0, a)}px)`;
    st.img.style.transform = `scale(${lerp(1.28, 1.02, a)})`;
    st.amb.style.opacity = (.15 + a * .5).toFixed(3);
    st.shade.style.opacity = (mob ? b * .85 : b * .35).toFixed(3);
    st.l1.style.transform = `translate3d(0,${-a * vh * .32}px,0)`;
    st.l2.style.transform = `translate3d(0,${a * vh * .32}px,0)`;
    st.t.style.opacity = (1 - seg(p, .18, .42)).toFixed(3);
    st.badge.style.transform = `translate3d(${lerp(-W0 * .62, -W1 * .5, a) + shift}px,${lerp(Y - vh / 2 + 40, -vh * .3, a)}px,0) rotate(${p * 420}deg)`;
    st.badge.style.opacity = (1 - seg(p, .35, .55)).toFixed(3);
    st.c.style.opacity = b.toFixed(3);
    st.c.style.transform = `translate3d(0,${(1 - b) * 50}px,0)`;
    st.c.classList.toggle("live", b > .5);
    const c2 = ease(seg(p, .7, .92));
    st.card.style.opacity = c2.toFixed(3);
    st.card.style.transform = `translate3d(0,${(1 - c2) * 40}px,0)`;
    st.card.style.pointerEvents = c2 > .5 ? "auto" : "none";
    st.cue.style.opacity = (1 - seg(p, 0, .08)).toFixed(3);
    if (smokeFx) smokeFx.src = { x: (vw / 2) + shift, y: Y + H * .62 };
  },
  manifesto(el, p, st) {
    const n = st.words.length, q = seg(p, .05, .85);
    st.words.forEach((w, i) => { const v = clamp(q * n - i); if (w._v !== v) { w._v = v; w.style.opacity = (.14 + .86 * v).toFixed(3); } });
    st.pic.style.transform = `rotate(${p * 160}deg)`;
    st.disc.style.transform = `scale(${lerp(.7, 1, ease(seg(p, 0, .4)))})`;
  },
  hz(el, p, st) {
    const max = st.track.scrollWidth - innerWidth;
    const x = -max * eio(clamp(p * 1.04 - .02));
    st.track.style.transform = `translate3d(${x}px,0,0)`;
    st.bar.style.transform = `scaleX(${p})`;
    const vw = innerWidth;
    st.pars.forEach(o => { const r = o.parentElement.getBoundingClientRect(); o.style.transform = `translate3d(${(r.left + r.width / 2 - vw / 2) * -.12}px,0,0) scale(1.18)`; });
  },
  oud(el, p, st) {
    const a = ease(seg(p, .08, .45)), d = ease(seg(p, .25, .55));
    st.arch.style.clipPath = `inset(${(1 - a) * 100}% 0 0 0 round 999px 999px 10px 10px)`;
    st.img.style.transform = `scale(${lerp(1.3, 1, a)})`;
    st.disc.style.transform = `translate3d(0,${(1 - d) * 120}px,0) scale(${lerp(.6, 1, d)})`;
    st.disc.style.opacity = d.toFixed(3);
    st.seal.style.transform = `rotate(${p * 540}deg)`;
    const t = ease(seg(p, .12, .4));
    st.tx.style.opacity = t.toFixed(3); st.tx.style.transform = `translate3d(0,${(1 - t) * 40}px,0)`;
    st.line.style.transform = `scaleY(${seg(p, .4, .8)})`;
    st.notes.forEach((n, i) => n.classList.toggle("on", p > .45 + i * .12));
  }
};
const STATE = {
  hero: el => ({ arch: $(".hx-arch", el), img: $(".hx-arch img", el), amb: $(".hx-amb", el), shade: $(".hx-arch .shade", el), t: $(".hx-t", el), l1: $(".hx-t .l1", el), l2: $(".hx-t .l2", el), badge: $(".hx-badge", el), c: $(".hx-c", el), card: $(".hx-card", el), cue: $(".hx-cue", el) }),
  manifesto: el => ({ words: $$(".wd", el), pic: $(".mf-pic svg", el), disc: $(".mf-pic .disc", el) }),
  hz: el => ({ track: $(".hz-track", el), bar: $(".hz-bar i", el), pars: $$(".par", el) }),
  oud: el => ({ arch: $(".arch", el), img: $(".arch img", el), disc: $(".disc", el), seal: $(".seal", el), tx: $(".ox-tx", el), line: $(".opyr .line i", el), notes: $$(".opyr>div", el) })
};
function sizeFX() {
  FXL.forEach(o => {
    o.el._vh = o.el.querySelector(".stk")?.offsetHeight || innerHeight;
    if (o.name === "hz") { const tr = $(".hz-track", o.el); o.el.style.height = (tr.scrollWidth - innerWidth + innerHeight) + "px"; }
  });
}
function initFX() {
  FXL = $$("[data-scrub]").map(el => ({ el, name: el.dataset.scrub, cur: -1, st: STATE[el.dataset.scrub](el) }));
  PAR = $$("[data-speed]").map(el => ({ el, s: +el.dataset.speed }));
  MQ = $$(".mq-row").map(el => ({ el: el.firstElementChild, dir: +el.dataset.dir, x: 0 }));
  sizeFX();
  $$("img", $("#app")).forEach(im => im.complete || im.addEventListener("load", sizeFX, { once: true }));
  const cv = $(".hx .smoke");
  smokeFx = cv ? makeSmoke(cv) : null;
  /* compteurs */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const b = e.target, to = +b.dataset.count, suf = b.dataset.suf || "", t0 = performance.now(), d = RM ? 1 : 1600;
    const step = t => { const k = ease(clamp((t - t0) / d)); b.textContent = Math.round(to * k) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$("[data-count]").forEach(b => cio.observe(b));
}
let lastY = 0, mqT = 0;
function tick(t) {
  const vh = innerHeight, y = scrollY;
  for (const o of FXL) {
    if (!o.el.isConnected) continue;
    const r = o.el.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) { if (o.cur >= 0) continue; }
    const span = r.height - vh;
    const target = clamp(o.el.hasAttribute("data-enter") ? (vh - r.top) / r.height : span > 40 ? -r.top / span : (vh * .9 - r.top) / (vh * .7));
    o.cur = o.cur < 0 || RM ? target : o.cur + (target - o.cur) * .12;
    if (Math.abs(target - o.cur) < .0004) o.cur = target;
    if (o.cur !== o.last) { o.last = o.cur; FX[o.name](o.el, o.cur, o.st); }
  }
  if (!RM) {
    for (const o of PAR) { if (!o.el.isConnected) continue; const r = o.el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue; o.el.style.transform = `translate3d(0,${(r.top + r.height / 2 - vh / 2) * o.s}px,0) scale(1.15)`; }
    const dv = y - lastY; mqT += 0.6 + Math.min(Math.abs(dv), 60) * .5;
    for (const m of MQ) { if (!m.el.isConnected) continue; const w = m.el.scrollWidth / 3 || 1; m.x = ((mqT * m.dir) % w + w) % w; m.el.style.transform = `translate3d(${-m.x}px,0,0)`; }
  }
  lastY = y;
  $("#sprog").style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - vh || 1))})`;
  requestAnimationFrame(tick);
}

/* fumée d'encens (canvas léger) */
function makeSmoke(cv) {
  const ctx = cv.getContext("2d"), P = [], fx = { src: { x: innerWidth / 2, y: innerHeight * .7 } };
  let on = true, dpr = Math.min(devicePixelRatio || 1, 1.5);
  const size = () => { cv.width = cv.offsetWidth * dpr; cv.height = cv.offsetHeight * dpr; };
  size(); addEventListener("resize", size);
  new IntersectionObserver(([e]) => on = e.isIntersecting).observe(cv.closest(".hx"));
  const spawn = () => P.push({ x: fx.src.x + (Math.random() - .5) * 20, y: fx.src.y, vx: (Math.random() - .5) * .35, vy: -(.5 + Math.random() * .7), r: 10 + Math.random() * 14, a: 0, life: 0, max: 260 + Math.random() * 200, w: Math.random() * 6.28 });
  const loop = () => {
    if (!cv.isConnected) return;
    requestAnimationFrame(loop);
    if (!on || RM) return;
    if (P.length < 46 && Math.random() < .45) spawn();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = "lighter";
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.life++; q.w += .02;
      q.x += q.vx + Math.sin(q.w) * .45; q.y += q.vy; q.r += .32;
      const k = q.life / q.max; q.a = k < .15 ? k / .15 : 1 - (k - .15) / .85;
      if (q.life > q.max) { P.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
      g.addColorStop(0, `rgba(235,222,205,${.075 * q.a})`); g.addColorStop(1, "rgba(235,222,205,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.29); ctx.fill();
    }
  };
  loop();
  return fx;
}

/* curseur premium (souris uniquement) */
if (matchMedia("(pointer:fine)").matches && !RM) {
  const d = document.createElement("div"), r = document.createElement("div");
  d.className = "cur"; r.className = "cur-r"; r.innerHTML = "<span>Voir</span>";
  document.body.append(d, r);
  let mx = -100, my = -100, rx = -100, ry = -100;
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; d.style.transform = `translate3d(${mx}px,${my}px,0)`; });
  document.addEventListener("pointerover", e => {
    const t = e.target.closest("a,button,label,select,input,[data-media]");
    r.classList.toggle("big", !!t);
    r.classList.toggle("view", !!e.target.closest("[data-media],.hz-p .im,.medal"));
  });
  document.addEventListener("pointerleave", () => { mx = my = -100; });
  (function f() { rx += (mx - rx) * .16; ry += (my - ry) * .16; r.style.transform = `translate3d(${rx}px,${ry}px,0)`; requestAnimationFrame(f); })();
  document.documentElement.classList.add("has-cur");
}
requestAnimationFrame(tick);
addEventListener("resize", () => { sizeFX(); FXL.forEach(o => o.last = -1); });

/* ---------- Boutique & catégories ---------- */
let F = null;
const MAXP = Math.ceil(Math.max(...PRODUCTS.map(p => p.p * (p.sizes ? 1.65 : 1))) / 5000) * 5000;
const newF = () => ({ q: "", cats: [], fams: [], brands: [], max: MAXP, sort: "pop" });

function filtersHTML(base, showCats) {
  const count = fn => base.filter(fn).length;
  const grp = (title, body, open = true) => `<div class="fgroup ${open ? "" : "closed"}"><button type="button" data-fgroup>${title}${icon("down")}</button><div class="opts">${body}</div></div>`;
  const chk = (key, val, label, n) => `<label class="chk"><input type="checkbox" data-f="${key}" value="${esc(val)}" ${F[key].includes(val) ? "checked" : ""}>${esc(label)}<em>${n}</em></label>`;
  return `<aside class="filters" id="filters" aria-label="Filtres">
    <div class="fclose"><b class="h3">Filtres</b><button class="iconbtn" data-filters-close aria-label="Fermer les filtres">${icon("x")}</button></div>
    ${showCats ? grp("Catégorie", FILTER_CATS.filter(c => count(p => p.cat === c.id)).map(c => chk("cats", c.id, c.n, count(p => p.cat === c.id))).join("")) : ""}
    ${grp("Prix", `<div class="range"><input type="range" min="0" max="${MAXP}" step="1000" value="${F.max}" data-f="max" aria-label="Prix maximum"><div class="vals"><span>0 FCFA</span><b id="maxv">${F.max >= MAXP ? "Tous les prix" : "≤ " + fcfa(F.max)}</b></div></div>
      <div class="chips" style="margin-top:12px">${[[10000, "< 10 000"], [30000, "< 30 000"], [50000, "< 50 000"]].map(([v, l]) => `<button type="button" class="chip ${F.max === v ? "on" : ""}" data-maxp="${v}">${l}</button>`).join("")}</div>`)}
    ${grp("Famille olfactive", FAMILIES.filter(f => count(p => p.fam.includes(f))).map(f => chk("fams", f, f, count(p => p.fam.includes(f)))).join(""))}
    ${grp("Marque", BRANDS.filter(b => count(p => p.b === b)).map(b => chk("brands", b, b, count(p => p.b === b))).join(""), true)}
    <button class="btn ghost block sm" style="margin-top:18px" data-reset>Effacer les filtres</button>
    <button class="btn block fapply" data-filters-close>Voir les produits</button>
  </aside><div class="fveil" data-filters-close></div>`;
}

function applyF(base) {
  const s = norm(F.q.trim());
  let list = base.filter(p =>
    (!F.cats.length || F.cats.includes(p.cat)) &&
    (!F.fams.length || p.fam.some(f => F.fams.includes(f))) &&
    (!F.brands.length || F.brands.includes(p.b)) &&
    p.p <= F.max &&
    (!s || norm([p.n, p.b, p.type, p.cat, ...p.fam, ...p.top, ...p.heart, ...p.base].join(" ")).includes(s)));
  const so = { pop: (a, b) => b.pop - a.pop, asc: (a, b) => a.p - b.p, desc: (a, b) => b.p - a.p, new: (a, b) => (b.isNew - a.isNew) || (b.pop - a.pop), rate: (a, b) => b.r - a.r };
  return list.sort(so[F.sort]);
}

function shopBody(base, showCats) {
  return `<div class="shop">
    ${filtersHTML(base, showCats)}
    <div>
      <div class="toolbar">
        <button class="btn ghost sm fbtn" data-filters-open>${icon("sliders")}Filtres</button>
        <div class="tsearch">${icon("search")}<label class="sr" for="tq">Rechercher dans la boutique</label><input id="tq" type="search" placeholder="Rechercher un parfum, une note…" value="${esc(F.q)}"></div>
        <div class="sel"><label class="sr" for="sort">Trier</label><select id="sort">
          ${[["pop", "Popularité"], ["new", "Nouveautés"], ["asc", "Prix croissant"], ["desc", "Prix décroissant"], ["rate", "Mieux notés"]].map(([v, l]) => `<option value="${v}" ${F.sort === v ? "selected" : ""}>Trier : ${l}</option>`).join("")}
        </select>${icon("down")}</div>
        <span class="count" id="cnt"></span>
      </div>
      <div class="active-f" id="actf"></div>
      <div class="grid" id="grid"></div>
    </div>
  </div>`;
}

let currentBase = PRODUCTS;
function renderGrid() {
  const list = applyF(currentBase);
  $("#grid").innerHTML = list.length ? list.map(card).join("") :
    `<div class="empty"><p class="h3">Aucun produit trouvé</p><p>Essayez d'autres filtres ou un autre mot.</p><button class="btn ghost sm" style="margin-top:18px" data-reset>Effacer les filtres</button></div>`;
  $("#cnt").textContent = list.length + " produit" + (list.length > 1 ? "s" : "");
  const tags = [
    ...F.cats.map(v => ["cats", v, FILTER_CATS.find(c => c.id === v).n]),
    ...F.fams.map(v => ["fams", v, v]), ...F.brands.map(v => ["brands", v, v]),
    ...(F.max < MAXP ? [["max", MAXP, "≤ " + fcfa(F.max)]] : []), ...(F.q ? [["q", "", "« " + F.q + " »"]] : [])];
  $("#actf").innerHTML = tags.map(([k, v, l]) => `<button data-untag="${k}" data-v="${esc(v)}">${esc(l)}${icon("x")}</button>`).join("");
  reveal();
}

pages.shop = () => {
  currentBase = PRODUCTS;
  return `<section class="phead"><div class="w">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#accueil">Accueil</a><span>/</span><span>Boutique</span></nav>
      <div class="shead" style="margin-bottom:0"><div><h1 class="h1 rv">La Boutique</h1><p class="lead rv d1" style="margin-top:16px">Parfums, oud, musc, encens et coffrets : toute notre sélection, choisie flacon par flacon.</p></div>
      <div class="chips rv d2">${CAT_LINKS.slice(0, 7).map(([s, l]) => `<a class="chip" style="display:inline-flex;align-items:center" href="#category-${s}">${l}</a>`).join("")}</div></div>
    </div></section>
    <section><div class="w">${shopBody(PRODUCTS, true)}</div></section>`;
};

pages.category = slug => {
  const c = CATEGORY_PAGES[slug];
  if (!c) return pages.notfound();
  currentBase = PRODUCTS.filter(c.f);
  return `<section class="chero">
      <div class="bg">${media(c.img, c.t, "", false)}</div>
      <div class="w">
        <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#accueil">Accueil</a><span>/</span><a href="#shop">Boutique</a><span>/</span><span>${c.t}</span></nav>
        <h1 class="h1 h-in">${c.t}</h1><p class="lead h-in d1">${c.s}</p>
      </div>
    </section>
    <section class="sec-sm" style="padding-bottom:28px"><div class="w"><div class="chips">${CAT_LINKS.map(([s, l]) => `<a class="chip ${s === slug ? "on" : ""}" style="display:inline-flex;align-items:center" href="#category-${s}">${l}</a>`).join("")}</div></div></section>
    <section><div class="w">${shopBody(currentBase, false)}</div></section>`;
};

/* ---------- Page produit ---------- */
let PS = null; // état page produit
pages.product = id => {
  const p = byId(id);
  if (!p) return pages.notfound();
  PS = { p, size: defSize(p), q: 1, img: 0 };
  const on = favs.includes(p.id);
  const similar = PRODUCTS.filter(x => x.id !== p.id).map(x => ({ x, s: (x.cat === p.cat ? 3 : 0) + x.fam.filter(f => p.fam.includes(f)).length })).sort((a, b) => b.s - a.s || b.x.pop - a.x.pop).slice(0, 4).map(o => o.x);
  const dist = [5, 4, 3, 2, 1].map(s => [s, s === 5 ? Math.round(p.rv * (p.r - 4)) : s === 4 ? p.rv - Math.round(p.rv * (p.r - 4)) - (p.r < 4.7 ? 1 : 0) : s === 3 ? (p.r < 4.7 ? 1 : 0) : 0]);
  const isPerf = ["homme", "femme", "unisexe", "oud"].includes(p.cat);
  const tips = isPerf ? "Vaporisez à 15 cm de la peau, sur les points chauds : poignets, cou, derrière les oreilles. Ne frottez pas, laissez le parfum se déposer. Pour plus de tenue, appliquez aussi sur les vêtements."
    : ["bakhoor", "encens", "thiouraye", "wusulan"].includes(p.cat) ? "Allumez un charbon ardent dans l'encensoir, attendez qu'il soit couvert de cendre blanche, puis déposez une petite pincée. Passez vos vêtements au-dessus de la fumée pour les parfumer durablement."
    : p.cat === "musc" || p.cat === "huiles" ? "Déposez une à deux gouttes sur les poignets et dans le cou. Sans alcool, l'huile se marie à merveille avec un parfum en spray."
    : "Conservez à l'abri de la chaleur et de la lumière. Pour un coffret, pensez à nous laisser votre message pour la carte.";
  return `<section class="phead" style="padding-bottom:0"><div class="w">
      <nav class="crumbs" aria-label="Fil d'Ariane"><a href="#accueil">Accueil</a><span>/</span><a href="#shop">Boutique</a><span>/</span><span>${esc(p.n)}</span></nav>
    </div></section>
    <section><div class="w pp">
      <div class="gal">
        <div class="thumbs" ${p.imgs.length < 2 ? 'style="display:none"' : ""}>${p.imgs.map((im, i) => `<button class="${i ? "" : "on"}" data-thumb="${i}" aria-label="Image ${i + 1}">${media(im, p.n)}</button>`).join("")}</div>
        <div class="main-im" id="mainIm" data-media>
          ${p.badge ? `<span class="tag ${p.badge}">${p.badge}</span>` : ""}
          ${p.imgs.map((im, i) => `<div class="slide ${i ? "" : "on"}">${media(im, p.n, "", i > 0)}</div>`).join("")}
        </div>
      </div>
      <div class="pinfo">
        <span class="br h-in">${esc(p.b)}</span>
        <h1 class="h-in d1">${esc(p.n)}</h1>
        <div class="rate h-in d2">${stars(p.r)}<span>${p.r.toFixed(1).replace(".", ",")} / 5</span><a href="#reviews" data-scroll="reviews">${p.rv} avis</a></div>
        <div class="pz h-in d2"><span class="price" id="pPrice"></span><span class="old" id="pOld"></span><span class="save" id="pSave" hidden></span></div>
        <p class="short h-in d3">${esc(p.d)}</p>
        ${p.sizes ? `<div class="olabel">Contenance <span id="sizeLbl"></span></div>
          <div class="sizes" role="radiogroup" aria-label="Contenance">${SIZES.map(s => `<button role="radio" data-size="${s.ml}" aria-checked="${s.ml === 50}" class="${s.ml === 50 ? "on" : ""}">${s.ml} ml<small>${fcfa(priceOf(p, s.ml))}</small></button>`).join("")}</div>`
          : `<div class="olabel">Format <span>${esc(p.vol)}</span></div>`}
        <div class="olabel">Quantité</div>
        <div class="buy" id="buyRow">
          <div class="qty"><button data-pq="-1" aria-label="Diminuer">${icon("minus")}</button><span id="pQty">1</span><button data-pq="1" aria-label="Augmenter">${icon("plus")}</button></div>
          <button class="btn" data-padd>${icon("bag")}Ajouter au panier</button>
          <button class="pfav ${on ? "on" : ""}" data-fav="${p.id}" aria-pressed="${on}" aria-label="Ajouter aux favoris">${icon("heart")}</button>
        </div>
        <button class="btn gold block" data-pbuy>Acheter maintenant</button>
        <div class="stockl ${p.stock <= 6 ? "low" : ""}"><i></i>${p.stock <= 6 ? `Plus que ${p.stock} en stock` : "En stock, prêt à être livré"}</div>
        <div class="perks">
          <div>${icon("truck")}Livraison à Bamako en 24 à 48 h, ou express le jour même</div>
          <div>${icon("wallet")}Paiement à la livraison, Orange Money ou Moov Money</div>
          <div>${icon("shield")}Produit authentique, contrôlé avant envoi</div>
        </div>
        <div class="acc">
          <details open><summary>Description${icon("plus")}</summary><div class="body"><p>${esc(p.d)}</p><p>${esc(p.type)} · ${esc(p.sizes ? "30, 50 ou 100 ml" : p.vol)} · Famille ${esc(p.fam.join(", ").toLowerCase())}.</p></div></details>
          <details><summary>Conseils d'utilisation${icon("plus")}</summary><div class="body"><p>${tips}</p></div></details>
          <details><summary>Livraison & retours${icon("plus")}</summary><div class="body"><p>Standard à Bamako : ${fcfa(DELIVERY.standard.p)}, offerte dès ${fcfa(FREE_SHIPPING_FROM)}. Express le jour même : ${fcfa(DELIVERY.express.p)}. Retrait gratuit en boutique.</p><p>Produit non ouvert : échange possible sous 7 jours.</p></div></details>
        </div>
      </div>
    </div></section>

    ${p.noNotes ? "" : `<section class="sec"><div class="w">
      <div class="shead rv"><div><span class="eyebrow">Pyramide olfactive</span><h2 class="h2" style="margin-top:12px">Notes olfactives</h2></div><p class="lead">Un parfum se dévoile en trois temps. Survolez chaque étage pour découvrir son histoire.</p></div>
      <div class="pyr">
        <div class="tri rv"><svg viewBox="0 0 400 360" role="img" aria-label="Pyramide olfactive">
          <defs><linearGradient id="pg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9D8B8"/><stop offset="1" stop-color="#D8BE90"/></linearGradient>
          <linearGradient id="pg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9A06A"/><stop offset="1" stop-color="#A97E48"/></linearGradient>
          <linearGradient id="pg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B4A32"/><stop offset="1" stop-color="#3a271b"/></linearGradient></defs>
          <path class="lv" data-lv="0" d="M200 10 268 128H132z" fill="url(#pg1)"/>
          <path class="lv" data-lv="1" d="M128 136h144l64 110H64z" fill="url(#pg2)"/>
          <path class="lv" data-lv="2" d="M60 254h280l52 96H8z" fill="url(#pg3)"/>
          <text x="200" y="100" text-anchor="middle" font-family="Manrope" font-size="12" letter-spacing="3" fill="#3a271b">TÊTE</text>
          <text x="200" y="200" text-anchor="middle" font-family="Manrope" font-size="12" letter-spacing="3" fill="#fff">CŒUR</text>
          <text x="200" y="310" text-anchor="middle" font-family="Manrope" font-size="12" letter-spacing="3" fill="#F3ECE1">FOND</text>
        </svg></div>
        <div class="nlist">
          ${[["Notes de tête", "Les premières minutes", p.top], ["Notes de cœur", "De 30 minutes à 3 heures", p.heart], ["Notes de fond", "Jusqu'à 8 heures et plus", p.base]].map((n, i) => `
          <div class="nrow rv d${i + 1}" data-lvrow="${i}"><div><small>${n[0]}</small><span class="dur">${n[1]}</span></div><div class="nt">${n[2].map(x => `<span>${esc(x)}</span>`).join("")}</div></div>`).join("")}
        </div>
      </div>
    </div></section>`}

    <section class="sec" id="reviews" style="${p.noNotes ? "" : "padding-top:0"}"><div class="w">
      <div class="rsum">
        <div class="rv"><span class="eyebrow">Avis clients</span>
          <div class="rbig" style="margin-top:14px">${p.r.toFixed(1).replace(".", ",")}</div>${stars(p.r)}<p style="color:var(--mu);margin-top:6px">Basé sur ${p.rv} avis</p>
          <div class="bars">${dist.map(([s, n]) => `<div><span>${s} ★</span><i><b style="width:${p.rv ? n / p.rv * 100 : 0}%"></b></i><span>${n}</span></div>`).join("")}</div>
          <span class="demo">${icon("info")}Avis de démonstration pour la maquette</span>
        </div>
        <div class="rlist">${DEMO_REVIEWS.map((r, i) => `<div class="rv-card rv d${i + 1}"><div class="top"><div><b>${r.n}</b><br><small>${r.city}</small></div>${stars(r.r)}</div><p>${r.t}</p></div>`).join("")}</div>
      </div>
    </div></section>

    <section class="sec" style="padding-top:0"><div class="w">
      <div class="shead rv"><div><span class="eyebrow">Vous aimerez aussi</span><h2 class="h2" style="margin-top:12px">Produits similaires</h2></div><a class="link" href="#shop">Toute la boutique ${icon("arrow")}</a></div>
      <div class="grid">${similar.map(card).join("")}</div>
    </div></section>

    <div class="sticky-buy" id="stickyBuy"><div class="nm"><small style="color:var(--mu);font-size:12px">${esc(p.b)}</small><b>${esc(p.n)}</b></div><span class="price" id="sbPrice"></span><button class="btn sm" data-padd>${icon("bag")}Ajouter</button></div>`;
};

function updateProductPrice() {
  const { p, size } = PS;
  $("#pPrice").textContent = fcfa(priceOf(p, size));
  const o = oldOf(p, size);
  $("#pOld").textContent = o ? fcfa(o) : "";
  const sv = $("#pSave"); sv.hidden = !o; if (o) sv.textContent = "−" + Math.round((1 - priceOf(p, size) / o) * 100) + " %";
  const lbl = $("#sizeLbl"); if (lbl) lbl.textContent = size + " ml";
  $("#sbPrice").textContent = fcfa(priceOf(p, size));
}

/* ---------- Favoris ---------- */
pages.wishlist = () => {
  const list = favs.map(byId);
  return `<section class="phead"><div class="w">
    <nav class="crumbs"><a href="#accueil">Accueil</a><span>/</span><span>Favoris</span></nav>
    <h1 class="h1 rv">Mes favoris</h1><p class="lead rv d1" style="margin-top:14px">${list.length ? `${list.length} fragrance${list.length > 1 ? "s" : ""} gardée${list.length > 1 ? "s" : ""} pour plus tard.` : "Gardez ici les fragrances qui vous font envie."}</p>
  </div></section>
  <section><div class="w">${list.length ? `<div class="grid">${list.map(card).join("")}</div>
    <div style="margin-top:40px;display:flex;gap:12px;flex-wrap:wrap"><button class="btn" data-favs-to-cart>${icon("bag")}Tout ajouter au panier</button><a class="btn ghost" href="#shop">Continuer mes achats</a></div>`
    : `<div class="empty rv" style="padding:40px 0 20px">${icon("heart")}<p class="h3" style="margin-top:16px">Aucun favori pour le moment</p><p>Touchez le cœur sur un produit pour l'ajouter ici.</p><a class="btn" style="margin-top:24px" href="#shop">Découvrir la boutique</a></div>`}
  </div></section>`;
};

/* ---------- Panier ---------- */
function shippingFor(mode, sub) { if (mode === "retrait") return 0; if (mode === "standard" && sub >= FREE_SHIPPING_FROM) return 0; return DELIVERY[mode].p; }
function cartLine(l, i, page) {
  const p = byId(l.id), pr = priceOf(p, l.size);
  return `<div class="line" style="animation-delay:${i * 60}ms">
    <a class="th" href="#product-${p.id}">${media(p.imgs[0], p.n)}</a>
    <div><a class="nm" href="#product-${p.id}">${esc(p.n)}</a><div class="mt">${esc(p.b)} · ${esc(sizeLabel(p, l.size))}${page ? "" : " · " + fcfa(pr)}</div>
      ${page ? `<div class="mt">${fcfa(pr)} l'unité</div>` : ""}
      <div class="qty lq"><button data-lq="${i}" data-d="-1" aria-label="Diminuer">${icon("minus")}</button><span>${l.q}</span><button data-lq="${i}" data-d="1" aria-label="Augmenter">${icon("plus")}</button></div>
    </div>
    ${page ? `<span class="price ltot">${fcfa(pr * l.q)}</span>` : ""}
    <div class="rt">${page ? "" : `<span class="price">${fcfa(pr * l.q)}</span>`}<button class="rm" data-rm="${i}">${icon("trash")}Supprimer</button></div>
  </div>`;
}
function shipBar(sub) {
  const left = FREE_SHIPPING_FROM - sub;
  return `<div class="ship">${left > 0 ? `Plus que <b>${fcfa(left)}</b> pour la livraison offerte à Bamako` : `${icon("check")} <b>Livraison standard offerte</b> à Bamako`}<div class="bar"><i style="width:${Math.min(100, sub / FREE_SHIPPING_FROM * 100)}%"></i></div></div>`;
}
function waOrder(o) {
  const items = o ? o.items : cart, lines = items.map(l => { const p = byId(l.id); return `• ${l.q} × ${p.n} (${sizeLabel(p, l.size)}) : ${fcfa(priceOf(p, l.size) * l.q)}`; });
  const tot = o ? o.total : subtotal();
  return wa(o ? `Bonjour Bonnemamankasugu, voici ma commande ${o.no} :\n${lines.join("\n")}\n\nTotal : ${fcfa(tot)}\nNom : ${o.name}\nTéléphone : ${o.tel}\nAdresse : ${o.addr} (${o.rep})`
    : `Bonjour Bonnemamankasugu, je souhaite commander :\n${lines.join("\n")}\n\nSous-total : ${fcfa(tot)}\n\nNom :\nQuartier / adresse de livraison :\nPaiement (Orange Money, Moov Money ou à la livraison) :`);
}
function renderDrawer() {
  const n = cartQty(), sub = subtotal();
  $("#dcount").textContent = n ? `(${n} article${n > 1 ? "s" : ""})` : "";
  $("#dbody").innerHTML = cart.length ? `${shipBar(sub)}
    <div class="dlist">${cart.map((l, i) => cartLine(l, i, false)).join("")}</div>
    <div class="dfoot">
      <div class="sumrow"><span>Sous-total</span><b>${fcfa(sub)}</b></div>
      <div class="sumrow"><span>Livraison</span><span>calculée à l'étape suivante</span></div>
      <a class="btn block" href="#checkout">Passer la commande ${icon("arrow", "mv")}</a>
      <a class="btn wab block" href="${waOrder()}" target="_blank" rel="noopener">${icon("chat")}Commander sur WhatsApp</a>
      <a class="link" style="justify-self:center" href="#cart">Voir le panier</a>
    </div>`
    : `<div class="dempty">${icon("bag")}<p class="h3" style="color:var(--ink)">Votre panier est vide</p><p>Laissez-vous tenter par nos incontournables.</p><a class="btn" href="#shop">Découvrir la boutique</a></div>`;
}
pages.cart = () => {
  const sub = subtotal(), ship = shippingFor("standard", sub);
  return `<section class="phead"><div class="w">
    <nav class="crumbs"><a href="#accueil">Accueil</a><span>/</span><span>Panier</span></nav>
    <h1 class="h1 rv">Votre panier</h1>
  </div></section>
  <section><div class="w">${cart.length ? `<div class="cartpage">
    <div class="rv">${shipBar(sub).replace('class="ship"', 'class="ship" style="padding:0 0 18px;border:0"')}<div style="border-top:1px solid var(--li)">${cart.map((l, i) => cartLine(l, i, true)).join("")}</div>
      <a class="link" style="margin-top:26px" href="#shop">${icon("left")}Continuer mes achats</a></div>
    <aside class="sumbox rv d1">
      <h2>Récapitulatif</h2>
      <div class="sumrow"><span>Sous-total (${cartQty()} article${cartQty() > 1 ? "s" : ""})</span><b>${fcfa(sub)}</b></div>
      <div class="sumrow"><span>Livraison standard Bamako</span><b>${ship ? fcfa(ship) : "Offerte"}</b></div>
      <div class="sumrow tt"><span>Total</span><span>${fcfa(sub + ship)}</span></div>
      <a class="btn block" href="#checkout">Passer la commande ${icon("arrow", "mv")}</a>
      <div class="trust"><span>${icon("shield")}Paiement à la livraison</span><span>·</span><span>Orange Money</span><span>·</span><span>Moov Money</span></div>
    </aside></div>`
    : `<div class="empty rv" style="padding:40px 0">${icon("bag")}<p class="h3" style="margin-top:16px">Votre panier est vide</p><p>Découvrez nos parfums, oud et encens.</p><a class="btn" style="margin-top:24px" href="#shop">Découvrir la boutique</a></div>`}
  </div></section>`;
};

/* ---------- Checkout ---------- */
let CO = { ship: "standard", pay: "cod" };
pages.checkout = () => {
  if (!cart.length) return pages.cart();
  const fld = (id, label, type = "text", req = true, extra = "") => `<div class="fld"><label for="${id}">${label}${req ? " <i>*</i>" : ""}</label><input id="${id}" name="${id}" type="${type}" ${req ? "required" : ""} ${extra}><span class="em">Ce champ est obligatoire.</span></div>`;
  return `<section class="phead" style="padding-bottom:30px"><div class="w">
    <nav class="crumbs"><a href="#accueil">Accueil</a><span>/</span><a href="#cart">Panier</a><span>/</span><span>Commande</span></nav>
    <h1 class="h1 rv">Finaliser la commande</h1>
  </div></section>
  <section><div class="w">
    <div class="steps"><span>Panier</span><i></i><b>Informations</b><i></i><span>Confirmation</span></div>
    <div class="co">
      <form id="coForm" novalidate>
        <fieldset class="fs"><legend><i>1</i>Informations personnelles</legend>
          <div class="frow">${fld("nom", "Nom", "text", true, 'autocomplete="family-name"')}${fld("prenom", "Prénom", "text", true, 'autocomplete="given-name"')}</div>
          <div class="frow">${fld("tel", "Téléphone", "tel", true, 'autocomplete="tel" placeholder="+223 XX XX XX XX" inputmode="tel"').replace("Ce champ est obligatoire.", "Entrez un numéro valide (8 chiffres).")}${fld("email", "Email", "email", false, 'autocomplete="email" placeholder="facultatif"').replace("Ce champ est obligatoire.", "Adresse email invalide.")}</div>
        </fieldset>
        <fieldset class="fs"><legend><i>2</i>Adresse de livraison</legend>
          <div class="frow"><div class="fld"><label for="ville">Ville <i>*</i></label><select id="ville" name="ville">${["Bamako", "Kati", "Koulikoro", "Ségou", "Sikasso", "Kayes", "Mopti"].map(v => `<option ${v === "Bamako" ? "selected" : ""}>${v}</option>`).join("")}</select></div>
          ${fld("quartier", "Quartier", "text", true, 'placeholder="ex : ACI 2000, Badalabougou…"')}</div>
          ${fld("repere", "Point de repère", "text", true, 'placeholder="ex : près de la pharmacie…"')}
          <div class="fld"><label for="notes">Instructions (facultatif)</label><textarea id="notes" name="notes" placeholder="Message pour le livreur ou carte cadeau"></textarea></div>
        </fieldset>
        <fieldset class="fs"><legend><i>3</i>Mode de livraison</legend>
          <div class="radios">${Object.entries(DELIVERY).map(([k, d]) => `<label class="rad"><input type="radio" name="ship" value="${k}" ${CO.ship === k ? "checked" : ""}><span><b>${d.n}</b><small>${d.d}</small></span><span class="pr" data-shipp="${k}"></span></label>`).join("")}</div>
        </fieldset>
        <fieldset class="fs"><legend><i>4</i>Paiement</legend>
          <div class="radios">
            <label class="rad"><input type="radio" name="pay" value="cod" ${CO.pay === "cod" ? "checked" : ""}><span><b>Paiement à la livraison</b><small>Espèces ou mobile money à la réception</small></span><span class="logo-pay cod">${icon("wallet")}</span></label>
            <label class="rad"><input type="radio" name="pay" value="om" ${CO.pay === "om" ? "checked" : ""}><span><b>Orange Money</b><small>Vous recevrez une demande de paiement</small></span><span class="logo-pay om">Orange<br>Money</span></label>
            <label class="rad"><input type="radio" name="pay" value="mm" ${CO.pay === "mm" ? "checked" : ""}><span><b>Moov Money</b><small>Vous recevrez une demande de paiement</small></span><span class="logo-pay mm">Moov<br>Money</span></label>
          </div>
          <p class="paynote">${icon("info")}<span>Maquette : aucun paiement réel n'est effectué. La commande est simulée.</span></p>
        </fieldset>
        <button class="btn block" style="min-height:58px;font-size:14px" type="submit">Valider la commande · <span id="coBtnTot"></span></button>
      </form>
      <aside class="osum">
        <h2>Votre commande</h2>
        ${cart.map(l => { const p = byId(l.id); return `<div class="oitem"><div class="th"><div>${media(p.imgs[0], p.n)}</div><em>${l.q}</em></div><div><b>${esc(p.n)}</b><small>${esc(sizeLabel(p, l.size))}</small></div><span class="price">${fcfa(priceOf(p, l.size) * l.q)}</span></div>`; }).join("")}
        <div class="sumrow"><span>Sous-total</span><b>${fcfa(subtotal())}</b></div>
        <div class="sumrow"><span>Livraison</span><b id="coShip"></b></div>
        <div class="sumrow tt"><span>Total</span><span id="coTot"></span></div>
        <div class="trust" style="margin-top:16px"><span>${icon("shield")}Vos informations restent privées</span></div>
      </aside>
    </div>
  </div></section>`;
};
function updateCheckout() {
  const sub = subtotal(), sh = shippingFor(CO.ship, sub);
  $("#coShip").textContent = sh ? fcfa(sh) : "Offerte";
  $("#coTot").textContent = fcfa(sub + sh);
  $("#coBtnTot").textContent = fcfa(sub + sh);
  $$("[data-shipp]").forEach(el => { const s = shippingFor(el.dataset.shipp, sub); el.textContent = s ? fcfa(s) : "Gratuit"; });
}
function submitCheckout(e) {
  e.preventDefault();
  const f = e.target; let ok = true, first;
  $$(".fld", f).forEach(d => d.classList.remove("err"));
  const bad = (id) => { const d = $("#" + id).closest(".fld"); d.classList.add("err"); ok = false; first = first || $("#" + id); };
  ["nom", "prenom", "quartier", "repere"].forEach(id => { if (!$("#" + id).value.trim()) bad(id); });
  const tel = $("#tel").value.replace(/\D/g, "").replace(/^223/, "");
  if (tel.length !== 8) bad("tel");
  const em = $("#email").value.trim();
  if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) bad("email");
  if (!ok) { first.focus(); first.scrollIntoView({ block: "center" }); toast(`${icon("info")}<span>Merci de compléter les champs indiqués.</span>`); return; }
  const sub = subtotal(), sh = shippingFor(CO.ship, sub);
  const order = {
    no: "BMK-" + new Date().getFullYear().toString().slice(2) + String(Math.floor(100000 + Math.random() * 900000)),
    items: cart.map(l => ({ ...l })), sub, ship: sh, total: sub + sh, mode: CO.ship, pay: CO.pay,
    name: $("#prenom").value.trim() + " " + $("#nom").value.trim(), tel: "+223 " + tel.replace(/(\d{2})(?=\d)/g, "$1 "),
    addr: [$("#quartier").value.trim(), $("#ville").value].join(", "), rep: $("#repere").value.trim(), date: new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
  };
  store.set("bmk-order", order);
  cart = []; saveCart(); renderDrawer();
  location.hash = "#confirmation";
}

/* ---------- Confirmation ---------- */
pages.confirmation = () => {
  const o = store.get("bmk-order", null);
  if (!o) return `<section class="sec"><div class="w conf"><h1 class="h2">Aucune commande récente</h1><p class="lead" style="margin:16px auto 28px">Votre panier vous attend.</p><a class="btn" href="#shop">Retour à la boutique</a></div></section>`;
  const payN = { cod: "Paiement à la livraison", om: "Orange Money", mm: "Moov Money" }[o.pay];
  return `<section class="sec"><div class="w conf">
    <div class="tick">${icon("check")}</div>
    <span class="eyebrow h-in">Commande confirmée</span>
    <h1 class="h1 h-in d1" style="margin-top:14px">Merci pour votre commande.</h1>
    <p class="lead h-in d2" style="margin:18px auto 0">Merci ${esc(o.name.split(" ")[0])} ! Nous préparons votre colis avec soin. Un conseiller vous appellera au ${esc(o.tel)} pour confirmer la livraison.</p>
    <div class="onum h-in d3">Numéro de commande <b>${o.no}</b></div>
    <div class="timeline rv"><div class="on">Commande reçue</div><div>Préparation</div><div>En livraison</div><div>Livrée</div></div>
    <div class="cgrid">
      <div class="cbox rv"><h3>Livraison</h3><p><b>${esc(o.name)}</b><br>${esc(o.addr)}<br>${esc(o.rep)}<br>${esc(o.tel)}</p><p style="margin-top:10px">${DELIVERY[o.mode].n} · ${DELIVERY[o.mode].d}</p></div>
      <div class="cbox rv d1"><h3>Paiement</h3><p><b>${payN}</b><br>${o.pay === "cod" ? "À régler à la réception du colis." : "Une demande de paiement vous sera envoyée."}</p><p style="margin-top:10px">Commande du ${o.date}</p></div>
    </div>
    <div class="cbox rv" style="text-align:left;margin-bottom:36px"><h3>Résumé</h3>
      ${o.items.map(l => { const p = byId(l.id); return `<div class="oitem"><div class="th"><div>${media(p.imgs[0], p.n)}</div><em>${l.q}</em></div><div><b>${esc(p.n)}</b><small>${esc(sizeLabel(p, l.size))}</small></div><span class="price">${fcfa(priceOf(p, l.size) * l.q)}</span></div>`; }).join("")}
      <div class="sumrow" style="margin-top:12px"><span>Sous-total</span><b>${fcfa(o.sub)}</b></div>
      <div class="sumrow" style="margin-top:8px"><span>Livraison</span><b>${o.ship ? fcfa(o.ship) : "Offerte"}</b></div>
      <div class="sumrow tt" style="margin-top:8px"><span>Total</span><span>${fcfa(o.total)}</span></div>
    </div>
    <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn wab" href="${waOrder(o)}" target="_blank" rel="noopener">${icon("chat")}Envoyer sur WhatsApp</a><a class="btn" href="#shop">Retour à la boutique</a><a class="btn ghost" href="#accueil">Accueil</a></div>
  </div></section>`;
};

/* ---------- À propos ---------- */
pages.about = () => `
  <section class="ab-hero">${media("photo:efd033", "Encensoir doré suspendu", "", false)}
    <div class="w"><nav class="crumbs" style="color:rgba(250,247,242,.7)"><a href="#accueil">Accueil</a><span>/</span><span>À propos</span></nav>
      <span class="eyebrow h-in">Notre maison</span><h1 class="h1 h-in d1" style="margin-top:16px">Le parfum, un héritage que l'on transmet.</h1></div>
  </section>
  <section class="sec"><div class="w"><p class="quote rv">« Chez nous, on reconnaît une maison à son <em>parfum</em> avant même d'en franchir la porte. »</p></div></section>
  <section style="padding-bottom:clamp(64px,9vw,128px)"><div class="w split">
    <div class="pic rv">${media("photo:d4a6d0", "Thiouraye")}</div>
    <div class="rv d1"><span class="num">01 — La passion</span><h2 class="h2">Une passion née entre les mains de grand-mère</h2>
      <p class="lead">Bonnemamankasugu est née d'un souvenir : celui des fumées de thiouraye qui embaumaient la maison familiale, des flacons d'huile précieusement rangés, des parfums qui accompagnaient chaque fête. Nous avons voulu faire de cet héritage une maison moderne.</p></div>
  </div></section>
  <section style="padding-bottom:clamp(64px,9vw,128px)"><div class="w split rev">
    <div class="pic rv">${media("photo:af61e1", "Huiles parfumées et thiouraye")}</div>
    <div class="rv d1"><span class="num">02 — La sélection</span><h2 class="h2">Chaque fragrance est choisie, sentie, approuvée</h2>
      <p class="lead">Nous ne gardons que ce que nous aimerions porter. Chaque parfum, chaque oud, chaque encens est testé sur la peau et dans la maison, sous notre climat, avant de rejoindre la boutique.</p></div>
  </div></section>
  <section style="padding-bottom:clamp(64px,9vw,128px)"><div class="w split">
    <div class="pic rv">${media("photo:54b8f0", "Flacons de parfum")}</div>
    <div class="rv d1"><span class="num">03 — L'ouverture</span><h2 class="h2">De l'Orient à la modernité</h2>
      <p class="lead">Oud d'Arabie, musc, roses de Taïf, mais aussi fraîcheurs contemporaines et créations de niche : nous aimons faire dialoguer les traditions orientales et les écritures modernes de la parfumerie.</p></div>
  </div></section>
  <section style="padding-bottom:0"><div class="w">
    <div class="shead rv"><div><span class="eyebrow">Notre engagement</span><h2 class="h2" style="margin-top:12px">Une expérience premium, au Mali</h2></div></div>
    <div class="vals">
      <div class="rv">${icon("gem")}<b>Authenticité</b><span>Des produits contrôlés et une traçabilité claire sur chaque fragrance.</span></div>
      <div class="rv d1">${icon("headset")}<b>Conseil</b><span>Une équipe à l'écoute, en boutique comme sur WhatsApp, pour trouver votre signature.</span></div>
      <div class="rv d2">${icon("gift")}<b>Attention</b><span>Un emballage soigné et une livraison rapide à Bamako, comme un cadeau à chaque commande.</span></div>
    </div>
    <div class="center rv" style="margin-top:48px"><a class="btn" href="#shop">Découvrir la boutique ${icon("arrow", "mv")}</a></div>
  </div></section>`;

/* ---------- FAQ ---------- */
const FAQS = [
  ["Livrez-vous partout au Mali ?", "<p>Nous livrons aujourd'hui principalement à Bamako et dans ses environs (Kati, Kalaban Coro, Senou). Pour les autres villes (Ségou, Sikasso, Kayes, Mopti…), nous expédions par transporteur : contactez-nous sur WhatsApp pour connaître le délai et le tarif.</p>"],
  ["Combien coûte la livraison ?", `<p>À Bamako : livraison standard en 24 à 48 h à ${fcfa(DELIVERY.standard.p)}, offerte dès ${fcfa(FREE_SHIPPING_FROM)} d'achat. Livraison express le jour même à ${fcfa(DELIVERY.express.p)}. Le retrait en boutique est gratuit.</p>`],
  ["Comment choisir mon parfum ?", "<p>Pensez d'abord à ce que vous aimez : le bois, les fleurs, les épices, la fraîcheur ? Utilisez le filtre « Famille olfactive » de la boutique, puis regardez les notes de chaque parfum. Le plus simple reste de nous écrire sur WhatsApp : nous vous proposons deux ou trois parfums adaptés à vos goûts et à votre budget.</p>"],
  ["Quels moyens de paiement acceptez-vous ?", "<p>Le paiement à la livraison (espèces ou mobile money), Orange Money et Moov Money. D'autres moyens de paiement locaux arriveront bientôt.</p>"],
  ["Puis-je retourner un produit ?", "<p>Pour des raisons d'hygiène, les parfums ouverts ne sont ni repris ni échangés. Un produit non ouvert, dans son emballage d'origine, peut être échangé sous 7 jours. Un produit abîmé à la livraison est remplacé sans frais.</p>"],
  ["Comment conserver mon parfum ?", "<p>À l'abri de la lumière, de la chaleur et de l'humidité : évitez la salle de bain et le rebord de fenêtre. Gardez le flacon bien fermé, dans sa boîte si possible. Un parfum bien conservé garde toute sa qualité pendant plusieurs années.</p>"],
  ["Quelle est la différence entre parfum, eau de parfum et eau de toilette ?", `<p>C'est la concentration en essences parfumées qui change, et donc la tenue :</p>
    <table><thead><tr><th>Type</th><th>Concentration</th><th>Tenue</th></tr></thead><tbody>
    <tr><td>Extrait de parfum</td><td>20 à 30 %</td><td>8 h et plus</td></tr>
    <tr><td>Eau de parfum</td><td>15 à 20 %</td><td>6 à 8 h</td></tr>
    <tr><td>Eau de toilette</td><td>5 à 15 %</td><td>3 à 5 h</td></tr></tbody></table>`]
];
pages.faq = () => `<section class="phead"><div class="w center">
    <nav class="crumbs" style="justify-content:center"><a href="#accueil">Accueil</a><span>/</span><span>FAQ</span></nav>
    <span class="eyebrow rv">Aide</span><h1 class="h1 rv d1" style="margin-top:14px">Questions fréquentes</h1>
    <p class="lead rv d2" style="margin-top:16px">Tout ce qu'il faut savoir pour commander sereinement.</p>
  </div></section>
  <section><div class="w"><div class="faq">${FAQS.map((q, i) => `<details class="rv d${i % 3 + 1}"><summary>${q[0]}<span class="pm">${icon("plus")}</span></summary><div class="ans"><div>${q[1]}</div></div></details>`).join("")}</div>
  <div class="news rv" style="margin-top:72px"><h2 class="h2">Une autre question ?</h2><p class="lead">Notre équipe vous répond sur WhatsApp, du lundi au samedi.</p><button class="btn" data-wa-open>${icon("chat")}Nous écrire</button></div></div></section>`;

/* ---------- Compte ---------- */
pages.account = () => `<section class="phead"><div class="w">
    <nav class="crumbs" style="justify-content:center"><a href="#accueil">Accueil</a><span>/</span><span>Mon compte</span></nav>
    <div class="acct">
      <h1 class="h2 center rv">Mon compte</h1><p class="lead center rv d1" style="margin:12px auto 32px">Suivez vos commandes et retrouvez vos favoris.</p>
      <div class="tabs rv d1"><button class="on" data-tab="login">Connexion</button><button data-tab="register">Créer un compte</button></div>
      <form id="accForm" class="rv d2" novalidate>
        <div class="fld" data-only="register" hidden><label for="aname">Nom complet</label><input id="aname" autocomplete="name"></div>
        <div class="fld"><label for="atel">Téléphone ou email</label><input id="atel" autocomplete="username"></div>
        <div class="fld"><label for="apw">Mot de passe</label><input id="apw" type="password" autocomplete="current-password"></div>
        <button class="btn block" id="accBtn">Se connecter</button>
        <div id="accMsg"></div>
      </form>
      <div class="note rv d3">${icon("info")}<span>Maquette : l'espace client sera relié au futur serveur. Vos favoris et votre panier sont déjà gardés sur cet appareil.</span></div>
    </div>
  </div></section>`;

/* ---------- Pages d'information ---------- */
const INFO = {
  livraison: ["Livraison", `<p>Nous livrons à Bamako du lundi au samedi, de 9 h à 20 h.</p><h2>Tarifs à Bamako</h2><p>Standard (24 à 48 h) : ${fcfa(DELIVERY.standard.p)}, offerte dès ${fcfa(FREE_SHIPPING_FROM)}. Express (le jour même pour toute commande avant 14 h) : ${fcfa(DELIVERY.express.p)}. Retrait en boutique : gratuit, sous 2 h.</p><h2>Hors de Bamako</h2><p>Expédition par transporteur vers les principales villes du Mali. Délai et tarif communiqués sur WhatsApp.</p>`],
  conditions: ["Conditions générales", `<p>Les présentes conditions encadrent les ventes réalisées sur le site Bonnemamankasugu.</p><h2>Commandes</h2><p>Toute commande est confirmée par téléphone avant préparation. Les prix sont indiqués en francs CFA, toutes taxes comprises.</p><h2>Paiement</h2><p>Paiement à la livraison, Orange Money ou Moov Money.</p><h2>Retours</h2><p>Échange possible sous 7 jours pour tout produit non ouvert.</p>`],
  confidentialite: ["Politique de confidentialité", `<p>Vos informations (nom, téléphone, adresse) servent uniquement à traiter et livrer vos commandes.</p><h2>Vos données</h2><p>Elles ne sont jamais vendues ni partagées avec des tiers, en dehors du livreur pour la remise du colis.</p><h2>Vos droits</h2><p>Vous pouvez demander à tout moment la consultation ou la suppression de vos données en nous écrivant.</p>`]
};
const infoPage = k => `<section class="phead"><div class="w"><nav class="crumbs"><a href="#accueil">Accueil</a><span>/</span><span>${INFO[k][0]}</span></nav><h1 class="h1 rv">${INFO[k][0]}</h1></div></section>
  <section><div class="w"><div class="prose rv">${INFO[k][1]}<div class="note">${icon("info")}<span>Texte de démonstration, à valider avant la mise en ligne.</span></div></div></div></section>`;

pages.notfound = () => `<section class="sec"><div class="w conf"><span class="eyebrow">Page introuvable</span><h1 class="h1" style="margin:14px 0 20px">Ce sillage s'est évaporé.</h1><a class="btn" href="#accueil">Retour à l'accueil</a></div></section>`;

/* ================= ROUTEUR ================= */
let prevKey = "";
function parse() {
  const h = decodeURIComponent(location.hash.slice(1)) || "accueil";
  if (h === "accueil") return ["home"];
  if (h.startsWith("category-")) return ["category", h.slice(9)];
  if (h.startsWith("product-")) return ["product", h.slice(8)];
  if (INFO[h]) return ["info", h];
  if (pages[h] && !["home", "category", "product", "notfound"].includes(h)) return [h];
  return ["notfound"];
}
function route() {
  const [name, arg] = parse();
  const key = name + ":" + (arg || "");
  const app = $("#app");
  closeAll();
  if (key !== prevKey && ["shop", "category"].includes(name)) F = newF();
  const same = key === prevKey;
  const draw = () => {
    const html = name === "info" ? infoPage(arg) : pages[name](arg);
    app.innerHTML = html;
    const heroPage = name === "home" || (name === "category" && CATEGORY_PAGES[arg]) || name === "about";
    document.body.classList.toggle("on-hero", !!heroPage);
    document.body.classList.toggle("has-sticky", name === "product");
    $$("#nav a").forEach(a => {
      const h = a.getAttribute("href").slice(1);
      a.classList.toggle("on", h === (location.hash.slice(1) || "accueil") || (name === "product" && h === "shop" && false));
    });
    document.title = (name === "home" ? "" : (app.querySelector("h1")?.textContent.trim() + " · ")) + "Bonnemamankasugu";
    mount(name);
    if (!same) window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    onScroll();
    requestAnimationFrame(() => app.classList.remove("leave"));
  };
  if (same || !prevKey) { prevKey = key; draw(); return; }
  prevKey = key;
  app.classList.add("leave");
  setTimeout(draw, 280);
}

/* ---------- après rendu ---------- */
let io;
function reveal() {
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$(".rv:not(.in)").forEach(el => io.observe(el));
  $$(".orient .vis").forEach(el => io.observe(el));
}
function mount(name) {
  reveal();
  initFX();
  /* carrousels */
  $$(".rail-wrap").forEach(w => {
    const rail = $(".rail", w), sec = w.closest("section"), bar = $(".prog i", w);
    const prev = $("[data-rail-prev]", sec), next = $("[data-rail-next]", sec);
    const upd = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const vis = rail.clientWidth / rail.scrollWidth;
      bar.style.width = vis * 100 + "%";
      bar.style.transform = `translateX(${max > 0 ? rail.scrollLeft / max * (1 / vis - 1) * 100 : 0}%)`;
      if (prev) prev.disabled = rail.scrollLeft < 4;
      if (next) next.disabled = rail.scrollLeft > max - 4;
    };
    const step = () => rail.clientWidth * 0.75;
    if (prev) prev.onclick = () => rail.scrollBy({ left: -step(), behavior: "smooth" });
    if (next) next.onclick = () => rail.scrollBy({ left: step(), behavior: "smooth" });
    rail.addEventListener("scroll", upd, { passive: true });
    new ResizeObserver(upd).observe(rail);
    rail.tabIndex = 0;
    rail.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); next?.click(); } if (e.key === "ArrowLeft") { e.preventDefault(); prev?.click(); } });
    upd();
  });
  if (name === "shop" || name === "category") renderGrid();
  if (name === "product") {
    updateProductPrice();
    const im = $("#mainIm");
    im.addEventListener("click", () => im.classList.toggle("zoom"));
    im.addEventListener("mousemove", e => { const r = im.getBoundingClientRect(); $$("img,svg", im).forEach(x => x.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`); });
    im.addEventListener("mouseleave", () => im.classList.remove("zoom"));
    const sb = $("#stickyBuy");
    new IntersectionObserver(([e]) => sb.classList.toggle("show", !e.isIntersecting && e.boundingClientRect.top < 0)).observe($("#buyRow"));
    $$(".lv").forEach(l => {
      const hi = on => { $$(".lv").forEach(x => x.style.opacity = on && x !== l ? .45 : 1); $$("[data-lvrow]").forEach(r => r.classList.toggle("on", on && r.dataset.lvrow === l.dataset.lv)); };
      l.addEventListener("mouseenter", () => hi(true)); l.addEventListener("mouseleave", () => hi(false));
    });
    $$("[data-lvrow]").forEach(r => {
      r.addEventListener("mouseenter", () => $$(".lv").forEach(x => x.style.opacity = x.dataset.lv === r.dataset.lvrow ? 1 : .45));
      r.addEventListener("mouseleave", () => $$(".lv").forEach(x => x.style.opacity = 1));
    });
  }
  if (name === "checkout" && cart.length) { updateCheckout(); $("#coForm").addEventListener("submit", submitCheckout); }
  if (name === "faq") $$(".faq details").forEach(d => {
    const s = $("summary", d), a = $(".ans", d);
    s.addEventListener("click", e => {
      e.preventDefault();
      if (d.open) { a.style.height = a.scrollHeight + "px"; requestAnimationFrame(() => a.style.height = "0px"); setTimeout(() => { d.open = false; a.style.height = ""; }, 400); }
      else { d.open = true; const h = a.scrollHeight; a.style.height = "0px"; requestAnimationFrame(() => a.style.height = h + "px"); setTimeout(() => a.style.height = "", 400); }
    });
  });
  const nf = $("#nform");
  if (nf) nf.addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#nmail").value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || v.replace(/\D/g, "").length >= 8;
    $("#nmsg").innerHTML = ok ? `<p class="nmsg">${icon("check")}Merci ! Vous faites désormais partie de notre univers.</p>` : `<p class="nmsg" style="color:var(--bx)">Merci d'entrer un numéro WhatsApp ou un email valide.</p>`;
    if (ok) nf.reset();
  });
  const af = $("#accForm");
  if (af) af.addEventListener("submit", e => { e.preventDefault(); $("#accMsg").innerHTML = `<p class="nmsg">${icon("info")}Démonstration : la connexion sera active à l'ouverture du site.</p>`; });
}

/* ---------- panneaux ---------- */
function openDrawer() { renderDrawer(); $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; setTimeout(() => $("#drawer [data-cart-close].iconbtn").focus(), 60); }
function openSearch() { const s = $("#srch"); s.classList.add("open"); s.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; renderSearch(); setTimeout(() => $("#sq").focus(), 80); }
function openMenu() { $("#mnav").classList.add("open"); $("#mnav").setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
function closeAll() {
  ["#drawer", "#srch", "#mnav"].forEach(s => { $(s).classList.remove("open"); $(s).setAttribute("aria-hidden", "true"); });
  $("#filters")?.classList.remove("open"); $(".fveil")?.classList.remove("open");
  $("#wa").classList.remove("open"); $("#waFab").setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}
function renderSearch() {
  const q = $("#sq").value.trim(), s = norm(q);
  $("#pop").innerHTML = `<small>Recherches populaires</small>` + POPULAR_SEARCHES.map(t => `<button class="chip" data-pop="${t}">${t}</button>`).join("");
  if (!s) { $("#sres").innerHTML = `<p class="count" style="text-align:center;margin-bottom:18px">Suggestions</p><div class="grid">${PRODUCTS.filter(p => p.badge === "Bestseller").slice(0, 4).map(card).join("")}</div>`; reveal(); return; }
  const words = s.replace(/parfums?/g, "").split(/\s+/).filter(Boolean);
  const res = PRODUCTS.filter(p => { const t = norm([p.n, p.b, p.type, p.cat, ...p.fam, ...p.top, ...p.heart, ...p.base, CATEGORY_PAGES["parfums-" + p.cat] ? "parfum " + p.cat : ""].join(" ")); return (words.length ? words : [s]).every(w => t.includes(w)); });
  $("#sres").innerHTML = res.length ? `<p class="count">${res.length} résultat${res.length > 1 ? "s" : ""} pour « ${esc(q)} »</p><div class="grid">${res.slice(0, 8).map(card).join("")}</div>${res.length > 8 ? `<div class="center" style="margin-top:28px"><button class="btn ghost" data-search-all>Voir les ${res.length} résultats</button></div>` : ""}`
    : `<div class="empty"><p class="h3">Aucun résultat pour « ${esc(q)} »</p><p>Essayez « oud », « musc » ou « coffret ».</p></div>`;
  reveal();
}

/* ---------- événements globaux ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("button, a, [data-lv]");
  if (!t) return;
  const d = t.dataset;
  if (d.add !== undefined && t.matches("[data-add]")) { e.preventDefault(); const p = byId(d.add); addToCart(p.id, defSize(p), 1, t.closest(".ph")?.querySelector("[data-media]")); return; }
  if (t.matches("[data-fav]")) { e.preventDefault(); toggleFav(d.fav, t); return; }
  if (t.matches("[data-cart-open]")) { e.preventDefault(); $("#toast").classList.remove("on"); openDrawer(); return; }
  if (t.matches("[data-cart-close]")) { closeAll(); return; }
  if (t.matches("[data-search-open]")) { openSearch(); return; }
  if (t.matches("[data-search-close]")) { closeAll(); return; }
  if (t.matches("[data-mnav-close]")) { closeAll(); return; }
  if (t.id === "burger") { openMenu(); return; }
  if (t.matches("[data-pop]")) { $("#sq").value = d.pop; renderSearch(); return; }
  if (t.matches("[data-search-all]")) { const q = $("#sq").value; closeAll(); location.hash = "#shop"; setTimeout(() => { F.q = q; $("#tq").value = q; renderGrid(); }, 400); return; }
  if (t.matches("[data-wa-open]")) { e.preventDefault(); $("#wa").classList.add("open"); $("#waFab").setAttribute("aria-expanded", "true"); return; }
  if (t.id === "waFab") { const o = $("#wa").classList.toggle("open"); t.setAttribute("aria-expanded", o); return; }
  /* panier */
  if (t.matches("[data-lq]")) { const l = cart[+d.lq]; l.q = Math.max(0, Math.min(20, l.q + +d.d)); if (!l.q) cart.splice(+d.lq, 1); saveCart(); renderDrawer(); if (["#cart", "#checkout"].includes(location.hash)) route(); return; }
  if (t.matches("[data-rm]")) { const line = t.closest(".line"); line.style.transition = "opacity .3s, transform .3s"; line.style.opacity = 0; line.style.transform = "translateX(20px)"; setTimeout(() => { cart.splice(+d.rm, 1); saveCart(); renderDrawer(); if (location.hash === "#cart") route(); }, 280); return; }
  if (t.matches("[data-favs-to-cart]")) { favs.forEach(id => { const p = byId(id); const l = cart.find(x => x.id === id && x.size === defSize(p)); if (l) l.q++; else cart.push({ id, size: defSize(p), q: 1 }); }); saveCart(); updateCounts(true); renderDrawer(); openDrawer(); return; }
  /* boutique */
  if (t.matches("[data-fgroup]")) { t.parentElement.classList.toggle("closed"); return; }
  if (t.matches("[data-maxp]")) { F.max = F.max === +d.maxp ? MAXP : +d.maxp; syncFilters(); return; }
  if (t.matches("[data-reset]")) { F = { ...newF(), sort: F.sort }; syncFilters(); $("#tq").value = ""; return; }
  if (t.matches("[data-untag]")) { const k = d.untag; if (k === "max") F.max = MAXP; else if (k === "q") { F.q = ""; $("#tq").value = ""; } else F[k] = F[k].filter(v => v !== d.v); syncFilters(); return; }
  if (t.matches("[data-filters-open]")) { $("#filters").classList.add("open"); $(".fveil").classList.add("open"); return; }
  if (t.matches("[data-filters-close]")) { $("#filters").classList.remove("open"); $(".fveil").classList.remove("open"); return; }
  /* produit */
  if (t.matches("[data-thumb]")) { PS.img = +d.thumb; $$("[data-thumb]").forEach((b, i) => b.classList.toggle("on", i === PS.img)); $$("#mainIm .slide").forEach((s, i) => s.classList.toggle("on", i === PS.img)); return; }
  if (t.matches("[data-size]")) { PS.size = +d.size; $$("[data-size]").forEach(b => { const on = +b.dataset.size === PS.size; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); }); updateProductPrice(); return; }
  if (t.matches("[data-pq]")) { PS.q = Math.max(1, Math.min(PS.p.stock, PS.q + +d.pq)); $("#pQty").textContent = PS.q; return; }
  if (t.matches("[data-padd]")) { addToCart(PS.p.id, PS.size, PS.q, $("#mainIm .slide.on")); return; }
  if (t.matches("[data-pbuy]")) { const p = PS.p; const l = cart.find(x => x.id === p.id && x.size === (p.sizes ? PS.size : null)); if (l) l.q = Math.max(l.q, PS.q); else cart.push({ id: p.id, size: p.sizes ? PS.size : null, q: PS.q }); saveCart(); location.hash = "#checkout"; return; }
  if (t.matches("[data-scroll]")) { e.preventDefault(); document.getElementById(d.scroll).scrollIntoView({ behavior: "smooth" }); return; }
  if (t.matches("[data-tab]")) { $$("[data-tab]").forEach(b => b.classList.toggle("on", b === t)); const reg = d.tab === "register"; $$("[data-only=register]").forEach(x => x.hidden = !reg); $("#accBtn").textContent = reg ? "Créer mon compte" : "Se connecter"; $("#accMsg").innerHTML = ""; return; }
});
function syncFilters() {
  $$("[data-f]").forEach(el => { const k = el.dataset.f; if (k === "max") el.value = F.max; else el.checked = F[k].includes(el.value); });
  $$("[data-maxp]").forEach(b => b.classList.toggle("on", F.max === +b.dataset.maxp));
  $("#maxv").textContent = F.max >= MAXP ? "Tous les prix" : "≤ " + fcfa(F.max);
  renderGrid();
}
document.addEventListener("change", e => {
  const t = e.target;
  if (t.matches("[data-f]") && t.type === "checkbox") { const k = t.dataset.f; F[k] = t.checked ? [...F[k], t.value] : F[k].filter(v => v !== t.value); renderGrid(); }
  if (t.id === "sort") { F.sort = t.value; renderGrid(); }
  if (t.name === "ship") { CO.ship = t.value; updateCheckout(); }
  if (t.name === "pay") CO.pay = t.value;
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.matches("[data-f=max]")) { F.max = +t.value; $("#maxv").textContent = F.max >= MAXP ? "Tous les prix" : "≤ " + fcfa(F.max); $$("[data-maxp]").forEach(b => b.classList.toggle("on", F.max === +b.dataset.maxp)); renderGrid(); }
  if (t.id === "tq") { F.q = t.value; renderGrid(); }
  if (t.id === "sq") renderSearch();
  if (t.closest(".fld.err")) t.closest(".fld").classList.remove("err");
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeAll();
  if (e.key === "Enter" && e.target.id === "sq") { const q = e.target.value.trim(); if (q) { closeAll(); location.hash = "#shop"; setTimeout(() => { F.q = q; $("#tq").value = q; renderGrid(); }, 400); } }
  if ((e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
});
let lastS = 0;
function onScroll() {
  const y = window.scrollY, b = document.body, hx = $(".hx");
  b.classList.toggle("scrolled", y > 60);
  b.classList.toggle("in-dark", !!hx && y > 60 && y < hx.offsetHeight - 90);
  const h = $("#hdr"), menuOpen = $("#mnav").classList.contains("open");
  if (!menuOpen) h.classList.toggle("hide", y > 500 && y > lastS + 2 ? true : y < lastS - 2 ? false : h.classList.contains("hide"));
  lastS = y;
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("hashchange", route);
const setAnn = () => document.documentElement.style.setProperty("--annh", $(".ann").offsetHeight + "px");
window.addEventListener("resize", setAnn);

$("#waGo").href = wa("Bonjour Bonnemamankasugu, j'aimerais un conseil pour choisir un parfum.");
setAnn(); updateCounts(); renderDrawer(); route();
}
