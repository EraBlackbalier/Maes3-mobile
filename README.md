# Maes3 Mobile App 📱

App móvil de Maes3 - Plataforma educativa con auto-detección de servidor Laravel.

## ✨ Características Principales

- 🔍 **Auto-detección de servidor**: Encuentra automáticamente tu servidor Laravel sin configuración manual
- 🌐 **Adaptable a cambios de red**: Funciona en cualquier red WiFi
- 🔐 **Autenticación segura**: Login y registro con Laravel Sanctum
- 📊 **Feed personalizado**: Contenido educativo adaptado a tus intereses
- 🎨 **UI moderna**: Interfaz intuitiva y responsive

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## 🔧 Configuración del Servidor

### ⚡ Configuración Manual (Recomendado)

La forma más rápida de conectar tu app con el servidor Laravel:

1. **Inicia tu servidor Laravel**:
   ```bash
   php artisan serve
   ```

2. **Encuentra tu IP local**:
   - Windows: `ipconfig`
   - Mac/Linux: `ifconfig`
   - Busca algo como: `192.168.1.100`

3. **Configura en la app**:
   - Abre la app móvil
   - En la pantalla de login, presiona **"⚙️ Configurar Servidor"**
   - Ingresa tu IP (ej: `192.168.100.74`)
   - Ingresa el puerto (por defecto: `8000`)
   - Presiona **"Conectar"**

4. **¡Listo!** El indicador mostrará 🟢 **Conectado**

### 🔍 Auto-detección (Alternativa)

Si prefieres que la app busque automáticamente:

1. Presiona **"Buscar Servidor"** en la pantalla de configuración
2. La app probará múltiples IPs y puertos
3. Se conectará automáticamente cuando encuentre el servidor

📖 **Guía completa**: [CONFIGURACION_MANUAL.md](CONFIGURACION_MANUAL.md)
📖 **Auto-detección**: [docs/AUTO_SERVER_DISCOVERY.md](docs/AUTO_SERVER_DISCOVERY.md)

## 📚 Documentación

- [Configuración de API](docs/CONFIGURACION_API.md) - Endpoints y servicios disponibles
- [Auto-detección de Servidor](docs/AUTO_SERVER_DISCOVERY.md) - Sistema de detección automática

## 🛠️ Tecnologías

- **React Native** con Expo
- **TypeScript**
- **Expo Router** - Navegación file-based
- **Axios** - Cliente HTTP
- **AsyncStorage** - Almacenamiento local
- **expo-network** - Detección de red

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.
