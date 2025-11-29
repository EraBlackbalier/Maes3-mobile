# 📦 Subir App Móvil a AWS S3 - Guía Paso a Paso

## 🎯 Objetivo
Generar un APK de tu app y subirlo a S3 para que los usuarios puedan descargarlo.

---

## 📋 Requisitos Previos

- [ ] Cuenta de AWS
- [ ] Cuenta de Expo (gratis)
- [ ] Tu app funcionando localmente
- [ ] Node.js instalado

---

## 🚀 Paso 1: Instalar EAS CLI

```bash
# Instalar EAS CLI globalmente
npm install -g eas-cli

# Verificar instalación
eas --version
```

---

## 🔐 Paso 2: Login en Expo

```bash
# Login (te abrirá el navegador)
eas login

# O crear cuenta si no tienes
# https://expo.dev/signup
```

---

## ⚙️ Paso 3: Configurar el Proyecto

### 3.1 Inicializar EAS

```bash
# En la carpeta de tu proyecto
cd c:\Users\eracr\Documents\codigo\Code\proyectos\final6to\Maes3\mobile\maes3-mobile

# Configurar EAS
eas build:configure
```

Esto creará un archivo `eas.json`.

### 3.2 Editar `eas.json`

```json
{
  "cli": {
    "version": ">= 5.2.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "apk"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

### 3.3 Actualizar `app.json`

Asegúrate de tener esto configurado:

```json
{
  "expo": {
    "name": "Maes3",
    "slug": "maes3-mobile",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "android": {
      "package": "com.maes3.mobile",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "permissions": [
        "INTERNET",
        "ACCESS_NETWORK_STATE"
      ]
    },
    "extra": {
      "eas": {
        "projectId": "tu-project-id-aqui"
      }
    }
  }
}
```

---

## 🏗️ Paso 4: Generar el APK

### 4.1 Build para Preview (Testing)

```bash
# Esto genera un APK que puedes instalar directamente
eas build --platform android --profile preview
```

**Proceso:**
1. EAS te preguntará si quieres generar un keystore → **Sí**
2. Subirá tu código a los servidores de Expo
3. Compilará la app (tarda 10-20 minutos)
4. Te dará un link para descargar el APK

**Salida esperada:**
```
✔ Build successful
Build URL: https://expo.dev/accounts/tu-usuario/projects/maes3-mobile/builds/abc123

Download: https://expo.dev/artifacts/eas/abc123.apk
```

### 4.2 Descargar el APK

```bash
# Opción 1: Desde el navegador
# Abre el link que te dio EAS

# Opción 2: Con EAS CLI
eas build:list
# Copia el ID del build
eas build:download --id abc123
```

El APK se descargará como `maes3-mobile.apk` (o similar).

---

## ☁️ Paso 5: Crear Bucket en S3

### 5.1 Ir a AWS Console

1. Ve a https://console.aws.amazon.com/s3
2. Click en **"Create bucket"**

### 5.2 Configurar el Bucket

**Configuración:**
- **Bucket name**: `maes3-mobile-app` (debe ser único globalmente)
- **AWS Region**: `us-east-1` (o la que prefieras)
- **Object Ownership**: ACLs enabled
- **Block Public Access**: ❌ **DESMARCAR TODO** (para que sea público)
- Click **"Create bucket"**

⚠️ **Importante**: Debes desmarcar "Block all public access" para que los usuarios puedan descargar el APK.

### 5.3 Configurar Política del Bucket

1. Click en tu bucket `maes3-mobile-app`
2. Ve a la pestaña **"Permissions"**
3. Scroll hasta **"Bucket policy"**
4. Click **"Edit"**
5. Pega esto:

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

6. Click **"Save changes"**

---

## 📤 Paso 6: Subir el APK a S3

### Opción A: Desde la Consola de AWS (Más Fácil)

1. Abre tu bucket `maes3-mobile-app`
2. Click **"Upload"**
3. Click **"Add files"**
4. Selecciona tu `maes3-mobile.apk`
5. Click **"Upload"**
6. Espera a que termine
7. Click en el archivo subido
8. Copia la **"Object URL"**

Ejemplo:
```
https://maes3-mobile-app.s3.amazonaws.com/maes3-mobile.apk
```

### Opción B: Con AWS CLI (Más Rápido)

#### 6.1 Instalar AWS CLI

**Windows:**
```bash
# Descargar desde:
https://awscli.amazonaws.com/AWSCLIV2.msi
# Instalar y reiniciar terminal
```

**Verificar:**
```bash
aws --version
```

#### 6.2 Configurar Credenciales

```bash
aws configure
```

Te pedirá:
- **AWS Access Key ID**: (de tu cuenta AWS)
- **AWS Secret Access Key**: (de tu cuenta AWS)
- **Default region**: `us-east-1`
- **Default output format**: `json`

**¿Cómo obtener las keys?**
1. Ve a AWS Console → IAM
2. Users → Tu usuario
3. Security credentials
4. Create access key

#### 6.3 Subir el APK

```bash
# Navega a donde está tu APK
cd c:\Users\eracr\Downloads

