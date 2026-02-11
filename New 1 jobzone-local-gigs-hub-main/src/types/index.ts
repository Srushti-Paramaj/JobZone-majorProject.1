
export type UserRole = 'poster' | 'worker' | 'admin';

export type TaskStatus = 'open' | 'ongoing' | 'completed' | 'cancelled';

export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  role: UserRole;
  rating: number;
  walletBalance: number;
  profilePic?: string;
  createdAt: string; 
}

export interface Task {
  taskId: string;
  posterUid: string;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string;
  payAmount: number;
  status: TaskStatus;
  createdAt: string;
  deadline: string;
  acceptedWorkerUid?: string;
  photo?: string;
  category: string;
  currentLatitude?: number;
  currentLongitude?: number;
  lastLocationUpdate?: string;
}

export interface Bid {
  bidId: string;
  taskId: string;
  workerUid: string;
  bidAmount: number;
  timestamp: string;
  status: 'pending' | 'accepted' | 'rejected';
  message?: string;
}

export interface Transaction {
  txId: string;
  fromUid: string;
  toUid: string;
  amount: number;
  taskId: string;
  type: 'payment' | 'withdraw' | 'deposit';
  timestamp: string;
}

export interface Review {
  reviewId: string;
  taskId: string;
  reviewerUid: string;
  revieweeUid: string;
  stars: number;
  comment: string;
  timestamp: string;
}

export interface TaskCategory {
  id: string;
  name: string;
  icon: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  recipientId: string;
  taskId: string;
  message: string;
  createdAt: string;
  read: boolean;
}
