import { Metadata } from "next";
import { FaqContainer } from "@/modules/FAQ";

export const metadata: Metadata = {
  title: "FAQ - U-LET Pusat Bantuan Mandiri",
  description:
    "Pusat bantuan Frequently Asked Questions (FAQ) resmi website U-LET Universal Wallet.",
};

export default function FaqPage() {
  return <FaqContainer />;
}
