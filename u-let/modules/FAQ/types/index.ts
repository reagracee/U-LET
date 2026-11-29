export interface FaqAnswerItem {
  id: number;
  answer_content: string;
  content_format: string;
}

export interface FaqCategoryItem {
  id: number;
  category_name: string;
  slug: string;
  description: string | null;
  has_feature_menu: boolean;
  display_order: number;
  is_active: boolean;
  question_count?: number;
}

export interface FaqFeatureItem {
  id: number;
  categoryId: number;
  feature_name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_active: boolean;
  question_count?: number;
}

export interface FaqQuestionItem {
  id: number;
  categoryId: number;
  featureId: number | null;
  question_text: string;
  slug: string;
  keywords: string | null;
  display_order: number;
  is_published: boolean;
  category?: {
    id: number;
    category_name: string;
    slug: string;
  };
  feature?: {
    id: number;
    feature_name: string;
    slug: string;
  } | null;
  answer?: FaqAnswerItem | null;
}

export interface FaqOverviewData {
  categories: FaqCategoryItem[];
  features: FaqFeatureItem[];
  questions: FaqQuestionItem[];
  totalQuestions: number;
}
