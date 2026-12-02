/* =========================================================
   Moteur d'animations liées au défilement (« scroll scrub »)
   - [data-scrub="hero|manifesto|hz|oud"] : section épinglée, progression 0 → 1 lissée
   - [data-speed]                         : parallaxe verticale
   - .mq-row                              : bandeau défilant qui accélère avec le scroll
   - [data-count]                         : compteur animé

   Performance (mobile surtout) :
   - chaque image : toutes les LECTURES (positions) d'abord, puis toutes les ÉCRITURES
     → pas de recalcul de mise en page forcé ;
   - une propriété n'est réécrite que si sa valeur change ;
   - sur téléphone : AUCUN scroll scrub, les sections sont statiques (voir globals.css) ;
   - la barre d'adresse mobile qui apparaît / disparaît ne relance pas les calculs.
   ========================================================= */
import { clamp } from "./utils";

const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const r1 = (n: number) => Math.round(n * 10) / 10;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

type El = HTMLElement;
type Smoke = { src: { x: number; y: number }; stop: () => void };
interface Scrub { el: El; name: string; cur: number; last: number; vh: number; top: number; h: number; st: Record<string, El | El[]> }

const q = (r: El, s: string) => r.querySelector(s) as El;
const qa = (r: El, s: string) => [...r.querySelectorAll(s)] as El[];

/** n'écrit une propriété de style que si elle a changé */
const cache = new WeakMap<El, Record<string, string>>();
const touched = new Set<El>();
function set(el: El, prop: string, v: string) {
  let c = cache.get(el);
  if (!c) { cache.set(el, (c = {})); touched.add(el); }
  if (c[prop] === v) return;
  c[prop] = v;
  el.style.setProperty(prop, v);
}

const STATE: Record<string, (el: El) => Record<string, El | El[]>> = {
  hero: el => ({ arch: q(el, ".hx-arch"), img: q(el, ".hx-arch img"), amb: q(el, ".hx-amb"), shade: q(el, ".hx-arch .shade"), t: q(el, ".hx-t"), l1: q(el, ".hx-t .l1"), l2: q(el, ".hx-t .l2"), badge: q(el, ".hx-badge"), c: q(el, ".hx-c"), card: q(el, ".hx-card"), cue: q(el, ".hx-cue") }),
  manifesto: el => ({ words: qa(el, ".wd"), pic: q(el, ".mf-pic svg"), disc: q(el, ".mf-pic .disc") }),
  hz: el => ({ track: q(el, ".hz-track"), bar: q(el, ".hz-bar i"), pars: qa(el, ".par") }),
  oud: el => ({ arch: q(el, ".arch"), img: q(el, ".arch img"), disc: q(el, ".disc"), seal: q(el, ".seal"), tx: q(el, ".ox-tx"), line: q(el, ".opyr .line i"), notes: qa(el, ".opyr>div") }),
};

/** même requête que le bloc « MOBILE : PAS DE SCROLL SCRUB » de globals.css */
export const MOBILE_QUERY = "(max-width: 860px), (pointer: coarse)";

/** efface tout ce que le moteur a écrit (utile quand on passe d'ordinateur à mobile) */
function resetStyles(root: El) {
  touched.forEach(el => { const c = cache.get(el); if (c) Object.keys(c).forEach(k => el.style.removeProperty(k)); cache.delete(el); });
  touched.clear();
  root.querySelectorAll<El>("[data-scrub]").forEach(el => el.style.removeProperty("height"));
  root.querySelectorAll(".hx-c.live, .opyr>div.on").forEach(el => el.classList.remove("live", "on"));
}

/** Ordinateur : scroll scrub complet. Mobile : page qui défile normalement, sans animation liée au scroll. */
export function initScrollFX(root: El): () => void {
  const mql = matchMedia(MOBILE_QUERY);
  let stop = mql.matches ? initMobile(root) : initDesktop(root);
  const onChange = () => { stop(); resetStyles(root); stop = mql.matches ? initMobile(root) : initDesktop(root); };
  mql.addEventListener("change", onChange);
  return () => { mql.removeEventListener("change", onChange); stop(); resetStyles(root); };
}

/* mobile : seulement les compteurs (une fois, à l'apparition). Les sections sont statiques en CSS,
   le bandeau défile en animation CSS : rien n'est calculé pendant le défilement. */
