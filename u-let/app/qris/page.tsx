import { Metadata } from "next";
import { AiRecommendationContainer } from "@/modules/ai recommendation";

export const metadata: Metadata = {
  title: "Pembayaran QRIS — Smart AI Recommendation | U-LET",
  description: "Pembayaran QRIS cerdas dengan optimasi alokasi likuiditas dan promo provider mitra U-LET.",
};

export default function QrisPage() {
  return <AiRecommendationContainer />;
}
