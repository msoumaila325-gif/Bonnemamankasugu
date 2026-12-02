import type { Metadata } from "next";
import { WishlistPage } from "@/components/Commerce";

export const metadata: Metadata = { title: "Mes favoris" };

export default function Page() {
  return <WishlistPage />;
}
