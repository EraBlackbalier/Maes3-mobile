# 💻 Ejemplos de Código - Maes3 Mobile

## 📱 Crear una Nueva Pantalla

### 1. Pantalla Simple

```tsx
// app/nueva-pantalla.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function NuevaPantallaScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nueva Pantalla</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
```

### 2. Pantalla con Estado y API

```tsx
// app/ejemplo-api.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import mobileService from '../services/mobile.service';
import Toast from 'react-native-toast-message';

export default function EjemploApiScreen() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await mobileService.getFeed();
      if (response.success) {
        setData(response.data);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      renderItem={({ item }) => (
        <View>
          <Text>{item.title}</Text>
        </View>
      )}
      keyExtractor={(item) => item.id}
    />
  );
}
```

## 🎨 Crear un Nuevo Componente

### 1. Componente Simple

```tsx
// components/MiComponente.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface MiComponenteProps {
  title: string;
  subtitle?: string;
}

export const MiComponente: React.FC<MiComponenteProps> = ({ title, subtitle }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
});
```

### 2. Componente con Interacción

```tsx
// components/BotonPersonalizado.tsx
import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface BotonPersonalizadoProps {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
}

export const BotonPersonalizado: React.FC<BotonPersonalizadoProps> = ({
  title,
  icon,
  onPress,
  variant = 'primary',
}) => {
  const [pressed, setPressed] = useState(false);

  return (
    <TouchableOpacity
      style={[
        styles.button,
        variant === 'primary' ? styles.primary : styles.secondary,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      activeOpacity={0.7}
    >
      {icon && <Ionicons name={icon} size={20} color="#fff" />}
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  primary: {
    backgroundColor: '#007AFF',
  },
  secondary: {
    backgroundColor: '#5856D6',
  },
  pressed: {
    opacity: 0.8,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

## 🔌 Agregar un Nuevo Endpoint

### 1. En el Servicio

```typescript
// services/mobile.service.ts

// Agregar al final de la clase MobileService:

async getNuevoEndpoint(params: { id: string }) {
  const response = await apiService.get(`/mobile/nuevo-endpoint/${params.id}`);
  return response.data;
}

async crearAlgo(data: { nombre: string; descripcion: string }) {
  const response = await apiService.post('/mobile/crear-algo', data);
  return response.data;
}
```

### 2. Usar en un Componente

```tsx
import mobileService from '../services/mobile.service';

const MiComponente = () => {
  const [loading, setLoading] = useState(false);

  const handleAccion = async () => {
    setLoading(true);
    try {
      const response = await mobileService.getNuevoEndpoint({ id: '123' });
      console.log('Respuesta:', response);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button title="Ejecutar" onPress={handleAccion} loading={loading} />
  );
};
```

## 🎯 Navegación

### 1. Navegar a una Pantalla

```tsx
import { useRouter } from 'expo-router';

const MiComponente = () => {
  const router = useRouter();

  const handleNavegar = () => {
    // Navegar a una ruta
    router.push('/nueva-pantalla');

    // Navegar con parámetros
    router.push('/item/node/123');

    // Reemplazar (no permite volver atrás)
    router.replace('/login');

    // Volver atrás
    router.back();
  };

  return <Button title="Navegar" onPress={handleNavegar} />;
};
```

### 2. Recibir Parámetros

```tsx
import { useLocalSearchParams } from 'expo-router';

export default function DetalleScreen() {
  const { id, type } = useLocalSearchParams<{ id: string; type: string }>();

  return (
    <View>
      <Text>ID: {id}</Text>
      <Text>Type: {type}</Text>
    </View>
  );
}
```

## 🎨 Estilos Avanzados

### 1. Estilos Dinámicos

```tsx
const MiComponente = ({ activo }: { activo: boolean }) => {
  return (
    <View
      style={[
        styles.container,
        activo && styles.containerActivo,
        { marginTop: activo ? 20 : 10 },
      ]}
    >
      <Text>Contenido</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
  },
  containerActivo: {
    backgroundColor: '#E3F2FD',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
});
```

### 2. Estilos Responsivos

```tsx
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    width: width * 0.9, // 90% del ancho
    height: height * 0.5, // 50% del alto
  },
  card: {
    width: width > 600 ? 400 : width - 32, // Tablet vs móvil
  },
});
```

## 🔄 Hooks Personalizados

### 1. Hook para Fetch de Datos

```tsx
// hooks/useFetch.ts
import { useState, useEffect } from 'react';

