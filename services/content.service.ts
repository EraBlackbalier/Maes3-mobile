import { API_ENDPOINTS } from '../config/api';
import apiService from './api.service';

export interface CreateNodeData {
  title: string;
  description?: string;
  topic: string;
  cover_image?: string;
  content?: string;
}

export interface CreateRoadmapData {
  name: string;
  description?: string;
  tags?: string;
  cover_image?: string;
  nodes?: string[]; // Array de node_ids
}

class ContentService {
  /**
   * Crear un nuevo nodo
   */
  async createNode(data: CreateNodeData) {
    try {
      const response = await apiService.post(API_ENDPOINTS.CREATE_NODE, data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating node:', error);
      throw new Error(error.response?.data?.message || 'Error al crear el nodo');
    }
  }

  /**
   * Crear un nuevo roadmap
   */
  async createRoadmap(data: CreateRoadmapData) {
    try {
      const response = await apiService.post(API_ENDPOINTS.CREATE_ROADMAP, data);
      return response.data;
    } catch (error: any) {
      console.error('Error creating roadmap:', error);
      throw new Error(error.response?.data?.message || 'Error al crear el roadmap');
    }
  }

  /**
   * Obtener lista de nodos
   */
  async getNodes(params?: { page?: number; limit?: number }) {
    try {
      const queryString = params 
        ? `?page=${params.page || 1}&limit=${params.limit || 10}`
        : '';
      const response = await apiService.get(`${API_ENDPOINTS.NODES}${queryString}`);
      return response.data;
    } catch (error: any) {
      console.error('Error getting nodes:', error);
      throw new Error(error.response?.data?.message || 'Error al obtener nodos');
    }
  }

  /**
   * Obtener lista de roadmaps
   */
  async getRoadmaps(params?: { page?: number; limit?: number }) {
    try {
      const queryString = params 
        ? `?page=${params.page || 1}&limit=${params.limit || 10}`
        : '';
      const response = await apiService.get(`${API_ENDPOINTS.ROADMAPS}${queryString}`);
      return response.data;
    } catch (error: any) {
      console.error('Error getting roadmaps:', error);
      throw new Error(error.response?.data?.message || 'Error al obtener roadmaps');
    }
  }

  /**
   * Obtener un nodo específico
   */
  async getNode(nodeId: string) {
    try {
      const response = await apiService.get(`${API_ENDPOINTS.NODES}/${nodeId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error getting node:', error);
      throw new Error(error.response?.data?.message || 'Error al obtener el nodo');
    }
  }

  /**
   * Obtener un roadmap específico
   */
  async getRoadmap(roadmapId: string) {
    try {
      const response = await apiService.get(`${API_ENDPOINTS.ROADMAPS}/${roadmapId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error getting roadmap:', error);
      throw new Error(error.response?.data?.message || 'Error al obtener el roadmap');
    }
  }

  /**
   * Actualizar un nodo
   */
  async updateNode(nodeId: string, data: Partial<CreateNodeData>) {
    try {
      const response = await apiService.put(`${API_ENDPOINTS.NODES}/${nodeId}`, data);
      return response.data;
    } catch (error: any) {
      console.error('Error updating node:', error);
      throw new Error(error.response?.data?.message || 'Error al actualizar el nodo');
    }
  }

  /**
   * Actualizar un roadmap
   */
  async updateRoadmap(roadmapId: string, data: Partial<CreateRoadmapData>) {
    try {
      const response = await apiService.put(`${API_ENDPOINTS.ROADMAPS}/${roadmapId}`, data);
      return response.data;
    } catch (error: any) {
      console.error('Error updating roadmap:', error);
      throw new Error(error.response?.data?.message || 'Error al actualizar el roadmap');
    }
  }

  /**
   * Eliminar un nodo
   */
  async deleteNode(nodeId: string) {
    try {
      const response = await apiService.delete(`${API_ENDPOINTS.NODES}/${nodeId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting node:', error);
      throw new Error(error.response?.data?.message || 'Error al eliminar el nodo');
    }
  }

  /**
   * Eliminar un roadmap
   */
  async deleteRoadmap(roadmapId: string) {
    try {
      const response = await apiService.delete(`${API_ENDPOINTS.ROADMAPS}/${roadmapId}`);
      return response.data;
    } catch (error: any) {
      console.error('Error deleting roadmap:', error);
      throw new Error(error.response?.data?.message || 'Error al eliminar el roadmap');
    }
  }
}

export default new ContentService();
