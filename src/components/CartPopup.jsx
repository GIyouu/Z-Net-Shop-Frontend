import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { formatCurrency } from '../utils/formatCurrency';
import { APP_MODE } from '../config';
import './CartPopup.css';

// ============================================
// KOMPONEN: CartPopup
// ============================================
// [TODO-BACKEND] Popup keranjang yang muncul dari navbar
// dengan 2 mode:
// 1. DUMMY MODE: Pakai data dari cartStore (localStorage)
// 2. API MODE: Sync ke backend Golang
//
// CART ITEM STRUCTURE:
// {
//   cartItemId: "cart-uuid",
//   id: "product-uuid",
//   quantity: 2,
//   nama: "Product Name",
//   harga: 2500000,
//   image_url: "https://..."
// }
//
// ⚠️ IMPORTANT:
// 1. Popup ini hanya preview, untuk full cart → link ke /cart
// 2. Checkout harus dilakukan di halaman /cart
// 3. Butuh JWT token untuk operasi cart (API mode)
// ============================================

export default function CartPopup({ isOpen, onClose }) {
  const { isAuthenticated } = useAuthStore();
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    getCartTotal,
    loadCart
  } = useCartStore();
  
  const total = getCartTotal();

  // Load cart saat popup dibuka (API mode only)
  useEffect(() => {
    if (isOpen && APP_MODE === 'api' && isAuthenticated) {
      loadCart();
    }
  }, [isOpen, isAuthenticated, loadCart]);

  // Tutup pakai tombol ESC
  useEffect(() => {
    const handleEsc = (e) => { 
      if (e.key === 'Escape') onClose(); 
    };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="cart-overlay" onClick={onClose} />
      
      {/* Popup */}
      <div className={`cart-popup ${isOpen ? 'open' : ''}`}>
        <div className="cart-popup-header">
          <h2>Keranjang Anda</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="cart-popup-body">
          {cartItems.length === 0 ? (
            // Empty state
            <div className="empty-state">
              <span style={{ fontSize: '3rem' }}>🛒</span>
              <p>Keranjang masih kosong</p>
              <button onClick={onClose} className="btn-shop">
                Mulai Belanja
              </button>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="cart-items-list">
                {cartItems.map(item => (
                  <div key={item.cartItemId || item.id} className="cart-popup-item">
                    <img 
                      src={item.image_url || item.image} 
                      alt={item.nama || item.name}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/60x60?text=No+Image';
                      }}
                    />
                    <div className="item-info">
                      <h4>{item.nama || item.name}</h4>
                      <p className="price">{formatCurrency(item.harga || item.price)}</p>
                      <div className="qty-control">
                        <button 
                          onClick={() => updateQuantity(item.cartItemId || item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.cartItemId || item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button 
                      className="remove-btn" 
                      onClick={() => removeFromCart(item.cartItemId || item.id)}
                      title="Hapus item"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
              
              {/* Footer */}
              <div className="cart-popup-footer">
                {/* Link ke halaman cart lengkap */}
                <Link to="/cart" className="view-full-cart" onClick={onClose}>
                  Lihat Keranjang Lengkap →
                </Link>

                {/* Total */}
                <div className="total-row">
                  <span>Total Belanja</span>
                  <span className="total-amount">{formatCurrency(total)}</span>
                </div>

                {/* Info */}
                <p style={{ 
                  fontSize: '0.75rem', 
                  color: '#6b7280', 
                  textAlign: 'center',
                  margin: '0.5rem 0'
                }}>
                  {APP_MODE === 'dummy' 
                    ? '📦 Demo Mode - Checkout di halaman keranjang'
                    : '✅ Checkout di halaman keranjang'}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}