function initMobile(root: El): () => void {
  const cio = counters(root, matchMedia("(prefers-reduced-motion: reduce)").matches);
  return () => cio.disconnect();
}

function counters(root: El, RM: boolean) {
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const b = e.target as El, to = +b.dataset.count!, suf = b.dataset.suf ?? "", t0 = performance.now(), d = RM ? 1 : 1600;
    const step = (t: number) => { const k = ease(clamp((t - t0) / d)); b.textContent = Math.round(to * k) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  root.querySelectorAll("[data-count]").forEach(b => cio.observe(b));
  return cio;
}

function initDesktop(root: El): () => void {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let smoke: Smoke | null = null;
  let vw = innerWidth, vhWin = innerHeight;
  /* mesures mises à jour seulement au redimensionnement */
  let hzMax = 0, hzPanels: { el: El; center: number }[] = [];

  const FX: Record<string, (s: Scrub, p: number) => void> = {
    hero(s, p) {
      const st = s.st as Record<string, El>;
      const vh = s.vh, mob = vw < 860;
      const a = eio(seg(p, 0, 0.52)), b = eio(seg(p, 0.5, 0.8));
      const W1 = mob ? vw : Math.min(vw, vh * 0.74), H1 = vh;
      const W0 = mob ? Math.min(vw * 0.62, 300) : Math.min(vw * 0.26, 360), H0 = W0 * 1.32;
      const W = lerp(W0, W1, a), H = lerp(H0, H1, a);
      const Y = lerp((vh - H0) / 2 + vh * 0.06, 0, a);
      const shift = mob ? 0 : ((vw - W1) / 2) * 0.86 * b;
      const l = r1((W1 - W) / 2), r = r1(W / 2), rb = r1(lerp(6, 0, a));
      set(st.arch, "width", W1 + "px");
      set(st.arch, "transform", `translate3d(${r1((vw - W1) / 2 + shift)}px,0,0)`);
      set(st.arch, "clip-path", `inset(${r1(Y)}px ${l}px ${r1(H1 - Y - H)}px ${l}px round ${r}px ${r}px ${rb}px ${rb}px)`);
      set(st.img, "transform", `scale(${r3(lerp(1.28, 1.02, a))})`);
      if (!mob) set(st.amb, "opacity", (0.15 + a * 0.5).toFixed(2));
      set(st.shade, "opacity", (mob ? b * 0.85 : b * 0.35).toFixed(2));
      set(st.l1, "transform", `translate3d(0,${r1(-a * vh * 0.32)}px,0)`);
      set(st.l2, "transform", `translate3d(0,${r1(a * vh * 0.32)}px,0)`);
      set(st.t, "opacity", (1 - seg(p, 0.18, 0.42)).toFixed(2));
      const bo = 1 - seg(p, 0.35, 0.55);
      set(st.badge, "opacity", bo.toFixed(2));
      if (bo > 0) set(st.badge, "transform", `translate3d(${r1(lerp(-W0 * 0.62, -W1 * 0.5, a) + shift)}px,${r1(lerp(Y - vh / 2 + 40, -vh * 0.3, a))}px,0) rotate(${r1(p * 420)}deg)`);
      set(st.c, "opacity", b.toFixed(2));
      set(st.c, "transform", `translate3d(0,${r1((1 - b) * 50)}px,0)`);
      st.c.classList.toggle("live", b > 0.5);
      const c2 = ease(seg(p, 0.7, 0.92));
      set(st.card, "opacity", c2.toFixed(2));
      set(st.card, "transform", `translate3d(0,${r1((1 - c2) * 40)}px,0)`);
      set(st.card, "pointer-events", c2 > 0.5 ? "auto" : "none");
      set(st.cue, "opacity", (1 - seg(p, 0, 0.08)).toFixed(2));
      if (smoke) smoke.src = { x: vw / 2 + shift, y: Y + H * 0.62 };
    },
    manifesto(s, p) {
      const words = s.st.words as El[], st = s.st as Record<string, El>;
      const n = words.length, k = seg(p, 0.05, 0.85);
      /* une seule variable CSS par mot, arrondie : très peu d'écritures par image */
      words.forEach((w, i) => set(w, "--v", (Math.round(clamp(k * n - i) * 10) / 10).toString()));
      set(st.pic, "transform", `rotate(${r1(p * 160)}deg)`);
      set(st.disc, "transform", `scale(${r3(lerp(0.7, 1, ease(seg(p, 0, 0.4))))})`);
    },
    hz(s, p) {
      const st = s.st as Record<string, El>;
      const x = -hzMax * eio(clamp(p * 1.04 - 0.02));
      set(st.track, "transform", `translate3d(${r1(x)}px,0,0)`);
      set(st.bar, "transform", `scaleX(${r3(p)})`);
      /* parallaxe interne calculée à partir des positions mesurées : aucune lecture de mise en page */
      hzPanels.forEach(o => set(o.el, "transform", `translate3d(${r1((o.center + x - vw / 2) * -0.12)}px,0,0) scale(1.18)`));
    },
    oud(s, p) {
      const st = s.st as Record<string, El>;
      const a = ease(seg(p, 0.08, 0.45)), d = ease(seg(p, 0.25, 0.55));
      set(st.arch, "clip-path", `inset(${r1((1 - a) * 100)}% 0 0 0 round 999px 999px 10px 10px)`);
      set(st.img, "transform", `scale(${r3(lerp(1.3, 1, a))})`);
      set(st.disc, "transform", `translate3d(0,${r1((1 - d) * 120)}px,0) scale(${r3(lerp(0.6, 1, d))})`);
      set(st.disc, "opacity", d.toFixed(2));
      set(st.seal, "transform", `rotate(${r1(p * 540)}deg)`);
      const t = ease(seg(p, 0.12, 0.4));
      set(st.tx, "opacity", t.toFixed(2));
      set(st.tx, "transform", `translate3d(0,${r1((1 - t) * 40)}px,0)`);
      set(st.line, "transform", `scaleY(${r3(seg(p, 0.4, 0.8))})`);
      (s.st.notes as El[]).forEach((n, i) => n.classList.toggle("on", p > 0.45 + i * 0.12));
    },
  };

  const scrubs: Scrub[] = ([...root.querySelectorAll("[data-scrub]")] as El[]).map(el => ({ el, name: el.dataset.scrub!, cur: -1, last: -1, vh: innerHeight, top: 0, h: 0, st: STATE[el.dataset.scrub!](el) }));
  const pars = ([...root.querySelectorAll("[data-speed]")] as El[]).map(el => ({ el, s: +el.dataset.speed!, top: 0, h: 0 }));
  const mq = ([...root.querySelectorAll(".mq-row")] as El[]).map(el => ({ el: el.firstElementChild as El, dir: +el.dataset.dir!, w: 1 }));

  /* mesures : positions absolues dans la page, recalculées seulement si la mise en page change */
  const measure = () => {
    vw = innerWidth; vhWin = innerHeight;
    scrubs.forEach(o => {
      o.vh = (o.el.querySelector(".stk") as El | null)?.offsetHeight || innerHeight;
      if (o.name === "hz") {
        const tr = q(o.el, ".hz-track");
        hzMax = tr.scrollWidth - vw;
        o.el.style.height = hzMax + innerHeight + "px";
        hzPanels = (o.st.pars as El[]).map(el => { const a = el.parentElement!; return { el, center: a.offsetLeft + a.offsetWidth / 2 }; }); // positions relatives à la zone épinglée
      }
    });
    scrubs.forEach(o => { const r = o.el.getBoundingClientRect(); o.top = r.top + scrollY; o.h = r.height; o.last = -1; });
    pars.forEach(o => { const r = o.el.parentElement!.getBoundingClientRect(); o.top = r.top + scrollY; o.h = r.height; });
    mq.forEach(m => (m.w = m.el.scrollWidth / 3 || 1));
  };
  measure();
  let lastW = innerWidth, lastH = innerHeight;
  const onResize = () => {
    /* sur mobile, la barre d'adresse change seulement la hauteur de quelques dizaines de pixels : on l'ignore */
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 160) return;
    lastW = innerWidth; lastH = innerHeight;
    measure();
  };
  const imgs = [...root.querySelectorAll("img")].filter(i => !i.complete);
  imgs.forEach(i => i.addEventListener("load", measure, { once: true }));
  addEventListener("resize", onResize);
  /* les polices et les sections qui apparaissent peuvent décaler la page : on remesure une fois prêtes */
  document.fonts?.ready.then(measure);
  const ro = new ResizeObserver(() => measure());
  ro.observe(root);

  const cv = root.querySelector(".hx .smoke") as HTMLCanvasElement | null;
  if (cv && !RM) smoke = makeSmoke(cv, false);

  /* compteurs */
  const cio = counters(root, RM);

  const SMOOTH = 0.12;
  let raf = 0, lastY = scrollY, mqT = 0;
  const tick = () => {
    const y = scrollY, vh = vhWin; // une seule lecture : la position de défilement
    for (const o of scrubs) {
      const top = o.top - y;
      if ((top + o.h < -100 || top > vh + 100) && o.cur >= 0) continue;
      const span = o.h - vh;
      const target = clamp(o.el.hasAttribute("data-enter") ? (vh - top) / o.h : span > 40 ? -top / span : (vh * 0.9 - top) / (vh * 0.7));
      o.cur = o.cur < 0 || RM ? target : o.cur + (target - o.cur) * SMOOTH;
      if (Math.abs(target - o.cur) < 0.0005) o.cur = target;
      if (o.cur !== o.last) { o.last = o.cur; FX[o.name](o, o.cur); }
    }
    if (!RM) {
      for (const o of pars) {
        const top = o.top - y;
        if (top + o.h < 0 || top > vh) continue;
        set(o.el, "transform", `translate3d(0,${r1((top + o.h / 2 - vh / 2) * o.s)}px,0) scale(1.15)`);
      }
      mqT += 0.6 + Math.min(Math.abs(y - lastY), 60) * 0.5;
      for (const m of mq) set(m.el, "transform", `translate3d(${r1(-((((mqT * m.dir) % m.w) + m.w) % m.w))}px,0,0)`);
    }
    lastY = y;
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
    imgs.forEach(i => i.removeEventListener("load", measure));
    ro.disconnect();
    cio.disconnect();
    smoke?.stop();
  };
}

