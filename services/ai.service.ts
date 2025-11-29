import apiService from './api.service';
import { API_ENDPOINTS } from '../config/api';

export interface AnalyzeContentData {
  content: string;
  type?: 'node' | 'roadmap';
}

export interface SummarizeData {
  text: string;
  maxLength?: number;
}

export interface DetectTopicsData {
  text: string;
  maxTopics?: number;
}

export interface GenerateQuestionsData {
  nodeId: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  count?: number;
}

export interface EvaluateAnswerData {
  questionId: string;
  answer: string;
}

class AIService {
  /**
   * Obtener recomendaciones personalizadas
   */
  async getRecommendations() {
    const response = await apiService.get(API_ENDPOINTS.AI_RECOMMENDATIONS);
    return response.data;
  }

  /**
   * Analizar contenido con IA
   */
  async analyzeContent(data: AnalyzeContentData) {
    const response = await apiService.post(API_ENDPOINTS.AI_ANALYZE_CONTENT, data);
    return response.data;
  }

  /**
   * Generar resumen de texto
   */
  async summarize(data: SummarizeData) {
    const response = await apiService.post(API_ENDPOINTS.AI_SUMMARIZE, data);
    return response.data;
  }

  /**
   * Detectar temas/tópicos en texto
   */
  async detectTopics(data: DetectTopicsData) {
    const response = await apiService.post(API_ENDPOINTS.AI_DETECT_TOPICS, data);
    return response.data;
  }

  /**
   * Procesar tarea de forma asíncrona
   */
  async processAsync(data: any) {
    const response = await apiService.post(API_ENDPOINTS.AI_PROCESS_ASYNC, data);
    return response.data;
  }

  // ========== Tutor IA ==========

  /**
   * Generar preguntas de tutor basadas en un nodo
   */
  async generateTutorQuestions(data: GenerateQuestionsData) {
    const response = await apiService.post(API_ENDPOINTS.AI_TUTOR_GENERATE_QUESTIONS, data);
    return response.data;
  }

  /**
   * Evaluar respuesta del estudiante
   */
  async evaluateAnswer(data: EvaluateAnswerData) {
    const response = await apiService.post(API_ENDPOINTS.AI_TUTOR_EVALUATE, data);
    return response.data;
  }
}

export default new AIService();
