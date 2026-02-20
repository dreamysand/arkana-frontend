import axios from '@/src/lib/axios';
import { Chat, ChatMessage } from '@/src/types';

/* =======================
   CHAT SERVICE
======================= */

export const chatService = {
  /* =======================
     GET USER CHATS
     GET /chats
  ======================= */
  async getChats(): Promise<Chat[]> {
    const res = await axios.get('/chats');
    return res.data.data ?? res.data;
  },

  async getByChat(chatId: string): Promise<ChatMessage[]> {
    const res = await axios.get(`/chats/get-messages/${chatId}`);
    return res.data.data ?? res.data;
  },

  /* =======================
     SEND MESSAGE
     POST /chats/send
  ======================= */
  async sendMessage(payload: {
    senderId: number | string;
    receiverId: number | string;
    bookId: number | string;
    message: string;
  }) {
    const res = await axios.post('/chats/send-message', {
      sender_id: payload.senderId,      // Ubah ke snake_case agar cocok dengan Laravel validate
      receiver_id: payload.receiverId,
      book_id: payload.bookId,
      message: payload.message,
    });
    return res.data;
  },

  /* =======================
     DELETE CHAT MESSAGES (BULK)
     DELETE /chats/messages
  ======================= */
  async deleteMessages(
    messageIds: string[]
  ): Promise<void> {
    await axios.delete('/chats/messages', {
      data: {
        messages: messageIds.map(id => ({
          chat_message_id: id,
        })),
      },
    });
  },

  async findOrCreate(payload: {
    seller_id: string | number;
    book_id: string | number;
  }): Promise<Chat> {
    const res = await axios.post('/chats/find-or-create-chat', payload);
    return res.data.data;
  },

  /* =======================
     EDIT CHAT MESSAGE
     PUT /chats/messages/{id}
  ======================= */
  async editMessage(
    chatMessageId: string,
    message: string
  ): Promise<void> {
    await axios.put(`/chats/messages/${chatMessageId}`, {
      message,
    });
  },

  /* =======================
     READ ALL MESSAGES
     PUT /chats/read
  ======================= */
  async readMessages(chatId: string) {
    await axios.put('/chats/read-messages', { chat_id: chatId });
  },
};
