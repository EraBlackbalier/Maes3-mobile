# Maes3 Mobile App

Aplicación móvil de Maes3 - Plataforma educativa con auto-detección de servidor Laravel.

## Funciones de la Aplicación

### Autenticación y Seguridad
- Registro de nuevos usuarios con validación de datos
- Inicio de sesión con credenciales (email y contraseña)
- Autenticación segura mediante Laravel Sanctum
- Cierre de sesión y gestión de tokens de autenticación
- Almacenamiento seguro de credenciales en el dispositivo

### Gestión de Perfil
- Visualización de información del perfil del usuario
- Edición de datos personales (nombre, email, biografía)
- Actualización de foto de perfil
- Cambio de contraseña
- Visualización de estadísticas del usuario

### Conexión con Servidor
- Auto-detección automática del servidor Laravel en la red local
- Configuración manual de IP y puerto del servidor
- Prueba de conectividad con el servidor
- Indicador visual del estado de conexión
- Adaptación automática a cambios de red WiFi
- Almacenamiento persistente de la configuración del servidor

### Feed de Contenido
- Visualización de publicaciones educativas
- Scroll infinito con carga paginada de contenido
- Actualización mediante pull-to-refresh
- Filtrado de contenido por categorías
- Búsqueda de publicaciones
- Visualización de imágenes y multimedia en las publicaciones

### Interacción Social
- Sistema de likes en publicaciones
- Comentarios en publicaciones
- Compartir contenido
- Seguir y dejar de seguir a otros usuarios
- Notificaciones de interacciones

### Navegación
- Navegación entre pantallas mediante Expo Router
- Pantalla de inicio (Home)
- Pantalla de perfil
- Pantalla de configuración
- Pantalla de búsqueda
- Navegación por pestañas (tabs)
- Stack de navegación para vistas detalladas

### Almacenamiento Local
- Caché de datos del usuario
- Almacenamiento de preferencias de la aplicación
- Persistencia de la configuración del servidor
- Gestión de tokens de autenticación
- Almacenamiento de estado de la sesión
