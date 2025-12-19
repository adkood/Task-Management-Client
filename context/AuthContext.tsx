// context/AuthContext.tsx
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/types';
import { userAPI, authAPI } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadUser = async () => {
    console.log('AuthContext: loadUser called');
    try {
      const response = await userAPI.getProfile();
      console.log('AuthContext: Full profile response', response);

      if (response.data?.status === 'success' && response.data.data?.user) {
        console.log('AuthContext: Setting user', response.data.data.user);
        setUser(response.data.data.user);
      } else {
        console.log('AuthContext: No user in response, structure:', response.data);
        setUser(null);
      }
    } catch (error: any) {
      console.error('AuthContext: Error loading user', error);

      // 🔧 IMPORTANT CHANGE: Specifically handle a 401 status code
      // A 401 is normal for users who aren't logged in yet.
      if (error.response?.status === 401) {
        console.log('AuthContext: User is not authenticated (401). This is normal.');
        // Set user to null and continue. Do NOT re-throw the error.
        setUser(null);
      } else {
        // For any other network or server error, log it but still set user to null.
        setUser(null);
      }
    } finally {
      console.log('AuthContext: Loading complete');
      setLoading(false);
    }
  };

  // Add this proper refreshUser function
  const refreshUser = async () => {
    console.log('AuthContext: refreshUser called - forcing reload');
    setLoading(true); // Set loading to true to trigger UI update
    await loadUser();
  };

  useEffect(() => {
    console.log('AuthContext: Initial load');
    loadUser();
  }, []);

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};