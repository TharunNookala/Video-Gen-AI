import axios, { AxiosResponse } from 'axios';
import {toast} from '@/hooks/use-toast';
import {config} from '@/config/env';

// Create axios instance with common configuration
const axiosInstance = axios.create({
  // Ensure baseURL is properly formatted
  baseURL: config.apiUrl,
  timeout: 30000, // 30 seconds timeout
  withCredentials: true, // Enable sending cookies with requests
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Only set Content-Type to application/json if we're not sending FormData
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    
    // Log the full URL in development mode for debugging
    if (import.meta.env.DEV) {
      console.log('API Request URL:', config.baseURL + config.url);
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data;
  },
  (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    
    // Show error toast
    toast({
      title: 'Error',
      description: message,
      variant: 'destructive',
    });

    return Promise.reject(error);
  }
);

export default axiosInstance;