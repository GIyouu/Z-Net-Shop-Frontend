import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { orderService } from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { APP_MODE, DUMMY_ORDERS, ORDER_STATUS_LABELS } from '../config';
import './Order.css';

// ============================================
// KOMPONEN UTAMA: Order
// ============================================
// [TODO-BACKEND] Halaman riwayat pesanan dengan 2 mode:
// 1. DUMMY MODE: Pakai data dari DUMMY_ORDERS
// 2. API MODE: GET /api/orders/me
//
// ORDER RESPONSE STRUCTURE (sesuai backend):
// {
//   id: "order-uuid",
//   user_id: "user-uuid",
//   total_amount: 5000000,
//   status: "pending" | "diproses" | "dikirim" | "diterima" | "dibatalkan",
//   order_items: [
//     {
//       id, product_id, quantity, price,
//       product: { id, nama, harga, image_url, ... }
//     }
//   ],
//   created_at: "2024-...",
//   updated_at: "2024-..."
// }
//
// ⚠️ IMPORTANT:
// 1. Status order PAKAI BAHASA INDONESIA!
// 2. Butuh JWT token untuk akses
// 3. User biasa cuma bisa liat order sendiri
// ============================================

export default function Order() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadOrders();
    } else if (APP_MODE === 'api') {
      // [API-MODE] - Redirect ke login kalau belum auth
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const loadOrders = async () => {
    // [DUMMY-MODE] - Pakai dummy data
    if (APP_MODE === 'dummy') {
      console.log('📦 [DUMMY] Load orders');
      setOrders(DUMMY_ORDERS);
      return;
    }

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      setLoading(true);
      setError(null);
      
      // Endpoint: GET /api/orders/me
      const response = await orderService.getOrders();
      
      // Response format:
      // { status, message, data: [...orders] }
      const ordersData = response.data || [];
      setOrders(ordersData);
    } catch (err) {
      console.error('Load orders error:', err);
      setError(err.backendMessage || err.message || 'Gagal memuat riwayat pesanan');
    } finally {
      setLoading(false);
    }
    */
  };

  // Helper untuk render status badge
  const renderStatusBadge = (status) => {
    // [TODO-BACKEND] Status dari backend pakai Bahasa Indonesia
    const label = ORDER_STATUS_LABELS[status] || status;
    return <span className={`status-badge ${status}`}>{label}</span>;
  };

  // Loading state
  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  // Error state
  if (error) {
    return <ErrorMessage message={error} onRetry={loadOrders} fullScreen />;
  }

  // Empty state
  if (orders.length === 0) {
    return (
      <div className="empty-order-container">
        <h2>Belum Ada Pesanan</h2>
        <p>Kamu belum memiliki riwayat pesanan.</p>
        <button onClick={() => navigate('/')} className="btn-shop-now">
          Mulai Belanja
        </button>
      </div>
    );
  }

  return (
    <div className="order-container">
      <div className="order-header">
        <h1>Riwayat Pesanan</h1>
        <p>Lihat status belanjaan Anda di sini</p>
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

      <div className="order-list">
        {orders.map(order => (
          <div key={order.id} className="order-card">
            <div className="order-info">
              <div className="order-id">
                {/* [TODO-BACKEND] Backend return full UUID, kita tampilkan 8 char pertama */}
                <h3>#{order.id.substring(0, 8)}</h3>
                <span className="order-date">
                  {formatDate(order.created_at)}
                </span>
              </div>
              {renderStatusBadge(order.status)}
            </div>

            <div className="order-items">
              {order.order_items?.map((item, idx) => (
                <div key={idx} className="order-item-row">
                  <img 
                    src={item.product?.image_url || 'https://via.placeholder.com/50x50'} 
                    alt={item.product?.nama || 'Product'}
                    className="order-item-img"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/50x50?text=No+Image';
                    }}
                  />
                  <div className="order-item-info">
                    <p className="item-name">
                      {item.product?.nama || 'Product'}
                    </p>
                    <p className="item-qty">
                      {item.quantity} x {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="order-footer">
              <span className="order-total">
                Total: {formatCurrency(order.total_amount)}
              </span>
              <button 
                className="btn-detail"
                onClick={() => {
                  console.log('View detail order:', order.id);
                  // [TODO-BACKEND] Nanti navigate ke halaman detail order
                  // navigate(`/order/${order.id}`);
                }}
              >
                Detail
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}