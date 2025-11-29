// API Configuration
// 🔧 IMPORTANTE: La URL se detecta automáticamente
// El servicio ServerDiscoveryService busca el servidor Laravel en tu red local
// Si no se encuentra, puedes configurarlo manualmente en la app

import serverDiscoveryService from '../services/server-discovery.service';

// URL por defecto (fallback si no se detecta automáticamente)
const DEFAULT_BASE_URL = 'http://127.0.0.1:8000';

// Variable para almacenar la URL detectada
let detectedBaseUrl: string | null = null;

/**
 * Obtiene la URL base del servidor
 * Primero intenta usar la URL detectada, luego la por defecto
 */
export const getBaseUrl = async (): Promise<string> => {
  if (detectedBaseUrl) {
    return detectedBaseUrl;
  }

  try {
    detectedBaseUrl = await serverDiscoveryService.getBaseUrl();
    return detectedBaseUrl;
  } catch (error) {
    console.error('Error obteniendo base URL:', error);
    return DEFAULT_BASE_URL;
  }
};

/**
 * Fuerza una nueva detección del servidor
 */
export const rediscoverServer = async (): Promise<string | null> => {
  detectedBaseUrl = null;
  const newUrl = await serverDiscoveryService.forceRediscover();
  if (newUrl) {
    detectedBaseUrl = newUrl;
  }
  return newUrl;
};

/**
 * Configura manualmente la URL del servidor
 */
export const setManualServer = async (ip: string, port: number = 8000): Promise<boolean> => {
  const success = await serverDiscoveryService.setManualUrl(ip, port);
  if (success) {
    detectedBaseUrl = `http://${ip}:${port}/api/v1`;
  }
  return success;
};

export const API_CONFIG = {
  // La URL se obtiene dinámicamente con getBaseUrl()
  BASE_URL: DEFAULT_BASE_URL, // Solo para referencia, no usar directamente
  
  TIMEOUT: 30000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

export const API_ENDPOINTS = {
  // ========== Autenticación ==========
  // Públicas (sin auth)
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  
  // Protegidas (con auth:sanctum)
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  VERIFY: '/auth/verify',
  
  // ========== Usuario ==========
  USER_PROFILE: '/user/profile',
  UPDATE_USER_PROFILE: '/user/profile',
  CHANGE_PASSWORD: '/user/change-password',
  USER_STATS: '/user/stats',
  
  // Búsqueda de usuarios
  USERS_SEARCH: '/users/search',
  USER_BY_ID: '/users', // + /{id}
  
  // ========== Feed ==========
  FEED_INDEX: '/feed',
  FEED_BY_TOPIC: '/feed/topic', // + /{topic}
  FEED_SEARCH: '/feed/search',
  FEED_TRENDING: '/feed/trending',
  
  // ========== Mobile Específico ==========
  // Inicialización
  MOBILE_INIT: '/mobile/init',
  MOBILE_CONFIG: '/mobile/config',
  
  // Feed y contenido
  MOBILE_FEED: '/mobile/feed',
  MOBILE_TRENDING: '/mobile/trending',
  MOBILE_SEARCH: '/mobile/search',
  MOBILE_GET_ITEM: '/mobile/item', // + /{type}/{id}
  
  // Temas/Categorías
  MOBILE_TOPICS: '/mobile/topics',
  MOBILE_TOPIC_BY_NAME: '/mobile/topics', // + /{topic}
  
  // Perfil
  MOBILE_PROFILE: '/mobile/profile', // + /{username}
  MOBILE_UPDATE_PROFILE: '/mobile/profile',
  MOBILE_MY_CONTENT: '/mobile/my-content',
  MOBILE_STATS: '/mobile/stats',
  
  // Interacciones
  MOBILE_TOGGLE_REACTION: '/mobile/toggle-reaction',
  MOBILE_ADD_COMMENT: '/mobile/add-comment',
  
  // Notificaciones
  MOBILE_NOTIFICATIONS: '/mobile/notifications',
  MOBILE_MARK_NOTIFICATION_READ: '/mobile/notifications', // + /{id}/read
  
  // ========== Media (S3) ==========
  MEDIA_UPLOAD: '/media/upload',
  MEDIA_DELETE: '/media', // + /{key}
  MEDIA_SIGNED_URL: '/media/signed-url', // + /{key}
  MEDIA_PROCESS_IMAGE: '/media/process-image',
  
  // ========== AI (Lambda) ==========
  AI_RECOMMENDATIONS: '/ai/recommendations',
  AI_ANALYZE_CONTENT: '/ai/analyze-content',
  AI_SUMMARIZE: '/ai/summarize',
  AI_DETECT_TOPICS: '/ai/detect-topics',
  AI_PROCESS_ASYNC: '/ai/process-async',
  
  // Tutor IA
  AI_TUTOR_GENERATE_QUESTIONS: '/ai/tutor/generate-questions',
  AI_TUTOR_EVALUATE: '/ai/tutor/evaluate',
  
  // ========== Notificaciones (SQS) ==========
  NOTIFICATIONS_SEND: '/notifications/send',
  NOTIFICATIONS_BROADCAST: '/notifications/broadcast',
  
  // ========== Nodes & Roadmaps (CRUD) ==========
  NODES: '/mobile/nodes',
  CREATE_NODE: '/mobile/nodes',
  ROADMAPS: '/mobile/roadmaps',
  CREATE_ROADMAP: '/mobile/roadmaps',
};
