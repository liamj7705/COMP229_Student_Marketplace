export type ListingType = 'sale' | 'trade' | 'rent' | 'service';

export type ListingCategory =
  | 'Textbooks'
  | 'Electronics'
  | 'Furniture'
  | 'Clothing'
  | 'School Supplies'
  | 'Digital'
  | 'Services'
  | 'Other';

export type ItemCondition = 'new' | 'likenew' | 'good' | 'fair' | 'na';

export type CampusId = 'progress' | 'morningside' | 'ashtonbee' | 'sac' | 'downsview';

export type PriceUnit = 'fixed' | 'hour' | 'day' | 'week' | 'month';

export type AppView =
  | 'marketplace'
  | 'create'
  | 'auth'
  | 'categories'
  | 'how-it-works'
  | 'safe-zones'
  | 'account';

export interface Listing {
  id: string;
  title: string;
  description: string;
  type: ListingType;
  category: ListingCategory;
  condition: ItemCondition;
  conditionLabel: string;
  price: number;
  priceUnit: PriceUnit;
  tradeFor?: string;
  courseCode?: string;
  isbn?: string;
  campus: CampusId;
  campusLabel: string;
  imageUrl: string;
  gallery?: string[];
  imageAlt: string;
  postedAgo: string;
  createdAt: number;
  status: 'available' | 'sold';
  backendStatus?: 'available' | 'rented' | 'traded' | 'sold';
  sellerId?: string;
  sellerEmail?: string;
  sellerName: string;
  sellerInitials: string;
  sellerProgram: string;
  sellerAvatarBg: string;
  sellerAvatarText: string;
  sellerAvatarUrl?: string;
  sellerRating?: number;
  sellerExchanges?: number;
  ctaLabel: string;
}

export interface StudentUser {
  id: string;
  fullName: string;
  initials: string;
  email: string;
  maskedEmail: string;
  program: string;
  programLabel: string;
  campus: CampusId;
  campusLabel: string;
  avatarUrl: string;
  rating: number;
  exchanges: number;
  avgResponse: string;
  role?: 'student' | 'admin';
}

export interface OfferInquiry {
  id: string;
  listingId: string;
  listingTitle: string;
  sellerName: string;
  type: ListingType;
  proposedPrice?: number;
  tradeItem?: string;
  meetupZone: string;
  message: string;
  createdAt: string;
  status: 'Pending Peer Reply' | 'Accepted' | 'Scheduled';
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  listingId?: string;
}

export interface DraftListing {
  id: string;
  title: string;
  type: ListingType;
  category: ListingCategory;
  condition: ItemCondition;
  price: string;
  priceUnit: PriceUnit;
  tradeFor: string;
  isbn: string;
  courseCode: string;
  description: string;
  campusLocation: string;
  images: string[];
  savedAt: string;
}

export interface SafeZoneInfo {
  id: CampusId;
  name: string;
  shortName: string;
  station: string;
  address: string;
  hours: string;
  securityExt: string;
  features: string[];
  description: string;
}
