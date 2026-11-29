import { Metadata } from "next";
import { AiRecommendationContainer } from "@/modules/ai recommendation";

export const metadata: Metadata = {
  title: "Smart AI Recommendation | U-LET",
  description: "Optimasi alokasi likuiditas otomatis dan promo cerdas U-LET.",
};

export default function AiRecommendationPage() {
  return <AiRecommendationContainer />;
}
