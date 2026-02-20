import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, MessageSquare, ArrowLeft, Trash2, Check, CheckCheck } from 'lucide-react';

import { useChat } from '@/src/contexts/ChatContext';
import { useProfile } from '@/src/contexts/ProfileContext';
import { chatService } from '@/src/services/chat.service';

const Messages: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sellerId = searchParams.get('seller');
  const bookId = searchParams.get('book');

  const { user: currentUser } = useProfile();

  const {
    chats,
    selectedChat,
    messages,
    selectChat,
    sendMessage,
    deleteMessages,
    editMessage,
    readMessages,
  } = useChat();

  const [inputText, setInputText] = useState('');
  const [selectedMessages, setSelectedMessages] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!sellerId || !bookId || !currentUser) return;

    chatService
      .findOrCreate({ sellerId, bookId })
      .then((chat) => {
        if (chat) selectChat(chat);
      })
      .catch(err => console.error("Gagal findOrCreate chat:", err));
  }, [sellerId, bookId, currentUser?.id]);

  useEffect(() => {
    if (selectedChat) {
      readMessages(selectedChat.id);
    }
  }, [selectedChat, messages.length]);

  if (!currentUser) return <div className="p-10 text-center text-gray-500 font-medium">Silahkan login terlebih dahulu.</div>;

  return (
    <div className="h-[calc(100vh-160px)] flex bg-white rounded-3xl border shadow-sm overflow-hidden">
      
      {/* SIDEBAR */}
      <div className="w-80 border-r flex flex-col bg-gray-50/50">
        <div className="p-6 border-b bg-white">
          <h2 className="text-xl font-black text-gray-900">Messages</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chats.map(chat => (
            <div
              key={`chat-item-${chat.id}`}
              onClick={() => selectChat(chat)}
              className={`p-4 cursor-pointer transition-all border-b border-gray-100 ${
                selectedChat?.id === chat.id ? 'bg-white border-l-4 border-l-primary shadow-sm' : 'hover:bg-gray-100'
              }`}
            >
              <p className="font-bold text-gray-800 line-clamp-1">{chat.book?.title || 'Obrolan Buku'}</p>
              <p className="text-xs text-gray-400 mt-1">Klik untuk melihat pesan</p>
            </div>
          ))}
        </div>
      </div>

      {/* CHAT CONTENT */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedChat ? (
          <>
            <div className="p-4 border-b flex items-center bg-white shadow-sm z-10">
              <button onClick={() => selectChat(null)} className="p-2 hover:bg-gray-100 rounded-full mr-2">
                <ArrowLeft size={20} />
              </button>
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 line-clamp-1">{selectedChat.book?.title}</h3>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <p className="text-[10px] text-green-500 font-bold uppercase tracking-wider">Online</p>
                </div>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 p-6 space-y-4 overflow-y-auto bg-gray-50/30">
              {messages.map((msg) => {
                const isMe = String(msg.sender_id) === String(currentUser.id);
                
                return (
                  <div key={`msg-${msg.id}`} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className="max-w-[75%] flex flex-col">
                      <div
                        onDoubleClick={() => { if (isMe) { setEditingId(msg.id); setEditText(msg.message); } }}
                        className={`p-3.5 rounded-2xl shadow-sm ${
                          isMe ? 'bg-primary text-white rounded-tr-none' : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'
                        }`}
                      >
                        {editingId === msg.id ? (
                          <input
                            autoFocus
                            className="bg-transparent border-b border-white/50 outline-none text-white w-full py-1"
                            value={editText}
                            onChange={e => setEditText(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') { editMessage(msg.id, editText); setEditingId(null); }
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                          />
                        ) : (
                          <div className="flex flex-col gap-1">
                            <span className="text-sm whitespace-pre-wrap">
                                {typeof msg.message === 'string' ? msg.message : 'Pesan sistem'}
                            </span>
                            
                            <div className={`flex items-center gap-1.5 mt-1 opacity-60 ${isMe ? 'justify-end' : 'justify-start'}`}>
                              <span className="text-[9px]">
                                {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                              </span>
                              
                              {isMe && (
                                <div className="flex items-center">
                                  {msg.is_read ? (
                                    <CheckCheck size={14} className="text-blue-400" />
                                  ) : (
                                    <Check size={14} className="text-gray-200" />
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                if (!inputText.trim()) return;
                sendMessage(inputText);
                setInputText('');
              }}
              className="p-4 bg-white border-t flex gap-3 items-center"
            >
              <input
                placeholder="Tulis pesan..."
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                className="flex-1 bg-gray-100 rounded-2xl px-5 py-3 outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              />
              <button type="submit" disabled={!inputText.trim()} className="bg-primary text-white p-3 rounded-2xl active:scale-95">
                <Send size={20} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
            <MessageSquare size={80} className="opacity-20 mb-4" />
            <p className="text-lg font-bold">Pilih obrolan untuk memulai</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;