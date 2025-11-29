# 🔌 Configuración de API - Maes3 Mobile

## 📍 Configurar la URL Base

### 1. Obtener tu IP Local

**Windows:**
```bash
ipconfig
```
Busca "Dirección IPv4" en la sección de tu adaptador de red WiFi.

**Mac/Linux:**
```bash
ifconfig
```
Busca "inet" en la sección de tu adaptador de red.

Ejemplo: `192.168.1.100`

### 2. Actualizar config/api.ts

Abre el archivo `config/api.ts` y cambia la línea 3:

```typescript
BASE_URL: 'http://TU_IP_AQUI:8000/api/v1',
```

Ejemplo:
```typescript
BASE_URL: 'http://192.168.1.100:8000/api/v1',
```

⚠️ **IMPORTANTE**: 
- NO uses `localhost` - no funcionará en dispositivos móviles
- Asegúrate de que tu computadora y dispositivo estén en la misma red WiFi
- El puerto debe coincidir con tu servidor Laravel (por defecto 8000)

## 🛣️ Estructura de Rutas

Tu API Laravel tiene la siguiente estructura:

### Rutas Públicas (sin autenticación)
```
POST /api/v1/auth/login
POST /api/v1/auth/register
```

### Rutas Protegidas (requieren auth:sanctum)

#### Autenticación
```
POST /api/v1/auth/logout
POST /api/v1/auth/refresh
GET  /api/v1/auth/verify
```

#### Usuario
```
GET  /api/v1/user/profile
PUT  /api/v1/user/profile
POST /api/v1/user/change-password
GET  /api/v1/user/stats
GET  /api/v1/users/search
GET  /api/v1/users/{id}
```

#### Feed
```
GET /api/v1/feed
GET /api/v1/feed/topic/{topic}
GET /api/v1/feed/search
GET /api/v1/feed/trending
```

#### Mobile (Optimizado para app móvil)
```
GET  /api/v1/mobile/init
GET  /api/v1/mobile/config
GET  /api/v1/mobile/feed
GET  /api/v1/mobile/trending
GET  /api/v1/mobile/search
GET  /api/v1/mobile/item/{type}/{id}
GET  /api/v1/mobile/topics
GET  /api/v1/mobile/topics/{topic}
GET  /api/v1/mobile/profile/{username}
PUT  /api/v1/mobile/profile
GET  /api/v1/mobile/my-content
GET  /api/v1/mobile/stats
POST /api/v1/mobile/toggle-reaction
POST /api/v1/mobile/add-comment
GET  /api/v1/mobile/notifications
POST /api/v1/mobile/notifications/{id}/read
```

#### Media (S3)
```
POST   /api/v1/media/upload
DELETE /api/v1/media/{key}
GET    /api/v1/media/signed-url/{key}
POST   /api/v1/media/process-image
```

#### AI (Lambda)
```
GET  /api/v1/ai/recommendations
POST /api/v1/ai/analyze-content
POST /api/v1/ai/summarize
POST /api/v1/ai/detect-topics
POST /api/v1/ai/process-async
POST /api/v1/ai/tutor/generate-questions
POST /api/v1/ai/tutor/evaluate
```

#### Notificaciones (SQS)
```
POST /api/v1/notifications/send
POST /api/v1/notifications/broadcast
```

## 📦 Servicios Disponibles en la App

### 1. authService
```typescript
import authService from './services/auth.service';

// Login
await authService.login({ email, password });

// Registro
await authService.register({ username, email, password, password_confirmation });

// Logout
await authService.logout();
```

### 2. mobileService
```typescript
import mobileService from './services/mobile.service';

// Datos iniciales
await mobileService.init();

// Feed
await mobileService.getFeed(page, limit);

// Buscar
await mobileService.search(query);

// Reacciones
await mobileService.toggleReaction({ entity_type, entity_id, type });

// Comentarios
await mobileService.addComment({ entity_type, entity_id, content });

// Perfil
await mobileService.getProfile(username);

// Estadísticas
await mobileService.getStats();

// Notificaciones
await mobileService.getNotifications();
```

### 3. userService
```typescript
import userService from './services/user.service';

// Perfil
await userService.getProfile();

// Actualizar perfil
await userService.updateProfile({ account_name, bio, avatar });

// Cambiar contraseña
await userService.changePassword({ current_password, new_password, new_password_confirmation });

// Buscar usuarios
await userService.search(query);
```

### 4. feedService
```typescript
import feedService from './services/feed.service';

// Feed general
await feedService.getFeed(page, limit);

// Por tema
await feedService.getByTopic(topic, page, limit);

// Buscar
await feedService.search(query, page, limit);

// Trending
await feedService.getTrending(period);
```

