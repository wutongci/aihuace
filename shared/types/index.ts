// Shared TypeScript types for AI画册系统

export interface User {
  id: string;
  email: string;
  username: string;
  nickname?: string;
  avatar?: string;
  role: 'user' | 'admin';
  vipLevel: 'free' | 'basic' | 'pro' | 'enterprise';
  vipExpiry?: Date;
  storageUsed: number;
  storageLimit: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Album {
  id: string;
  userId: string;
  templateId?: string;
  title: string;
  description?: string;
  coverImage?: string;
  settings: Record<string, any>;
  status: 'draft' | 'published' | 'archived';
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface Page {
  id: string;
  albumId: string;
  orderIndex: number;
  title?: string;
  content?: string;
  layout: Record<string, any>;
  styles: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface MediaFile {
  id: string;
  userId: string;
  originalName: string;
  storagePath: string;
  cdnUrl?: string;
  fileType: 'image' | 'video' | 'document' | 'audio';
  fileSize: number;
  metadata: Record<string, any>;
  createdAt: Date;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  thumbnail?: string;
  defaultSettings: Record<string, any>;
  layouts: Record<string, any>;
  isPremium: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Share {
  id: string;
  albumId: string;
  userId: string;
  shortCode: string;
  password?: string;
  expiry?: Date;
  viewCount: number;
  maxViews?: number;
  allowDownload: boolean;
  createdAt: Date;
}

export interface AITask {
  id: string;
  userId: string;
  albumId?: string;
  taskType: 'enhance' | 'generate' | 'optimize';
  input: Record<string, any>;
  output?: Record<string, any>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  credits: number;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
}

export interface Payment {
  id: string;
  userId: string;
  orderId: string;
  type: 'vip' | 'credits' | 'storage';
  amount: number;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  details: Record<string, any>;
  createdAt: Date;
  paidAt?: Date;
}