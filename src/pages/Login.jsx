// ============================================
// IMPORT LIBRARY & DEPENDENCIES
// ============================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';
import { APP_MODE } from '../config';

// ============================================
// KOMPONEN UTAMA: Login
// ============================================
// [TODO-BACKEND] Halaman login dengan 2 mode:
// 1. DUMMY MODE: Simulasi login tanpa backend
// 2. API MODE: Connect ke POST /api/login
//
// BACKEND LOGIN FLOW:
// 1. Frontend kirim: { email, password }
// 2. Backend validate & return:
//    {
//      status: "OK",
//      message: "Login berhasil.",
//      data: {
//        user: { id, username, email, first_name, last_name },
//        token: { access_token: "eyJhbGci..." }
//      }
//    }
// 3. Frontend simpan token ke localStorage
// 4. Frontend simpan user data ke authStore
// 5. Redirect ke home page
//
// TESTING CREDENTIALS (dari migration/main.go):
// - Password default: "password123"
// - Email: Lihat di database (auto-generated saat seeding)
// ============================================

export default function Login() {
  
  // ------------------------------------------
  // 1. STATE MANAGEMENT
  // ------------------------------------------
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  // ------------------------------------------
  // 2. HANDLE INPUT CHANGE
  // ------------------------------------------
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error saat user ngetik
  };

  // ------------------------------------------
  // 3. HANDLE SUBMIT (LOGIN LOGIC)
  // ------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validasi frontend
    if (!formData.email || !formData.password) {
      setError('Email dan password harus diisi!');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // [DUMMY-MODE] - Simulasi login sukses
      if (APP_MODE === 'dummy') {
        console.log('📦 [DUMMY] Login:', formData.email);
        
        // Simulasi delay network
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const fakeUserData = {
          id: 'user-dummy-001',
          username: formData.email.split('@')[0],
          email: formData.email,
          first_name: 'John',
          last_name: 'Doe'
        };
        
        const fakeToken = 'dummy-token-' + Date.now();
        
        // Simpan ke store (token otomatis disimpan ke localStorage)
        login(fakeUserData, fakeToken);
        
        alert('Login berhasil! (Dummy Mode)');
        navigate('/');
        return;
      }

      // [API-MODE] - Uncomment saat backend ready
      /*
      const response = await authService.login(formData.email, formData.password);
      
      // Extract data dari response backend
      // Response format: { status, message, data: { user, token: { access_token } } }
      const userData = response.data?.user;
      const token = response.data?.token?.access_token; // ⚠️ Nested path!
      
      if (!userData || !token) {
        throw new Error('Response backend tidak valid');
      }
      
      // Simpan ke store (token otomatis disimpan ke localStorage)
      login(userData, token);
      
      alert('Login berhasil! Selamat datang, ' + (userData.first_name || userData.username));
      navigate('/');
      */

    } catch (err) {
      console.error('Login error:', err);
      
      // Extract error message dari backend
      const errorMessage = err.response?.data?.message || err.message || 'Terjadi kesalahan, silakan coba lagi.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------------------------------
  // 4. RENDER UI
  // ------------------------------------------
  return (
    <div className="login-container">
      <div className="login-card">
        
        {/* Header */}
        <div className="login-header">
          <h1>Selamat Datang Kembali</h1>
          <p>Masuk ke akun Anda untuk melanjutkan berbelanja</p>
          {/* [DUMMY-MODE] - Badge mode */}
          {APP_MODE === 'dummy' && (
            <span style={{
              background: '#fbbf24',
              padding: '0.25rem 0.75rem',
              borderRadius: '999px',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              marginTop: '0.5rem',
              display: 'inline-block'
            }}>
              📦 DEMO MODE
            </span>
          )}
        </div>

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="login-form">
          
          {/* Error Message */}
          {error && <div className="error-message">{error}</div>}

          {/* Input Email */}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="contoh@email.com"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={isLoading}
            />
          </div>

          {/* Input Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Masukkan password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={isLoading}
            />
          </div>

          {/* Form Options */}
          <div className="form-options">
            <label className="remember-me">
              <input type="checkbox" name="remember" disabled={isLoading} />
              <span>Ingat saya</span>
            </label>
            <a href="#" className="forgot-password">Lupa password?</a>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="btn-login-submit"
            disabled={isLoading}
          >
            {isLoading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        {/* Footer */}
        <div className="login-footer">
          <p>
            Belum punya akun? <Link to="/register" className="link-register">Daftar sekarang</Link>
          </p>
        </div>
        
      </div>
    </div>
  );
}