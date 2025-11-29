# 🌐 Conectar App Móvil con EC2

## 📍 Opciones de URL

Tu servicio en EC2 puede tener diferentes tipos de URL:

### Opción 1: IP Pública de EC2 (Sin SSL)
```typescript
BASE_URL: 'http://54.123.45.67:8000/api/v1'
```
- ⚠️ Solo para desarrollo/testing
- No es seguro (HTTP sin cifrado)
- La IP cambia si reinicias la instancia

### Opción 2: Dominio con HTTPS (Recomendado)
```typescript
BASE_URL: 'https://api.tuapp.com/api/v1'
```
- ✅ Seguro (HTTPS con SSL)
- ✅ Fácil de recordar
- ✅ Profesional

### Opción 3: DNS de EC2
```typescript
BASE_URL: 'http://ec2-54-123-45-67.compute-1.amazonaws.com/api/v1'
```
- Funciona pero es largo
- Sin SSL por defecto

## 🔧 Configuración Paso a Paso

### 1. Obtener la URL de tu EC2

#### A. IP Pública
1. Ve a la consola de AWS EC2
2. Selecciona tu instancia
3. Copia la **"IPv4 pública"**
4. Ejemplo: `54.123.45.67`

#### B. DNS Público
1. En la misma consola
2. Copia el **"DNS público (IPv4)"**
3. Ejemplo: `ec2-54-123-45-67.compute-1.amazonaws.com`

### 2. Actualizar `config/api.ts`

```typescript
// config/api.ts
export const API_CONFIG = {
  // Opción 1: IP Pública (desarrollo)
  BASE_URL: 'http://54.123.45.67:8000/api/v1',
  
  // Opción 2: Dominio con HTTPS (producción)
  // BASE_URL: 'https://api.tuapp.com/api/v1',
  
  // Opción 3: DNS de EC2
  // BASE_URL: 'http://ec2-54-123-45-67.compute-1.amazonaws.com:8000/api/v1',
  
  TIMEOUT: 30000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};
```

### 3. Verificar que Laravel esté Accesible

#### En tu servidor EC2:

```bash
# Conectarse a EC2
ssh -i tu-key.pem ubuntu@54.123.45.67

# Verificar que Laravel esté corriendo
php artisan serve --host=0.0.0.0 --port=8000

# O si usas Nginx/Apache, verifica el servicio
sudo systemctl status nginx
```

### 4. Configurar Security Groups en AWS

⚠️ **MUY IMPORTANTE**: Tu EC2 debe permitir conexiones entrantes.

1. Ve a **EC2 → Security Groups**
2. Selecciona el security group de tu instancia
3. **Inbound Rules** → **Edit inbound rules**
4. Agrega estas reglas:

```
Type: Custom TCP
Port: 8000
Source: 0.0.0.0/0 (Anywhere IPv4)
Description: Laravel API

Type: HTTP
Port: 80
Source: 0.0.0.0/0
Description: HTTP

Type: HTTPS
Port: 443
Source: 0.0.0.0/0
Description: HTTPS
```

### 5. Configurar CORS en Laravel

En tu servidor EC2, edita `config/cors.php`:

```php
<?php

return [
    'paths' => ['api/*'],
    
    'allowed_methods' => ['*'],
    
    'allowed_origins' => ['*'], // En producción, especifica tu dominio
    
    'allowed_origins_patterns' => [],
    
    'allowed_headers' => ['*'],
    
    'exposed_headers' => [],
    
    'max_age' => 0,
    
    'supports_credentials' => true,
];
```

### 6. Probar la Conexión

#### Desde tu navegador:
```
http://54.123.45.67:8000/api/v1/mobile/config
```

Deberías ver una respuesta JSON.

#### Desde la terminal:
```bash
curl http://54.123.45.67:8000/api/v1/mobile/config
```

### 7. Reiniciar la App

```bash
# En tu proyecto móvil
npm start
```

Luego en tu teléfono:
1. Cierra Expo Go
2. Escanea el QR de nuevo
3. Intenta hacer login

