"use client";
/* État global : panier, favoris, panneaux (panier, recherche, menu, WhatsApp) et notifications. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { byId } from "./data";
import type { CartLine } from "./types";
import { defSize, priceOf, store } from "./utils";

type Panel = null | "cart" | "search" | "menu" | "wa" | "filters";
export interface ToastMsg {
  id: number;
  icon: "check" | "heart" | "info";
  text: ReactNode;
  action?: { label: string; href?: string; cart?: boolean };
}

interface Ctx {
  ready: boolean;
  cart: CartLine[];
  favs: string[];
  panel: Panel;
  toast: ToastMsg | null;
  bump: "cart" | "fav" | null;
  subtotal: number;
  qty: number;
  setPanel: (p: Panel) => void;
  addToCart: (id: string, size?: number | null, q?: number, from?: Element | null) => void;
  setLineQty: (i: number, q: number) => void;
  removeLine: (i: number) => void;
  clearCart: () => void;
  setCart: (c: CartLine[]) => void;
  toggleFav: (id: string) => void;
  showToast: (t: Omit<ToastMsg, "id">) => void;
}

const ShopContext = createContext<Ctx | null>(null);
export const useShop = () => {
  const c = useContext(ShopContext);
  if (!c) throw new Error("useShop doit être utilisé dans <ShopProvider>");
  return c;
};

/* animation : la photo vole jusqu'au panier */
function flyToCart(src: Element, done: () => void) {
  const target = document.getElementById("cartBtn");
  const from = src.getBoundingClientRect();
  if (!target || !from.width || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
  const to = target.getBoundingClientRect();
  const f = document.createElement("div");
  f.className = "fly";
  f.innerHTML = src.innerHTML;
  const w = Math.min(from.width, 220), h = w * (from.height / from.width);
  Object.assign(f.style, { left: from.left + (from.width - w) / 2 + "px", top: from.top + (from.height - h) / 2 + "px", width: w + "px", height: h + "px" });
  document.body.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
    f.style.transform = `translate(${dx}px,${dy}px) scale(.08)`;
    f.style.opacity = ".3";
  }));
  setTimeout(() => { f.remove(); done(); }, 820);
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCartState] = useState<CartLine[]>([]);
  const [favs, setFavs] = useState<string[]>([]);
  const [panel, setPanelState] = useState<Panel>(null);
  const [toast, setToast] = useState<ToastMsg | null>(null);
  const [bump, setBump] = useState<"cart" | "fav" | null>(null);
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined);

  /* lecture du stockage local au montage (évite les écarts serveur / navigateur) */
  useEffect(() => {
    setCartState(store.get<CartLine[]>("bmk-cart2", []).filter(l => byId(l.id)));
    setFavs(store.get<string[]>("bmk-favs", []).filter(id => byId(id)));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) store.set("bmk-cart2", cart); }, [cart, ready]);
  useEffect(() => { if (ready) store.set("bmk-favs", favs); }, [favs, ready]);

  const setPanel = useCallback((p: Panel) => {
    setPanelState(p);
    document.body.style.overflow = p && p !== "wa" ? "hidden" : "";
  }, []);

  const doBump = useCallback((k: "cart" | "fav") => { setBump(null); requestAnimationFrame(() => setBump(k)); }, []);

  const showToast = useCallback((t: Omit<ToastMsg, "id">) => {
    setToast({ ...t, id: Date.now() });
    clearTimeout(tt.current);
    tt.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const addToCart = useCallback((id: string, size?: number | null, q = 1, from?: Element | null) => {
    const p = byId(id);
    if (!p) return;
    const sz = p.sizes ? size || 50 : null;
    setCartState(c => {
      const i = c.findIndex(x => x.id === id && x.size === sz);
      if (i < 0) return [...c, { id, size: sz, q }];
      return c.map((l, j) => (j === i ? { ...l, q: Math.min(l.q + q, 20) } : l));
    });
    if (from) flyToCart(from, () => doBump("cart")); else doBump("cart");
    showToast({ icon: "check", text: <span><b>{p.n}</b> ajouté au panier</span>, action: { label: "Voir le panier", cart: true } });
  }, [doBump, showToast]);

  const toggleFav = useCallback((id: string) => {
    const on = !favs.includes(id);
    setFavs(f => (on ? [...f.filter(x => x !== id), id] : f.filter(x => x !== id)));
    showToast({ icon: "heart", text: <span>{on ? "Ajouté aux favoris" : "Retiré des favoris"}</span>, action: on ? { label: "Voir", href: "/favoris" } : undefined });
    doBump("fav");
  }, [favs, doBump, showToast]);

  const value = useMemo<Ctx>(() => ({
    ready, cart, favs, panel, toast, bump,
    subtotal: cart.reduce((a, l) => a + priceOf(byId(l.id)!, l.size) * l.q, 0),
    qty: cart.reduce((a, l) => a + l.q, 0),
    setPanel, addToCart, toggleFav, showToast,
    setLineQty: (i, q) => setCartState(c => (q <= 0 ? c.filter((_, j) => j !== i) : c.map((l, j) => (j === i ? { ...l, q: Math.min(20, q) } : l)))),
    removeLine: i => setCartState(c => c.filter((_, j) => j !== i)),
    clearCart: () => setCartState([]),
    setCart: c => setCartState(c),
  }), [ready, cart, favs, panel, toast, bump, setPanel, addToCart, toggleFav, showToast]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export { defSize };
