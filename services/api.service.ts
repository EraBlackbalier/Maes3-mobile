import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG, getBaseUrl } from '../config/api';

class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;
  private isInitialized: boolean = false;

  constructor() {
    // Crear instancia inicial con URL por defecto
    this.api = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: API_CONFIG.HEADERS,
    });

    this.setupInterceptors();
    
    // Inicializar con URL detectada de forma asíncrona
    this.initializeBaseUrl();
  }

  /**
   * Inicializa la URL base detectando automáticamente el servidor
   */
  private async initializeBaseUrl() {
    try {
      const baseUrl = await getBaseUrl();
      console.log('📡 API Service inicializado con URL:', baseUrl);
      
      // Actualizar la baseURL de la instancia de axios
      this.api.defaults.baseURL = baseUrl;
      this.isInitialized = true;
    } catch (error) {
      console.error('❌ Error inicializando base URL:', error);
      this.isInitialized = true; // Marcar como inicializado aunque haya error
    }
  }

  /**
   * Espera a que el servicio esté inicializado
   */
  private async ensureInitialized(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    // Esperar hasta 5 segundos a que se inicialice
    const maxWait = 5000;
    const startTime = Date.now();
    
    while (!this.isInitialized && Date.now() - startTime < maxWait) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  private setupInterceptors() {
    // Request interceptor
    this.api.interceptors.request.use(
      async (config) => {
        console.log('Making request to:', (config.baseURL || '') + (config.url || ''));
        
        if (!this.token) {
          this.token = await AsyncStorage.getItem('auth_token');
        }
        
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        
        return config;
      },
      (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => {
        console.log('Response received from:', response.config.url);
        return response;
      },
      async (error) => {
        console.error('Response error:', {
          message: error.message,
          code: error.code,
          status: error.response?.status,
          url: error.config?.url,
        });
        
        if (error.response?.status === 401) {
          // Token expired or invalid
          await this.clearToken();
          // Aquí podrías emitir un evento para redirigir al login
        }
        return Promise.reject(error);
      }
    );
  }

  async setToken(token: string) {
    this.token = token;
    await AsyncStorage.setItem('auth_token', token);
  }

  async clearToken() {
    this.token = null;
    await AsyncStorage.removeItem('auth_token');
  }

  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    await this.ensureInitialized();
    return this.api.get<T>(url, config);
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    await this.ensureInitialized();
    return this.api.post<T>(url, data, config);
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    await this.ensureInitialized();
    return this.api.put<T>(url, data, config);
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    await this.ensureInitialized();
    return this.api.delete<T>(url, config);
  }
}

export default new ApiService();
