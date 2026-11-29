export interface Creator {
  name: string;
  role: string;
  catBreed?: string;
  avatarUrl: string;
}

export interface ServiceFeature {
  id: string;
  tag: string;
  title: string;
  description: string;
  iconName: "wallet" | "bell" | "trending-up";
  bullets: string[];
  ctaLabel: string;
}

export interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  time?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface AppSessionState {
  sessionId: string | null;
  hasViewedLanding: boolean;
  actionChoice: "daftar" | "masuk" | null;
  lastAccessTime: string | null;
}
