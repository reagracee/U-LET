import { Suspense } from "react";
import { Metadata } from "next";
import { UletLoader } from "@/components/brand";
import { SubscriptionReminderContainer } from "@/modules/subscription reminder";

export const metadata: Metadata = {
  title: "Subscription Reminder | U-LET",
  description:
    "Catat, kelola, dan pantau seluruh langganan digital dan tanggal jatuh tempo tagihan dalam satu kalender terpadu di U-LET.",
};

export default function SubscriptionReminderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f2f7ef] p-4">
          <UletLoader size="lg" label="Memuat catatan langganan U-LET..." />
        </div>
      }
    >
      <SubscriptionReminderContainer />
    </Suspense>
  );
}
