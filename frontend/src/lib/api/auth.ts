import axiosInstance from './axios-instance';
import { User, YouTubeChannel } from './types';

interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

const login = async (token: string): Promise<LoginResponse> => {
  try {
    const response = await axiosInstance.post<LoginResponse>('/auth/login', { token });
    return response as unknown as LoginResponse;
  } catch (error) {
    throw error;
  }
};

const getUsers = async (skip: number = 0, limit: number = 100): Promise<{ items: User[]; total: number; skip: number; limit: number }> => {
  const response = await axiosInstance.get<{ items: User[]; total: number; skip: number; limit: number }>(`/users?skip=${skip}&limit=${limit}`);
  return response as unknown as { items: User[]; total: number; skip: number; limit: number };
};

const getUser = async (userId: string): Promise<User> => {
  const response = await axiosInstance.get<User>(`/users/${userId}`);
  return response as unknown as User;
};

const createUser = async (userData: Partial<User>): Promise<User> => {
  const response = await axiosInstance.post<User>('/users', userData);
  return response as unknown as User;
};

const updateUser = async (userId: string, userData: Partial<User>): Promise<User> => {
  const response = await axiosInstance.put<User>(`/users/${userId}`, userData);
  return response as unknown as User;
};

const deleteUser = async (userId: string): Promise<void> => {
  const response = await axiosInstance.delete<void>(`/users/${userId}`);
  return response as unknown as void;
};

const getYouTubeChannels = async (): Promise<YouTubeChannel[]> => {
  const response = await axiosInstance.get<YouTubeChannel[]>('/youtube/channels');
  return response as unknown as YouTubeChannel[];
};

const startYouTubeAuth = async (): Promise<{ authUrl: string }> => {
  const response = await axiosInstance.get<{ authUrl: string }>('/youtube/auth');
  return response as unknown as { authUrl: string };
};

const uploadToYouTube = async (projectId: string, channelId: string, metadata: any): Promise<{ videoId: string; url: string }> => {
  const response = await axiosInstance.post<{ videoId: string; url: string }>('/youtube/upload', {
    projectId,
    channelId,
    metadata
  });
  return response as unknown as { videoId: string; url: string };
};

export {
  login,
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getYouTubeChannels,
  startYouTubeAuth,
  uploadToYouTube
};