#!/usr/bin/env node

/**
 * Script para verificar que el servidor Laravel esté corriendo
 * antes de iniciar la app móvil
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

// Leer el archivo .env
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const lines = envContent.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key && valueParts.length > 0) {
          process.env[key.trim()] = valueParts.join('=').trim();
        }
      }
    }
  }
}

loadEnv();

// Lee la configuración de la IP desde el archivo de configuración
const API_BASE_URL = process.env.API_BASE_URL || 'http://192.168.1.100:8000';

console.log('\n🔍 Verificando conexión con el servidor Laravel...\n');
console.log(`📍 URL del servidor: ${API_BASE_URL}`);

// Extraer host y puerto de la URL
const url = new URL(API_BASE_URL);
const options = {
  hostname: url.hostname,
  port: url.port || 80,
  path: '/auth/login',
  method: 'GET',
  timeout: 5000,
};

const req = http.request(options, (res) => {
  // Cualquier respuesta del servidor significa que está funcionando
  // 200 = OK, 302 = Redirect, 401 = No autorizado, 404 = No encontrado, 405 = Método no permitido
  if (res.statusCode < 500) {
    console.log('✅ Servidor Laravel está corriendo correctamente!\n');
    console.log('📱 Puedes iniciar la app móvil ahora.\n');
    process.exit(0);
  } else {
    console.log(`⚠️  Servidor respondió con código: ${res.statusCode}\n`);
    console.log('❌ Verifica que el servidor Laravel esté configurado correctamente.\n');
    process.exit(1);
  }
});

req.on('error', (error) => {
  console.log('⚠️  No se pudo conectar al servidor Laravel!\n');
  console.log('🔧 Asegúrate de que:');
  console.log('   1. El servidor Laravel esté corriendo (php artisan serve)');
  console.log('   2. La IP sea correcta');
  console.log('   3. Tu computadora y celular estén en la misma red WiFi\n');
  console.log(`💡 Error: ${error.message}\n`);
  console.log('📱 La app se iniciará de todos modos. Puedes configurar el servidor manualmente desde la app.\n');
  console.log('   Ve a: Configuración del Servidor (Settings > Server Config)\n');
  process.exit(0); // Permitir continuar
});

req.on('timeout', () => {
  req.destroy();
  console.log('⚠️  Timeout: El servidor no respondió a tiempo\n');
  console.log('🔧 Verifica la conexión de red\n');
  console.log('📱 La app se iniciará de todos modos. Puedes configurar el servidor manualmente desde la app.\n');
  console.log('   Ve a: Configuración del Servidor (Settings > Server Config)\n');
  process.exit(0); // Permitir continuar
});

req.end();
