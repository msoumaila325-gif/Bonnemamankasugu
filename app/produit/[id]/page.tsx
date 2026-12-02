import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductView from "@/components/ProductView";
import { PRODUCTS, byId } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return PRODUCTS.map(p => ({ id: p.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = byId((await params).id);
  return p ? { title: p.n, description: p.d } : {};
}

export default async function Page({ params }: Props) {
  const p = byId((await params).id);
  if (!p) notFound();
  return <ProductView key={p.id} p={p} />;
}
