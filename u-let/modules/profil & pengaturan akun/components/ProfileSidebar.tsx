"use client";

import React from "react";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";

interface ProfileSidebarProps {
  onOpenSettingsModal?: () => void;
  onOpenHelpModal?: () => void;
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = () => {
  return <DashboardSidebar activeView="profile" />;
};

export default ProfileSidebar;
