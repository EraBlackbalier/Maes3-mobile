import apiService from './api.service';
import { API_ENDPOINTS } from '../config/api';

export interface UploadMediaData {
  file: any; // FormData o File
  type?: 'image' | 'video' | 'document';
}

export interface ProcessImageData {
  url: string;
  width?: number;
  height?: number;
  quality?: number;
}

class MediaService {
  /**
   * Subir archivo a S3
   */
  async upload(data: FormData) {
    const response = await apiService.post(API_ENDPOINTS.MEDIA_UPLOAD, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  /**
   * Eliminar archivo de S3
   */
  async delete(key: string) {
    const response = await apiService.delete(`${API_ENDPOINTS.MEDIA_DELETE}/${key}`);
    return response.data;
  }

  /**
   * Obtener URL firmada para acceso temporal
   */
  async getSignedUrl(key: string) {
    const response = await apiService.get(`${API_ENDPOINTS.MEDIA_SIGNED_URL}/${key}`);
    return response.data;
  }

  /**
   * Procesar imagen (redimensionar, optimizar)
   */
  async processImage(data: ProcessImageData) {
    const response = await apiService.post(API_ENDPOINTS.MEDIA_PROCESS_IMAGE, data);
    return response.data;
  }
}

export default new MediaService();
