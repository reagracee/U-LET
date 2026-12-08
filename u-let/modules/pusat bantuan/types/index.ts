export interface SupportCategoryOption {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface HelpGuideItem {
  id: string;
  code: string;
  infoType: "HOW_ULET_WORKS" | "FAQ_ITEM" | "CALL_CENTER_INFO";
  kicker: string | null;
  title: string;
  content: string;
}

export interface SubmittedSupportTicket {
  id: string;
  ticketNumber: string;
  categoryName: string;
  referenceId: string | null;
  description: string;
  status: string;
  maxProcessingDate: string;
  submittedAt: string;
}

export interface PusatBantuanBootstrapData {
  user: {
    id: string;
    fullName: string;
    email: string;
    statusKyc: boolean;
  };
  categories: SupportCategoryOption[];
  guides: HelpGuideItem[];
  recentTickets: SubmittedSupportTicket[];
}
