// Global Types for the application

export interface User {
  id: number;
  username: string;
  email: string;
  avatar?: string;
  account_name?: string;
  bio?: string;
  score?: number;
  stats?: {
    roadmaps_created: number;
    nodes_created: number;
    score: number;
  };
}

export interface Node {
  node_id: string;
  title: string;
  description?: string;
  topic: string;
  cover_image?: string;
  author: string;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface Roadmap {
  roadmap_id: string;
  name: string;
  description?: string;
  tags?: string;
  cover_image?: string;
  author: string;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface Reaction {
  id: number;
  user_id: number;
  entity_type: 'node' | 'roadmap';
  entity_id: string;
  type: 'like' | 'dislike';
  created_at: string;
}

export interface Comment {
  id: number;
  user_id: number;
  entity_type: 'node' | 'roadmap';
  entity_id: string;
  content: string;
  created_at: string;
  author: {
    username: string;
    avatar?: string;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface FeedResponse {
  success: boolean;
  data: FeedItem[];
  pagination?: {
    page: number;
    limit: number;
    has_more: boolean;
  };
}

export interface FeedItem {
  id: string;
  type: 'node' | 'roadmap';
  title: string;
  description: string;
  cover_image?: string;
  topic?: string;
  author: {
    username: string;
    avatar?: string;
  };
  stats: {
    likes: number;
    comments: number;
  };
  created_at: string;
}
