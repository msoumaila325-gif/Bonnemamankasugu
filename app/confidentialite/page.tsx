import type { Metadata } from "next";
import { InfoPage } from "@/components/Pages";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Page() {
  return <InfoPage k="confidentialite" />;
}