### 5. mediaService
```typescript
import mediaService from './services/media.service';

// Subir archivo
const formData = new FormData();
formData.append('file', file);
await mediaService.upload(formData);

// Eliminar
await mediaService.delete(key);

// URL firmada
await mediaService.getSignedUrl(key);

// Procesar imagen
await mediaService.processImage({ url, width, height, quality });
```

### 6. aiService
```typescript
import aiService from './services/ai.service';

// Recomendaciones
await aiService.getRecommendations();

// Analizar contenido
await aiService.analyzeContent({ content, type });

// Resumir
await aiService.summarize({ text, maxLength });

// Detectar temas
await aiService.detectTopics({ text, maxTopics });

// Tutor IA
await aiService.generateTutorQuestions({ nodeId, difficulty, count });
await aiService.evaluateAnswer({ questionId, answer });
```

### 7. contentService
```typescript
import contentService from './services/content.service';

// Crear nodo
await contentService.createNode({ title, topic, description, cover_image });

// Crear roadmap
await contentService.createRoadmap({ name, description, tags, cover_image });
```

## 🔐 Autenticación

### Flujo de Autenticación

1. **Login/Registro**
   - Usuario envía credenciales a `/api/v1/auth/login` o `/api/v1/auth/register`
   - Backend devuelve token JWT
   - Token se guarda en AsyncStorage
   - Usuario es redirigido al feed

2. **Peticiones Autenticadas**
   - El token se incluye automáticamente en el header `Authorization: Bearer {token}`
   - Esto lo maneja `api.service.ts` con interceptors

3. **Token Expirado**
   - Si el backend devuelve 401, el token expiró
   - La app redirige automáticamente al login
   - Usuario debe volver a iniciar sesión

### Configurar Laravel Sanctum

Asegúrate de que tu backend Laravel tenga configurado Sanctum:

```php
// config/sanctum.php
'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', sprintf(
    '%s%s',
    'localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1',
    env('APP_URL') ? ','.parse_url(env('APP_URL'), PHP_URL_HOST) : ''
))),
```

## 🧪 Probar la Conexión

### 1. Verificar que el Backend esté Corriendo

```bash
# En tu proyecto Laravel
php artisan serve
```

Deberías ver: `Server running on [http://127.0.0.1:8000]`

### 2. Probar desde la Terminal

```bash
# Reemplaza con tu IP
curl http://192.168.1.100:8000/api/v1/mobile/config
```

Si funciona, deberías ver una respuesta JSON.

### 3. Probar desde la App

1. Abre la app en Expo Go
2. Intenta hacer login
3. Si hay error, revisa los logs en la terminal de Expo

## ⚠️ Problemas Comunes

### "Network request failed"

**Causa**: La app no puede conectarse al backend

**Soluciones**:
1. Verifica que uses tu IP, no `localhost`
2. Asegúrate de estar en la misma red WiFi
3. Verifica que el backend esté corriendo
4. Desactiva temporalmente el firewall

### "401 Unauthorized"

**Causa**: Token inválido o expirado

**Soluciones**:
1. Vuelve a iniciar sesión
2. Verifica que Laravel Sanctum esté configurado
3. Revisa que el token se esté enviando en los headers

### CORS Error

**Causa**: Laravel no permite peticiones desde tu app

**Solución**: Configura CORS en Laravel

```php
// config/cors.php
'paths' => ['api/*'],
'allowed_origins' => ['*'], // En producción, especifica dominios
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => true,
```

### "Connection timeout"

**Causa**: El servidor tarda mucho en responder

**Soluciones**:
1. Verifica tu conexión a internet
2. Aumenta el timeout en `config/api.ts`:
```typescript
TIMEOUT: 60000, // 60 segundos
```

## 📝 Ejemplo de Uso Completo

```typescript
import { useState } from 'react';
import authService from '../services/auth.service';
import mobileService from '../services/mobile.service';
import Toast from 'react-native-toast-message';

const MiComponente = () => {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      // 1. Login
      await authService.login({
        email: 'user@example.com',
        password: 'password123'
      });

      // 2. Obtener datos iniciales
      const initData = await mobileService.init();
      console.log('Usuario:', initData.data.user);
      console.log('Feed:', initData.data.feed);

      // 3. Mostrar éxito
      Toast.show({
        type: 'success',
        text1: '¡Bienvenido!',
      });

    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo iniciar sesión',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button title="Login" onPress={handleLogin} loading={loading} />
  );
};
```

## 🚀 Producción

Cuando despliegues a producción, actualiza la URL:

```typescript
// config/api.ts
BASE_URL: 'https://api.tudominio.com/api/v1',
```

Y asegúrate de:
- Usar HTTPS
- Configurar CORS correctamente
- Configurar variables de entorno
- Implementar rate limiting
- Monitorear logs de errores

---

**¡Tu API está lista para ser consumida por la app móvil!** 🎉