# Subir a S3
aws s3 cp maes3-mobile.apk s3://maes3-mobile-app/maes3-v1.0.0.apk --acl public-read

# Con metadata adicional
aws s3 cp maes3-mobile.apk s3://maes3-mobile-app/maes3-v1.0.0.apk \
  --acl public-read \
  --content-type "application/vnd.android.package-archive" \
  --metadata version=1.0.0,build=1
```

**Salida esperada:**
```
upload: .\maes3-mobile.apk to s3://maes3-mobile-app/maes3-v1.0.0.apk
```

---

## 🌐 Paso 7: Crear Página de Descarga

### 7.1 Crear `index.html`

Crea un archivo `index.html` en tu computadora:

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Descargar Maes3 Mobile</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        
        .container {
            background: white;
            border-radius: 20px;
            padding: 40px;
            max-width: 500px;
            width: 100%;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            text-align: center;
        }
        
        .logo {
            font-size: 80px;
            margin-bottom: 20px;
        }
        
        h1 {
            color: #333;
            font-size: 32px;
            margin-bottom: 10px;
        }
        
        .subtitle {
            color: #666;
            font-size: 16px;
            margin-bottom: 30px;
        }
        
        .download-btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 18px 40px;
            border-radius: 50px;
            text-decoration: none;
            display: inline-block;
            font-size: 18px;
            font-weight: 600;
            transition: transform 0.2s, box-shadow 0.2s;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }
        
        .download-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
        }
        
        .download-btn:active {
            transform: translateY(0);
        }
        
        .info {
            margin-top: 30px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 10px;
        }
        
        .info-item {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #e0e0e0;
        }
        
        .info-item:last-child {
            border-bottom: none;
        }
        
        .info-label {
            color: #666;
            font-weight: 500;
        }
        
        .info-value {
            color: #333;
            font-weight: 600;
        }
        
        .warning {
            margin-top: 20px;
            padding: 15px;
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            border-radius: 5px;
            text-align: left;
        }
        
        .warning-title {
            font-weight: 600;
            color: #856404;
            margin-bottom: 5px;
        }
        
        .warning-text {
            font-size: 14px;
            color: #856404;
        }
        
        .footer {
            margin-top: 30px;
            color: #999;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="logo">📱</div>
        <h1>Maes3 Mobile</h1>
        <p class="subtitle">Plataforma de aprendizaje colaborativo</p>
        
        <a href="https://maes3-mobile-app.s3.amazonaws.com/maes3-v1.0.0.apk" 
           class="download-btn"
           download>
            ⬇️ Descargar APK
        </a>
        
        <div class="info">
            <div class="info-item">
                <span class="info-label">Versión</span>
                <span class="info-value">1.0.0</span>
            </div>
            <div class="info-item">
                <span class="info-label">Tamaño</span>
                <span class="info-value">~25 MB</span>
            </div>
            <div class="info-item">
                <span class="info-label">Plataforma</span>
                <span class="info-value">Android 5.0+</span>
            </div>
            <div class="info-item">
                <span class="info-label">Última actualización</span>
                <span class="info-value" id="date"></span>
            </div>
        </div>
        
        <div class="warning">
            <div class="warning-title">⚠️ Instrucciones de instalación</div>
            <div class="warning-text">
                1. Descarga el APK<br>
                2. Ve a Configuración → Seguridad<br>
                3. Habilita "Fuentes desconocidas" o "Instalar apps desconocidas"<br>
                4. Abre el archivo descargado<br>
                5. Toca "Instalar"
            </div>
        </div>
        
        <div class="footer">
            © 2024 Maes3. Todos los derechos reservados.
        </div>
    </div>
    
    <script>
        // Mostrar fecha actual
        document.getElementById('date').textContent = new Date().toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    </script>
</body>
</html>
```

