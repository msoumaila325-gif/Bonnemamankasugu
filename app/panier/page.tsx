import type { Metadata } from "next";
import { CartPage } from "@/components/Commerce";

export const metadata: Metadata = { title: "Panier" };

export default function Page() {
  return <CartPage />;
}
