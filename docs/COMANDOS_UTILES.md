# 🛠️ Comandos Útiles - Maes3 Mobile

## 📦 Instalación y Setup

```bash
# Instalar dependencias
npm install

# Limpiar cache de npm
npm cache clean --force

# Reinstalar node_modules
rm -rf node_modules && npm install

# Limpiar cache de Expo
npx expo start --clear
```

## 🚀 Ejecución

```bash
# Iniciar servidor de desarrollo
npm start

# Iniciar con cache limpio
npm start -- --clear

# Iniciar en modo tunnel (para testing remoto)
npm start -- --tunnel

# Iniciar en Android
npm run android

# Iniciar en iOS
npm run ios

# Iniciar en web
npm run web
```

## 🔧 Desarrollo

```bash
# Verificar errores de TypeScript
npx tsc --noEmit

# Lint del código
npm run lint

# Fix automático de lint
npm run lint -- --fix

# Ver logs en tiempo real
# (Los logs aparecen automáticamente en la terminal)
```

## 📱 Expo CLI

```bash
# Abrir en Android
a (en la terminal de Expo)

# Abrir en iOS
i (en la terminal de Expo)

# Abrir en web
w (en la terminal de Expo)

# Reload app
r (en la terminal de Expo)

# Abrir developer menu
m (en la terminal de Expo)

# Abrir debugger
j (en la terminal de Expo)

# Limpiar cache
shift + c (en la terminal de Expo)
```

## 🐛 Debugging

```bash
# Abrir React DevTools
npx react-devtools

# Ver logs del dispositivo Android
adb logcat

# Ver logs del dispositivo iOS
xcrun simctl spawn booted log stream

# Inspeccionar elemento (web)
npm run web
# Luego F12 en el navegador
```

## 📦 Build y Deploy

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login en Expo
eas login

# Configurar proyecto
eas build:configure

# Build para Android
eas build --platform android

# Build para iOS
eas build --platform ios

# Build para ambos
eas build --platform all

# Build local (Android)
eas build --platform android --local

# Submit a Play Store
eas submit --platform android

# Submit a App Store
eas submit --platform ios
```

## 🔄 Actualización de Dependencias

```bash
# Ver dependencias desactualizadas
npm outdated

# Actualizar todas las dependencias
npm update

# Actualizar Expo SDK
npx expo install --fix

# Actualizar una dependencia específica
npm install package-name@latest

# Actualizar Expo CLI
npm install -g expo-cli@latest
```

## 🧹 Limpieza

```bash
# Limpiar cache de Metro
npx expo start --clear

# Limpiar cache de Watchman (Mac/Linux)
watchman watch-del-all

# Limpiar todo
rm -rf node_modules
rm package-lock.json
npm install
npx expo start --clear
```

## 📊 Análisis

```bash
# Analizar tamaño del bundle
npx expo export --dump-sourcemap

# Ver estructura del proyecto
tree -I 'node_modules|.expo|.git'

# Contar líneas de código
find . -name '*.tsx' -o -name '*.ts' | xargs wc -l
```

## 🔐 Gestión de Credenciales

```bash
# Ver credenciales
eas credentials

# Configurar credenciales Android
eas credentials --platform android

# Configurar credenciales iOS
eas credentials --platform ios
```

## 📱 Testing en Dispositivos

```bash
# Ver dispositivos Android conectados
adb devices

# Ver simuladores iOS disponibles
xcrun simctl list devices

# Instalar en dispositivo Android específico
adb -s DEVICE_ID install app.apk

# Abrir en simulador iOS específico
xcrun simctl boot "iPhone 14"
```

## 🌐 Networking

```bash
# Ver IP de tu máquina (Windows)
ipconfig

# Ver IP de tu máquina (Mac/Linux)
ifconfig

# Probar conexión a la API
curl http://TU_IP:8000/api/v1/mobile/init

# Ver puertos en uso
netstat -an | grep 8081
```

## 📝 Git

```bash
# Inicializar repositorio
git init

# Agregar todos los archivos
git add .

# Commit
git commit -m "Initial commit: Maes3 Mobile App"

# Agregar remote
git remote add origin URL_DEL_REPO

# Push
git push -u origin main

# Ver estado
git status

# Ver cambios
git diff
```

## 🔍 Troubleshooting

```bash
# Si hay problemas con Metro
npx react-native start --reset-cache

# Si hay problemas con iOS
cd ios && pod install && cd ..

# Si hay problemas con Android
cd android && ./gradlew clean && cd ..

# Reinstalar todo desde cero
rm -rf node_modules
rm -rf .expo
rm -rf ios/Pods
rm -rf android/.gradle
npm install
npx expo start --clear
```

## 📚 Información

```bash
# Ver versión de Node
node --version

# Ver versión de npm
npm --version

# Ver versión de Expo
npx expo --version

# Ver información del proyecto
npx expo config

# Ver información del dispositivo
npx expo doctor
```

## 🎯 Atajos de Teclado (en Expo)

```
a - Abrir en Android
i - Abrir en iOS
w - Abrir en web
r - Reload app
m - Toggle developer menu
j - Abrir debugger
c - Mostrar logs
shift + c - Limpiar cache
? - Mostrar ayuda
```

## 🚀 Comandos Rápidos para Desarrollo

```bash
# Setup inicial completo
npm install && npm start

# Reinicio completo
rm -rf node_modules && npm install && npm start -- --clear

# Build rápido para testing
eas build --platform android --profile preview

# Ver logs en tiempo real
npm start
# En otra terminal:
adb logcat | grep ReactNative
```

## 💡 Tips

1. **Usa `--clear`** si ves comportamientos extraños
2. **Reinicia Metro** si los cambios no se reflejan
3. **Verifica la IP** si hay problemas de conexión
4. **Usa `npx`** para comandos de Expo
5. **Mantén Expo Go actualizado** en tu dispositivo

## 🆘 Comandos de Emergencia

```bash
# Cuando nada funciona:
rm -rf node_modules
rm -rf .expo
rm -rf ios/Pods (si usas iOS)
rm package-lock.json
npm cache clean --force
npm install
npx expo start --clear

# Si Metro no inicia:
killall -9 node
npm start

# Si el puerto está ocupado:
lsof -ti:8081 | xargs kill -9
npm start
```

---

**Nota**: Algunos comandos pueden variar según tu sistema operativo (Windows/Mac/Linux).
