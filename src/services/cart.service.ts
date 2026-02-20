import axios from '@/src/lib/axios';
import { Cart, CartItem } from '@/src/types';
import { orderService } from './order.service';

/* =======================
   CART SERVICE
======================= */

export const cartService = {
  /* =======================
     ADD TO CART
     POST /cart/add
  ======================= */
  async addToCart(bookId: string): Promise<void> {
    await axios.post('/carts/add-to-cart', {
      book_id: bookId,
    });
  },

  async carts(): Promise<Cart[]> {
    const res = await axios.get('/carts');
    return res.data.data ?? res.data;
  },

  /* =======================
     DELETE MULTIPLE ITEMS
     DELETE /cart/check-item
  ======================= */
  async checkItem(cartItemIds: (string | number)[]): Promise<void> {
    await axios.post('/carts/check-item', {
      cart_items: cartItemIds.map(id => ({
        cart_item_id: id,
      })),
    });
  },

  async checkout(items: CartItem[]) {
    const totalAmount = items.reduce(
      (sum, i) => sum + i.book.price * i.quantity,
      0
    );

    await orderService.createOrder({
      totalAmount,
      cartItems: items.map(item => ({
        sellerId: item.book.seller_id,
        cartItemId: item.id,
        bookId: item.book.id,
        quantity: item.quantity,
        priceAtPurchase: item.book.price,
      })),
    });

    await this.checkItem(items.map(i => i.id));
  },

  /* =======================
     CLEAR CART
     DELETE /cart/clear/{cart}
  ======================= */
  async clearCart(cartId: string): Promise<void> {
    await axios.delete(`/cart/clear/${cartId}`);
  },

  /* =======================
     DELETE SINGLE ITEM
     DELETE /cart/item/{cart_item}
  ======================= */
  async deleteBookFromCart(cartItemId: string): Promise<void> {
    await axios.delete(`/cart/item/${cartItemId}`);
  },

  /* =======================
     UPDATE QUANTITY
     PUT /cart/item/{cart_item}
  ======================= */
  async updateCartQuantity(
    cartItemId: string,
    quantity: number
  ): Promise<CartItem> {
    const res = await axios.put(`/carts/update-cart-quantity/${cartItemId}`, {
      quantity,
    });

    return res.data.data ?? res.data;
  },
};
