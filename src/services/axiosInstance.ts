import axios from 'axios';

/**
 * HTTP client for the browser. It only talks to this dashboard's own API routes
 * (src/pages/api/bot/*), which call the bot server-side with the shared secret.
 */
const axiosInstance = axios.create({
  baseURL: '/api/bot',
  timeout: 15000,
});

// Log errors globally
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API error:', error.response?.data || error.message);
    return Promise.reject(error);
  },
);

export default axiosInstance;
