import { prisma } from "./client";
import { SubscriptionService } from "@/modules/subscription reminder/services/subscription.service";

export async function seedSubscriptionsData() {
  console.log("Memulai seeding data Subscription Reminder...");
  const demoUser = await prisma.user.findFirst({
    where: {
      OR: [{ email: "demo@ulet.id" }, { nomor_hp: "+6281291998087" }],
    },
  });

  if (!demoUser) {
    console.log("Demo user belum ada, skip seeding Subscription Reminder.");
    return;
  }

  await SubscriptionService.seedDemoSubscriptionsIfFirstTime(demoUser.id);
  console.log("✓ Data Subscription Reminder demo tersimpan.");
}

if (
  typeof require !== "undefined" &&
  typeof module !== "undefined" &&
  require.main === module
) {
  seedSubscriptionsData()
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error(e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