### 7.2 Subir el HTML a S3

**Opción A: Desde la consola**
1. Abre tu bucket
2. Upload → Selecciona `index.html`
3. Upload

**Opción B: Con AWS CLI**
```bash
aws s3 cp index.html s3://maes3-mobile-app/index.html --acl public-read --content-type "text/html"
```

### 7.3 Configurar Website Hosting

1. Ve a tu bucket en S3
2. Pestaña **"Properties"**
3. Scroll hasta **"Static website hosting"**
4. Click **"Edit"**
5. Selecciona **"Enable"**
6. **Index document**: `index.html`
7. Click **"Save changes"**

**URL de tu sitio:**
```
http://maes3-mobile-app.s3-website-us-east-1.amazonaws.com
```

---

## 🎯 Paso 8: Compartir la App

### URLs que puedes compartir:

**Descarga directa del APK:**
```
https://maes3-mobile-app.s3.amazonaws.com/maes3-v1.0.0.apk
```

**Página de descarga:**
```
http://maes3-mobile-app.s3-website-us-east-1.amazonaws.com
```

### Formas de compartir:

1. **WhatsApp/Telegram**: Envía el link
2. **QR Code**: Genera un QR con el link
3. **Email**: Envía el link por correo
4. **Redes Sociales**: Comparte el link

---

## 🔄 Paso 9: Actualizar la App (Nuevas Versiones)

Cuando hagas cambios:

```bash
# 1. Actualizar versión en app.json
# "version": "1.0.1"
# "versionCode": 2

# 2. Build nuevo APK
eas build --platform android --profile preview

# 3. Descargar el nuevo APK

# 4. Subir a S3 con nuevo nombre
aws s3 cp maes3-mobile.apk s3://maes3-mobile-app/maes3-v1.0.1.apk --acl public-read

# 5. Actualizar el link en index.html

# 6. Re-subir index.html
aws s3 cp index.html s3://maes3-mobile-app/index.html --acl public-read --content-type "text/html"
```

---

## 💰 Costos Estimados

### AWS S3:
- **Almacenamiento**: $0.023 por GB/mes
- **Transferencia**: $0.09 por GB (primeros 10TB)

**Ejemplo:**
- APK de 25MB
- 100 descargas/mes = 2.5GB transferidos
- **Costo**: ~$0.23/mes

---

## ✅ Checklist Final

- [ ] EAS CLI instalado
- [ ] Login en Expo
- [ ] `eas.json` configurado
- [ ] APK generado con `eas build`
- [ ] Bucket S3 creado
- [ ] Permisos públicos configurados
- [ ] APK subido a S3
- [ ] `index.html` creado y subido
- [ ] Website hosting habilitado
- [ ] Links compartidos

---

## 🐛 Problemas Comunes

### "Access Denied" al descargar
✅ Verifica que la bucket policy esté configurada
✅ Verifica que el archivo tenga ACL público

### APK no se descarga
✅ Verifica el content-type: `application/vnd.android.package-archive`
✅ Usa `--acl public-read` al subir

### Build falla en EAS
✅ Verifica que `app.json` esté bien configurado
✅ Verifica que tengas cuenta de Expo

---

## 📞 Comandos de Referencia Rápida

```bash
# Build APK
eas build --platform android --profile preview

# Ver builds
eas build:list

# Descargar build
eas build:download --id abc123

# Subir a S3
aws s3 cp app.apk s3://bucket/app.apk --acl public-read

# Listar archivos en S3
aws s3 ls s3://maes3-mobile-app/

# Eliminar archivo de S3
aws s3 rm s3://maes3-mobile-app/old-version.apk
```

---

**¡Listo! Tu app está en S3 y lista para compartir.** 🎉
