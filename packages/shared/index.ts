export interface Offer {
  id: string;
  title: string;
  price: number;
  originalPrice?: number | null;
  discountPercent?: number;
  store: string;
  district: string;
  imageUrl?: string | null;
  image?: string | null; // fallback mapping for older references
  category: string;
  brand?: string;
  daysLeft?: number;
  pages?: number;
  status: string; // 'pending' | 'approved' | 'rejected'
  createdAt: string;
  updatedAt?: string;
  description?: string;
}

export interface User {
  uid: string;
  name: string;
  email: string;
  role?: 'normal' | 'merchant_admin' | 'moderator' | 'regional_admin' | 'super_admin';
  district?: string;
  language?: string;
  isVerified?: boolean;
  profilePic?: string | null;
  loyaltyPoints?: number;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  adminId?: string;
  adminEmail: string;
  action: string;
  details: string;
  timestamp: string;
  targetId?: string;
}

export interface SupportTicket {
  id: string;
  user: string;
  message: string;
  status: 'Open' | 'Resolved';
  timestamp: string;
}

export interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

export interface CardInfo {
  id: string;
  number: string;
  holderName: string;
  expiry: string;
  brand: string;
}

export interface LoyaltyTransaction {
  id: string;
  userId: string;
  points: number;
  type: 'earn' | 'redeem';
  description: string;
  timestamp: string;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  discount?: number;
  deliveryAddress?: string;
  status: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
  paymentMethod: string;
  paymentStatus: 'Paid' | 'Unpaid';
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  isActive: boolean;
  createdAt: string;
}

export interface BusinessProfile {
  id: string;
  companyName: string;
  registrationNumber: string;
  ownerId: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}
