import type { Metadata } from "next";
import { AboutPage } from "@/components/Pages";

export const metadata: Metadata = { title: "Notre histoire" };

export default function Page() {
  return <AboutPage />;
}
