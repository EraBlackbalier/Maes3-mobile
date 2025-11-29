import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService, { LoginCredentials, RegisterData } from '../services/auth.service';
import mobileService from '../services/mobile.service';

interface User {
  id: number;
  username: string;
  email: string;
  avatar?: string;
  score?: number;
  stats?: {
    roadmaps_created: number;
    nodes_created: number;
    score: number;
  };
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        try {
          await refreshUser();
        } catch (error: any) {
          // Si el token es inválido (401), limpiar todo
          if (error?.response?.status === 401) {
            console.log('Token inválido, limpiando sesión');
            await AsyncStorage.removeItem('auth_token');
            setUser(null);
          }
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await authService.login(credentials);
      console.log('Login response:', response);
      
      if (response.user) {
        setUser(response.user);
        console.log('Usuario establecido:', response.user);
      }
      
      // NO intentar refreshUser aquí - el login ya fue exitoso
      // refreshUser se llamará automáticamente en el siguiente render si es necesario
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    try {
      const response = await authService.register(data);
      console.log('Register response:', response);
      
      if (response.user) {
        setUser(response.user);
        console.log('Usuario registrado:', response.user);
      }
      
      // NO intentar refreshUser aquí - el registro ya fue exitoso
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Error logging out:', error);
      // Ignorar errores de logout, solo limpiar el estado local
    } finally {
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const response = await mobileService.init();
      console.log('Init response:', response);
      
      if (response.success && response.data?.user) {
        setUser(response.data.user);
      } else if (response.data?.user) {
        // Si no tiene success pero tiene user
        setUser(response.data.user);
      }
    } catch (error: any) {
      console.error('Error refreshing user:', error);
      // NO hacer logout aquí - solo lanzar el error
      // El logout solo debe ocurrir en checkAuthStatus si el token es inválido
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
