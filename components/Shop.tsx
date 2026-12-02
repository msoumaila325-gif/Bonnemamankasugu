"use client";
/* Boutique : filtres (catégorie, prix, famille, marque), recherche, tri et grille produits */
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BRANDS, FAMILIES, FILTER_CATS, PRODUCTS } from "@/lib/data";
import type { Product } from "@/lib/types";
import { fcfa, norm } from "@/lib/utils";
import { Icon } from "./Icon";
import { ProductCard } from "./ProductCard";

const MAXP = Math.ceil(Math.max(...PRODUCTS.map(p => p.p * (p.sizes ? 1.65 : 1))) / 5000) * 5000;
type Sort = "pop" | "asc" | "desc" | "new" | "rate";
interface F { q: string; cats: string[]; fams: string[]; brands: string[]; max: number; sort: Sort }
const newF = (q = ""): F => ({ q, cats: [], fams: [], brands: [], max: MAXP, sort: "pop" });
const SORTS: [Sort, string][] = [["pop", "Popularité"], ["new", "Nouveautés"], ["asc", "Prix croissant"], ["desc", "Prix décroissant"], ["rate", "Mieux notés"]];
const sorters: Record<Sort, (a: Product, b: Product) => number> = {
  pop: (a, b) => b.pop - a.pop, asc: (a, b) => a.p - b.p, desc: (a, b) => b.p - a.p,
  new: (a, b) => Number(b.isNew) - Number(a.isNew) || b.pop - a.pop, rate: (a, b) => b.r - a.r,
};

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={`fgroup ${open ? "" : "closed"}`}>
      <button type="button" onClick={() => setOpen(!open)}>{title}<Icon name="down" /></button>
      <div className="opts">{children}</div>
    </div>
  );
}

export default function Shop({ base, showCats }: { base: Product[]; showCats: boolean }) {
  const params = useSearchParams();
  const [f, setF] = useState<F>(() => newF(params.get("q") ?? ""));
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => { const q = params.get("q"); if (q) setF(x => ({ ...x, q })); }, [params]);

  const count = (fn: (p: Product) => boolean) => base.filter(fn).length;
  const toggle = (k: "cats" | "fams" | "brands", v: string) => setF(x => ({ ...x, [k]: x[k].includes(v) ? x[k].filter(y => y !== v) : [...x[k], v] }));

  const list = useMemo(() => {
    const s = norm(f.q.trim());
    return base.filter(p =>
      (!f.cats.length || f.cats.includes(p.cat)) &&
      (!f.fams.length || p.fam.some(x => f.fams.includes(x))) &&
      (!f.brands.length || f.brands.includes(p.b)) &&
      p.p <= f.max &&
      (!s || norm([p.n, p.b, p.type, p.cat, ...p.fam, ...p.top, ...p.heart, ...p.base].join(" ")).includes(s))
    ).sort(sorters[f.sort]);
  }, [base, f]);

  const tags: [string, () => void][] = [
    ...f.cats.map(v => [FILTER_CATS.find(c => c.id === v)!.n, () => toggle("cats", v)] as [string, () => void]),
    ...f.fams.map(v => [v, () => toggle("fams", v)] as [string, () => void]),
    ...f.brands.map(v => [v, () => toggle("brands", v)] as [string, () => void]),
    ...(f.max < MAXP ? [["≤ " + fcfa(f.max), () => setF(x => ({ ...x, max: MAXP }))] as [string, () => void]] : []),
    ...(f.q ? [["« " + f.q + " »", () => setF(x => ({ ...x, q: "" }))] as [string, () => void]] : []),
  ];
  const reset = () => setF(x => ({ ...newF(), sort: x.sort }));
  const chk = (k: "cats" | "fams" | "brands", v: string, label: string, n: number) => (
    <label key={v} className="chk"><input type="checkbox" checked={f[k].includes(v)} onChange={() => toggle(k, v)} />{label}<em>{n}</em></label>
  );

  return (
    <div className="shop">
      <aside className={`filters ${mobileOpen ? "open" : ""}`} id="filters" aria-label="Filtres">
        <div className="fclose"><b className="h3">Filtres</b><button className="iconbtn" aria-label="Fermer les filtres" onClick={() => setMobileOpen(false)}><Icon name="x" /></button></div>
        {showCats && <Group title="Catégorie">{FILTER_CATS.filter(c => count(p => p.cat === c.id)).map(c => chk("cats", c.id, c.n, count(p => p.cat === c.id)))}</Group>}
        <Group title="Prix">
          <div className="range">
            <input type="range" min={0} max={MAXP} step={1000} value={f.max} aria-label="Prix maximum" onChange={e => setF(x => ({ ...x, max: +e.target.value }))} />
            <div className="vals"><span>0 FCFA</span><b>{f.max >= MAXP ? "Tous les prix" : "≤ " + fcfa(f.max)}</b></div>
          </div>
          <div className="chips" style={{ marginTop: 12 }}>
            {([[10000, "< 10 000"], [30000, "< 30 000"], [50000, "< 50 000"]] as [number, string][]).map(([v, l]) => (
              <button key={v} type="button" className={`chip ${f.max === v ? "on" : ""}`} onClick={() => setF(x => ({ ...x, max: x.max === v ? MAXP : v }))}>{l}</button>
            ))}
          </div>
        </Group>
        <Group title="Famille olfactive">{FAMILIES.filter(x => count(p => p.fam.includes(x))).map(x => chk("fams", x, x, count(p => p.fam.includes(x))))}</Group>
        <Group title="Marque">{BRANDS.filter(b => count(p => p.b === b)).map(b => chk("brands", b, b, count(p => p.b === b)))}</Group>
        <button className="btn ghost block sm" style={{ marginTop: 18 }} onClick={reset}>Effacer les filtres</button>
        <button className="btn block fapply" onClick={() => setMobileOpen(false)}>Voir les produits</button>
      </aside>
      <div className={`fveil ${mobileOpen ? "open" : ""}`} onClick={() => setMobileOpen(false)} />
      <div>
        <div className="toolbar">
          <button className="btn ghost sm fbtn" onClick={() => setMobileOpen(true)}><Icon name="sliders" />Filtres</button>
          <div className="tsearch"><Icon name="search" /><label className="sr" htmlFor="tq">Rechercher dans la boutique</label><input id="tq" type="search" placeholder="Rechercher un produit, une note…" value={f.q} onChange={e => setF(x => ({ ...x, q: e.target.value }))} /></div>
          <div className="sel"><label className="sr" htmlFor="sort">Trier</label>
            <select id="sort" value={f.sort} onChange={e => setF(x => ({ ...x, sort: e.target.value as Sort }))}>
              {SORTS.map(([v, l]) => <option key={v} value={v}>Trier : {l}</option>)}
            </select><Icon name="down" />
          </div>
          <span className="count">{list.length} produit{list.length > 1 ? "s" : ""}</span>
        </div>
        <div className="active-f">{tags.map(([l, rm]) => <button key={l} onClick={rm}>{l}<Icon name="x" /></button>)}</div>
        <div className="grid">
          {list.length ? list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />) : (
            <div className="empty"><p className="h3">Aucun produit trouvé</p><p>Essayez d&apos;autres filtres ou un autre mot.</p><button className="btn ghost sm" style={{ marginTop: 18 }} onClick={reset}>Effacer les filtres</button></div>
          )}
        </div>
      </div>
    </div>
  );
}
