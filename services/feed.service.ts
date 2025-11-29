import apiService from './api.service';
import { API_ENDPOINTS } from '../config/api';

class FeedService {
  /**
   * Obtener feed general
   */
  async getFeed(page: number = 1, limit: number = 10) {
    const response = await apiService.get(
      `${API_ENDPOINTS.FEED_INDEX}?page=${page}&limit=${limit}`
    );
    return response.data;
  }

  /**
   * Obtener feed por tema/categoría
   */
  async getByTopic(topic: string, page: number = 1, limit: number = 10) {
    const response = await apiService.get(
      `${API_ENDPOINTS.FEED_BY_TOPIC}/${topic}?page=${page}&limit=${limit}`
    );
    return response.data;
  }

  /**
   * Buscar en el feed
   */
  async search(query: string, page: number = 1, limit: number = 10) {
    const response = await apiService.get(
      `${API_ENDPOINTS.FEED_SEARCH}?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
    );
    return response.data;
  }

  /**
   * Obtener contenido trending
   */
  async getTrending(period: 'week' | 'month' | 'all' = 'week') {
    const response = await apiService.get(
      `${API_ENDPOINTS.FEED_TRENDING}?period=${period}`
    );
    return response.data;
  }
}

export default new FeedService();
