import { DELIVERY, FREE_SHIPPING_FROM, WHATSAPP, byId } from "./data";
import type { CartLine, Order, Product, ShipMode } from "./types";

export const fcfa = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/[  ,]/g, " ") + " FCFA";
export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* tailles de flacon */
export const SIZES = [{ ml: 30, f: 0.62 }, { ml: 50, f: 1 }, { ml: 100, f: 1.65 }];
export const priceOf = (p: Product, size: number | null) => {
  if (!p.sizes || !size) return p.p;
  const s = SIZES.find(x => x.ml === size) ?? SIZES[1];
  return Math.round((p.p * s.f) / 500) * 500;
};
export const oldOf = (p: Product, size: number | null) => (p.old ? Math.round((p.old * (priceOf(p, size) / p.p)) / 500) * 500 : 0);
export const defSize = (p: Product) => (p.sizes ? 50 : null);
export const sizeLabel = (p: Product, size: number | null) => (p.sizes ? `${size} ml` : p.vol);

export const shippingFor = (mode: ShipMode, sub: number) => {
  if (mode === "retrait") return 0;
  if (mode === "standard" && sub >= FREE_SHIPPING_FROM) return 0;
  return DELIVERY[mode].p;
};

export const wa = (msg: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

/** Message WhatsApp prêt à envoyer : panier en cours, ou commande validée */
export function waOrder(items: CartLine[], order?: Order) {
  const lines = items.map(l => {
    const p = byId(l.id)!;
    return `• ${l.q} × ${p.n} (${sizeLabel(p, l.size)}) : ${fcfa(priceOf(p, l.size) * l.q)}`;
  });
  if (order)
    return wa(`Bonjour Bonnemamankasugu, voici ma commande ${order.no} :\n${lines.join("\n")}\n\nTotal : ${fcfa(order.total)}\nNom : ${order.name}\nTéléphone : ${order.tel}\nAdresse : ${order.addr} (${order.rep})`);
  const sub = items.reduce((a, l) => a + priceOf(byId(l.id)!, l.size) * l.q, 0);
  return wa(`Bonjour Bonnemamankasugu, je souhaite commander :\n${lines.join("\n")}\n\nSous-total : ${fcfa(sub)}\n\nNom :\nQuartier / adresse de livraison :\nPaiement (Orange Money, Moov Money ou à la livraison) :`);
}

export const store = {
  get<T>(k: string, d: T): T {
    try {
      const v = localStorage.getItem(k);
      return v ? (JSON.parse(v) as T) : d;
    } catch {
      return d;
    }
  },
  set(k: string, v: unknown) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};
