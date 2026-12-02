import type { Metadata } from "next";
import { InfoPage } from "@/components/Pages";

export const metadata: Metadata = { title: "Conditions générales" };

export default function Page() {
  return <InfoPage k="conditions" />;
}
