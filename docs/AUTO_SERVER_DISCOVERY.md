# 🔍 Auto-Detección de Servidor Laravel

## 📋 Descripción

La app móvil de Maes3 ahora incluye un sistema de **auto-detección automática** del servidor Laravel. Ya no necesitas cambiar manualmente la IP cada vez que cambias de red WiFi.

## ✨ Características

### 1. Detección Automática
- 🔍 Busca automáticamente el servidor Laravel en tu red local
- 🌐 Prueba múltiples IPs y puertos comunes
- 💾 Guarda la configuración detectada para uso futuro
- ⚡ Verifica que la conexión guardada siga funcionando

### 2. Configuración Manual
- ⚙️ Pantalla de configuración para establecer IP y puerto manualmente
- ✅ Validación de conexión antes de guardar
- 🔄 Opción para forzar nueva búsqueda

### 3. Indicador de Conexión
- 🟢 Muestra el estado de conexión en tiempo real
- 📊 Indica latencia de la conexión
- 🔴 Alerta cuando no hay conexión

## 🚀 Cómo Funciona

### Proceso de Detección

1. **Al iniciar la app**:
   - Verifica si hay una URL guardada
   - Si existe, prueba que siga funcionando
   - Si no funciona, busca automáticamente

2. **Búsqueda automática**:
   - Obtiene la IP del dispositivo móvil
   - Genera posibles IPs del servidor basándose en la subred
   - Prueba cada IP con puertos comunes (8000, 8080, 80, 3000)
   - Guarda la primera que responda correctamente

3. **Validación**:
   - Hace peticiones a endpoints de salud (`/api/v1/mobile/config`)
   - Acepta respuestas válidas (status < 500)
   - Mide latencia de la conexión

## 📱 Uso

### Detección Automática

La app detecta automáticamente el servidor al iniciar. No necesitas hacer nada.

```typescript
// El servicio se inicializa automáticamente
import apiService from './services/api.service';

// Todas las peticiones usan la URL detectada
const response = await apiService.get('/mobile/feed');
```

### Configuración Manual

Si la detección automática falla, puedes configurar manualmente:

1. Ve a **Configuración del Servidor** (Settings > Server Config)
2. Ingresa tu IP local (ej: `192.168.1.100`)
3. Ingresa el puerto (por defecto: `8000`)
4. Presiona **Conectar**

O desde código:

```typescript
import { setManualServer } from './config/api';

// Configurar manualmente
const success = await setManualServer('192.168.1.100', 8000);
if (success) {
  console.log('Servidor configurado correctamente');
}
```

### Forzar Nueva Búsqueda

Si cambias de red WiFi:

```typescript
import { rediscoverServer } from './config/api';

// Forzar nueva búsqueda
const newUrl = await rediscoverServer();
if (newUrl) {
  console.log('Nuevo servidor encontrado:', newUrl);
}
```

### Verificar Estado de Conexión

```typescript
import serverDiscoveryService from './services/server-discovery.service';

const status = await serverDiscoveryService.checkConnectionStatus();
console.log('Conectado:', status.connected);
console.log('URL:', status.url);
console.log('Latencia:', status.latency);
```

## 🎨 Componentes

### ConnectionIndicator

Muestra el estado de conexión en cualquier pantalla:

```tsx
import ConnectionIndicator from '../components/ConnectionIndicator';

function MyScreen() {
  return (
    <View>
      <ConnectionIndicator 
        showUrl={true}        // Mostrar URL completa
        autoCheck={true}      // Verificar automáticamente
        checkInterval={30000} // Cada 30 segundos
      />
      {/* Resto de tu pantalla */}
    </View>
  );
}
```

### ServerConfigScreen

Pantalla completa de configuración:

```tsx
// Navegar a la pantalla
import { useRouter } from 'expo-router';

const router = useRouter();
router.push('/settings/server-config');
```

## 🔧 API

### ServerDiscoveryService

```typescript
import serverDiscoveryService from './services/server-discovery.service';

// Obtener URL base (detecta automáticamente si es necesario)
const url = await serverDiscoveryService.getBaseUrl();

// Descubrir servidor en la red
const detectedUrl = await serverDiscoveryService.discoverServer();

// Configurar manualmente
const success = await serverDiscoveryService.setManualUrl('192.168.1.100', 8000);

// Limpiar URL guardada
await serverDiscoveryService.clearSavedUrl();

// Verificar estado
const status = await serverDiscoveryService.checkConnectionStatus();

// Forzar nueva búsqueda
const newUrl = await serverDiscoveryService.forceRediscover();
```

### Config API

```typescript
import { getBaseUrl, rediscoverServer, setManualServer } from './config/api';

// Obtener URL actual
const url = await getBaseUrl();

// Forzar nueva detección
const newUrl = await rediscoverServer();

// Configurar manualmente
const success = await setManualServer('192.168.1.100', 8000);
```

## 🌐 IPs Probadas

El servicio prueba automáticamente estas IPs (basándose en tu red):

