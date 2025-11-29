import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { rediscoverServer, setManualServer } from '../../config/api';
import serverDiscoveryService from '../../services/server-discovery.service';

export default function ServerConfigScreen() {
  const router = useRouter();
  const [ip, setIp] = useState('192.168.100.74');
  const [port, setPort] = useState('8000');
  const [loading, setLoading] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<{
    connected: boolean;
    url: string | null;
    latency?: number;
  } | null>(null);

  useEffect(() => {
    checkCurrentConnection();
  }, []);

  const checkCurrentConnection = async () => {
    try {
      const status = await serverDiscoveryService.checkConnectionStatus();
      setConnectionStatus(status);
      
      if (status.url) {
        // Extraer IP y puerto de la URL
        const match = status.url.match(/http:\/\/([^:]+):(\d+)/);
        if (match) {
          setIp(match[1]);
          setPort(match[2]);
        }
      }
    } catch (error) {
      console.error('Error checking connection:', error);
    }
  };

  const handleAutoDiscover = async () => {
    setDiscovering(true);
    try {
      Toast.show({
        type: 'info',
        text1: 'Buscando servidor...',
        text2: 'Esto puede tomar unos segundos',
      });

      const detectedUrl = await rediscoverServer();
      
      if (detectedUrl) {
        Toast.show({
          type: 'success',
          text1: '¡Servidor encontrado!',
          text2: detectedUrl,
        });
        
        await checkCurrentConnection();
      } else {
        Toast.show({
          type: 'error',
          text1: 'No se encontró servidor',
          text2: 'Intenta configurar manualmente',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Error buscando servidor',
      });
    } finally {
      setDiscovering(false);
    }
  };

  const handleManualConfig = async () => {
    if (!ip.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Ingresa una IP válida',
      });
      return;
    }

    const portNum = parseInt(port);
    if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Puerto inválido (1-65535)',
      });
      return;
    }

    setLoading(true);
    try {
      Toast.show({
        type: 'info',
        text1: 'Probando conexión...',
        text2: `http://${ip}:${port}`,
      });

      const success = await setManualServer(ip, portNum);
      
      if (success) {
        Toast.show({
          type: 'success',
          text1: '¡Conectado!',
          text2: 'Servidor configurado correctamente',
        });
        
        await checkCurrentConnection();
        
        // Regresar a la pantalla anterior después de 1 segundo
        setTimeout(() => {
          router.back();
        }, 1000);
      } else {
        Toast.show({
          type: 'error',
          text1: 'No se pudo conectar',
          text2: 'Verifica la IP y que el servidor esté corriendo',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Error configurando servidor',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    await checkCurrentConnection();
    
    if (connectionStatus?.connected) {
      Toast.show({
        type: 'success',
        text1: 'Conexión exitosa',
        text2: `Latencia: ${connectionStatus.latency}ms`,
      });
    } else {
      Toast.show({
        type: 'error',
        text1: 'Sin conexión',
        text2: 'El servidor no responde',
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Configuración del Servidor</Text>
          <Text style={styles.subtitle}>
            Configura la conexión con tu servidor Laravel
          </Text>
        </View>

        {/* Estado de Conexión */}
        {connectionStatus && (
          <View style={[
            styles.statusCard,
            connectionStatus.connected ? styles.statusConnected : styles.statusDisconnected
          ]}>
            <View style={styles.statusHeader}>
              <View style={[
                styles.statusDot,
                connectionStatus.connected ? styles.dotConnected : styles.dotDisconnected
              ]} />
              <Text style={styles.statusTitle}>
                {connectionStatus.connected ? 'Conectado' : 'Desconectado'}
              </Text>
            </View>
            
            {connectionStatus.connected && connectionStatus.url && (
              <>
                <Text style={styles.statusUrl}>{connectionStatus.url}</Text>
                {connectionStatus.latency !== undefined && (
                  <Text style={styles.statusLatency}>
                    Latencia: {connectionStatus.latency}ms
                  </Text>
                )}
              </>
            )}
          </View>
        )}

        {/* Auto-detección */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔍 Detección Automática</Text>
          <Text style={styles.sectionDescription}>
            Busca automáticamente el servidor en tu red local
          </Text>
          
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleAutoDiscover}
            disabled={discovering}
          >
            {discovering ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Buscar Servidor</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Configuración Manual */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Configuración Manual</Text>
          <Text style={styles.sectionDescription}>
            Ingresa la IP y puerto de tu servidor
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Dirección IP</Text>
            <TextInput
              style={styles.input}
              value={ip}
              onChangeText={setIp}
              placeholder="192.168.1.100"
              placeholderTextColor="#999"
              keyboardType="numeric"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Puerto</Text>
            <TextInput
              style={styles.input}
              value={port}
              onChangeText={setPort}
              placeholder="8000"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>

          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={handleManualConfig}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Conectar</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Probar Conexión */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={handleTestConnection}
          >
            <Text style={styles.buttonTextSecondary}>Probar Conexión Actual</Text>
          </TouchableOpacity>
        </View>

        {/* Ayuda */}
        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>💡 Ayuda</Text>
          <Text style={styles.helpText}>
            • Asegúrate de estar en la misma red WiFi que tu servidor
          </Text>
          <Text style={styles.helpText}>
            • Para encontrar tu IP: ipconfig (Windows) o ifconfig (Mac/Linux)
          </Text>
          <Text style={styles.helpText}>
            • El puerto por defecto de Laravel es 8000
          </Text>
          <Text style={styles.helpText}>
            • NO uses localhost, usa tu IP local (ej: 192.168.1.100)
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statusCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 2,
  },
  statusConnected: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
  },
  statusDisconnected: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  dotConnected: {
    backgroundColor: '#4caf50',
  },
  dotDisconnected: {
    backgroundColor: '#f44336',
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusUrl: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  statusLatency: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  buttonPrimary: {
    backgroundColor: '#007AFF',
  },
  buttonSecondary: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonTextSecondary: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  helpSection: {
    backgroundColor: '#fff3cd',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ffc107',
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 12,
  },
  helpText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 8,
    lineHeight: 20,
  },
});
