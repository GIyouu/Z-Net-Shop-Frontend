import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';
import { APP_MODE } from '../config';
import './Profile.css';

// ============================================
// KOMPONEN UTAMA: Profile
// ============================================
// [TODO-BACKEND] Halaman profil user dengan 2 mode:
// 1. DUMMY MODE: Tampilkan data dari authStore
// 2. API MODE: 
//    - GET /api/user/:username (load profile)
//    - PUT /api/user/:username (update profile)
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
// ⚠️ IMPORTANT:
// 1. Backend TIDAK return avatar (perlu generate dari email/name)
// 2. Backend TIDAK return role di GetUserResponse
// 3. Update profile HANYA bisa: first_name, last_name, email
// 4. TIDAK bisa update username!
// ============================================

export default function Profile() {
  const { user, logout, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect ke login kalau user belum login
  if (!user) {
    if (APP_MODE === 'api') {
      navigate('/login');
    }
    return null;
  }

  // Generate avatar dari nama (karena backend gak return avatar)
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username
  )}&background=2563eb&color=fff&size=128`;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleEdit = () => {
    setIsEditing(true);
    setFormData({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || ''
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validasi
    if (!formData.first_name || !formData.email) {
      setError('Nama depan dan email harus diisi!');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // [DUMMY-MODE] - Simulasi update
      if (APP_MODE === 'dummy') {
        console.log('📦 [DUMMY] Update profile:', formData);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Update user di store
        updateUser({
          ...user,
          first_name: formData.first_name,
          last_name: formData.last_name,
          email: formData.email
        });
        
        alert('Profil berhasil diupdate! (Dummy Mode)');
        setIsEditing(false);
        return;
      }

      // [API-MODE] - Uncomment saat backend ready
      /*
      // Endpoint: PUT /api/user/:username
      const response = await authService.updateProfile(user.username, {
        firstName: formData.first_name,
        lastName: formData.last_name,
        email: formData.email
      });
      
      // Update user di store dengan data baru
      updateUser(response.data);
      
      alert('Profil berhasil diupdate!');
      setIsEditing(false);
      */

    } catch (err) {
      console.error('Update profile error:', err);
      setError(err.backendMessage || err.message || 'Gagal update profil');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Yakin ingin logout?')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>Profil Saya</h1>
        <p>Kelola informasi akun dan preferensi Anda</p>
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

      <div className="profile-card">
        {/* Sidebar dengan avatar */}
        <div className="profile-sidebar">
          <img src={avatarUrl} alt={user.username} className="profile-avatar-lg" />
          <h2>{user.first_name} {user.last_name}</h2>
          <p className="profile-username">@{user.username}</p>
          <p className="profile-email">{user.email}</p>
        </div>

        {/* Detail profile */}
        <div className="profile-details">
          {error && <div className="error-message">{error}</div>}

          {!isEditing ? (
            // View Mode
            <>
              <div className="detail-group">
                <label>Nama Depan</label>
                <input type="text" value={user.first_name || '-'} disabled />
              </div>

              <div className="detail-group">
                <label>Nama Belakang</label>
                <input type="text" value={user.last_name || '-'} disabled />
              </div>

              <div className="detail-group">
                <label>Email</label>
                <input type="email" value={user.email} disabled />
              </div>

              <div className="detail-group">
                <label>Username</label>
                <input type="text" value={user.username} disabled />
                <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                  Username tidak dapat diubah
                </small>
              </div>

              <div className="action-buttons">
                <button className="btn-edit" onClick={handleEdit}>
                  Edit Profil
                </button>
                <button className="btn-logout-mobile" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            // Edit Mode
            <form onSubmit={handleSubmit}>
              <div className="detail-group">
                <label htmlFor="first_name">Nama Depan *</label>
                <input
                  type="text"
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="detail-group">
                <label htmlFor="last_name">Nama Belakang</label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  disabled={isLoading}
                />
              </div>

              <div className="detail-group">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="action-buttons">
                <button 
                  type="submit" 
                  className="btn-edit"
                  disabled={isLoading}
                >
                  {isLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
                <button 
                  type="button"
                  className="btn-cancel"
                  onClick={handleCancel}
                  disabled={isLoading}
                >
                  Batal
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}