1. **IP del dispositivo** - Puede ser la misma máquina
2. **Gateway común** - `192.168.x.1`
3. **IPs de desarrollo** - `192.168.x.100`, `192.168.x.50-150`
4. **Gateway alternativo** - `192.168.x.254`
5. **Emulador Android** - `10.0.2.2` (localhost)
6. **Localhost** - `127.0.0.1`

### Puertos Probados

- `8000` - Puerto por defecto de Laravel
- `8080` - Puerto alternativo común
- `80` - HTTP estándar
- `3000` - Puerto de desarrollo común

## ⚙️ Configuración

### Timeout de Detección

Por defecto, cada intento de conexión espera 3 segundos. Puedes modificarlo en:

```typescript
// services/server-discovery.service.ts
private readonly TIMEOUT = 3000; // Cambiar a 5000 para 5 segundos
```

### Puertos Personalizados

Agregar más puertos a probar:

```typescript
// services/server-discovery.service.ts
private readonly COMMON_PORTS = [8000, 8080, 80, 3000, 9000]; // Agregar 9000
```

### URL por Defecto

Cambiar la URL de fallback:

```typescript
// config/api.ts
const DEFAULT_BASE_URL = 'http://TU_IP_AQUI:8000/api/v1';
```

## 🐛 Solución de Problemas

### "No se encontró servidor"

**Causas posibles**:
- No estás en la misma red WiFi que el servidor
- El servidor Laravel no está corriendo
- Firewall bloqueando las conexiones
- IP del servidor fuera del rango probado

**Soluciones**:
1. Verifica que el servidor esté corriendo: `php artisan serve`
2. Asegúrate de estar en la misma red WiFi
3. Desactiva temporalmente el firewall
4. Configura manualmente la IP

### "Conexión lenta"

**Causas posibles**:
- Red WiFi lenta
- Servidor sobrecargado
- Muchos dispositivos en la red

**Soluciones**:
1. Verifica tu conexión WiFi
2. Reinicia el router
3. Acércate al router WiFi

### "Conexión perdida después de cambiar de red"

**Solución**:
1. Abre la app
2. Ve a Configuración del Servidor
3. Presiona "Buscar Servidor"
4. O configura manualmente la nueva IP

## 📊 Logs y Debugging

El servicio registra información útil en la consola:

```
📡 URL guardada encontrada: http://192.168.1.100:8000/api/v1
✅ Conexión válida con URL guardada
🔍 Iniciando búsqueda automática de servidor...
📱 IP del dispositivo: 192.168.1.50
🌐 Probando 15 posibles IPs...
✓ Servidor responde en http://192.168.1.100:8000/api/v1
✅ ¡Servidor encontrado en http://192.168.1.100:8000/api/v1!
💾 URL guardada: http://192.168.1.100:8000/api/v1
```

## 🎯 Mejores Prácticas

1. **Desarrollo**:
   - Usa detección automática
   - Mantén el servidor Laravel corriendo
   - Verifica los logs de la consola

2. **Testing**:
   - Prueba en diferentes redes WiFi
   - Verifica que funcione después de cambiar de red
   - Prueba la configuración manual

3. **Producción**:
   - Usa una URL fija en producción
   - Considera usar HTTPS
   - Implementa rate limiting

## 🔒 Seguridad

- ✅ Solo prueba IPs en la red local
- ✅ Timeout corto para evitar bloqueos
- ✅ No guarda credenciales, solo la URL
- ✅ Valida respuestas del servidor
- ⚠️ En producción, usa HTTPS y URLs fijas

## 📝 Ejemplo Completo

```tsx
import React, { useEffect, useState } from 'react';
import { View, Text, Button } from 'react-native';
import ConnectionIndicator from '../components/ConnectionIndicator';
import { rediscoverServer } from '../config/api';
import apiService from '../services/api.service';

export default function MyScreen() {
  const [data, setData] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // La URL se detecta automáticamente
      const response = await apiService.get('/mobile/feed');
      setData(response.data);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleRefreshServer = async () => {
    const newUrl = await rediscoverServer();
    if (newUrl) {
      console.log('Servidor actualizado:', newUrl);
      loadData(); // Reintentar carga
    }
  };

  return (
    <View>
      <ConnectionIndicator showUrl={true} />
      
      <Button 
        title="Buscar Servidor" 
        onPress={handleRefreshServer} 
      />
      
      {data && <Text>Datos cargados correctamente</Text>}
    </View>
  );
}
```

## 🎉 Beneficios

- ✅ **Sin configuración manual** - Funciona automáticamente
- ✅ **Adaptable a cambios de red** - Detecta nuevas IPs
- ✅ **Mejor experiencia de usuario** - Sin errores de conexión
- ✅ **Fácil debugging** - Logs claros y detallados
- ✅ **Configuración manual disponible** - Para casos especiales

---

**¡Tu app móvil ahora se conecta automáticamente sin importar tu red WiFi!** 🚀
