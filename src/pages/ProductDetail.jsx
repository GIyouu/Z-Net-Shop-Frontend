import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';
import { formatCurrency } from '../utils/formatCurrency';
import { useCartStore } from '../store/cartStore';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { APP_MODE, DUMMY_PRODUCTS } from '../config';
import './ProductDetail.css';

// ============================================
// KOMPONEN: ProductDetail
// ============================================
// [TODO-BACKEND] Halaman detail produk dengan 2 mode:
// 1. DUMMY MODE: Tampilkan data dari DUMMY_PRODUCTS
// 2. API MODE: GET /api/products/:id
//
// ⚠️ IMPORTANT:
// Backend auto-track user history saat akses endpoint ini!
// Data ini dipakai untuk AI recommendation (Collaborative Filtering)
// ============================================

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCartStore();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    // [DUMMY-MODE] - Cari di dummy data
    if (APP_MODE === 'dummy') {
      console.log('📦 [DUMMY] Load product detail:', id);
      const found = DUMMY_PRODUCTS.find(p => p.id === id);
      setProduct(found || DUMMY_PRODUCTS[0]);
      return;
    }

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      setLoading(true);
      setError(null);
      
      // Endpoint: GET /api/products/:id
      // Backend akan auto-track user history ke Redis!
      const response = await productService.getProductById(id);
      setProduct(response.data);
    } catch (err) {
      console.error('Load product error:', err);
      setError(err.backendMessage || err.message || 'Gagal memuat produk');
    } finally {
      setLoading(false);
    }
    */
  };

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;
    
    try {
      await addToCart(product);
      alert(`${product.nama} ditambahkan ke keranjang!`);
    } catch (error) {
      alert('Gagal menambahkan ke keranjang');
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (error) return <ErrorMessage message={error} onRetry={loadProduct} fullScreen />;
  if (!product) return <ErrorMessage message="Produk tidak ditemukan" fullScreen />;

  return (
    <div className="product-detail-container">
      <button className="btn-back" onClick={() => navigate(-1)}>
        ← Kembali
      </button>

      <div className="product-detail-content">
        <div className="product-image">
          <img 
            src={product.image_url} 
            alt={product.nama}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/500x500?text=No+Image';
            }}
          />
        </div>

        <div className="product-info">
          <h1>{product.nama}</h1>
          
          {product.rating && (
            <div className="product-rating">
              ⭐ {product.rating.toFixed(1)}
            </div>
          )}

          <p className="product-price">{formatCurrency(product.harga)}</p>
          
          {product.categories && (
            <p className="product-categories">
              Kategori: {product.categories}
            </p>
          )}

          <p className={`product-stock ${product.stock <= 0 ? 'out-of-stock' : product.stock <= 5 ? 'low-stock' : ''}`}>
            {product.stock <= 0 ? '❌ Stok Habis' : product.stock <= 5 ? `⚠️ Sisa ${product.stock}` : `✓ Stok: ${product.stock}`}
          </p>

          {product.deskripsi && (
            <div className="product-description">
              <h3>Deskripsi</h3>
              <p>{product.deskripsi}</p>
            </div>
          )}

          <button 
            className="btn-add-to-cart"
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
          >
            {product.stock <= 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
          </button>
        </div>
      </div>

      {/* [TODO-BACKEND] Nanti tambah section "Produk Serupa" di sini */}
      {/* Pakai endpoint: GET /api/ai/recommendations?product_id={id} */}
    </div>
  );
}