/* fumée d'encens : une seule « bouffée » pré-dessinée, réutilisée (drawImage) au lieu d'un dégradé par particule */
function makeSmoke(cv: HTMLCanvasElement, mob: boolean): Smoke {
  const ctx = cv.getContext("2d")!;
  const puff = document.createElement("canvas");
  puff.width = puff.height = 64;
  const pc = puff.getContext("2d")!, g = pc.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(235,222,205,1)");
  g.addColorStop(1, "rgba(235,222,205,0)");
  pc.fillStyle = g;
  pc.fillRect(0, 0, 64, 64);

  type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; w: number };
  const P: P[] = [];
  const fx: Smoke = { src: { x: innerWidth / 2, y: innerHeight * 0.7 }, stop: () => {} };
  const dpr = mob ? 1 : Math.min(devicePixelRatio || 1, 1.5);
  const MAX = mob ? 20 : 46;
  let on = true, raf = 0, skip = false;
  const size = () => { cv.width = cv.offsetWidth * dpr; cv.height = cv.offsetHeight * dpr; };
  size();
  addEventListener("resize", size);
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
  io.observe(cv.closest(".hx")!);
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!on) return;
    if (mob && (skip = !skip)) return; // sur téléphone : 30 images/s suffisent pour une fumée lente
    const k = mob ? 2 : 1; // pas de temps doublé quand on saute une image
    if (P.length < MAX && Math.random() < 0.45 * k)
      P.push({ x: fx.src.x + (Math.random() - 0.5) * 20, y: fx.src.y, vx: (Math.random() - 0.5) * 0.35, vy: -(0.5 + Math.random() * 0.7), r: 10 + Math.random() * 14, life: 0, max: 260 + Math.random() * 200, w: Math.random() * 6.28 });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = "lighter";
    for (let i = P.length - 1; i >= 0; i--) {
      const s = P[i];
      s.life += k; s.w += 0.02 * k; s.x += (s.vx + Math.sin(s.w) * 0.45) * k; s.y += s.vy * k; s.r += 0.32 * k;
      if (s.life > s.max) { P.splice(i, 1); continue; }
      const t = s.life / s.max;
      ctx.globalAlpha = 0.075 * (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85);
      ctx.drawImage(puff, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }
    ctx.globalAlpha = 1;
  };
  loop();
  fx.stop = () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); };
  return fx;
}
