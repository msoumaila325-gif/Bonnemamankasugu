import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Media } from "@/components/Media";
import Shop from "@/components/Shop";
import { CAT_LINKS, CATEGORY_PAGES, PRODUCTS } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(CATEGORY_PAGES).map(slug => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = CATEGORY_PAGES[(await params).slug];
  return c ? { title: c.t, description: c.s } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const c = CATEGORY_PAGES[slug];
  if (!c) notFound();
  const base = PRODUCTS.filter(c.f);
  return (
    <>
      <section className="chero">
        <div className="bg"><Media src={c.img} alt={c.t} eager sizes="100vw" /></div>
        <div className="w">
          <nav className="crumbs" aria-label="Fil d'Ariane"><Link href="/">Accueil</Link><span>/</span><Link href="/boutique">Boutique</Link><span>/</span><span>{c.t}</span></nav>
          <h1 className="h1 h-in">{c.t}</h1><p className="lead h-in d1">{c.s}</p>
        </div>
      </section>
      <section className="sec-sm" style={{ paddingBottom: 28 }}><div className="w"><div className="chips">
        {CAT_LINKS.map(([s, l]) => <Link key={s} className={`chip ${s === slug ? "on" : ""}`} style={{ display: "inline-flex", alignItems: "center" }} href={`/categorie/${s}`}>{l}</Link>)}
      </div></div></section>
      <section><div className="w"><Suspense><Shop key={slug} base={base} showCats={false} /></Suspense></div></section>
    </>
  );
}
