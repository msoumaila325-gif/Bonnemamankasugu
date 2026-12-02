import type { Metadata } from "next";
import { CheckoutPage } from "@/components/Commerce";

export const metadata: Metadata = { title: "Finaliser la commande" };

export default function Page() {
  return <CheckoutPage />;
}
