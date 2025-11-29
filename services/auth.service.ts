import { API_ENDPOINTS } from '../config/api';
import apiService from './api.service';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: {
    id: number;
    username: string;
    email: string;
    avatar?: string;
  };
  message?: string;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      console.log('Attempting login with:', { email: credentials.email });
      console.log('API Endpoint:', API_ENDPOINTS.LOGIN);
      
      const response = await apiService.post<any>(API_ENDPOINTS.LOGIN, credentials);
      console.log('Raw login response:', response.data);
      
      // Tu API devuelve { success, message, data: { token, user } }
      const token = response.data.data?.token || response.data.token;
      const user = response.data.data?.user || response.data.user;
      
      if (token) {
        console.log('Token received, saving...');
        await apiService.setToken(token);
      }
      
      return {
        success: response.data.success,
        token,
        user,
        message: response.data.message
      };
    } catch (error: any) {
      console.error('Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        code: error.code,
      });
      
      if (error.message === 'Network request failed') {
        throw { 
          success: false, 
          message: 'No se pudo conectar al servidor. Verifica tu conexión a internet y que el servidor Laravel esté corriendo.' 
        };
      }
      
      throw error.response?.data || { success: false, message: error.message || 'Error al iniciar sesión' };
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await apiService.post<any>(API_ENDPOINTS.REGISTER, data);
      console.log('Raw register response:', response.data);
      
      // Tu API devuelve { success, message, data: { token, user } }
      const token = response.data.data?.token || response.data.token;
      const user = response.data.data?.user || response.data.user;
      
      if (token) {
        await apiService.setToken(token);
      }
      
      return {
        success: response.data.success,
        token,
        user,
        message: response.data.message
      };
    } catch (error: any) {
      throw error.response?.data || { success: false, message: 'Error al registrarse' };
    }
  }

  async logout(): Promise<void> {
    try {
      await apiService.post(API_ENDPOINTS.LOGOUT);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      await apiService.clearToken();
    }
  }
}

export default new AuthService();
