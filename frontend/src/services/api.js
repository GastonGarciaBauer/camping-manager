// frontend/src/services/api.js
import axios from 'axios';

// Configura la URL base de tu backend PHP local (ej: http://localhost/camping-manager/backend/)
const api = axios.create({
  baseURL: 'http://localhost:8080/camping-manager/backend',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("tierra_adentro_admin");
      localStorage.removeItem("admin_logged_in");
      sessionStorage.removeItem("admin_logged_in");

      window.dispatchEvent(new Event("admin:session-expired"));
    }
    return Promise.reject(error);
  }
);

export default api;