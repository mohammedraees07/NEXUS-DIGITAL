export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export type SubscriptionTier = 'FREE' | 'STARTER' | 'PRO' | 'AGENCY';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  imageUrl: string;
  date: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string; // Stored as string name of the icon (e.g., 'Search', 'Zap')
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  imageUrl: string;
  result: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
}

export enum ToolType {
  CONTENT_GEN = 'CONTENT_GEN',
  SEO_OPTIMIZER = 'SEO_OPTIMIZER',
  AD_HELPER = 'AD_HELPER',
  CHATBOT = 'CHATBOT'
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  tier: SubscriptionTier;
  features: string[];
  popular?: boolean;
}