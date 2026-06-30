import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { login as authLogin, getYouTubeChannels as fetchChannels, YouTubeChannel, User } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  youtubeChannels: YouTubeChannel[];
  login: (token: string) => Promise<void>;
  logout: () => void;
  fetchYouTubeChannels: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [youtubeChannels, setYoutubeChannels] = useState<YouTubeChannel[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    // Check for existing auth token and user data on app load
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user_data');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (error) {
        console.error('Failed to parse user data:', error);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
      }
    }
    
    setIsLoading(false);
  }, []);

  const login = async (token: string) => {
    try {
      // Send the token directly to our backend
      const response = await authLogin(token);
      
      localStorage.setItem('auth_token', response.access_token);
      localStorage.setItem('user_data', JSON.stringify(response.user));
      setUser(response.user);
      setIsLoading(false);
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Error',
        description: 'Google login failed. Please try again.',
        variant: 'destructive',
      });
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    setUser(null);
    setIsLoading(false);
  };

  const fetchYouTubeChannels = async () => {
    try {
      const channels = await fetchChannels();
      setYoutubeChannels(channels);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch YouTube channels',
        variant: 'destructive',
      });
    }
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    youtubeChannels,
    login,
    logout,
    fetchYouTubeChannels,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
