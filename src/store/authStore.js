import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AUTH_CONFIG } from '../config';

// ============================================================
// AUTH STORE (Zustand)
// ============================================================
// [TODO-BACKEND] Store ini manage authentication state
// dengan persist ke localStorage.
//
// USER DATA STRUCTURE (sesuai GetUserResponse backend):
// {
//   id: "uuid",
//   username: "johndoe",
//   email: "john@example.com",
//   first_name: "John",
//   last_name: "Doe"
// }
//
// IMPORTANT NOTES:
// 1. Token disimpan terpisah di localStorage (bukan di Zustand)
// 2. User data disimpan di Zustand + localStorage
// 3. Storage key: 'znet-shop-auth' (bukan 'elite-shop-auth')
// 4. Butuh sync dengan localStorage token untuk JWT
// ============================================================

export const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,              // Data user yang login
      isAuthenticated: false,  // Status login
      
      // Loading & error states
      isLoading: false,
      error: null,

      /**
       * Login - Set user data & authenticated status
       * [TODO-BACKEND] Dipanggil setelah login sukses
       * @param {Object} userData - User data dari backend
       * @param {string} token - JWT access token
       */
      login: (userData, token) => {
        // Simpan token ke localStorage (terpisah dari Zustand)
        if (token) {
          localStorage.setItem(AUTH_CONFIG.tokenKey, token);
        }
        
        set({ 
          user: userData, 
          isAuthenticated: true,
          error: null
        });
      },

      /**
       * Logout - Clear user data & token
       * [TODO-BACKEND] Backend tidak punya endpoint logout
       * Cukup hapus token dari localStorage
       */
      logout: () => {
        localStorage.removeItem(AUTH_CONFIG.tokenKey);
        localStorage.removeItem(AUTH_CONFIG.userKey);
        
        set({ 
          user: null, 
          isAuthenticated: false,
          error: null
        });
      },

      /**
       * Update user data
       * [TODO-BACKEND] Dipanggil setelah update profile sukses
       * @param {Object} userData - Updated user data
       */
      updateUser: (userData) => {
        set({ user: userData });
        
        // Sync ke localStorage
        localStorage.setItem(
          AUTH_CONFIG.userKey, 
          JSON.stringify(userData)
        );
      },

      /**
       * Set loading state
       */
      setLoading: (isLoading) => {
        set({ isLoading });
      },

      /**
       * Set error message
       */
      setError: (error) => {
        set({ error });
      },

      /**
       * Clear error
       */
      clearError: () => {
        set({ error: null });
      },

      /**
       * Check if user has specific role
       * [TODO-BACKEND] Backend role: 'admin' | 'user'
       * ⚠️ GetUserResponse TIDAK include role!
       * Perlu endpoint terpisah atau simpan role saat login
       */
      hasRole: (role) => {
        const user = get().user;
        return user?.role === role;
      },

      /**
       * Get user's full name
       * Helper function untuk UI
       */
      getFullName: () => {
        const user = get().user;
        if (!user) return '';
        return `${user.first_name || ''} ${user.last_name || ''}`.trim();
      },

      /**
       * Get JWT token from localStorage
       * Helper function untuk API calls
       */
      getToken: () => {
        return localStorage.getItem(AUTH_CONFIG.tokenKey);
      },

      /**
       * Restore session from localStorage
       * [TODO-BACKEND] Dipanggil saat app load
       * Cek apakah token masih ada di localStorage
       */
      restoreSession: () => {
        const token = localStorage.getItem(AUTH_CONFIG.tokenKey);
        const userStr = localStorage.getItem(AUTH_CONFIG.userKey);
        
        if (token && userStr) {
          try {
            const user = JSON.parse(userStr);
            set({ 
              user, 
              isAuthenticated: true 
            });
          } catch (error) {
            console.error('Error restoring session:', error);
            get().logout();
          }
        }
      }
    }),
    {
      name: 'znet-shop-auth', // ⚠️ Ganti dari 'elite-shop-auth'
      
      // Hanya persist user & isAuthenticated, bukan function
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);