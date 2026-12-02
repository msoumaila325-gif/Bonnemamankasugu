import type { Metadata } from "next";
import { FaqPage } from "@/components/Pages";

export const metadata: Metadata = { title: "Questions fréquentes" };

export default function Page() {
  return <FaqPage />;
}
