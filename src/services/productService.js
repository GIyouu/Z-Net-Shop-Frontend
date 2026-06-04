import api from './api';
import { DUMMY_PRODUCTS, DUMMY_RECOMMENDATIONS } from '../config';

// ============================================================
// PRODUCT SERVICE
// ============================================================
// [TODO-BACKEND] Service ini handle semua operasi produk
// dengan backend Golang.
//
// IMPORTANT NOTES:
// 1. Pagination param: 'size' (BUKAN 'limit')
// 2. Valid size options: 25, 50, 100 (default 25)
// 3. Product list TIDAK include 'deskripsi' field!
//    (deskripsi cuma ada di detail product)
// 4. FindByID endpoint track user history ke Redis
//    (untuk AI recommendation)
// 5. AI recommendations return skor: cb_score, cf_score, total_score
//
// BACKEND RESPONSE FORMAT (List):
// {
//   status: "OK",
//   message: "Daftar produk berhasil diambil.",
//   data: [ ...products ],
//   pagination: {
//     current_page: 1,
//     size: 25,
//     total_items: 100,
//     total_pages: 4
//   }
// }
//
// BACKEND RESPONSE FORMAT (Detail):
// {
//   status: "OK",
//   message: "Produk ditemukan.",
//   data: { ...product }
// }
// ============================================================

export const productService = {
  /**
   * Get products list (TANPA skor rekomendasi)
   * [TODO-BACKEND] Endpoint: GET /api/products
   * Query params:
   * - page: number (default 1)
   * - size: number (25/50/100, default 25) ⚠️ BUKAN 'limit'!
   * - category: string (optional, filter by category)
   * 
   * ⚠️ Response TIDAK include 'deskripsi' field di list!
   * ⚠️ Fields yang di-return: id, nama, categories, image_url, harga, stock, rating
   */
  getProducts: async (params = {}) => {
    // [DUMMY-MODE] - Return dummy products
    console.log('📦 [DUMMY] Get products:', params);
    return Promise.resolve({
      status: 'OK',
      message: 'Daftar produk berhasil diambil.',
      data: DUMMY_PRODUCTS,
      pagination: {
        current_page: 1,
        size: 25,
        total_items: DUMMY_PRODUCTS.length,
        total_pages: 1
      }
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    const queryParams = {
      page: params.page || 1,
      size: params.size || 25, // ⚠️ Backend pakai 'size', BUKAN 'limit'!
      category: params.category
    };
    
    // Hapus undefined values
    Object.keys(queryParams).forEach(key => 
      queryParams[key] === undefined && delete queryParams[key]
    );
    
    const response = await api.get('/products', { params: queryParams });
    return response.data;
    */
  },

  /**
   * Get product detail by ID
   * [TODO-BACKEND] Endpoint: GET /api/products/:id
   * 
   * ⚠️ IMPORTANT: Endpoint ini track user history ke Redis!
   * Backend akan simpan product_id ke key "user_history:{userID}"
   * dengan timestamp, simpan 30 terakhir, expire 24 jam.
   * Data ini dipakai untuk AI recommendation (Collaborative Filtering).
   * 
   * Response include ALL fields (termasuk deskripsi)
   */
  getProductById: async (id) => {
    // [DUMMY-MODE] - Return dummy product
    console.log('📦 [DUMMY] Get product by ID:', id);
    const product = DUMMY_PRODUCTS.find(p => p.id === id);
    return Promise.resolve({
      status: 'OK',
      message: 'Produk ditemukan.',
      data: product || DUMMY_PRODUCTS[0]
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    const response = await api.get(`/products/${id}`);
    return response.data;
    */
  },

  /**
   * Get products by category
   * [TODO-BACKEND] Endpoint: GET /api/products?category=:category
   * Filter pakai LIKE query: categories LIKE '%category%'
   */
  getProductsByCategory: async (category, params = {}) => {
    // [DUMMY-MODE] - Filter dummy products
    console.log('📦 [DUMMY] Get products by category:', category);
    const filtered = DUMMY_PRODUCTS.filter(p => 
      p.categories.toLowerCase().includes(category.toLowerCase())
    );
    return Promise.resolve({
      status: 'OK',
      message: 'Daftar produk berhasil diambil.',
      data: filtered,
      pagination: {
        current_page: 1,
        size: 25,
        total_items: filtered.length,
        total_pages: 1
      }
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    const queryParams = {
      page: params.page || 1,
      size: params.size || 25,
      category: category
    };
    
    const response = await api.get('/products', { params: queryParams });
    return response.data;
    */
  },

  /**
   * Get AI Recommendations (DENGAN skor: cb_score, cf_score, total_score)
   * [TODO-BACKEND] Endpoint: GET /api/ai/recommendations
   * Query params:
   * - user_id: string (dari JWT token, auto-set oleh backend middleware)
   * - product_id: string (optional, untuk "produk serupa" - Content-Based)
   * - limit: number (default 10)
   * 
   * Response format:
   * {
   *   user_id: "user-uuid",
   *   recommendations: [
   *     {
   *       id, nama, harga, rating, categories, image_url,
   *       cb_score: 85.50,
   *       cf_score: 72.30,
   *       total_score: 78.90
   *     }
   *   ],
   *   strategy: "hybrid" | "content-based" | "collaborative-filtering" | "popular",
   *   total: 10
   * }
   * 
   * STRATEGI REKOMENDASI:
   * - User baru (belum login): "popular" (berdasarkan rating)
   * - User login, tanpa product_id: "collaborative-filtering" (berdasarkan riwayat)
   * - User login, dengan product_id: "content-based" (produk serupa)
   * - Kombinasi: "hybrid"
   * 
   * ⚠️ Butuh JWT token di header Authorization
   */
  getRecommendations: async (productId = null, limit = 10) => {
    // [DUMMY-MODE] - Return dummy recommendations dengan skor
    console.log('📦 [DUMMY] Get recommendations:', { productId, limit });
    return Promise.resolve({
      status: 'OK',
      message: 'Rekomendasi produk berhasil diambil.',
      data: DUMMY_RECOMMENDATIONS
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    const params = { limit };
    if (productId) params.product_id = productId;
    
    const response = await api.get('/ai/recommendations', { params });
    return response.data;
    */
  },

  /**
   * AI Semantic Search (Pencarian Pintar)
   * [TODO-BACKEND] Endpoint: POST /api/ai/search
   * Request body:
   * {
   *   query: string (min 1, max 500),
   *   limit?: number (default 10)
   * }
   * 
   * Response format:
   * {
   *   query: "sepatu lari murah",
   *   results: [ ...products ],
   *   total: 5,
   *   interpreted_as: "Pencarian sepatu lari dengan harga terjangkau"
   * }
   * 
   * ⚠️ AI akan interpret query dan extract keywords
   * ⚠️ Tidak perlu JWT token (public endpoint)
   */
  aiSearch: async (query, limit = 10) => {
    // [DUMMY-MODE] - Simulasi AI search
    console.log('📦 [DUMMY] AI search:', query);
    const filtered = DUMMY_PRODUCTS.filter(p => 
      p.nama.toLowerCase().includes(query.toLowerCase()) ||
      p.categories.toLowerCase().includes(query.toLowerCase())
    );
    return Promise.resolve({
      status: 'OK',
      message: 'Hasil pencarian AI berhasil diambil.',
      data: {
        query: query,
        results: filtered,
        total: filtered.length,
        interpreted_as: `Pencarian untuk "${query}"`
      }
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    const response = await api.post('/ai/search', {
      query: query,
      limit: limit
    });
    return response.data;
    */
  }
};