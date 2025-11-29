# Maes3 Mobile - Red Social de Aprendizaje

Aplicación móvil para la plataforma Maes3, una red social enfocada en el aprendizaje colaborativo mediante nodos y roadmaps.

## 🚀 Características

- **Autenticación**: Login y registro de usuarios
- **Feed**: Visualización de nodos y roadmaps en tiempo real
- **Búsqueda**: Encuentra contenido por título, descripción o tema
- **Creación de Contenido**: Crea nodos y roadmaps desde la app
- **Interacciones**: Da likes y comenta en el contenido
- **Perfil**: Visualiza tus estadísticas y contenido creado
- **Notificaciones**: Mantente al día con la actividad

## 📋 Requisitos Previos

- Node.js 18+
- npm o yarn
- Expo CLI
- Dispositivo físico o emulador (Android/iOS)

## 🛠️ Instalación

1. **Instalar dependencias**:
```bash
npm install
```

2. **Configurar la API**:
Edita el archivo `config/api.ts` y actualiza la URL base de tu API:
```typescript
export const API_CONFIG = {
  BASE_URL: 'https://tu-api.com/api/v1', // Cambia esta URL
  // ...
};
```

3. **Iniciar el servidor de desarrollo**:
```bash
npm start
```

4. **Ejecutar en dispositivo**:
- **Android**: Presiona `a` o ejecuta `npm run android`
- **iOS**: Presiona `i` o ejecuta `npm run ios`
- **Web**: Presiona `w` o ejecuta `npm run web`

## 📱 Estructura del Proyecto

```
maes3-mobile/
├── app/                      # Pantallas de la aplicación
│   ├── (tabs)/              # Navegación por pestañas
│   │   ├── index.tsx        # Feed principal
│   │   ├── explore.tsx      # Búsqueda
│   │   ├── create.tsx       # Crear contenido
│   │   └── profile.tsx      # Perfil de usuario
│   ├── auth/                # Autenticación
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── item/[type]/[id].tsx # Detalles de item
│   ├── my-content.tsx       # Mi contenido
│   ├── settings.tsx         # Configuración
│   └── notifications.tsx    # Notificaciones
├── components/              # Componentes reutilizables
│   ├── FeedCard.tsx
│   ├── Button.tsx
│   ├── Input.tsx
│   └── LoadingScreen.tsx
├── contexts/                # Contextos de React
│   └── AuthContext.tsx      # Autenticación global
├── services/                # Servicios de API
│   ├── api.service.ts       # Cliente HTTP base
│   ├── auth.service.ts      # Autenticación
│   ├── mobile.service.ts    # Endpoints mobile
│   └── content.service.ts   # Creación de contenido
└── config/                  # Configuración
    └── api.ts               # Configuración de API
```

## 🔑 Endpoints de la API

La aplicación consume los siguientes endpoints:

### Autenticación
- `POST /login` - Iniciar sesión
- `POST /register` - Registrar usuario
- `POST /logout` - Cerrar sesión

### Mobile
- `GET /mobile/init` - Datos iniciales
- `GET /mobile/feed` - Feed paginado
- `POST /mobile/toggle-reaction` - Like/Dislike
- `POST /mobile/add-comment` - Agregar comentario
- `GET /mobile/item/{type}/{id}` - Detalles de item
- `GET /mobile/search` - Buscar contenido
- `GET /mobile/profile/{username}` - Perfil de usuario
- `GET /mobile/trending` - Contenido trending
- `GET /mobile/topics` - Temas disponibles
- `PUT /mobile/profile` - Actualizar perfil
- `GET /mobile/my-content` - Mi contenido
- `GET /mobile/stats` - Estadísticas
- `GET /mobile/notifications` - Notificaciones

### Contenido
- `POST /nodes` - Crear nodo
- `POST /roadmaps` - Crear roadmap

## 🎨 Características de UI/UX

- **Diseño Moderno**: Interfaz limpia y minimalista
- **Navegación Intuitiva**: Tabs para acceso rápido
- **Feedback Visual**: Toasts y estados de carga
- **Pull to Refresh**: Actualiza el contenido deslizando
- **Infinite Scroll**: Carga automática de más contenido
- **Optimistic Updates**: Actualizaciones instantáneas en UI

## 🔐 Autenticación

La aplicación utiliza tokens JWT para la autenticación:
- El token se almacena en AsyncStorage
- Se incluye automáticamente en todas las peticiones
- Redirección automática al login si el token expira

## 📝 Flujo de Usuario

1. **Login/Registro**: El usuario inicia sesión o crea una cuenta
2. **Feed**: Ve el contenido más reciente de la comunidad
3. **Explorar**: Busca nodos y roadmaps específicos
4. **Crear**: Publica nuevo contenido (nodos o roadmaps)
5. **Interactuar**: Da likes y comenta en el contenido
6. **Perfil**: Revisa sus estadísticas y contenido creado

## 🐛 Solución de Problemas

### Error de conexión a la API
- Verifica que la URL en `config/api.ts` sea correcta
- Asegúrate de que el servidor Laravel esté ejecutándose
- En desarrollo local, usa la IP de tu máquina en lugar de `localhost`

### Problemas con AsyncStorage
```bash
npx expo install @react-native-async-storage/async-storage
```

### Problemas con iconos
```bash
npx expo install @expo/vector-icons
```

## 📦 Dependencias Principales

- **expo**: Framework para React Native
- **expo-router**: Navegación basada en archivos
- **axios**: Cliente HTTP
- **@react-native-async-storage/async-storage**: Almacenamiento local
- **react-native-toast-message**: Notificaciones toast

## 🚀 Deployment

### Android
```bash
eas build --platform android
```

### iOS
```bash
eas build --platform ios
```

## 📄 Licencia

Este proyecto es parte de Maes3.

## 👥 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para soporte, contacta al equipo de desarrollo o abre un issue en el repositorio.
