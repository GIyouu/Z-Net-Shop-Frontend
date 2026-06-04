import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { formatCurrency } from '../utils/formatCurrency';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { APP_MODE } from '../config';
import './Cart.css';

// ============================================
// KOMPONEN UTAMA: Cart
// ============================================
// [TODO-BACKEND] Halaman keranjang dengan 2 mode:
// 1. DUMMY MODE: Pakai data dari cartStore (localStorage)
// 2. API MODE: Sync ke backend Golang
//
// CART FLOW:
// 1. Load cart saat component mount
// 2. User bisa update quantity / remove item
// 3. Checkout: POST /api/orders/checkout dengan { cart_ids: [...] }
// 4. Backend auto-delete cart items setelah checkout sukses
// 5. Redirect ke halaman order setelah checkout
//
// IMPORTANT NOTES:
// 1. Cart item structure: { cartItemId, id, product_id, quantity, product: {...} }
// 2. Backend auto-verify ownership (cart_id + user_id dari token)
// 3. Butuh JWT token untuk semua operasi cart
// ============================================

export default function Cart() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { 
    cartItems, 
    isLoading, 
    error, 
    loadCart, 
    updateQuantity, 
    removeFromCart, 
    checkout, 
    getCartTotal,
    clearError
  } = useCartStore();

  const total = getCartTotal();

  // Load cart saat component mount
  useEffect(() => {
    // [API-MODE] - Load cart dari backend
    if (APP_MODE === 'api' && isAuthenticated) {
      loadCart();
    }
  }, [isAuthenticated, loadCart]);

  // Redirect ke login kalau belum auth (API mode only)
  useEffect(() => {
    if (APP_MODE === 'api' && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Handle checkout
  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      alert('Keranjang kosong!');
      return;
    }

    if (!window.confirm('Yakin ingin checkout?')) {
      return;
    }

    try {
      const order = await checkout();
      
      // [DUMMY-MODE] - Simulasi checkout
      if (APP_MODE === 'dummy') {
        alert('Checkout berhasil! (Dummy Mode)\nOrder ID: ' + order.id);
        navigate('/order');
        return;
      }

      // [API-MODE] - Redirect ke halaman order
      alert('Checkout berhasil! Order ID: ' + order.id);
      navigate('/order');
      
    } catch (error) {
      alert('Checkout gagal: ' + (error.backendMessage || error.message));
    }
  };

  // Handle update quantity
  const handleUpdateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) {
      if (window.confirm('Hapus item ini dari keranjang?')) {
        await removeFromCart(cartItemId);
      }
      return;
    }
    await updateQuantity(cartItemId, newQuantity);
  };

  // Loading state
  if (isLoading && cartItems.length === 0) {
    return <LoadingSpinner fullScreen />;
  }

  // Error state
  if (error) {
    return (
      <ErrorMessage 
        message={error} 
        onRetry={() => {
          clearError();
          loadCart();
        }} 
        fullScreen 
      />
    );
  }

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <div className="empty-cart-container">
        <h2>Keranjang Kosong</h2>
        <p>Belum ada produk yang kamu tambahkan.</p>
        <Link to="/" className="btn-shop-now">Mulai Belanja</Link>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h1>Keranjang Belanja</h1>
      
      {/* [DUMMY-MODE] - Badge mode */}
      {APP_MODE === 'dummy' && (
        <span style={{
          background: '#fbbf24',
          padding: '0.25rem 0.75rem',
          borderRadius: '999px',
          fontSize: '0.75rem',
          fontWeight: 'bold',
          marginBottom: '1rem',
          display: 'inline-block'
        }}>
          📦 DEMO MODE
        </span>
      )}
      
      <div className="cart-layout">
        {/* List Items */}
        <div className="cart-items">
          {cartItems.map(item => (
            <div key={item.cartItemId || item.id} className="cart-item-card">
              <img 
                src={item.image_url || item.image} 
                alt={item.nama || item.name} 
                className="cart-item-img" 
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                }}
              />
              
              <div className="cart-item-details">
                <h3>{item.nama || item.name}</h3>
                <p className="item-price">{formatCurrency(item.harga || item.price)}</p>
                {item.categories && (
                  <p className="item-category">{item.categories}</p>
                )}
              </div>

              <div className="cart-item-actions">
                {/* Quantity Control */}
                <div className="qty-control">
                  <button 
                    onClick={() => handleUpdateQuantity(item.cartItemId || item.id, item.quantity - 1)}
                    disabled={isLoading}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button 
                    onClick={() => handleUpdateQuantity(item.cartItemId || item.id, item.quantity + 1)}
                    disabled={isLoading}
                  >
                    +
                  </button>
                </div>
                
                {/* Subtotal */}
                <p className="item-subtotal">
                  {formatCurrency((item.harga || item.price) * item.quantity)}
                </p>
                
                {/* Remove Button */}
                <button 
                  className="btn-remove" 
                  onClick={() => removeFromCart(item.cartItemId || item.id)}
                  disabled={isLoading}
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Cart Summary */}
        <div className="cart-summary">
          <h3>Ringkasan Belanja</h3>
          
          <div className="summary-row">
            <span>Total Harga</span>
            <span className="total-price">{formatCurrency(total)}</span>
          </div>
          
          <div className="summary-row">
            <span>Jumlah Item</span>
            <span>{cartItems.length} produk</span>
          </div>
          
          <button 
            className="btn-checkout" 
            onClick={handleCheckout}
            disabled={isLoading || cartItems.length === 0}
          >
            {isLoading ? 'Memproses...' : 'Checkout Sekarang'}
          </button>
          
          {/* Info tentang checkout */}
          <p style={{ 
            fontSize: '0.75rem', 
            color: '#6b7280', 
            marginTop: '1rem',
            textAlign: 'center'
          }}>
            {APP_MODE === 'dummy' 
              ? '⚠️ Checkout simulasi (butuh backend untuk checkout real)'
              : '✅ Checkout akan memproses pesanan Anda'}
          </p>
        </div>
      </div>
    </div>
  );
}