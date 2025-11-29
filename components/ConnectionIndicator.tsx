import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import serverDiscoveryService from '../services/server-discovery.service';

interface ConnectionIndicatorProps {
  showUrl?: boolean;
  autoCheck?: boolean;
  checkInterval?: number;
}

export default function ConnectionIndicator({
  showUrl = false,
  autoCheck = true,
  checkInterval = 30000, // 30 segundos
}: ConnectionIndicatorProps) {
  const router = useRouter();
  const [status, setStatus] = useState<{
    connected: boolean;
    url: string | null;
    latency?: number;
  } | null>(null);

  useEffect(() => {
    checkConnection();

    if (autoCheck) {
      const interval = setInterval(checkConnection, checkInterval);
      return () => clearInterval(interval);
    }
  }, [autoCheck, checkInterval]);

  const checkConnection = async () => {
    try {
      const connectionStatus = await serverDiscoveryService.checkConnectionStatus();
      setStatus(connectionStatus);
    } catch (error) {
      console.error('Error checking connection:', error);
      setStatus({ connected: false, url: null });
    }
  };

  const handlePress = () => {
    router.push('/settings/server-config' as any);
  };

  if (!status) {
    return null;
  }

  return (
    <TouchableOpacity
      style={[
        styles.container,
        status.connected ? styles.connected : styles.disconnected,
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View
          style={[
            styles.dot,
            status.connected ? styles.dotConnected : styles.dotDisconnected,
          ]}
        />
        <View style={styles.textContainer}>
          <Text style={styles.statusText}>
            {status.connected ? 'Conectado' : 'Sin conexión'}
          </Text>
          {showUrl && status.url && (
            <Text style={styles.urlText} numberOfLines={1}>
              {status.url}
            </Text>
          )}
          {status.connected && status.latency !== undefined && (
            <Text style={styles.latencyText}>{status.latency}ms</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  connected: {
    backgroundColor: '#e8f5e9',
  },
  disconnected: {
    backgroundColor: '#ffebee',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  dotConnected: {
    backgroundColor: '#4caf50',
  },
  dotDisconnected: {
    backgroundColor: '#f44336',
  },
  textContainer: {
    flex: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  urlText: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  latencyText: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
});
