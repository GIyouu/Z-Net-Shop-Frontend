import api from './api';
import { AUTH_CONFIG, DUMMY_USER } from '../config';

// ============================================================
// AUTH SERVICE
// ============================================================
// [TODO-BACKEND] Service ini handle semua operasi authentication
// dengan backend Golang. Format response backend:
//
// REGISTER RESPONSE:
// {
//   status: "OK",
//   message: "Registrasi berhasil.",
//   data: { id, username, email, first_name, last_name }
// }
// ⚠️ Register TIDAK return token! User harus login lagi.
//
// LOGIN RESPONSE:
// {
//   status: "OK",
//   message: "Login berhasil.",
//   data: {
//     user: { id, username, email, first_name, last_name },
//     token: { access_token: "eyJhbGci..." }
//   }
// }
// ⚠️ Token ada di data.token.access_token (nested!)
//
// PASSWORD VALIDATION (dari backend validator):
// - Min 8 chars, Max 100 chars
// - Custom validator 'strong_password' (kemungkinan butuh:
//   uppercase + lowercase + number + special char)
// ============================================================

export const authService = {
  /**
   * Register user baru
   * [TODO-BACKEND] Backend expects:
   * {
   *   username: string (min 3, max 50),
   *   first_name: string (min 3, max 100),
   *   last_name: string (min 3, max 100),
   *   email: string (valid email),
   *   password: string (min 8, max 100, strong_password)
   * }
   * 
   * ⚠️ Register TIDAK return token! User harus login lagi setelah register.
   */
  register: async (userData) => {
    // [DUMMY-MODE] - Simulasi register sukses
    console.log('📦 [DUMMY] Register user:', userData);
    return Promise.resolve({
      status: 'OK',
      message: 'Registrasi berhasil.',
      data: {
        id: 'user-dummy-' + Date.now(),
        username: userData.username,
        email: userData.email,
        first_name: userData.firstName,
        last_name: userData.lastName
      }
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    const payload = {
      username: userData.username,
      first_name: userData.firstName, // Map dari camelCase frontend
      last_name: userData.lastName,
      email: userData.email,
      password: userData.password
    };
    
    const response = await api.post('/register', payload);
    return response.data;
    */
  },

  /**
   * Login user
   * [TODO-BACKEND] Backend expects:
   * { email: string, password: string }
   * 
   * Response format:
   * {
   *   status: "OK",
   *   message: "Login berhasil.",
   *   data: {
   *     user: { id, username, email, first_name, last_name },
   *     token: { access_token: "eyJhbGci..." }
   *   }
   * }
   * 
   * ⚠️ Token path: response.data.token.access_token
   */
  login: async (email, password) => {
    // [DUMMY-MODE] - Simulasi login sukses
    console.log('📦 [DUMMY] Login:', email);
    const dummyResponse = {
      status: 'OK',
      message: 'Login berhasil.',
      data: {
        user: DUMMY_USER,
        token: {
          access_token: 'dummy-token-' + Date.now()
        }
      }
    };
    
    // Simpan token & user
    localStorage.setItem(AUTH_CONFIG.tokenKey, dummyResponse.data.token.access_token);
    localStorage.setItem(AUTH_CONFIG.userKey, JSON.stringify(dummyResponse.data.user));
    
    return Promise.resolve(dummyResponse);

    // [API-MODE] - Uncomment saat backend ready
    /*
    const response = await api.post('/login', { email, password });
    
    // Extract token dari nested path: data.token.access_token
    const token = response.data?.data?.token?.access_token;
    const user = response.data?.data?.user;
    
    if (token) {
      localStorage.setItem(AUTH_CONFIG.tokenKey, token);
    }
    
    if (user) {
      localStorage.setItem(AUTH_CONFIG.userKey, JSON.stringify(user));
    }
    
    return response.data;
    */
  },

  /**
   * Logout user
   * [TODO-BACKEND] Backend tidak punya endpoint logout
   * Cukup hapus token dari localStorage
   */
  logout: () => {
    localStorage.removeItem(AUTH_CONFIG.tokenKey);
    localStorage.removeItem(AUTH_CONFIG.userKey);
  },

  /**
   * Get user profile by username
   * [TODO-BACKEND] Endpoint: GET /api/user/:username
   * Response: GetUserResponse { id, username, email, first_name, last_name }
   * 
   * ⚠️ Butuh JWT token di header Authorization
   */
  getProfile: async (username) => {
    // [DUMMY-MODE] - Return dummy user
    console.log('📦 [DUMMY] Get profile:', username);
    return Promise.resolve({
      status: 'OK',
      message: 'User ditemukan.',
      data: DUMMY_USER
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    const response = await api.get(`/user/${username}`);
    return response.data;
    */
  },

  /**
   * Update user profile
   * [TODO-BACKEND] Endpoint: PUT /api/user/:username
   * Request body:
   * {
   *   first_name?: string (min 3, max 100),
   *   last_name?: string (min 3, max 100),
   *   email?: string (valid email)
   * }
   * 
   * ⚠️ TIDAK bisa update username!
   * ⚠️ Butuh JWT token di header Authorization
   */
  updateProfile: async (username, profileData) => {
    // [DUMMY-MODE] - Simulasi update
    console.log('📦 [DUMMY] Update profile:', username, profileData);
    return Promise.resolve({
      status: 'OK',
      message: 'User berhasil diupdate.',
      data: { ...DUMMY_USER, ...profileData }
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    const payload = {
      first_name: profileData.firstName,
      last_name: profileData.lastName,
      email: profileData.email
    };
    
    const response = await api.put(`/user/${username}`, payload);
    return response.data;
    */
  },

  /**
   * Get current user from localStorage
   * Helper function untuk ambil user data yang udah di-cache
   */
  getCurrentUser: () => {
    const userStr = localStorage.getItem(AUTH_CONFIG.userKey);
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  },

  /**
   * Check if user is authenticated
   * Helper function untuk cek apakah ada token valid
   */
  isAuthenticated: () => {
    return !!localStorage.getItem(AUTH_CONFIG.tokenKey);
  }
};