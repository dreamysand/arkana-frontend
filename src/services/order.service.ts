import axios from '@/src/lib/axios';
import { Order, OrderItem } from '@/src/types';
import { notificationService } from './notification.service';

/* =======================
   ORDER SERVICE
======================= */

export const orderService = {
  /* =======================
     CREATE ORDER (BUYER)
     POST /orders
  ======================= */
  async createOrder(payload: {
    totalAmount: number;
    cartItems: {
      sellerId: string;
      cartItemId: string;
      bookId: string;
      quantity: number;
      priceAtPurchase: number;
    }[];
  }): Promise<void> {

    await axios.post('/orders/add', {
      total_amount: payload.totalAmount,
      cart_items: payload.cartItems.map(item => ({
        seller_id: item.sellerId,
        cart_item_id: item.cartItemId,
        book_id: item.bookId,
        quantity: item.quantity,
        price_at_purchase: item.priceAtPurchase,
      })),
    });
  },

  /* =======================
     GET BUYER ORDERS
     GET /orders
  ======================= */
  async getMyOrders(): Promise<Order[]> {
    const res = await axios.get('/orders');
    return res.data.data ?? res.data;
  },

  /* =======================
     GET SELLER ORDER ITEMS
     GET /orders/items
  ======================= */
  async getSellerOrderItems(): Promise<Record<string, OrderItem[]>> {
    const res = await axios.get('/orders/order-items');
    return res.data.data ?? res.data;
  },

  /* =======================
     UPDATE ORDER STATUS
     PUT /orders/{id}
  ======================= */
  async updateOrderStatus(
    orderId: string,
    status: string
  ): Promise<void> {
    await axios.put(`/orders/${orderId}`, { status });
  },

  /* =======================
     UPDATE ORDER ITEM STATUS
     PUT /order-items/{id}
  ======================= */
  async updateOrderItem(
    orderItemId: string,
    payload: {
      status: string;
      receiptId?: string;
      trackingLink?: string;
      rejectionReason?: string;
    }
  ): Promise<void> {
    try {
      const response = await axios.put(`/orders/update-order-item/${orderItemId}`, {
        status: payload.status,
        receipt_id: payload.receiptId,
        tracking_link: payload.trackingLink,
        rejection_reason: payload.rejectionReason,
      });

      const { notification } = response.data;

      if (notification) {
        await notificationService.send({
          userId: notification.user_id,
          title: notification.title,
          message: notification.message,
        });
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Gagal memperbarui item pesanan.";
      
      await notificationService.send({
        title: "Update Gagal",
        message: errorMsg,
      });
      
      throw error;
    }
  },

  async generateSnap(orderId: string | number): Promise<string> {
    try {
      const res = await axios.post(`/orders/generate-snap-token/${orderId}`);
      
      if (res.data.success) {
        return res.data.snap_token;
      }
      
      throw new Error(res.data.message || 'Gagal mengambil token pembayaran');
    } catch (err: any) {
      console.error("Snap Token Error:", err);
      throw err.response?.data?.message || 'Terjadi kesalahan pada server pembayaran';
    }
  },
};
