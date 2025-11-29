# 🚀 Quick Start - Maes3 Mobile

## Inicio Rápido en 5 Minutos

### 1️⃣ Configurar la API (IMPORTANTE)

Abre `config/api.ts` y cambia la URL:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://192.168.1.XXX:8000/api/v1', // ⚠️ Cambia por tu IP
  // ...
};
```

**¿Cómo obtener tu IP?**
- Windows: Abre CMD → `ipconfig` → Busca "IPv4"
- Mac: Terminal → `ifconfig` → Busca "inet"
- Ejemplo: `192.168.1.100`

### 2️⃣ Instalar y Ejecutar

```bash
# Instalar dependencias
npm install

# Iniciar la app
npm start
```

### 3️⃣ Abrir en tu Dispositivo

1. Instala **Expo Go** desde Play Store o App Store
2. Escanea el QR que aparece en la terminal
3. ¡Listo! La app se abrirá

## 📱 Funcionalidades Disponibles

### ✅ Autenticación
- **Login**: Inicia sesión con email y contraseña
- **Registro**: Crea una cuenta nueva
- **Logout**: Cierra sesión desde el perfil

### ✅ Feed
- Ver nodos y roadmaps de la comunidad
- Pull to refresh (desliza hacia abajo)
- Scroll infinito (carga automática)
- Dar likes
- Comentar

### ✅ Búsqueda
- Buscar por título, descripción o tema
- Filtrar resultados
- Ver detalles de cualquier item

### ✅ Crear Contenido
- **Nodos**: Crea contenido educativo
  - Título
  - Tema/Categoría
  - Descripción
  - Imagen de portada (URL)

- **Roadmaps**: Crea rutas de aprendizaje
  - Nombre
  - Descripción
  - Etiquetas
  - Imagen de portada (URL)

### ✅ Perfil
- Ver tus estadísticas
- Acceder a tu contenido
- Configuración
- Cerrar sesión

### ✅ Detalles de Item
- Ver información completa
- Dar like/dislike
- Comentar
- Ver comentarios de otros usuarios
- Ver nodos en un roadmap

## 🎯 Flujo de Usuario Típico

```
1. Abrir app → Login/Registro
2. Ver feed → Explorar contenido
3. Dar like → Comentar
4. Buscar → Encontrar temas específicos
5. Crear → Publicar nodo o roadmap
6. Perfil → Ver estadísticas
```

## 🔧 Configuración del Backend

Tu API Laravel debe tener estas rutas:

```php
// Autenticación (sin middleware)
POST /api/v1/login
POST /api/v1/register

// Mobile (con auth:sanctum)
GET  /api/v1/mobile/init
GET  /api/v1/mobile/feed
POST /api/v1/mobile/toggle-reaction
POST /api/v1/mobile/add-comment
GET  /api/v1/mobile/item/{type}/{id}
GET  /api/v1/mobile/search
GET  /api/v1/mobile/profile/{username}
GET  /api/v1/mobile/my-content
GET  /api/v1/mobile/stats
GET  /api/v1/mobile/notifications

// Contenido
POST /api/v1/nodes
POST /api/v1/roadmaps
```

## 🎨 Estructura de Respuestas de la API

### Login/Register
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "username": "usuario",
    "email": "user@example.com"
  }
}
```

### Feed
```json
{
  "success": true,
  "data": [
    {
      "id": "node_123",
      "type": "node",
      "title": "Título del nodo",
      "description": "Descripción...",
      "cover_image": "https://...",
      "topic": "Programación",
      "author": {
        "username": "autor",
        "avatar": "https://..."
      },
      "stats": {
        "likes": 10,
        "comments": 5
      },
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### Toggle Reaction
```json
{
  "success": true,
  "action": "added", // "added", "removed", "changed"
  "data": {
    "likes_count": 11,
    "dislikes_count": 2,
    "user_reaction": "like" // "like", "dislike", null
  }
}
```

## 🐛 Solución Rápida de Problemas

### ❌ "Network request failed"
```
✅ Solución:
1. Verifica que uses tu IP, no "localhost"
2. Asegúrate de estar en la misma WiFi
3. Verifica que el backend esté corriendo
```

### ❌ "Unauthorized" o 401
```
✅ Solución:
1. El token expiró
2. Vuelve a iniciar sesión
3. Verifica que Laravel Sanctum esté configurado
```

### ❌ CORS Error
```
✅ Solución en Laravel:
// config/cors.php
'paths' => ['api/*'],
'allowed_origins' => ['*'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
```

### ❌ Imágenes no cargan
```
✅ Solución:
1. Usa URLs completas (https://...)
2. Verifica que las URLs sean válidas
3. En desarrollo, puedes usar placeholders
```

## 📝 Datos de Prueba

Para probar la app, puedes usar estos datos:

### Usuario de Prueba
```
Email: test@example.com
Password: password123
```

### URLs de Imágenes de Ejemplo
```
https://picsum.photos/400/300
https://via.placeholder.com/400x300
https://source.unsplash.com/400x300/?programming
```

## 🎯 Próximos Pasos

1. **Personaliza los colores**: Edita `constants/colors.ts`
2. **Agrega más funcionalidades**: Sigue la estructura existente
3. **Mejora el diseño**: Modifica los estilos en cada componente
4. **Agrega validaciones**: Usa los utils en `utils/formatters.ts`
5. **Optimiza el rendimiento**: Usa React.memo() cuando sea necesario

## 📚 Archivos Importantes

```
config/api.ts          → Configuración de la API ⚠️
app/_layout.tsx        → Navegación y autenticación
contexts/AuthContext   → Estado global de auth
services/              → Llamadas a la API
components/            → Componentes reutilizables
```

## 💡 Tips Pro

1. **Shake device** → Abre menú de desarrollo
2. **r** en terminal → Reload app
3. **j** en terminal → Abre debugger
4. **m** en terminal → Toggle menu
5. **Cmd/Ctrl + D** → Developer menu (emulador)

## 🚀 ¡Listo para Empezar!

```bash
npm start
```

Escanea el QR y empieza a usar la app. Si tienes problemas, revisa `GUIA_DESARROLLO.md` para más detalles.

---

**¿Necesitas ayuda?** Revisa los logs en la terminal de Expo para ver errores detallados.
