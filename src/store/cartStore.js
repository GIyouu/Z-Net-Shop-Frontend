import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { APP_MODE, DUMMY_CART } from '../config';

// ============================================================
// CART STORE (Zustand)
// ============================================================
// [TODO-BACKEND] Store ini manage cart state dengan 2 mode:
// 1. DUMMY MODE: Pakai localStorage, gak butuh backend
// 2. API MODE: Sync ke backend Golang
//
// CART ITEM STRUCTURE (sesuai CartResponse backend):
// {
//   cartItemId: "cart-uuid",      ← ID cart item (untuk update/delete)
//   id: "product-uuid",           ← ID produk
//   product_id: "product-uuid",   ← ID produk (same as id)
//   quantity: 2,
//   product: {                    ← Nested product data
//     id, nama, harga, image_url, categories, stock, rating
//   }
// }
//
// IMPORTANT NOTES:
// 1. API MODE butuh JWT token (auto-attached by api.js)
// 2. Backend auto-verify ownership (cart_id + user_id)
// 3. Setiap operasi API akan reload cart dari backend
// 4. Storage key: 'znet-cart'
// ============================================================

export const useCartStore = create(
  persist(
    (set, get) => ({
      // State
      cartItems: [],
      isLoading: false,
      error: null,

      // ========================================================
      // LOAD CART
      // ========================================================
      /**
       * Load cart dari backend atau dummy data
       * [TODO-BACKEND] API: GET /api/cart
       * Response: array of CartResponse dengan nested product
       */
      loadCart: async () => {
        // [DUMMY-MODE] - Load dari dummy data
        if (APP_MODE === 'dummy') {
          console.log('📦 [DUMMY] Load cart');
          set({ cartItems: DUMMY_CART, isLoading: false, error: null });
          return;
        }

        // [API-MODE] - Uncomment saat backend ready
        /*
        try {
          set({ isLoading: true, error: null });
          const { cartService } = await import('../services/cartService');
          const response = await cartService.getCart();
          
          // Backend return: { status, message, data: [...] }
          const items = response.data || [];
          
          // Transform ke format frontend
          const transformedItems = items.map(item => ({
            cartItemId: item.id,           // ID cart item
            id: item.product_id,           // ID produk
            product_id: item.product_id,   // ID produk (alias)
            quantity: item.quantity,
            // Spread nested product data
            nama: item.product?.nama || '',
            harga: item.product?.harga || 0,
            image_url: item.product?.image_url || '',
            categories: item.product?.categories || '',
            stock: item.product?.stock || 0,
            rating: item.product?.rating || 0,
            product: item.product           // Keep full product object
          }));
          
          set({ cartItems: transformedItems, isLoading: false });
        } catch (error) {
          console.error('Load cart error:', error);
          set({ error: error.backendMessage || error.message, isLoading: false });
        }
        */
      },

      // ========================================================
      // ADD TO CART
      // ========================================================
      /**
       * Add product to cart
       * [TODO-BACKEND] API: POST /api/cart
       * Request: { product_id: string, quantity: number }
       * Response: single CartResponse
       */
      addToCart: async (product, quantity = 1) => {
        // [DUMMY-MODE] - Update local state only
        if (APP_MODE === 'dummy') {
          console.log('📦 [DUMMY] Add to cart:', product.id);
          set((state) => {
            const existingItem = state.cartItems.find((item) => item.id === product.id);
            
            if (existingItem) {
              return {
                cartItems: state.cartItems.map((item) =>
                  item.id === product.id 
                    ? { ...item, quantity: item.quantity + quantity } 
                    : item
                ),
              };
            } else {
              return { 
                cartItems: [...state.cartItems, { 
                  ...product, 
                  cartItemId: 'cart-dummy-' + Date.now(),
                  quantity: quantity 
                }] 
              };
            }
          });
          return;
        }

        // [API-MODE] - Uncomment saat backend ready
        /*
        try {
          set({ isLoading: true, error: null });
          const { cartService } = await import('../services/cartService');
          await cartService.addToCart(product.id, quantity);
          
          // Reload cart dari backend untuk dapat data terbaru
          await get().loadCart();
        } catch (error) {
          console.error('Add to cart error:', error);
          set({ error: error.backendMessage || error.message, isLoading: false });
          throw error;
        }
        */
      },

      // ========================================================
      // UPDATE QUANTITY
      // ========================================================
      /**
       * Update cart item quantity
       * [TODO-BACKEND] API: PUT /api/cart/:id
       * Request: { quantity: number }
       * ⚠️ Backend verify ownership (cart_id + user_id dari token)
       */
      updateQuantity: async (cartItemId, newQuantity) => {
        // Handle remove if quantity <= 0
        if (newQuantity <= 0) {
          await get().removeFromCart(cartItemId);
          return;
        }

        // [DUMMY-MODE] - Update local state only
        if (APP_MODE === 'dummy') {
          console.log('📦 [DUMMY] Update quantity:', { cartItemId, newQuantity });
          set((state) => ({
            cartItems: state.cartItems.map((item) =>
              (item.cartItemId || item.id) === cartItemId 
                ? { ...item, quantity: newQuantity } 
                : item
            ),
          }));
          return;
        }

        // [API-MODE] - Uncomment saat backend ready
        /*
        try {
          set({ isLoading: true, error: null });
          const { cartService } = await import('../services/cartService');
          await cartService.updateQuantity(cartItemId, newQuantity);
          
          // Reload cart dari backend
          await get().loadCart();
        } catch (error) {
          console.error('Update quantity error:', error);
          set({ error: error.backendMessage || error.message, isLoading: false });
          throw error;
        }
        */
      },

      // ========================================================
      // REMOVE FROM CART
      // ========================================================
      /**
       * Remove item from cart
       * [TODO-BACKEND] API: DELETE /api/cart/:id
       * ⚠️ Backend verify ownership (cart_id + user_id dari token)
       */
      removeFromCart: async (cartItemId) => {
        // [DUMMY-MODE] - Update local state only
        if (APP_MODE === 'dummy') {
          console.log('📦 [DUMMY] Remove from cart:', cartItemId);
          set((state) => ({
            cartItems: state.cartItems.filter(
              (item) => (item.cartItemId || item.id) !== cartItemId
            ),
          }));
          return;
        }

        // [API-MODE] - Uncomment saat backend ready
        /*
        try {
          set({ isLoading: true, error: null });
          const { cartService } = await import('../services/cartService');
          await cartService.removeFromCart(cartItemId);
          
          // Reload cart dari backend
          await get().loadCart();
        } catch (error) {
          console.error('Remove from cart error:', error);
          set({ error: error.backendMessage || error.message, isLoading: false });
          throw error;
        }
        */
      },

      // ========================================================
      // CHECKOUT
      // ========================================================
      /**
       * Checkout cart
       * [TODO-BACKEND] API: POST /api/orders/checkout
       * Request: { cart_ids: string[] }
       * Response: single OrderResponse
       * 
       * ⚠️ Backend akan:
       * 1. Lock products (row locking)
       * 2. Calculate total amount
       * 3. Create order + order_items
       * 4. Kurangi stock produk
       * 5. Hapus cart items yang di-checkout
       */
      checkout: async () => {
        // [DUMMY-MODE] - Simulasi checkout
        if (APP_MODE === 'dummy') {
          console.log('📦 [DUMMY] Checkout');
          const order = {
            id: 'order-dummy-' + Date.now(),
            user_id: 'user-dummy-001',
            total_amount: get().getCartTotal(),
            status: 'pending',
            order_items: get().cartItems.map(item => ({
              id: 'item-' + item.id,
              product_id: item.id,
              quantity: item.quantity,
              price: item.harga,
              product: item
            })),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          
          // Clear cart setelah checkout
          set({ cartItems: [], isLoading: false });
          return order;
        }

        // [API-MODE] - Uncomment saat backend ready
        /*
        try {
          set({ isLoading: true, error: null });
          
          // Ambil semua cart item IDs
          const cartItemIds = get().cartItems.map(item => item.cartItemId);
          
          const { orderService } = await import('../services/orderService');
          const response = await orderService.checkout(cartItemIds);
          
          // Backend auto-clear cart items yang di-checkout
          // Tapi kita reload untuk ensure consistency
          await get().loadCart();
          
          return response.data;
        } catch (error) {
          console.error('Checkout error:', error);
          set({ error: error.backendMessage || error.message, isLoading: false });
          throw error;
        }
        */
      },

      // ========================================================
      // HELPER FUNCTIONS
      // ========================================================
      
      /**
       * Clear cart (local only, tanpa sync ke backend)
       */
      clearCart: () => {
        set({ cartItems: [] });
      },

      /**
       * Get cart total price
       * @returns {number} Total harga semua items
       */
      getCartTotal: () => {
        return get().cartItems.reduce((total, item) => {
          const price = item.harga || item.price || 0;
          return total + price * item.quantity;
        }, 0);
      },
      
      /**
       * Get cart count (total quantity semua items)
       * @returns {number} Total quantity
       */
      getCartCount: () => {
        return get().cartItems.reduce((total, item) => total + item.quantity, 0);
      },

      /**
       * Clear error message
       */
      clearError: () => {
        set({ error: null });
      }
    }),
    {
      name: 'znet-cart', // Storage key untuk localStorage
      
      // Hanya persist cartItems, bukan function atau loading state
      partialize: (state) => ({
        cartItems: state.cartItems
      })
    }
  )
);