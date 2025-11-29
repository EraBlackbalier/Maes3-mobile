# Guía de Desarrollo - Maes3 Mobile

## 🎯 Configuración Inicial

### 1. Configurar la URL de la API

Edita `config/api.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://TU_IP:8000/api/v1', // Usa tu IP local, no localhost
  // ...
};
```

**Importante**: En desarrollo móvil, `localhost` no funciona. Usa la IP de tu máquina:
- Windows: `ipconfig` → Busca "IPv4 Address"
- Mac/Linux: `ifconfig` → Busca "inet"

Ejemplo: `http://192.168.1.100:8000/api/v1`

### 2. Verificar el Backend Laravel

Asegúrate de que tu API Laravel esté corriendo y tenga las rutas configuradas:

```php
// routes/api.php
Route::prefix('v1')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/register', [AuthController::class, 'register']);
    
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/mobile/init', [MobileController::class, 'init']);
        Route::get('/mobile/feed', [MobileController::class, 'feed']);
        // ... más rutas
    });
});
```

### 3. Configurar CORS en Laravel

En `config/cors.php`:

```php
'paths' => ['api/*'],
'allowed_origins' => ['*'], // En producción, especifica dominios
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
```

## 🚀 Ejecutar la Aplicación

```bash
# Instalar dependencias
npm install

# Iniciar Expo
npm start

# Escanea el QR con Expo Go (Android/iOS)
# O presiona 'a' para Android, 'i' para iOS
```

## 📱 Flujo de Autenticación

1. Usuario abre la app → Ve pantalla de login
2. Ingresa credenciales → POST `/api/v1/login`
3. Backend devuelve token JWT
4. Token se guarda en AsyncStorage
5. Usuario es redirigido al feed
6. Todas las peticiones incluyen el token en headers

## 🔧 Estructura de Servicios

### API Service (Base)
```typescript
// services/api.service.ts
- Maneja interceptors
- Agrega token automáticamente
- Maneja errores 401 (token expirado)
```

### Auth Service
```typescript
// services/auth.service.ts
- login(credentials)
- register(data)
- logout()
```

### Mobile Service
```typescript
// services/mobile.service.ts
- init() - Datos iniciales
- getFeed() - Feed paginado
- toggleReaction() - Like/Dislike
- addComment() - Comentar
- search() - Buscar contenido
```

### Content Service
```typescript
// services/content.service.ts
- createNode() - Crear nodo
- createRoadmap() - Crear roadmap
```

## 🎨 Componentes Principales

### FeedCard
Tarjeta para mostrar nodos y roadmaps en el feed.

```tsx
<FeedCard
  item={feedItem}
  onPress={() => navigate to detail}
  onLike={() => toggle like}
  onComment={() => navigate to comments}
/>
```

### Input
Campo de entrada con validación y estilos consistentes.

```tsx
<Input
  label="Email"
  value={email}
  onChangeText={setEmail}
  icon="mail-outline"
  error={errors.email}
/>
```

### Button
Botón con variantes y estados de carga.

```tsx
<Button
  title="Iniciar Sesión"
  onPress={handleLogin}
  loading={loading}
  variant="primary"
/>
```

## 📄 Pantallas Principales

### Feed (index.tsx)
- Muestra nodos y roadmaps
- Pull to refresh
- Infinite scroll
- Navegación a detalles

### Explore (explore.tsx)
- Barra de búsqueda
- Resultados filtrados
- Búsqueda en tiempo real

### Create (create.tsx)
- Toggle entre Nodo/Roadmap
- Formularios validados
- Subida de imágenes (URL)

### Profile (profile.tsx)
- Estadísticas del usuario
- Acceso a mi contenido
- Configuración
- Logout

## 🔐 Manejo de Autenticación

### AuthContext
Provee estado de autenticación global:

```tsx
const { user, isAuthenticated, login, logout } = useAuth();
```

### Protección de Rutas
En `app/_layout.tsx`:

```tsx
// Si no está autenticado → /auth/login
// Si está autenticado → /(tabs)
```

## 🎯 Mejores Prácticas

### 1. Manejo de Errores
```tsx
try {
  await service.method();
} catch (error: any) {
  Toast.show({
    type: 'error',
    text1: 'Error',
    text2: error.message || 'Mensaje por defecto',
  });
}
```

### 2. Estados de Carga
```tsx
const [loading, setLoading] = useState(false);

const handleAction = async () => {
  setLoading(true);
  try {
    // acción
  } finally {
    setLoading(false);
  }
};
```

### 3. Optimistic Updates
```tsx
// Actualizar UI inmediatamente
setData(prev => [...prev, newItem]);

// Luego sincronizar con servidor
await api.create(newItem);
```

## 🐛 Debugging

### Ver logs
```bash
# En la terminal de Expo
# Los console.log aparecerán aquí
```

### React Native Debugger
```bash
# Instalar
npm install -g react-devtools

# Ejecutar
react-devtools
```

### Network Inspector
En Expo Go:
1. Shake device
2. Debug Remote JS
3. Abre Chrome DevTools

## 📦 Agregar Nuevas Funcionalidades

### 1. Crear nueva pantalla
```bash
# Crear archivo en app/
app/nueva-pantalla.tsx
```

### 2. Agregar al Stack
```tsx
// app/_layout.tsx
<Stack.Screen 
  name="nueva-pantalla" 
  options={{ title: 'Título' }} 
/>
```

### 3. Navegar
```tsx
import { useRouter } from 'expo-router';

const router = useRouter();
router.push('/nueva-pantalla');
```

## 🚀 Build para Producción

### Android
```bash
# Configurar en app.json
eas build --platform android

# O generar APK local
npm run android -- --variant=release
```

### iOS
```bash
eas build --platform ios
```

## 📚 Recursos

- [Expo Docs](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [React Navigation](https://reactnavigation.org/)

## ⚠️ Problemas Comunes

### "Network request failed"
- Verifica que uses IP en lugar de localhost
- Asegúrate de estar en la misma red WiFi
- Verifica que el backend esté corriendo

### "Token expired"
- El token JWT expiró
- La app redirige automáticamente al login
- Vuelve a iniciar sesión

### "Cannot read property of undefined"
- Verifica que la respuesta de la API tenga la estructura esperada
- Agrega optional chaining: `data?.property`

### Imágenes no cargan
- Verifica que las URLs sean válidas
- Usa HTTPS en producción
- Agrega placeholder mientras carga

## 💡 Tips

1. **Hot Reload**: Guarda archivos para ver cambios instantáneos
2. **Fast Refresh**: Mantiene el estado al recargar
3. **TypeScript**: Usa tipos para evitar errores
4. **Componentes**: Reutiliza componentes cuando sea posible
5. **Performance**: Usa `React.memo()` para componentes pesados
