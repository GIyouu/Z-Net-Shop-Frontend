import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { APP_MODE, DUMMY_PRODUCTS, DUMMY_RECOMMENDATIONS } from '../config';
import './Home.css';

// ============================================
// KOMPONEN UTAMA: Home
// ============================================
// [TODO-BACKEND] Halaman home dengan 2 mode:
// 1. DUMMY MODE: Tampilkan produk dari DUMMY_PRODUCTS
// 2. API MODE: 
//    - User tamu: GET /api/products (produk populer)
//    - User login: GET /api/ai/recommendations (AI recommendation dengan skor)
//
// IMPORTANT NOTES:
// 1. Backend pagination param: 'size' (BUKAN 'limit')
// 2. Valid size options: 25, 50, 100 (default 25)
// 3. Product list TIDAK include 'deskripsi' field!
// 4. AI recommendations return skor: cb_score, cf_score, total_score
// 5. Backend auto-track user history saat view product detail
// ============================================

export default function Home() {
  const { isAuthenticated, user } = useAuthStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProducts();
  }, [isAuthenticated, user?.id]);

  const loadProducts = async () => {
    // [DUMMY-MODE] - Langsung pakai dummy data
    if (APP_MODE === 'dummy') {
      console.log('📦 [DUMMY] Load products');
      setProducts(isAuthenticated ? DUMMY_RECOMMENDATIONS.recommendations : DUMMY_PRODUCTS);
      return;
    }

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      setLoading(true);
      setError(null);

      if (isAuthenticated && user?.id) {
        // ✅ User Login: Ambil Rekomendasi AI (dengan skor CB/CF/Total)
        // Endpoint: GET /api/ai/recommendations?limit=10
        const response = await productService.getRecommendations(null, 10);
        
        // Response format:
        // {
        //   status, message,
        //   data: {
        //     user_id, recommendations: [...], strategy, total
        //   }
        // }
        setProducts(response.data?.recommendations || []);
      } else {
        // 👤 User Tamu: Ambil Produk Populer (tanpa skor)
        // Endpoint: GET /api/products?page=1&size=25
        // ⚠️ Backend pakai 'size', BUKAN 'limit'!
        const response = await productService.getProducts({ 
          page: 1, 
          size: 25  // ⚠️ Backend param: 'size' (25/50/100)
        });
        
        // Response format:
        // {
        //   status, message,
        //   data: [...products],
        //   pagination: { current_page, size, total_items, total_pages }
        // }
        setProducts(response.data || []);
      }
    } catch (err) {
      console.error('Error loading products:', err);
      setError(err.backendMessage || err.message || 'Gagal memuat produk');
      
      // Fallback ke dummy data kalau API error
      setProducts(DUMMY_PRODUCTS);
    } finally {
      setLoading(false);
    }
    */
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error && products.length === 0) {
    return <ErrorMessage message={error} onRetry={loadProducts} fullScreen />;
  }

  return (
    <div className="home-container">
      <div className="hero">
        <h1>Selamat Datang di Z-Net Shop</h1>
        <p>Temukan produk terbaik untuk Anda</p>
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

      <div className="product-section">
        <h2>
          {isAuthenticated 
            ? '🤖 Rekomendasi AI Untuk Anda' 
            : '🔥 Produk Populer'}
        </h2>
        
        {/* Info tentang strategi rekomendasi (hanya muncul di API mode + user login) */}
        {APP_MODE === 'api' && isAuthenticated && (
          <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '1rem' }}>
            Produk diurutkan berdasarkan skor Content-Based (CB) dan Collaborative Filtering (CF)
          </p>
        )}
        
        <div className="product-grid">
          {products.map(product => (
            <ProductCard 
              key={product.id} 
              product={product}
              onClick={(p) => {
                console.log('Klik produk:', p);
                // [TODO-BACKEND] Nanti navigate ke halaman detail
                // navigate(`/product/${p.id}`);
              }}
              onAddToCart={(id) => {
                console.log('Add to cart:', id);
                // [TODO-BACKEND] Nanti panggil cartStore.addToCart
              }}
            />
          ))}
        </div>

        {products.length === 0 && (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
            Tidak ada produk tersedia
          </p>
        )}
      </div>
    </div>
  );
}