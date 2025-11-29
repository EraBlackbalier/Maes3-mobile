import apiService from './api.service';
import { API_ENDPOINTS } from '../config/api';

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

export interface InitData {
  user: {
    id: number;
    username: string;
    email: string;
    avatar?: string;
    stats: {
      roadmaps_created: number;
      nodes_created: number;
      score: number;
    };
  };
  feed: FeedItem[];
  topics: string[];
}

export interface ToggleReactionData {
  entity_type: 'node' | 'roadmap';
  entity_id: string;
  type: 'like' | 'dislike';
}

export interface AddCommentData {
  entity_type: 'node' | 'roadmap';
  entity_id: string;
  content: string;
}

class MobileService {
  async init() {
    const response = await apiService.get<{ success: boolean; data: InitData }>(API_ENDPOINTS.MOBILE_INIT);
    return response.data;
  }

  async getFeed(page: number = 1, limit: number = 10) {
    const response = await apiService.get<{ success: boolean; data: FeedItem[] }>(
      `${API_ENDPOINTS.MOBILE_FEED}?page=${page}&limit=${limit}`
    );
    return response.data;
  }

  async toggleReaction(data: ToggleReactionData) {
    const response = await apiService.post(API_ENDPOINTS.MOBILE_TOGGLE_REACTION, data);
    return response.data;
  }

  async addComment(data: AddCommentData) {
    const response = await apiService.post(API_ENDPOINTS.MOBILE_ADD_COMMENT, data);
    return response.data;
  }

  async getItem(type: 'node' | 'roadmap', id: string) {
    const response = await apiService.get(`${API_ENDPOINTS.MOBILE_GET_ITEM}/${type}/${id}`);
    return response.data;
  }

  async search(query: string) {
    const response = await apiService.get(`${API_ENDPOINTS.MOBILE_SEARCH}?q=${encodeURIComponent(query)}`);
    return response.data;
  }

  async getProfile(username: string) {
    const response = await apiService.get(`${API_ENDPOINTS.MOBILE_PROFILE}/${username}`);
    return response.data;
  }

  async getTrending(period: 'week' | 'month' | 'all' = 'week') {
    const response = await apiService.get(`${API_ENDPOINTS.MOBILE_TRENDING}?period=${period}`);
    return response.data;
  }

  async getTopics() {
    const response = await apiService.get(API_ENDPOINTS.MOBILE_TOPICS);
    return response.data;
  }

  async getByTopic(topic: string) {
    const response = await apiService.get(`${API_ENDPOINTS.MOBILE_TOPIC_BY_NAME}/${topic}`);
    return response.data;
  }

  async updateProfile(data: { account_name?: string; bio?: string; avatar?: string }) {
    const response = await apiService.put(API_ENDPOINTS.MOBILE_UPDATE_PROFILE, data);
    return response.data;
  }

  async getMyContent(type: 'all' | 'nodes' | 'roadmaps' = 'all') {
    const response = await apiService.get(`${API_ENDPOINTS.MOBILE_MY_CONTENT}?type=${type}`);
    return response.data;
  }

  async getStats() {
    const response = await apiService.get(API_ENDPOINTS.MOBILE_STATS);
    return response.data;
  }

  async getNotifications() {
    const response = await apiService.get(API_ENDPOINTS.MOBILE_NOTIFICATIONS);
    return response.data;
  }

  async getConfig() {
    const response = await apiService.get(API_ENDPOINTS.MOBILE_CONFIG);
    return response.data;
  }

  async markNotificationRead(id: number) {
    const response = await apiService.post(`${API_ENDPOINTS.MOBILE_MARK_NOTIFICATION_READ}/${id}/read`);
    return response.data;
  }
}

export default new MobileService();
