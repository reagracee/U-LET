export type NewsSectionType =
  | "TRENDING_NOW"
  | "FEATURED_ARTICLE"
  | "DASHBOARD_PREVIEW";

export type NewsReadSource =
  | "DASHBOARD_PREVIEW"
  | "TRENDING_NOW_CAROUSEL"
  | "FEATURED_ARTICLE_LIST";

export interface NewsArticleItem {
  id: string;
  kodeArtikel: string;
  sectionType: NewsSectionType;
  categoryKey: string;
  categoryLabel: string;
  contentType: string;
  readTimeMinutes: number;
  readTimeLabel: string;
  title: string;
  summary: string;
  fullBody: string;
  paragraphs: string[];
  imageUrl?: string | null;
  imageAlt?: string | null;
  imageCredit?: string | null;
  showInDashboard: boolean;
  sortOrder: number;
  authorName: string;
  authorInitials: string;
  authorOrg: string;
  publishedAt: string;
}

export interface NewsBootstrapData {
  trending: NewsArticleItem[];
  featured: NewsArticleItem[];
  dashboardPreview: NewsArticleItem[];
  allArticles: NewsArticleItem[];
}
