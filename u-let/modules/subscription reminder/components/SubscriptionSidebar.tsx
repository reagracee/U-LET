"use client";

import React from "react";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";

interface SubscriptionSidebarProps {
  activeCount: number;
}

export function SubscriptionSidebar({ activeCount }: SubscriptionSidebarProps) {
  return <DashboardSidebar activeView="subscriptions" subscriptionCount={activeCount} />;
}
