/* =========================================================
   Moteur d'animations liées au défilement (« scroll scrub »)
   - [data-scrub="hero|manifesto|hz|oud"] : section épinglée, progression 0 → 1 lissée
   - [data-speed]                         : parallaxe verticale
   - .mq-row                              : bandeau défilant qui accélère avec le scroll
   - [data-count]                         : compteur animé
   ========================================================= */
import { clamp } from "./utils";

const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const eio = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type El = HTMLElement;
type Smoke = { src: { x: number; y: number }; stop: () => void };
interface Scrub { el: El; name: string; cur: number; last: number; vh: number; st: Record<string, El | El[]> }

const q = (r: El, s: string) => r.querySelector(s) as El;
const qa = (r: El, s: string) => [...r.querySelectorAll(s)] as El[];

const STATE: Record<string, (el: El) => Record<string, El | El[]>> = {
  hero: el => ({ arch: q(el, ".hx-arch"), img: q(el, ".hx-arch img"), amb: q(el, ".hx-amb"), shade: q(el, ".hx-arch .shade"), t: q(el, ".hx-t"), l1: q(el, ".hx-t .l1"), l2: q(el, ".hx-t .l2"), badge: q(el, ".hx-badge"), c: q(el, ".hx-c"), card: q(el, ".hx-card"), cue: q(el, ".hx-cue") }),
  manifesto: el => ({ words: qa(el, ".wd"), pic: q(el, ".mf-pic svg"), disc: q(el, ".mf-pic .disc") }),
  hz: el => ({ track: q(el, ".hz-track"), bar: q(el, ".hz-bar i"), pars: qa(el, ".par") }),
  oud: el => ({ arch: q(el, ".arch"), img: q(el, ".arch img"), disc: q(el, ".disc"), seal: q(el, ".seal"), tx: q(el, ".ox-tx"), line: q(el, ".opyr .line i"), notes: qa(el, ".opyr>div") }),
};