## 🔒 Configurar HTTPS (Recomendado para Producción)

### Opción 1: Usar un Dominio + Let's Encrypt

1. **Compra un dominio** (ej: tuapp.com)

2. **Configura DNS** apuntando a tu IP de EC2:
   ```
   A Record: api.tuapp.com → 54.123.45.67
   ```

3. **Instala Certbot en EC2**:
   ```bash
   sudo apt update
   sudo apt install certbot python3-certbot-nginx
   ```

4. **Obtén certificado SSL**:
   ```bash
   sudo certbot --nginx -d api.tuapp.com
   ```

5. **Actualiza la app**:
   ```typescript
   BASE_URL: 'https://api.tuapp.com/api/v1'
   ```

### Opción 2: Usar AWS Certificate Manager + Load Balancer

1. Crea un Application Load Balancer
2. Solicita un certificado SSL en ACM
3. Configura el ALB para usar HTTPS
4. Apunta tu dominio al ALB

## 📱 Variables de Entorno (Opcional)

Para manejar múltiples ambientes (desarrollo/producción):

### 1. Crea archivos de configuración:

**`.env.development`**:
```
API_BASE_URL=http://192.168.100.19:8000/api/v1
```

**`.env.production`**:
```
API_BASE_URL=https://api.tuapp.com/api/v1
```

### 2. Instala dotenv:
```bash
npm install react-native-dotenv
```

### 3. Usa en `config/api.ts`:
```typescript
import { API_BASE_URL } from '@env';

export const API_CONFIG = {
  BASE_URL: API_BASE_URL || 'http://localhost:8000/api/v1',
  // ...
};
```

## ⚠️ Problemas Comunes

### 1. "Network request failed"
- ✅ Verifica que el Security Group permita el puerto
- ✅ Verifica que Laravel esté corriendo
- ✅ Prueba la URL en el navegador

### 2. "Connection timeout"
- ✅ Verifica la IP pública de EC2
- ✅ Verifica que no haya firewall bloqueando
- ✅ Aumenta el TIMEOUT en la config

### 3. CORS Error
- ✅ Configura CORS en Laravel
- ✅ Asegúrate de que `allowed_origins` incluya `*` o tu dominio

### 4. SSL Certificate Error
- ✅ Usa HTTP para desarrollo
- ✅ Para HTTPS, necesitas un certificado válido

## 🧪 Testing

### 1. Prueba desde Postman/Insomnia:
```
POST http://54.123.45.67:8000/api/v1/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password"
}
```

### 2. Verifica los logs en EC2:
```bash
tail -f storage/logs/laravel.log
```

### 3. Prueba desde la app móvil

## 📊 Ejemplo Completo

```typescript
// config/api.ts

// 🔧 DESARROLLO (Local)
// BASE_URL: 'http://192.168.100.19:8000/api/v1',

// 🌐 DESARROLLO (EC2 sin SSL)
BASE_URL: 'http://54.123.45.67:8000/api/v1',

// 🚀 PRODUCCIÓN (EC2 con dominio y SSL)
// BASE_URL: 'https://api.maes3.com/api/v1',

export const API_CONFIG = {
  BASE_URL: 'http://54.123.45.67:8000/api/v1', // 👈 Cambia esto
  TIMEOUT: 30000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};
```

## ✅ Checklist

- [ ] Obtener IP pública o DNS de EC2
- [ ] Configurar Security Groups (puerto 8000, 80, 443)
- [ ] Verificar que Laravel esté corriendo
- [ ] Configurar CORS en Laravel
- [ ] Actualizar BASE_URL en config/api.ts
- [ ] Probar endpoint en navegador
- [ ] Reiniciar app móvil
- [ ] Hacer login desde el teléfono
- [ ] (Opcional) Configurar dominio + HTTPS

## 🎯 Resultado Esperado

1. Cambias la URL en `config/api.ts`
2. Reinicias la app
3. Haces login
4. **Funciona desde cualquier lugar con internet** ✅

---

**¿Cuál es la IP o dominio de tu EC2?** Te ayudo a configurarlo específicamente para tu caso.
