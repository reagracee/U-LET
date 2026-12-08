"use client";

import React from "react";
import { UletPolicyModal } from "@/components/legal/UletPolicyModal";

interface PolicyInfoModalProps {
  policyType: "terms" | "privacy" | null;
  onClose: () => void;
}

export const PolicyInfoModal: React.FC<PolicyInfoModalProps> = ({
  policyType,
  onClose,
}) => {
  return <UletPolicyModal policyType={policyType} onClose={onClose} />;
};