export function initScrollFX(root: El): () => void {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let smoke: Smoke | null = null;

  const FX: Record<string, (s: Scrub, p: number) => void> = {
    hero(s, p) {
      const st = s.st as Record<string, El>;
      const vw = innerWidth, vh = s.vh, mob = vw < 860;
      const a = eio(seg(p, 0, 0.52)), b = eio(seg(p, 0.5, 0.8));
      const W1 = mob ? vw : Math.min(vw, vh * 0.74), H1 = vh;
      const W0 = mob ? Math.min(vw * 0.62, 300) : Math.min(vw * 0.26, 360), H0 = W0 * 1.32;
      const W = lerp(W0, W1, a), H = lerp(H0, H1, a);
      const Y = lerp((vh - H0) / 2 + vh * 0.06, 0, a);
      const shift = mob ? 0 : ((vw - W1) / 2) * 0.86 * b;
      const l = (W1 - W) / 2, r = W / 2, rb = lerp(6, 0, a);
      st.arch.style.width = W1 + "px";
      st.arch.style.transform = `translate3d(${(vw - W1) / 2 + shift}px,0,0)`;
      st.arch.style.clipPath = `inset(${Y}px ${l}px ${H1 - Y - H}px ${l}px round ${r}px ${r}px ${rb}px ${rb}px)`;
      st.img.style.transform = `scale(${lerp(1.28, 1.02, a)})`;
      st.amb.style.opacity = (0.15 + a * 0.5).toFixed(3);
      st.shade.style.opacity = (mob ? b * 0.85 : b * 0.35).toFixed(3);
      st.l1.style.transform = `translate3d(0,${-a * vh * 0.32}px,0)`;
      st.l2.style.transform = `translate3d(0,${a * vh * 0.32}px,0)`;
      st.t.style.opacity = (1 - seg(p, 0.18, 0.42)).toFixed(3);
      st.badge.style.transform = `translate3d(${lerp(-W0 * 0.62, -W1 * 0.5, a) + shift}px,${lerp(Y - vh / 2 + 40, -vh * 0.3, a)}px,0) rotate(${p * 420}deg)`;
      st.badge.style.opacity = (1 - seg(p, 0.35, 0.55)).toFixed(3);
      st.c.style.opacity = b.toFixed(3);
      st.c.style.transform = `translate3d(0,${(1 - b) * 50}px,0)`;
      st.c.classList.toggle("live", b > 0.5);
      const c2 = ease(seg(p, 0.7, 0.92));
      st.card.style.opacity = c2.toFixed(3);
      st.card.style.transform = `translate3d(0,${(1 - c2) * 40}px,0)`;
      st.card.style.pointerEvents = c2 > 0.5 ? "auto" : "none";
      st.cue.style.opacity = (1 - seg(p, 0, 0.08)).toFixed(3);
      if (smoke) smoke.src = { x: vw / 2 + shift, y: Y + H * 0.62 };
    },
    manifesto(s, p) {
      const words = s.st.words as El[], st = s.st as Record<string, El>;
      const n = words.length, k = seg(p, 0.05, 0.85);
      words.forEach((w, i) => {
        const v = clamp(k * n - i);
        if (w.dataset.v !== String(v)) { w.dataset.v = String(v); w.style.opacity = (0.14 + 0.86 * v).toFixed(3); }
      });
      st.pic.style.transform = `rotate(${p * 160}deg)`;
      st.disc.style.transform = `scale(${lerp(0.7, 1, ease(seg(p, 0, 0.4)))})`;
    },
    hz(s, p) {
      const st = s.st as Record<string, El>;
      const max = st.track.scrollWidth - innerWidth;
      st.track.style.transform = `translate3d(${-max * eio(clamp(p * 1.04 - 0.02))}px,0,0)`;
      st.bar.style.transform = `scaleX(${p})`;
      const vw = innerWidth;
      (s.st.pars as El[]).forEach(o => {
        const r = o.parentElement!.getBoundingClientRect();
        o.style.transform = `translate3d(${(r.left + r.width / 2 - vw / 2) * -0.12}px,0,0) scale(1.18)`;
      });
    },
    oud(s, p) {
      const st = s.st as Record<string, El>;
      const a = ease(seg(p, 0.08, 0.45)), d = ease(seg(p, 0.25, 0.55));
      st.arch.style.clipPath = `inset(${(1 - a) * 100}% 0 0 0 round 999px 999px 10px 10px)`;
      st.img.style.transform = `scale(${lerp(1.3, 1, a)})`;
      st.disc.style.transform = `translate3d(0,${(1 - d) * 120}px,0) scale(${lerp(0.6, 1, d)})`;
      st.disc.style.opacity = d.toFixed(3);
      st.seal.style.transform = `rotate(${p * 540}deg)`;
      const t = ease(seg(p, 0.12, 0.4));
      st.tx.style.opacity = t.toFixed(3);
      st.tx.style.transform = `translate3d(0,${(1 - t) * 40}px,0)`;
      st.line.style.transform = `scaleY(${seg(p, 0.4, 0.8)})`;
      (s.st.notes as El[]).forEach((n, i) => n.classList.toggle("on", p > 0.45 + i * 0.12));
    },
  };

  const scrubs: Scrub[] = ([...root.querySelectorAll("[data-scrub]")] as El[]).map(el => ({ el, name: el.dataset.scrub!, cur: -1, last: -1, vh: innerHeight, st: STATE[el.dataset.scrub!](el) }));
  const pars = ([...root.querySelectorAll("[data-speed]")] as El[]).map(el => ({ el, s: +el.dataset.speed! }));
  const mq = ([...root.querySelectorAll(".mq-row")] as El[]).map(el => ({ el: el.firstElementChild as El, dir: +el.dataset.dir! }));

  const size = () => scrubs.forEach(o => {
    o.vh = (o.el.querySelector(".stk") as El | null)?.offsetHeight || innerHeight;
    if (o.name === "hz") { const tr = q(o.el, ".hz-track"); o.el.style.height = tr.scrollWidth - innerWidth + innerHeight + "px"; }
    o.last = -1;
  });
  size();
  const imgs = [...root.querySelectorAll("img")].filter(i => !i.complete);
  imgs.forEach(i => i.addEventListener("load", size, { once: true }));
  addEventListener("resize", size);

  const cv = root.querySelector(".hx .smoke") as HTMLCanvasElement | null;
  if (cv && !RM) smoke = makeSmoke(cv);

  /* compteurs */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const b = e.target as El, to = +b.dataset.count!, suf = b.dataset.suf ?? "", t0 = performance.now(), d = RM ? 1 : 1600;
    const step = (t: number) => { const k = ease(clamp((t - t0) / d)); b.textContent = Math.round(to * k) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  root.querySelectorAll("[data-count]").forEach(b => cio.observe(b));

  let raf = 0, lastY = scrollY, mqT = 0;
  const tick = () => {
    const vh = innerHeight, y = scrollY;
    for (const o of scrubs) {
      const r = o.el.getBoundingClientRect();
      if ((r.bottom < -100 || r.top > vh + 100) && o.cur >= 0) continue;
      const span = r.height - vh;
      const target = clamp(o.el.hasAttribute("data-enter") ? (vh - r.top) / r.height : span > 40 ? -r.top / span : (vh * 0.9 - r.top) / (vh * 0.7));
      o.cur = o.cur < 0 || RM ? target : o.cur + (target - o.cur) * 0.12;
      if (Math.abs(target - o.cur) < 0.0004) o.cur = target;
      if (o.cur !== o.last) { o.last = o.cur; FX[o.name](o, o.cur); }
    }
    if (!RM) {
      for (const o of pars) {
        const r = o.el.parentElement!.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        o.el.style.transform = `translate3d(0,${(r.top + r.height / 2 - vh / 2) * o.s}px,0) scale(1.15)`;
      }
      mqT += 0.6 + Math.min(Math.abs(y - lastY), 60) * 0.5;
      for (const m of mq) {
        const w = m.el.scrollWidth / 3 || 1;
        m.el.style.transform = `translate3d(${-((((mqT * m.dir) % w) + w) % w)}px,0,0)`;
      }
    }
    lastY = y;
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener("resize", size);
    imgs.forEach(i => i.removeEventListener("load", size));
    cio.disconnect();
    smoke?.stop();
  };
}

/* fumée d'encens (canvas léger, en pause hors écran) */
function makeSmoke(cv: HTMLCanvasElement): Smoke {
  const ctx = cv.getContext("2d")!;
  type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; w: number };
  const P: P[] = [];
  const fx: Smoke = { src: { x: innerWidth / 2, y: innerHeight * 0.7 }, stop: () => {} };
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  let on = true, raf = 0;
  const size = () => { cv.width = cv.offsetWidth * dpr; cv.height = cv.offsetHeight * dpr; };
  size();
  addEventListener("resize", size);
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; });
  io.observe(cv.closest(".hx")!);
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!on) return;
    if (P.length < 46 && Math.random() < 0.45)
      P.push({ x: fx.src.x + (Math.random() - 0.5) * 20, y: fx.src.y, vx: (Math.random() - 0.5) * 0.35, vy: -(0.5 + Math.random() * 0.7), r: 10 + Math.random() * 14, life: 0, max: 260 + Math.random() * 200, w: Math.random() * 6.28 });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = "lighter";
    for (let i = P.length - 1; i >= 0; i--) {
      const s = P[i];
      s.life++; s.w += 0.02; s.x += s.vx + Math.sin(s.w) * 0.45; s.y += s.vy; s.r += 0.32;
      if (s.life > s.max) { P.splice(i, 1); continue; }
      const k = s.life / s.max, a = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      g.addColorStop(0, `rgba(235,222,205,${0.075 * a})`);
      g.addColorStop(1, "rgba(235,222,205,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
    }
  };
  loop();
  fx.stop = () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); };
  return fx;
}
