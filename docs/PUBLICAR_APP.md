# 📱 Publicar App Móvil - Guía Completa

## 🎯 Opciones de Distribución

### Opción 1: Google Play Store (Recomendado)
### Opción 2: App Store (iOS)
### Opción 3: Distribución Directa (APK en AWS S3)
### Opción 4: AWS Amplify (Hosting del código)

---

## 📦 Opción 1: Google Play Store

### Requisitos:
- Cuenta de Google Play Console ($25 único pago)
- App compilada (APK/AAB)

### Pasos:

#### 1. Instalar EAS CLI
```bash
npm install -g eas-cli
```

#### 2. Login en Expo
```bash
eas login
```

#### 3. Configurar el proyecto
```bash
eas build:configure
```

Esto crea `eas.json`:
```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

#### 4. Configurar app.json
```json
{
  "expo": {
    "name": "Maes3",
    "slug": "maes3-mobile",
    "version": "1.0.0",
    "android": {
      "package": "com.tuempresa.maes3",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/icon.png",
        "backgroundColor": "#FFFFFF"
      }
    }
  }
}
```

#### 5. Build para producción
```bash
# Build AAB (para Play Store)
eas build --platform android --profile production

# O APK (para distribución directa)
eas build --platform android --profile preview
```

#### 6. Descargar el archivo
EAS te dará un link para descargar el `.aab` o `.apk`

#### 7. Subir a Google Play Console
1. Ve a https://play.google.com/console
2. Crea una nueva app
3. Sube el archivo `.aab`
4. Completa la información (descripción, screenshots, etc.)
5. Publica

**Costo**: $25 (una sola vez)

---

## 🍎 Opción 2: App Store (iOS)

### Requisitos:
- Mac con Xcode
- Cuenta de Apple Developer ($99/año)
- Certificados de firma

### Pasos:

```bash
# Build para iOS
eas build --platform ios --profile production
```

Luego:
1. Descarga el `.ipa`
2. Sube a App Store Connect
3. Completa la información
4. Envía a revisión
5. Publica

**Costo**: $99/año

---

## 📂 Opción 3: Distribución Directa con AWS S3

### ¿Cuándo usar esto?
- Testing interno
- Distribución a usuarios específicos
- No quieres pagar las tiendas aún
- App empresarial interna

### Pasos:

#### 1. Build APK
```bash
eas build --platform android --profile preview
```

#### 2. Crear bucket en S3

**En AWS Console:**
1. Ve a S3
2. **Create bucket**
3. Nombre: `maes3-mobile-app`
4. Region: `us-east-1`
5. **Desmarcar** "Block all public access"
6. Create bucket

#### 3. Configurar permisos del bucket

**Bucket Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::maes3-mobile-app/*"
    }
  ]
}
```

#### 4. Subir el APK

**Opción A: Desde la consola**
- Arrastra el APK al bucket
- Haz clic en el archivo
- Copia la URL

**Opción B: Con AWS CLI**
```bash
# Instalar AWS CLI
# https://aws.amazon.com/cli/

# Configurar credenciales
aws configure

# Subir APK
aws s3 cp maes3-mobile.apk s3://maes3-mobile-app/maes3-v1.0.0.apk --acl public-read
```

#### 5. Obtener URL de descarga
```
https://maes3-mobile-app.s3.amazonaws.com/maes3-v1.0.0.apk
```

#### 6. Crear página de descarga

**index.html** (también en S3):
```html
<!DOCTYPE html>
<html>
<head>
    <title>Descargar Maes3</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        body {
            font-family: Arial, sans-serif;
            text-align: center;
            padding: 50px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        .container {
            background: white;
            color: #333;
            padding: 40px;
            border-radius: 20px;
            max-width: 500px;
            margin: 0 auto;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        }
        .download-btn {
            background: #667eea;
            color: white;
            padding: 15px 30px;
            border-radius: 10px;
            text-decoration: none;
            display: inline-block;
            margin-top: 20px;
            font-size: 18px;
        }
        .version {
            color: #999;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📱 Maes3 Mobile</h1>
        <p>Descarga la aplicación móvil de Maes3</p>
        <a href="https://maes3-mobile-app.s3.amazonaws.com/maes3-v1.0.0.apk" 
           class="download-btn">
            Descargar APK (Android)
        </a>
        <p class="version">Versión 1.0.0</p>
        <p style="font-size: 12px; color: #999; margin-top: 30px;">
            ⚠️ Necesitas habilitar "Instalar apps de fuentes desconocidas" en tu Android
        </p>
    </div>
</body>
</html>
```

