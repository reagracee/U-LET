import { Metadata } from "next";
import { QrisContainer } from "@/modules/qris";

export const metadata: Metadata = {
  title: "Scan & Bayar QRIS — Smart Auto-Split | U-LET",
  description:
    "Pemindaian QRIS, Draggable Promo Hub, dan Smart Auto-Split Engine U-LET dengan settlement SNAP BI.",
};

export default function QrisPage() {
  return <QrisContainer />;
}
