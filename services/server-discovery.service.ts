import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import * as Network from 'expo-network';
import { Platform } from 'react-native';

/**
 * Servicio de descubrimiento automático del servidor Laravel
 * Detecta automáticamente la IP y puerto donde está corriendo el backend
 */
class ServerDiscoveryService {
  private readonly STORAGE_KEY = 'server_base_url';
  private readonly TIMEOUT = 3000; // 3 segundos por intento
  private readonly API_VERSION = ''; // Sin prefijo API
  
  // Puertos comunes donde puede estar corriendo Laravel
  private readonly COMMON_PORTS = [8000, 8080, 80, 3000];
  
  // Endpoints para verificar que el servidor está corriendo
  private readonly HEALTH_ENDPOINTS = [
    '/auth/login', // Solo verificar que existe, no hacer login
  ];

  /**
   * Obtiene la URL base guardada o detecta una nueva
   */
  async getBaseUrl(): Promise<string> {
    try {
      // Intentar obtener URL guardada
      const savedUrl = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (savedUrl) {
        console.log('📡 URL guardada encontrada:', savedUrl);
        
        // Verificar que sigue funcionando
        const isValid = await this.testConnection(savedUrl);
        if (isValid) {
          console.log('✅ Conexión válida con URL guardada');
          return savedUrl;
        }
        
        console.log('⚠️ URL guardada no responde, buscando servidor...');
      }

      // Si no hay URL guardada o no funciona, buscar servidor
      const detectedUrl = await this.discoverServer();
      if (detectedUrl) {
        await this.saveBaseUrl(detectedUrl);
        return detectedUrl;
      }

      // Si no se pudo detectar, usar URL por defecto
      console.warn('⚠️ No se pudo detectar servidor, usando URL por defecto');
      return this.getDefaultUrl();
      
    } catch (error) {
      console.error('❌ Error obteniendo base URL:', error);
      return this.getDefaultUrl();
    }
  }

  /**
   * Descubre automáticamente el servidor Laravel en la red local
   */
  async discoverServer(): Promise<string | null> {
    console.log('🔍 Iniciando búsqueda automática de servidor...');

    try {
      // 1. Obtener IP del dispositivo
      const ipAddress = await Network.getIpAddressAsync();
      console.log('📱 IP del dispositivo:', ipAddress);

      // 2. Generar posibles IPs del servidor
      const possibleIps = this.generatePossibleIps(ipAddress);
      console.log(`🌐 Probando ${possibleIps.length} posibles IPs...`);

      // 3. Probar cada combinación IP:Puerto
      for (const ip of possibleIps) {
        for (const port of this.COMMON_PORTS) {
          const baseUrl = `http://${ip}:${port}${this.API_VERSION}`;
          
          const isValid = await this.testConnection(baseUrl);
          if (isValid) {
            console.log(`✅ ¡Servidor encontrado en ${baseUrl}!`);
            return baseUrl;
          }
        }
      }

      console.log('❌ No se encontró servidor en la red local');
      return null;
      
    } catch (error) {
      console.error('❌ Error en descubrimiento de servidor:', error);
      return null;
    }
  }

  /**
   * Genera posibles IPs del servidor basándose en la IP del dispositivo
   */
  private generatePossibleIps(deviceIp: string): string[] {
    const ips: string[] = [];

    try {
      // Extraer los primeros 3 octetos (ej: 192.168.1)
      const parts = deviceIp.split('.');
      if (parts.length === 4) {
        const subnet = `${parts[0]}.${parts[1]}.${parts[2]}`;
        
        // Agregar IPs comunes en la red local
        // Primero la IP del dispositivo (puede ser la misma máquina)
        ips.push(deviceIp);
        
        // IPs comunes para el servidor (gateway, etc)
        ips.push(`${subnet}.1`);   // Gateway común
        ips.push(`${subnet}.100`); // IP común para desarrollo
        ips.push(`${subnet}.254`); // Otro gateway común
        
        // Rango común de desarrollo (192.168.x.50-150)
        for (let i = 50; i <= 150; i += 10) {
          ips.push(`${subnet}.${i}`);
        }
      }

      // Agregar localhost para emuladores
      if (Platform.OS === 'android') {
        ips.push('10.0.2.2'); // Localhost en emulador Android
      }
      ips.push('127.0.0.1'); // Localhost estándar

    } catch (error) {
      console.error('Error generando IPs:', error);
    }

    // Eliminar duplicados
    return [...new Set(ips)];
  }

  /**
   * Prueba la conexión con una URL específica
   */
  private async testConnection(baseUrl: string): Promise<boolean> {
    try {
      // Intentar con cada endpoint de salud
      for (const endpoint of this.HEALTH_ENDPOINTS) {
        try {
          const response = await axios.get(`${baseUrl}${endpoint}`, {
            timeout: this.TIMEOUT,
            validateStatus: (status) => status < 500, // Aceptar cualquier respuesta < 500
          });

          // Si obtenemos respuesta (incluso 401 o 404), el servidor existe
          if (response.status < 500) {
            console.log(`✓ Servidor responde en ${baseUrl}${endpoint}`);
            return true;
          }
        } catch (error: any) {
          // Si es error de red, continuar con siguiente endpoint
          if (error.code === 'ECONNABORTED' || error.code === 'ENOTFOUND') {
            continue;
          }
        }
      }

      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Guarda la URL base en AsyncStorage
   */
  async saveBaseUrl(url: string): Promise<void> {
    try {
      await AsyncStorage.setItem(this.STORAGE_KEY, url);
      console.log('💾 URL guardada:', url);
    } catch (error) {
      console.error('Error guardando URL:', error);
    }
  }

  /**
   * Establece manualmente la URL base
   */
  async setManualUrl(ip: string, port: number = 8000): Promise<boolean> {
    const baseUrl = `http://${ip}:${port}`;
    
    console.log('🔧 Probando URL manual:', baseUrl);
    const isValid = await this.testConnection(baseUrl);
    
    if (isValid) {
      await this.saveBaseUrl(baseUrl);
      console.log('✅ URL manual configurada correctamente');
      return true;
    }
    
    console.log('❌ URL manual no responde');
    return false;
  }

  /**
   * Limpia la URL guardada (fuerza nueva detección)
   */
  async clearSavedUrl(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.STORAGE_KEY);
      console.log('🗑️ URL guardada eliminada');
    } catch (error) {
      console.error('Error limpiando URL:', error);
    }
  }

  /**
   * Obtiene la URL por defecto (fallback)
   */
  private getDefaultUrl(): string {
    // URL por defecto - actualizar según tu configuración
    return 'http://127.0.0.1:8000';
  }

  /**
   * Verifica el estado de la conexión actual
   */
  async checkConnectionStatus(): Promise<{
    connected: boolean;
    url: string | null;
    latency?: number;
  }> {
    try {
      const url = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (!url) {
        return { connected: false, url: null };
      }

      const startTime = Date.now();
      const isValid = await this.testConnection(url);
      const latency = Date.now() - startTime;

      return {
        connected: isValid,
        url: isValid ? url : null,
        latency: isValid ? latency : undefined,
      };
    } catch (error) {
      return { connected: false, url: null };
    }
  }

  /**
   * Fuerza una nueva búsqueda del servidor
   */
  async forceRediscover(): Promise<string | null> {
    console.log('🔄 Forzando nueva búsqueda de servidor...');
    await this.clearSavedUrl();
    return await this.discoverServer();
  }
}

export default new ServerDiscoveryService();