Sube este HTML al mismo bucket y accede:
```
https://maes3-mobile-app.s3.amazonaws.com/index.html
```

#### 7. (Opcional) Usar CloudFront para CDN

Para URLs más bonitas y mejor rendimiento:

1. Crea una distribución de CloudFront
2. Origin: Tu bucket S3
3. Obtén dominio: `d123456.cloudfront.net`
4. (Opcional) Agrega dominio personalizado: `app.maes3.com`

**Costo**: ~$0.01 por GB transferido

---

## ☁️ Opción 4: AWS Amplify (Hosting del Código)

### ⚠️ Importante
Amplify NO aloja apps móviles nativas, pero SÍ puede:
- Alojar el código fuente (GitHub)
- Automatizar builds
- Generar APKs automáticamente

### Pasos:

#### 1. Conectar repositorio
```bash
# Sube tu código a GitHub
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/tu-usuario/maes3-mobile.git
git push -u origin main
```

#### 2. Configurar Amplify
1. Ve a AWS Amplify Console
2. **Host web app** → **GitHub**
3. Autoriza y selecciona tu repo
4. Configura build settings

**amplify.yml**:
```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm install
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
```

Pero esto es para **web**, no para la app móvil nativa.

---

## 🎯 Recomendación por Caso de Uso

### Para Desarrollo/Testing:
✅ **AWS S3** - Rápido, barato, fácil

### Para Producción (Usuarios Reales):
✅ **Google Play Store** - Profesional, confiable, fácil de actualizar

### Para iOS:
✅ **App Store** - Única opción real para iOS

### Para Empresas (Interno):
✅ **AWS S3 + CloudFront** - Control total, sin tiendas

---

## 💰 Costos Comparados

| Opción | Costo Inicial | Costo Anual | Notas |
|--------|--------------|-------------|-------|
| **Google Play** | $25 | $0 | Una sola vez |
| **App Store** | $99 | $99 | Cada año |
| **AWS S3** | $0 | ~$1-5 | Por almacenamiento y transferencia |
| **CloudFront** | $0 | ~$5-20 | Según tráfico |

---

## 📋 Checklist para Publicar

### Antes de publicar:
- [ ] Cambiar `BASE_URL` a tu servidor de producción
- [ ] Probar la app completamente
- [ ] Crear iconos y splash screens
- [ ] Escribir descripción de la app
- [ ] Tomar screenshots
- [ ] Definir política de privacidad
- [ ] Configurar versión y build number

### Para Play Store:
- [ ] Cuenta de Google Play Console
- [ ] Build AAB con EAS
- [ ] Completar información de la app
- [ ] Subir screenshots (mínimo 2)
- [ ] Definir categoría
- [ ] Publicar

### Para S3:
- [ ] Crear bucket S3
- [ ] Configurar permisos públicos
- [ ] Build APK con EAS
- [ ] Subir APK
- [ ] Crear página de descarga
- [ ] Compartir link

---

## 🚀 Comandos Rápidos

### Build para Play Store:
```bash
eas build --platform android --profile production
```

### Build para distribución directa:
```bash
eas build --platform android --profile preview
```

### Subir a S3:
```bash
aws s3 cp app.apk s3://tu-bucket/app.apk --acl public-read
```

### Ver builds:
```bash
eas build:list
```

---

## 🔗 Links Útiles

- **EAS Build**: https://docs.expo.dev/build/introduction/
- **Google Play Console**: https://play.google.com/console
- **App Store Connect**: https://appstoreconnect.apple.com
- **AWS S3**: https://console.aws.amazon.com/s3
- **AWS Amplify**: https://console.aws.amazon.com/amplify

---

## ❓ ¿Qué Opción Elegir?

### Si quieres algo RÁPIDO para probar:
👉 **AWS S3** (15 minutos)

### Si quieres algo PROFESIONAL:
👉 **Google Play Store** (1-2 días)

### Si tienes presupuesto:
👉 **Google Play + App Store** (Ambas plataformas)

---

**¿Cuál opción prefieres? Te ayudo a configurarla paso a paso.** 🚀
