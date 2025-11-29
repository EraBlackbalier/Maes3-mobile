# 🔧 Solución Error 401 Después del Login

## 🐛 Problema

Después de un login exitoso, aparece un error:
```
Error al cerrar sesión: AxiosError: Request failed with status code 401
```

## 🔍 Causa

El flujo era:
1. Login exitoso ✅
2. Intenta `refreshUser()` llamando a `/mobile/init`
3. `/mobile/init` falla con 401
4. El código intentaba hacer `logout()`
5. `logout()` también fallaba con 401
6. Error en pantalla ❌

## ✅ Solución Aplicada

### 1. **Mejorado el manejo de errores en `AuthContext`**

- `logout()` ahora limpia el usuario incluso si falla
- `refreshUser()` ya NO hace logout automático
- Solo `checkAuthStatus()` limpia la sesión en caso de 401

### 2. **Login más robusto**

```typescript
// Ahora el login:
1. Guarda el usuario inmediatamente
2. Intenta refreshUser() (opcional)
3. Si refreshUser falla, NO importa - el login fue exitoso
4. Usuario queda autenticado ✅
```

## 🎯 Pero Necesitas Verificar Laravel

El error 401 en `/mobile/init` significa que:

### Opción 1: El endpoint no existe o no está protegido correctamente

Verifica en tu `MobileController.php`:

```php
public function init(Request $request)
{
    return response()->json([
        'success' => true,
        'data' => [
            'user' => $request->user(), // Usuario autenticado
            'feed' => [], // Feed inicial (opcional)
            'config' => [], // Configuración (opcional)
        ]
    ]);
}
```

### Opción 2: El token no se está enviando correctamente

Verifica en Laravel que el middleware `auth:sanctum` esté aplicado:

```php
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    Route::prefix('mobile')->group(function () {
        Route::get('/init', [MobileController::class, 'init']);
        // ...
    });
});
```

### Opción 3: Sanctum no está configurado

Asegúrate de que Laravel Sanctum esté instalado y configurado:

```bash
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate
```

En `config/sanctum.php`:
```php
'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', sprintf(
    '%s%s',
    'localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1',
    env('APP_URL') ? ','.parse_url(env('APP_URL'), PHP_URL_HOST) : ''
))),
```

## 🧪 Cómo Probar

### 1. Prueba el endpoint manualmente

Primero haz login y obtén el token:
```bash
curl -X POST http://192.168.100.19:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

Respuesta esperada:
```json
{
  "success": true,
  "token": "1|abc123...",
  "user": {...}
}
```

Luego prueba `/mobile/init` con el token:
```bash
curl http://192.168.100.19:8000/api/v1/mobile/init \
  -H "Authorization: Bearer 1|abc123..."
```

Si esto da 401, el problema está en Laravel, no en la app.

### 2. Revisa los logs de Laravel

```bash
tail -f storage/logs/laravel.log
```

Busca errores relacionados con autenticación.

## 🔄 Flujo Actual (Mejorado)

### Login:
1. Usuario ingresa credenciales
2. POST `/auth/login` → Devuelve token + user
3. Token se guarda en AsyncStorage ✅
4. Usuario se guarda en estado ✅
5. Intenta `/mobile/init` (opcional)
   - Si funciona: Actualiza datos del usuario
   - Si falla: No importa, el login ya fue exitoso
6. Redirección automática al feed ✅

### Al Abrir la App:
1. Verifica si hay token en AsyncStorage
2. Si hay token, intenta `/mobile/init`
   - Si funciona: Usuario autenticado ✅
   - Si falla con 401: Limpia token y redirige a login
3. Si no hay token: Redirige a login

## 💡 Solución Temporal

Si `/mobile/init` no está implementado aún, puedes comentar temporalmente la llamada:

En `contexts/AuthContext.tsx`:

```typescript
const login = async (credentials: LoginCredentials) => {
  try {
    const response = await authService.login(credentials);
    console.log('Login response:', response);
    
    if (response.user) {
      setUser(response.user);
    }
    
    // COMENTAR TEMPORALMENTE si /mobile/init no existe
    // try {
    //   await refreshUser();
    // } catch (refreshError) {
    //   console.log('Could not refresh user data, but login successful');
    // }
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};
```

## ✅ Checklist

- [ ] Verificar que `/mobile/init` existe en Laravel
- [ ] Verificar que tiene middleware `auth:sanctum`
- [ ] Verificar que devuelve los datos correctos
- [ ] Probar el endpoint con curl/Postman
- [ ] Verificar logs de Laravel
- [ ] Verificar que Sanctum está configurado

## 🎯 Resultado Esperado

Después de estos cambios:

1. **Login exitoso**: Toast verde, redirección al feed
2. **Si `/mobile/init` falla**: No importa, el usuario sigue autenticado
3. **Feed carga**: Muestra nodos y roadmaps
4. **Sin errores**: No más mensajes de error 401

---

**Siguiente paso**: Verifica tu `MobileController.php` y asegúrate de que el método `init()` existe y funciona correctamente.