export function useFetch<T>(fetchFn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await fetchFn();
        setData(result);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return { data, loading, error };
}

// Uso:
const MiComponente = () => {
  const { data, loading, error } = useFetch(() => mobileService.getFeed());

  if (loading) return <ActivityIndicator />;
  if (error) return <Text>Error: {error.message}</Text>;

  return <FlatList data={data} />;
};
```

### 2. Hook para Debounce

```tsx
// hooks/useDebounce.ts
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Uso:
const SearchScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedSearchTerm) {
      // Hacer búsqueda
      mobileService.search(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  return (
    <TextInput
      value={searchTerm}
      onChangeText={setSearchTerm}
      placeholder="Buscar..."
    />
  );
};
```

## 📝 Formularios

### 1. Formulario con Validación

```tsx
import { useState } from 'react';
import { Input } from '../components/Input';
import { Button } from '../components/Button';

const FormularioScreen = () => {
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    mensaje: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.nombre) newErrors.nombre = 'El nombre es requerido';
    if (!form.email) newErrors.email = 'El email es requerido';
    if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Email inválido';
    if (!form.mensaje) newErrors.mensaje = 'El mensaje es requerido';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      // Enviar datos
      await apiService.post('/endpoint', form);
      Toast.show({ type: 'success', text1: 'Éxito' });
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Error' });
    }
  };

  return (
    <View>
      <Input
        label="Nombre"
        value={form.nombre}
        onChangeText={(text) => setForm({ ...form, nombre: text })}
        error={errors.nombre}
      />
      <Input
        label="Email"
        value={form.email}
        onChangeText={(text) => setForm({ ...form, email: text })}
        error={errors.email}
      />
      <Input
        label="Mensaje"
        value={form.mensaje}
        onChangeText={(text) => setForm({ ...form, mensaje: text })}
        multiline
        error={errors.mensaje}
      />
      <Button title="Enviar" onPress={handleSubmit} />
    </View>
  );
};
```

## 🎭 Animaciones

### 1. Animación Simple

```tsx
import { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

const AnimatedComponent = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Text>Aparezco con fade in</Text>
    </Animated.View>
  );
};
```

## 📸 Manejo de Imágenes

### 1. Imagen con Placeholder

```tsx
import { useState } from 'react';
import { Image, View, ActivityIndicator } from 'react-native';

const ImagenConPlaceholder = ({ uri }: { uri: string }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <View style={{ position: 'relative' }}>
      {loading && (
        <ActivityIndicator
          style={{ position: 'absolute', top: '50%', left: '50%' }}
        />
      )}
      <Image
        source={{ uri }}
        style={{ width: 200, height: 200 }}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onError={() => setError(true)}
      />
    </View>
  );
};
```

## 🎯 Context Personalizado

```tsx
// contexts/MiContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface MiContextType {
  valor: string;
  setValor: (valor: string) => void;
}

const MiContext = createContext<MiContextType | undefined>(undefined);

export const MiProvider = ({ children }: { children: ReactNode }) => {
  const [valor, setValor] = useState('');

  return (
    <MiContext.Provider value={{ valor, setValor }}>
      {children}
    </MiContext.Provider>
  );
};

export const useMiContext = () => {
  const context = useContext(MiContext);
  if (!context) {
    throw new Error('useMiContext debe usarse dentro de MiProvider');
  }
  return context;
};

// Uso:
// En _layout.tsx:
<MiProvider>
  <App />
</MiProvider>

// En cualquier componente:
const { valor, setValor } = useMiContext();
```

---

**Estos ejemplos te ayudarán a extender la funcionalidad de la app de manera consistente con el código existente.**
