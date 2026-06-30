export const config = {
  // Remove any trailing slashes and ensure proper URL format
  apiUrl: import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:8000/api/v1',
  isDevelopment: import.meta.env.MODE === 'development',
};