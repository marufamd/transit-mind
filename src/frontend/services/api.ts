import axios from 'axios';
import { Platform } from 'react-native';

// Use 10.0.2.2 for Android emulator, 127.0.0.1 for iOS simulator / web
const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  }
  return 'http://127.0.0.1:8000';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 5000, // 5s timeout
});

api.interceptors.response.use((response) => {
  // Add a fetch timestamp to the response config 
  if (response.data && typeof response.data === 'object') {
    response.data._fetchedAt = Date.now();
  }
  return response;
});

export default api;
