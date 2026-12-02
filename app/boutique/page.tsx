import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import Shop from "@/components/Shop";
import { CAT_LINKS, PRODUCTS } from "@/lib/data";

export const metadata: Metadata = { title: "La Boutique" };

export default function Page() {
  return (
    <>
      <section className="phead"><div className="w">
        <nav className="crumbs" aria-label="Fil d'Ariane"><Link href="/">Accueil</Link><span>/</span><span>Boutique</span></nav>
        <div className="shead" style={{ marginBottom: 0 }}>
          <div><h1 className="h1 rv">La Boutique</h1><p className="lead rv d1" style={{ marginTop: 16 }}>Thiouraye, wusulan, oud, musc, encens, parfums et coffrets : toute notre sélection, choisie avec soin.</p></div>
          <div className="chips rv d2">{CAT_LINKS.slice(0, 7).map(([s, l]) => <Link key={s} className="chip" style={{ display: "inline-flex", alignItems: "center" }} href={`/categorie/${s}`}>{l}</Link>)}</div>
        </div>
      </div></section>
      <section><div className="w"><Suspense><Shop base={PRODUCTS} showCats /></Suspense></div></section>
    </>
  );
}
