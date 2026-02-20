import axios from '@/src/lib/axios';
import { Notification } from '@/src/types';

/* =======================
   NOTIFICATION SERVICE
======================= */

export const notificationService = {
  /* =======================
     GET USER NOTIFICATIONS
     GET /notifications
  ======================= */
  async getAll(): Promise<Notification[]> {
    const res = await axios.get('/notifications');
    return res.data.data ?? res.data;
  },

  /* =======================
     SEND NOTIFICATION
     POST /notifications
  ======================= */
  async send(payload: {
    userId: string;
    title: string;
    message: string;
  }): Promise<void> {
    await axios.post('/notifications/send', {
      user_id: payload.userId,
      title: payload.title,
      message: payload.message,
    });
  },

  /* =======================
     READ ALL NOTIFICATIONS
     PUT /notifications/read
  ======================= */
  async readAll(): Promise<void> {
    await axios.put('/notifications/read');
  },

  /* =======================
     READ SINGLE NOTIFICATION
     PUT /notifications/{id}/read
  ======================= */
  async read(notificationId: string): Promise<void> {
    await axios.put(`/notifications/${notificationId}/read`);
  },

  /* =======================
     DELETE SINGLE NOTIFICATION
     DELETE /notifications/{id}
  ======================= */
  async delete(notificationId: string): Promise<void> {
    await axios.delete(`/notifications/${notificationId}`);
  },

  /* =======================
     CLEAR ALL NOTIFICATIONS
     DELETE /notifications
  ======================= */
  async clearAll(): Promise<void> {
    await axios.delete('/notifications');
  },
};
