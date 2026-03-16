export type ServiceCategory = 
  | 'Electrician'
  | 'Plumber'
  | 'Painter'
  | 'Carpenter'
  | 'Appliance Repair'
  | 'Cleaning'
  | 'Vehicle Repair'
  | 'Other';

export interface ServiceProvider {
  id: string;
  name: string;
  serviceType: ServiceCategory;
  village: string;
  phone: string;
  whatsapp?: string;
  experience: number;
  description: string;
  ownerUid: string;
  createdAt: any; // Firestore Timestamp
  averageRating?: number;
  totalReviews?: number;
}

export interface Review {
  id: string;
  providerId: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  rating: number;
  comment?: string;
  createdAt: any;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'user' | 'admin';
}
