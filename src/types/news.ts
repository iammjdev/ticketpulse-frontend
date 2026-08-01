export type NewsCategory = 'ANNOUNCEMENT' | 'CONCERT_NEWS' | 'PROMOTION' | 'TICKET_ALERT';

export const NEWS_CATEGORIES: NewsCategory[] = [
  'ANNOUNCEMENT',
  'CONCERT_NEWS',
  'PROMOTION',
  'TICKET_ALERT',
];

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  ANNOUNCEMENT: 'Announcement',
  CONCERT_NEWS: 'Concert News',
  PROMOTION: 'Promotion',
  TICKET_ALERT: 'Ticket Alert',
};

/** Shape returned by the Go backend for a single article, in both list and detail views. */
export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  cover_image: string;
  category: NewsCategory;
  is_published: boolean;
  views_count: number;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface NewsListResponse {
  articles: NewsArticle[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface FetchNewsListParams {
  category?: NewsCategory | '';
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateNewsPayload {
  title: string;
  slug?: string;
  summary: string;
  content: string;
  cover_image?: string;
  category: NewsCategory;
  is_published?: boolean;
}

export type UpdateNewsPayload = Partial<CreateNewsPayload>;
