import type { Metadata } from "next";
import { ConfirmationPage } from "@/components/Commerce";

export const metadata: Metadata = { title: "Confirmation" };

export default function Page() {
  return <ConfirmationPage />;
}
