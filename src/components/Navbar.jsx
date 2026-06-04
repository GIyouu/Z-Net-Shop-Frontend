import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { APP_MODE } from '../config';
import './Navbar.css';

// ============================================
// KOMPONEN: Navbar
// ============================================
// [TODO-BACKEND] Navbar dengan user menu & cart badge
//
// USER DATA STRUCTURE (sesuai backend):
// {
//   id: "uuid",
//   username: "johndoe",
//   email: "john@example.com",
//   first_name: "John",
//   last_name: "Doe"
// }
//
// ⚠️ IMPORTANT:
// 1. Backend TIDAK return avatar!
// 2. Generate avatar dari nama pakai ui-avatars.com
// 3. Combine first_name + last_name untuk display name
// 4. Cart badge auto-update dari cartStore
// ============================================

export default function Navbar({ onMenuToggle }) {
  const cartCount = useCartStore((state) => state.getCartCount());
  const { user, isAuthenticated, logout } = useAuthStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);

  // Generate avatar URL dari nama user
  const getAvatarUrl = () => {
    if (!user) return '';
    
    // Combine first_name + last_name
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
    const nameForAvatar = fullName || user.username || user.email;
    
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(nameForAvatar)}&background=2563eb&color=fff&size=40`;
  };

  // Get display name (first_name + last_name)
  const getDisplayName = () => {
    if (!user) return '';
    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
    return fullName || user.username || user.email;
  };

  // Get first name untuk display di navbar
  const getFirstName = () => {
    if (!user) return '';
    return user.first_name || user.username || user.email.split('@')[0];
  };

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (window.confirm('Yakin ingin logout?')) {
      logout();
      setShowUserMenu(false);
      navigate('/login');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        
        {/* 1. Hamburger Button */}
        <button 
          className="hamburger-btn" 
          onClick={onMenuToggle} 
          aria-label="Toggle Menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>

        {/* 2. Logo */}
        <Link to="/" className="logo">Z-Net Shop.</Link>
        
        {/* 3. Right Section */}
        <div className="nav-right">
          
          {/* Cart Icon */}
          <Link to="/cart" className="cart-icon-btn" aria-label="Keranjang Belanja">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
          
          {/* User Menu */}
          {isAuthenticated && user ? (
            <div className="user-menu-container" ref={menuRef}>
              <button 
                className="user-menu-btn" 
                onClick={() => setShowUserMenu(!showUserMenu)}
                aria-expanded={showUserMenu}
              >
                {/* [TODO-BACKEND] Generate avatar dari nama (backend gak return avatar) */}
                <img src={getAvatarUrl()} alt={getDisplayName()} className="user-avatar" />
                <span className="user-name">{getFirstName()}</span>
                <svg className={`dropdown-icon ${showUserMenu ? 'rotate' : ''}`} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>

              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <img src={getAvatarUrl()} alt={getDisplayName()} />
                    <div>
                      <p className="dropdown-name">{getDisplayName()}</p>
                      <p className="dropdown-email">{user.email}</p>
                    </div>
                  </div>
                  <div className="dropdown-divider"></div>
                  <Link to="/profile" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                    Profil Saya
                  </Link>
                  <Link to="/order" className="dropdown-item" onClick={() => setShowUserMenu(false)}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="16" y1="13" x2="8" y2="13"/>
                      <line x1="16" y1="17" x2="8" y2="17"/>
                      <polyline points="10 9 9 9 8 9"/>
                    </svg>
                    Pesanan Saya
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button className="dropdown-item logout-btn" onClick={handleLogout}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/>
                      <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-login">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}