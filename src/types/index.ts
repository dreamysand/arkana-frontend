/* =======================
   ENUMS
======================= */

export enum Role {
  SUPERADMIN = 'SUPERADMIN',
  SELLER = 'SELLER',
  BUYER = 'BUYER'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  REJECTED = 'REJECTED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  COMPLETED = 'COMPLETED'
}

/* =======================
   USER
======================= */

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;

  phoneNumber?: string;
  address?: string;
  profileImage?: string;
  isActive: boolean;
}

/* =======================
   CATEGORY
======================= */

export interface Category {
  id: string;
  category: string;
}

/* =======================
   BOOK
======================= */

export interface Book {
  id: string;
  sellerId: string;
  categoryId: string;

  title: string;
  author: string;
  isbn: string;
  price: number;
  stock: number;
  description: string;
  coverImage: string;
  totalSales: number;

  seller?: User;
  category?: Category;
  reviews?: Review[];
}

/* =======================
   REVIEW
======================= */

export interface Review {
  id: string;
  bookId: string;
  userId: string;

  rating: number;
  comment: string;
  createdAt: string;

  user?: User;
}

/* =======================
   CART & CART ITEM
======================= */

export interface Cart {
  id: string;
  userId: string;

  cartItems: CartItem[];
}

export interface CartItem {
  id: string;
  cartId: string;
  bookId: string;

  quantity: number;

  book?: Book;
}

/* =======================
   ORDER & ORDER ITEM
======================= */

export interface Order {
  id: string;
  buyerId: string;

  totalAmount: number;
  status: OrderStatus;

  midtransOrderId?: string;
  paidAt?: string;
  createdAt?: string;

  buyer?: User;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  sellerId: string;
  bookId: string;

  quantity: number;
  priceAtPurchase: number;

  status: OrderStatus;
  rejectionReason?: string;
  receiptId?: string;
  trackingLink?: string;

  confirmedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;

  book?: Book;
}

/* =======================
   CHAT & CHAT MESSAGE
======================= */

export interface Chat {
  id: string;
  buyerId: string;
  sellerId: string;
  bookId: string;

  messages?: ChatMessage[];
  updatedAt: string;

  buyer?: User;
  seller?: User;
  book?: Book;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;

  text: string;
  isRead: boolean;
  createdAt: string;

  sender?: User;
}

/* =======================
   NOTIFICATION
======================= */

export interface Notification {
  id: string;
  userId: string;

  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
