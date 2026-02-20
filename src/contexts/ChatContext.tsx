import React, { createContext, useContext, useEffect, useState } from 'react';
import { Chat, ChatMessage } from '@/src/types';
import { echo } from '@/src/lib/echo';
import { chatService } from '@/src/services/chat.service';
import { useRealtime } from '@/src/contexts/RealtimeContext';
import { useProfile } from '@/src/contexts/ProfileContext';

interface ChatContextType {
  chats: Chat[];
  selectedChat: Chat | null;
  messages: ChatMessage[];
  selectChat: (chat: Chat | null) => void;
  sendMessage: (text: string) => Promise<void>;
  deleteMessages: (ids: string[]) => Promise<void>;
  editMessage: (id: string, text: string) => Promise<void>;
  refreshChats: () => Promise<void>;
  readMessages: (chatId: string) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | null>(null);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useProfile(); 
  const realtime = useRealtime();

  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const refreshChats = async () => {
    if (!user) return;
    try {
      const data = await chatService.getChats();
      setChats(data);
    } catch (err) {
      console.error("Gagal fetch chats:", err);
    }
  };

  useEffect(() => {
    if (!user) return;
    refreshChats();
    realtime.on('chats.updated', refreshChats);
    return () => { realtime.off('chats.updated'); };
  }, [user?.id]);

  useEffect(() => {
    if (!selectedChat || !user) {
      setMessages([]);
      return;
    }

    const loadMessages = async () => {
      try {
        const data = await chatService.getByChat(selectedChat.id);
        setMessages(data);
        await chatService.readMessages(selectedChat.id);
      } catch (err) {
        console.error("Gagal load messages:", err);
      }
    };

    loadMessages();

    const channel = echo.private(`chat.${selectedChat.id}`);

    channel.listen('.message.sent', (payload: any) => {
      const msg = payload.message || payload;
      setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev, msg]));
    });

    channel.listen('.message.edited', (payload: any) => {
      const msg = payload.message || payload;
      setMessages(prev => prev.map(m => (m.id === msg.id ? msg : m)));
    });

    channel.listen('.message.deleted', (payload: { id: string }) => {
      setMessages(prev => prev.filter(m => m.id !== payload.id));
    });

    // FIX: Logika Centang Biru Real-time
    channel.listen('.messages.read', (payload: { userId: string, chatId: string }) => {
      // Jika yang membaca adalah partner chat (bukan user saat ini)
      if (String(payload.userId) !== String(user.id)) {
        setMessages(prev => prev.map(m => ({
          ...m,
          is_read: true // Set semua pesan menjadi sudah dibaca di UI pengirim
        })));
      }
    });

    return () => {
      echo.leave(`chat.${selectedChat.id}`);
    };
  }, [selectedChat?.id, user?.id]);

  const sendMessage = async (text: string) => {
    if (!selectedChat || !user) return;
    const receiverId = user.id === selectedChat.buyer_id 
      ? selectedChat.seller_id 
      : selectedChat.buyer_id;

    try {
      await chatService.sendMessage({
        senderId: user.id,
        receiverId: receiverId,
        bookId: selectedChat.book_id,
        message: text,
      });
    } catch (err) {
      console.error("Gagal mengirim pesan:", err);
    }
  };

  const deleteMessages = async (ids: string[]) => {
    await chatService.deleteMessages(ids);
  };

  const editMessage = async (id: string, text: string) => {
    await chatService.editMessage(id, text);
  };

  const readMessages = async (chatId: string) => {
    await chatService.readMessages(chatId);
  };

  return (
    <ChatContext.Provider
      value={{
        chats,
        selectedChat,
        messages,
        selectChat: setSelectedChat,
        sendMessage,
        deleteMessages,
        editMessage,
        refreshChats,
        readMessages,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be inside ChatProvider');
  return ctx;
};