import type { Metadata } from "next";
import { InfoPage } from "@/components/Pages";

export const metadata: Metadata = { title: "Livraison" };

export default function Page() {
  return <InfoPage k="livraison" />;
}
