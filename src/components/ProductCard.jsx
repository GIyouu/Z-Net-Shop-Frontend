import { formatCurrency } from '../utils/formatCurrency';
import { useCartStore } from '../store/cartStore';
import { APP_MODE } from '../config';
import './ProductCard.css';

// ============================================
// KOMPONEN: ProductCard
// ============================================
// [TODO-BACKEND] Card produk dengan 2 mode:
// 1. DUMMY MODE: Langsung add ke cart local
// 2. API MODE: Add ke cart backend via cartStore
//
// PRODUCT STRUCTURE (sesuai backend):
// {
//   id: "uuid",
//   nama: "Product Name",
//   harga: 2500000,
//   stock: 10,
//   rating: 4.5,
//   categories: "Sepatu,Olahraga",
//   image_url: "https://...",
//   cb_score?: 85.50,      ← Hanya ada di AI recommendations
//   cf_score?: 72.30,      ← Hanya ada di AI recommendations
//   total_score?: 78.90    ← Hanya ada di AI recommendations
// }
//
// ⚠️ IMPORTANT:
// 1. Product list TIDAK include 'deskripsi' (cuma di detail)
// 2. Skor CB/CF/Total hanya muncul di AI recommendations
// 3. Tampilkan rating kalau tidak ada skor
// ============================================

export default function ProductCard({ product, onClick }) {
  const { addToCart } = useCartStore();

  // Fallback untuk field names (backend vs frontend)
  const nama = product.nama || product.name || 'Produk';
  const harga = product.harga || product.price || 0;
  const stock = product.stock || 0;
  const imageUrl = product.image_url || product.imageUrl || product.image || '';
  const rating = product.rating || 0;
  const categories = product.categories || product.category || '';

  // Cek apakah produk ini punya skor (artinya dari AI recommendation)
  const hasScores = product.cb_score !== undefined;
  const cbScore = product.cb_score ?? 0;
  const cfScore = product.cf_score ?? 0;
  const totalScore = product.total_score ?? 0;

  // Handle add to cart
  const handleAddToCart = async (e) => {
    e.stopPropagation(); // Mencegah trigger onClick card
    
    if (stock <= 0) {
      alert('Stok habis!');
      return;
    }

    try {
      // [DUMMY-MODE] - Add ke cart local
      if (APP_MODE === 'dummy') {
        console.log('📦 [DUMMY] Add to cart:', product.id);
        await addToCart(product);
        alert(`${nama} ditambahkan ke keranjang!`);
        return;
      }

      // [API-MODE] - Uncomment saat backend ready
      /*
      await addToCart(product);
      alert(`${nama} ditambahkan ke keranjang!`);
      */
    } catch (error) {
      console.error('Add to cart error:', error);
      alert('Gagal menambahkan ke keranjang: ' + (error.backendMessage || error.message));
    }
  };

  return (
    <div className="card" onClick={() => onClick?.(product)}>
      <img 
        src={imageUrl} 
        alt={nama} 
        className="card-img"
        onError={(e) => {
          e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
        }}
      />
      
      <div className="card-body">
        <h3 className="card-title">{nama}</h3>
        
        {/* BADGE SKOR (Hanya muncul jika ada skor dari AI) */}
        {hasScores && (
          <div className="score-badges">
            <span className="score-badge cb" title="Content-Based Score">
              CB: {cbScore.toFixed(2)}
            </span>
            <span className="score-badge cf" title="Collaborative Filtering Score">
              CF: {cfScore.toFixed(2)}
            </span>
            <span className="score-badge total" title="Total Score">
              Total: {totalScore.toFixed(2)}
            </span>
          </div>
        )}

        {/* RATING BIASA (Muncul jika tidak ada skor AI) */}
        {!hasScores && rating > 0 && (
          <div className="product-rating">
            ⭐ {rating.toFixed(1)}
          </div>
        )}

        <p className="card-price">{formatCurrency(harga)}</p>
        
        {categories && (
          <p className="card-category">{categories}</p>
        )}
        
        <p className={`card-stock ${stock <= 0 ? 'out-of-stock' : stock <= 5 ? 'low-stock' : ''}`}>
          {stock <= 0 ? '❌ Stok Habis' : stock <= 5 ? `⚠️ Sisa ${stock}` : `✓ Stok: ${stock}`}
        </p>
        
        <button 
          className="btn-add" 
          onClick={handleAddToCart}
          disabled={stock <= 0}
        >
          {stock <= 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
        </button>
      </div>
    </div>
  );
}