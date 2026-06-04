import api from './api';
import { DUMMY_CART, AUTH_CONFIG } from '../config';

// ============================================================
// CART SERVICE
// ============================================================
// [TODO-BACKEND] Service ini handle semua operasi keranjang
// dengan backend Golang.
//
// BACKEND RESPONSE FORMAT:
// {
//   status: "OK" | "Created",
//   message: "Pesan dari backend",
//   data: CartResponse | CartResponse[]
// }
//
// CART RESPONSE STRUCTURE (dengan nested product):
// {
//   id: "cart-uuid",
//   user_id: "user-uuid",
//   product_id: "product-uuid",
//   quantity: 2,
//   product: {
//     id, nama, deskripsi, harga, stock, rating,
//     categories, image_url, created_at, updated_at
//   }
// }
//
// IMPORTANT NOTES:
// 1. User identifier = username (dari JWT token)
// 2. Backend auto-verify ownership (cart_id + user_id)
// 3. Checkout ada di orderService (POST /orders/checkout)
// 4. Butuh JWT token di semua endpoint
// ============================================================

export const cartService = {
  /**
   * Get user's cart items
   * [TODO-BACKEND] Endpoint: GET /api/cart
   * Response: array of CartResponse (dengan nested product)
   * 
   * ⚠️ Butuh JWT token
   */
  getCart: async () => {
    // [DUMMY-MODE] - Return dummy cart
    console.log('📦 [DUMMY] Get cart');
    return Promise.resolve({
      status: 'OK',
      message: 'Keranjang berhasil diambil.',
      data: DUMMY_CART
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.get('/cart');
      return response.data;
    } catch (error) {
      console.error('Get cart error:', error);
      throw error;
    }
    */
  },

  /**
   * Add product to cart
   * [TODO-BACKEND] Endpoint: POST /api/cart
   * Request body:
   * {
   *   product_id: string (required),
   *   quantity: number (required, gt=0)
   * }
   * 
   * Response: single CartResponse (bukan array)
   * ⚠️ Butuh JWT token
   */
  addToCart: async (productId, quantity = 1) => {
    // [DUMMY-MODE] - Simulasi add to cart
    console.log('📦 [DUMMY] Add to cart:', { productId, quantity });
    const newCartItem = {
      id: 'cart-dummy-' + Date.now(),
      user_id: 'user-dummy-001',
      product_id: productId,
      quantity: quantity,
      product: { id: productId, nama: 'Product ' + productId, harga: 1000000 }
    };
    return Promise.resolve({
      status: 'Created',
      message: 'Produk berhasil ditambahkan ke keranjang.',
      data: newCartItem
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.post('/cart', {
        product_id: productId,
        quantity: quantity
      });
      return response.data;
    } catch (error) {
      console.error('Add to cart error:', error);
      throw error;
    }
    */
  },

  /**
   * Update cart item quantity
   * [TODO-BACKEND] Endpoint: PUT /api/cart/:id
   * Request body:
   * {
   *   quantity: number (required, gt=0)
   * }
   * 
   * ⚠️ Backend verify ownership: cart_id + user_id dari token
   * ⚠️ Butuh JWT token
   */
  updateQuantity: async (cartItemId, quantity) => {
    // [DUMMY-MODE] - Simulasi update
    console.log('📦 [DUMMY] Update quantity:', { cartItemId, quantity });
    return Promise.resolve({
      status: 'OK',
      message: 'Kuantitas berhasil diupdate.',
      data: { id: cartItemId, quantity: quantity }
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.put(`/cart/${cartItemId}`, {
        quantity: quantity
      });
      return response.data;
    } catch (error) {
      console.error('Update quantity error:', error);
      throw error;
    }
    */
  },

  /**
   * Remove item from cart
   * [TODO-BACKEND] Endpoint: DELETE /api/cart/:id
   * 
   * ⚠️ Backend verify ownership: cart_id + user_id dari token
   * ⚠️ Butuh JWT token
   */
  removeFromCart: async (cartItemId) => {
    // [DUMMY-MODE] - Simulasi remove
    console.log('📦 [DUMMY] Remove from cart:', cartItemId);
    return Promise.resolve({
      status: 'OK',
      message: 'Produk berhasil dihapus dari keranjang.',
      data: null
    });

    // [API-MODE] - Uncomment saat backend ready
    /*
    try {
      const response = await api.delete(`/cart/${cartItemId}`);
      return response.data;
    } catch (error) {
      console.error('Remove from cart error:', error);
      throw error;
    }
    */
  },

  /**
   * Clear all cart items (helper function)
   * [TODO-BACKEND] Tidak ada endpoint khusus clear cart
   * Frontend harus hapus satu-satu atau reload cart
   */
  clearCart: async () => {
    console.log('📦 [DUMMY] Clear cart');
    return Promise.resolve({
      status: 'OK',
      message: 'Keranjang dikosongkan.',
      data: null
    });
  }
};