import axios from 'axios';
import { API_CONFIG, AUTH_CONFIG } from '../config';

// ============================================================
// AXIOS INSTANCE
// ============================================================
// [TODO-BACKEND] Instance ini akan dipakai untuk semua API call
// ke backend Golang di port 8080.
//
// BACKEND RESPONSE WRAPPER FORMAT:
// {
//   status: "OK" | "Created" | "Bad Request" | dll,
//   message: "Pesan dari backend",
//   data: { ... } // Data aktual
// }
//
// Untuk paginasi, ada field tambahan 'pagination':
// {
//   status, message, data,
//   pagination: { current_page, size, total_items, total_pages }
// }
// ============================================================

const api = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================
// [TODO-BACKEND] Auto-attach JWT token ke setiap request
// Token disimpan di localStorage dengan key 'token'
// Format header: Authorization: Bearer <token>
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(AUTH_CONFIG.tokenKey);
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================
// [TODO-BACKEND] Handle error global dari backend
// Backend return error format:
// {
//   status: "Bad Request",
//   message: "Detail error dari backend"
// }
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Extract error message dari backend response
    const backendMessage = error.response?.data?.message || error.message;
    
    // 1. 401 Unauthorized - Token invalid/expired
    if (error.response?.status === 401) {
      console.warn('⚠️ Session expired, redirecting to login...');
      localStorage.removeItem(AUTH_CONFIG.tokenKey);
      localStorage.removeItem(AUTH_CONFIG.userKey);
      window.location.href = '/login';
    }
    
    // 2. 403 Forbidden - Akses ditolak (biasanya role check)
    else if (error.response?.status === 403) {
      console.error('🚫 Access forbidden:', backendMessage);
    }
    
    // 3. 404 Not Found - Endpoint atau resource tidak ada
    else if (error.response?.status === 404) {
      console.error('❌ Not found:', backendMessage);
    }
    
    // 4. 400 Bad Request - Validasi gagal
    else if (error.response?.status === 400) {
      console.error('⚠️ Bad request:', backendMessage);
    }
    
    // 5. 500 Server Error - Error di backend
    else if (error.response?.status === 500) {
      console.error('💥 Server error:', backendMessage);
    }
    
    // 6. Network Error - Backend tidak bisa dihubungi
    else if (error.code === 'ERR_NETWORK' || !error.response) {
      console.error('🌐 Network error: Backend tidak bisa dihubungi');
    }
    
    // Attach backend message ke error object untuk UI
    error.backendMessage = backendMessage;
    
    return Promise.reject(error);
  }
);

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Unwrap response dari backend wrapper
 * Backend return: { status, message, data, pagination? }
 * Helper ini extract 'data' field-nya saja
 * 
 * [TODO-BACKEND] Pakai ini di setiap service call:
 * const response = await api.get('/products');
 * const products = unwrapResponse(response).data;
 */
export const unwrapResponse = (response) => {
  return {
    status: response.data?.status,
    message: response.data?.message,
    data: response.data?.data,
    pagination: response.data?.pagination
  };
};

/**
 * Extract token dari login response
 * Backend return: { data: { user, token: { access_token } } }
 * 
 * [TODO-BACKEND] Path ke token: response.data.token.access_token
 */
export const extractToken = (loginResponse) => {
  return loginResponse?.data?.token?.access_token || null;
};

/**
 * Extract user dari login response
 * Backend return: { data: { user: { id, username, email, first_name, last_name } } }
 */
export const extractUser = (loginResponse) => {
  return loginResponse?.data?.user || null;
};

export default api;