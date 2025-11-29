import apiService from './api.service';
import { API_ENDPOINTS } from '../config/api';

export interface UpdateProfileData {
  account_name?: string;
  bio?: string;
  avatar?: string;
}

export interface ChangePasswordData {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

class UserService {
  /**
   * Obtener perfil del usuario autenticado
   */
  async getProfile() {
    const response = await apiService.get(API_ENDPOINTS.USER_PROFILE);
    return response.data;
  }

  /**
   * Actualizar perfil del usuario
   */
  async updateProfile(data: UpdateProfileData) {
    const response = await apiService.put(API_ENDPOINTS.UPDATE_USER_PROFILE, data);
    return response.data;
  }

  /**
   * Cambiar contraseña
   */
  async changePassword(data: ChangePasswordData) {
    const response = await apiService.post(API_ENDPOINTS.CHANGE_PASSWORD, data);
    return response.data;
  }

  /**
   * Obtener estadísticas del usuario
   */
  async getStats() {
    const response = await apiService.get(API_ENDPOINTS.USER_STATS);
    return response.data;
  }

  /**
   * Buscar usuarios
   */
  async search(query: string) {
    const response = await apiService.get(`${API_ENDPOINTS.USERS_SEARCH}?q=${encodeURIComponent(query)}`);
    return response.data;
  }

  /**
   * Obtener usuario por ID
   */
  async getUserById(id: number) {
    const response = await apiService.get(`${API_ENDPOINTS.USER_BY_ID}/${id}`);
    return response.data;
  }
}

export default new UserService();
