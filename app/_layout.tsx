import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import { LoadingScreen } from '../components/LoadingScreen';
import { AuthProvider, useAuth } from '../contexts/AuthContext';

function RootLayoutNav() {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'auth';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/auth/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Redirigir al feed principal (tabs)
      router.replace('/(tabs)');
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth/login" options={{ headerShown: false }} />
        <Stack.Screen name="auth/register" options={{ headerShown: false }} />
        <Stack.Screen name="profile-simple" options={{ title: 'Mi Perfil', headerShown: true }} />
        <Stack.Screen name="item/[type]/[id]" options={{ title: 'Detalles', headerBackTitle: 'Atrás' }} />
        <Stack.Screen name="my-content" options={{ title: 'Mi Contenido', headerBackTitle: 'Atrás' }} />
        <Stack.Screen name="settings" options={{ title: 'Configuración', headerBackTitle: 'Atrás' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notificaciones', headerBackTitle: 'Atrás' }} />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
      <Toast />
    </AuthProvider>
  );
}
