import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Register.css';
import { authService } from '../services/authService';
import { APP_MODE } from '../config';

// ============================================
// KOMPONEN UTAMA: Register
// ============================================
// [TODO-BACKEND] Halaman register dengan 2 mode:
// 1. DUMMY MODE: Simulasi register tanpa backend
// 2. API MODE: Connect ke POST /api/register
//
// BACKEND REGISTER FLOW:
// 1. Frontend kirim:
//    {
//      username: string (min 3, max 50),
//      first_name: string (min 3, max 100),
//      last_name: string (min 3, max 100),
//      email: string (valid email),
//      password: string (min 8, max 100, strong_password)
//    }
// 2. Backend validate & create user
// 3. Backend return:
//    {
//      status: "OK",
//      message: "Registrasi berhasil.",
//      data: { id, username, email, first_name, last_name }
//    }
//
// ⚠️ IMPORTANT:
// 1. Register TIDAK return token! User harus login lagi.
// 2. Password validation:
//    - Min 8 chars, Max 100 chars
//    - Custom validator 'strong_password' (kemungkinan butuh:
//      uppercase + lowercase + number + special char)
// 3. Field 'nama' di frontend di-split jadi 'first_name' + 'last_name'
// ============================================

export default function Register() {
  const [formData, setFormData] = useState({
    nama: '',           // Akan di-split jadi first_name + last_name
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validasi frontend
    if (!formData.nama || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Semua field harus diisi!');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password tidak cocok!');
      return;
    }

    // ⚠️ Backend require min 8 chars (bukan 6!)
    if (formData.password.length < 8) {
      setError('Password minimal 8 karakter!');
      return;
    }

    // [TODO-BACKEND] Password strength validation
    // Backend pakai custom validator 'strong_password'
    // Kemungkinan butuh: uppercase + lowercase + number + special char
    const hasUpperCase = /[A-Z]/.test(formData.password);
    const hasLowerCase = /[a-z]/.test(formData.password);
    const hasNumber = /[0-9]/.test(formData.password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);
    
    if (!hasUpperCase || !hasLowerCase || !hasNumber || !hasSpecialChar) {
      setError('Password harus mengandung huruf besar, huruf kecil, angka, dan karakter spesial!');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // [DUMMY-MODE] - Simulasi register sukses
      if (APP_MODE === 'dummy') {
        console.log('📦 [DUMMY] Register:', formData);
        
        // Simulasi delay network
        await new Promise(resolve => setTimeout(resolve, 500));
        
        alert('Registrasi berhasil! (Dummy Mode) Silakan login.');
        navigate('/login');
        return;
      }

      // [API-MODE] - Uncomment saat backend ready
      /*
      // Split nama jadi first_name + last_name
      const nameParts = formData.nama.trim().split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ') || firstName; // Fallback ke firstName kalau cuma 1 kata
      
      const userData = {
        username: formData.email.split('@')[0], // Generate username dari email
        firstName: firstName,
        lastName: lastName,
        email: formData.email,
        password: formData.password
      };
      
      const response = await authService.register(userData);
      
      alert('Registrasi berhasil! Silakan login.');
      navigate('/login');
      */

    } catch (err) {
      console.error('Register error:', err);
      
      // Extract error message dari backend
      const errorMessage = err.response?.data?.message || err.message || 'Terjadi kesalahan, silakan coba lagi.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <h1>Buat Akun Baru</h1>
          <p>Daftar untuk memulai pengalaman berbelanja Anda</p>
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

        <form onSubmit={handleSubmit} className="register-form">
          {error && <div className="error-message">{error}</div>}

          {/* Input Nama */}
          <div className="form-group">
            <label htmlFor="nama">Nama Lengkap</label>
            <input
              type="text"
              id="nama"
              name="nama"
              placeholder="Budi Budiman"
              value={formData.nama}
              onChange={handleChange}
              required
              disabled={isLoading}
            />
            <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
              Akan dibagi menjadi nama depan dan nama belakang
            </small>
          </div>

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
            <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
              Email akan digunakan sebagai username
            </small>
          </div>

          {/* Input Password */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Minimal 8 karakter"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={isLoading}
            />
            <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
              Harus mengandung huruf besar, kecil, angka, dan karakter spesial
            </small>
          </div>

          {/* Input Konfirmasi Password */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Konfirmasi Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Ulangi password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              disabled={isLoading}
            />
          </div>

          {/* Terms & Conditions */}
          <div className="form-terms">
            <label className="terms-checkbox">
              <input type="checkbox" name="terms" required disabled={isLoading} />
              <span>Saya setuju dengan <a href="#">Syarat & Ketentuan</a> dan <a href="#">Kebijakan Privasi</a></span>
            </label>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="btn-register-submit"
            disabled={isLoading}
          >
            {isLoading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        {/* Footer */}
        <div className="register-footer">
          <p>
            Sudah punya akun? <Link to="/login" className="link-login">Masuk di sini</Link>
          </p>
        </div>
      </div>
    </div>
  );
}