import axiosInstance from './axios-instance';
import {useToast} from "@/hooks/use-toast.ts";
import {useNavigate} from "react-router-dom";
import { ApiResponse } from './types';

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class ApiClient {

  constructor() {
    // Set up interceptors
    axiosInstance.interceptors.request.use(
      (config) => {
        //read token from cookie "access_token"
        const token = document.cookie
          .split('; ')
          .find((row) => row.startsWith('access_token='))
          ?.split('=')[1];
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        // Add other request interceptors here
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
    axiosInstance.interceptors.response.use(
      (response) => {
        // Add any response interceptors here
        return response;
      },
      (error) => {
        console.log(error);
        if (error.status === 401) {
          const navigate = useNavigate();
          navigate('/auth');
          return Promise.reject(new ApiError(error.message, error.response.status));
        }
        if (error.response) {
          // Handle errors with response data
          return Promise.reject(new ApiError(error.message, error.response.status, error.response.data));
        } else {
          // Handle network or other errors
          return Promise.reject(new ApiError(error.message));
        }
      }
    );
  }
  async get<T>(url: string, params?: Record<string, any>): Promise<T> {
    try {
      const response = await axiosInstance.get<ApiResponse<T>>(url, { params });
      return response as T;
    } catch (error: any) {
      throw new ApiError(
        error.message,
        error.response?.status,
        error.response?.data
      );
    }
  }

  async post<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await axiosInstance.post<ApiResponse<T>>(url, data);
      return response as T;
    } catch (error: any) {
      throw new ApiError(
        error.message,
        error.response?.status,
        error.response?.data
      );
    }
  }

  async postFormData<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await axiosInstance.post<ApiResponse<T>>(url, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response as T;
    } catch (error: any) {
      throw new ApiError(
        error.message,
        error.response?.status,
        error.response?.data
      );
    }
  }

  async put<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await axiosInstance.put<ApiResponse<T>>(url, data);
      return response as T;
    } catch (error: any) {
      throw new ApiError(
        error.message,
        error.response?.status,
        error.response?.data
      );
    }
  }

  async delete<T>(url: string): Promise<T> {
    try {
      const response = await axiosInstance.delete<ApiResponse<T>>(url);
      return response as T;
    } catch (error: any) {
      throw new ApiError(
        error.message,
        error.response?.status,
        error.response?.data
      );
    }
  }

  async patch<T>(url: string, data?: any): Promise<T> {
    try {
      const response = await axiosInstance.patch<ApiResponse<T>>(url, data);
      return response as T;
    } catch (error: any) {
      throw new ApiError(
        error.message,
        error.response?.status,
        error.response?.data
      );
    }
  }
}

export const apiClient = new ApiClient();