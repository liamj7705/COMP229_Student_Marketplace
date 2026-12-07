import {
  CampusId,
  ItemCondition,
  Listing,
  ListingCategory,
  ListingType,
  PriceUnit,
  StudentUser,
} from '../types';
import {
  ACADEMIC_PROGRAMS,
  PREVIEW_DEFAULT_IMAGE,
  SELLER_PORTRAIT_URL,
} from '../data/mockListings';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'coltcart_token_v1';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export interface ApiUser {
  _id: string;
  name: string;
  email: string;
  program?: string;
  role?: 'student' | 'admin';
}

export interface ApiListing {
  _id: string;
  title: string;
  description: string;
  listingType: ListingType;
  category:
    | 'textbook'
    | 'furniture'
    | 'electronics'
    | 'clothing'
    | 'school supplies'
    | 'digital'
    | 'other';
  price?: number;
  priceUnit?: PriceUnit;
  tradeFor?: string;
  condition?: 'new' | 'like new' | 'good' | 'fair';
  images?: string[];
  location?: string;
  status: 'available' | 'rented' | 'traded' | 'sold';
  isbn?: string;
  courseCode?: string;
  seller:
    | string
    | {
        _id: string;
        name: string;
        email?: string;
        program?: string;
      }
    | null;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateListingPayload {
  title: string;
  description: string;
  listingType: ListingType;
  category: ListingCategory;
  price?: number;
  priceUnit?: PriceUnit;
  tradeFor?: string;
  condition?: ItemCondition;
  images?: string[];
  location?: string;
  isbn?: string;
  courseCode?: string;
}

export interface UpdateListingPayload {
  title?: string;
  description?: string;
  price?: number;
  priceUnit?: PriceUnit;
  tradeFor?: string;
  condition?: ItemCondition;
  location?: string;
  status?: 'available' | 'rented' | 'traded' | 'sold';
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the ColtCart backend server. Make sure the backend is running on port 5050.',
      0
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

/* ---------------- Schema Mappers ---------------- */

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return email;
  const prefix = local.slice(0, Math.min(5, local.length));
  return `${prefix}***@${domain}`;
}

function deriveCampusFromLocation(location?: string): CampusId {
  const loc = (location || '').toLowerCase();
  if (loc.includes('morningside')) return 'morningside';
  if (loc.includes('ashtonbee')) return 'ashtonbee';
  if (loc.includes('story arts') || /\bsac\b/.test(loc)) return 'sac';
  if (loc.includes('downsview')) return 'downsview';
  return 'progress';
}

function deriveCampusFromProgram(program?: string): { id: CampusId; label: string } {
  const p = (program || '').toLowerCase();
  if (p.includes('auto')) return { id: 'ashtonbee', label: 'Ashtonbee Campus' };
  if (p.includes('nurs') || p.includes('health')) {
    return { id: 'morningside', label: 'Morningside Campus' };
  }
  if (p.includes('anim') || p.includes('media') || p.includes('art')) {
    return { id: 'sac', label: 'Story Arts Centre' };
  }
  if (p.includes('aero')) return { id: 'downsview', label: 'Downsview Campus' };
  return { id: 'progress', label: 'Progress Campus' };
}

function formatRelativeTime(isoDate?: string): string {
  if (!isoDate) return 'Just now';
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString();
}

export function mapCategoryToBackend(category: ListingCategory): ApiListing['category'] {
  switch (category) {
    case 'Textbooks':
      return 'textbook';
    case 'Electronics':
      return 'electronics';
    case 'Furniture':
      return 'furniture';
    case 'Clothing':
      return 'clothing';
    case 'School Supplies':
      return 'school supplies';
    case 'Digital':
      return 'digital';
    case 'Services':
    case 'Other':
    default:
      return 'other';
  }
}

export function mapCategoryFromBackend(
  category: ApiListing['category'],
  listingType: ListingType
): ListingCategory {
  switch (category) {
    case 'textbook':
      return 'Textbooks';
    case 'electronics':
      return 'Electronics';
    case 'furniture':
      return 'Furniture';
    case 'clothing':
      return 'Clothing';
    case 'school supplies':
      return 'School Supplies';
    case 'digital':
      return 'Digital';
    case 'other':
    default:
      return listingType === 'service' ? 'Services' : 'Other';
  }
}

export function mapConditionToBackend(
  condition?: ItemCondition
): 'new' | 'like new' | 'good' | 'fair' {
  if (condition === 'likenew') return 'like new';
  if (condition === 'new' || condition === 'good' || condition === 'fair') return condition;
  return 'good';
}

function mapConditionFromBackend(
  condition: ApiListing['condition'],
  listingType: ListingType
): { id: ItemCondition; label: string } {
  if (listingType === 'service') {
    return { id: 'na', label: 'Peer Service' };
  }
  switch (condition) {
    case 'new':
      return { id: 'new', label: 'New' };
    case 'like new':
      return { id: 'likenew', label: 'Like New' };
    case 'fair':
      return { id: 'fair', label: 'Fair' };
    case 'good':
    default:
      return { id: 'good', label: 'Good' };
  }
}

export function getCompletedStatusForType(
  type: ListingType
): 'sold' | 'rented' | 'traded' {
  if (type === 'rent') return 'rented';
  if (type === 'trade') return 'traded';
  return 'sold';
}

export function mapApiUserToStudentUser(user: ApiUser): StudentUser {
  const matchedProg = ACADEMIC_PROGRAMS.find(
    (p) => p.value === user.program || p.label === user.program
  );
  const programLabel = matchedProg?.label || user.program || 'Centennial Student';
  const campus = deriveCampusFromProgram(programLabel);

  return {
    id: user._id,
    fullName: user.name,
    initials: getInitials(user.name),
    email: user.email,
    maskedEmail: maskEmail(user.email),
    program: matchedProg?.value || user.program || '',
    programLabel,
    campus: campus.id,
    campusLabel: campus.label,
    avatarUrl: SELLER_PORTRAIT_URL,
    rating: 5.0,
    exchanges: 0,
    avgResponse: '< 15 mins',
    role: user.role || 'student',
  };
}

export function mapApiListingToListing(
  item: ApiListing,
  fallbackSeller?: StudentUser | null
): Listing {
  const populatedSeller =
    item.seller && typeof item.seller === 'object' ? item.seller : null;
  const sellerId = populatedSeller
    ? populatedSeller._id
    : typeof item.seller === 'string'
    ? item.seller
    : fallbackSeller?.id;

  const sellerName = populatedSeller
    ? populatedSeller.name
    : fallbackSeller?.fullName || 'Centennial Student';

  const sellerProgram = populatedSeller
    ? populatedSeller.program || 'Centennial Student'
    : fallbackSeller?.programLabel?.split('(')[0].trim() || 'Centennial Student';

  const sellerEmail = populatedSeller ? populatedSeller.email : fallbackSeller?.email;

  const condition = mapConditionFromBackend(item.condition, item.listingType);
  const isCompleted = item.status !== 'available';

  const ctaMap: Record<ListingType, string> = {
    sale: 'Make Offer',
    trade: 'Propose Trade',
    rent: 'Rent Item',
    service: 'Book Session',
  };

  const images = Array.isArray(item.images) && item.images.length > 0 ? item.images : [];
  const campus = deriveCampusFromLocation(item.location);

  return {
    id: item._id,
    title: item.title,
    description: item.description,
    type: item.listingType,
    category: mapCategoryFromBackend(item.category, item.listingType),
    condition: condition.id,
    conditionLabel: condition.label,
    price: item.price ?? 0,
    priceUnit: item.priceUnit || 'fixed',
    tradeFor: item.tradeFor || undefined,
    courseCode: item.courseCode || undefined,
    isbn: item.isbn || undefined,
    campus,
    campusLabel: item.location || 'Progress Campus',
    imageUrl: images[0] || PREVIEW_DEFAULT_IMAGE,
    gallery: images.length > 0 ? images : [PREVIEW_DEFAULT_IMAGE],
    imageAlt: `${item.title} posted at ${item.location || 'Centennial College'}`,
    postedAgo: formatRelativeTime(item.createdAt),
    createdAt: item.createdAt ? new Date(item.createdAt).getTime() : Date.now(),
    status: isCompleted ? 'sold' : 'available',
    backendStatus: item.status,
    sellerId,
    sellerEmail,
    sellerName,
    sellerInitials: getInitials(sellerName),
    sellerProgram,
    sellerAvatarBg: 'bg-primary-fixed',
    sellerAvatarText: 'text-primary',
    ctaLabel: isCompleted ? 'View Archive' : ctaMap[item.listingType],
  };
}

/* ---------------- Auth API ---------------- */

export async function apiRegister(payload: {
  name: string;
  email: string;
  password: string;
  program?: string;
}): Promise<{ user: StudentUser; token: string }> {
  const data = await request<{ user: ApiUser; token: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(data.token);
  return { user: mapApiUserToStudentUser(data.user), token: data.token };
}

export async function apiLogin(
  email: string,
  password: string
): Promise<{ user: StudentUser; token: string }> {
  const data = await request<{ user: ApiUser; token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setAuthToken(data.token);
  return { user: mapApiUserToStudentUser(data.user), token: data.token };
}

export async function apiGetMe(): Promise<StudentUser> {
  const data = await request<{ user: ApiUser }>('/api/auth/me');
  return mapApiUserToStudentUser(data.user);
}

/* ---------------- Listings API ---------------- */

export async function apiGetListings(params?: {
  status?: string;
  limit?: number;
}): Promise<Listing[]> {
  const search = new URLSearchParams();
  search.set('status', params?.status || 'all');
  search.set('limit', String(params?.limit || 100));
  const data = await request<{ listings: ApiListing[] }>(`/api/listings?${search.toString()}`);
  return (data.listings || []).map((item) => mapApiListingToListing(item));
}

export async function apiGetMyListings(currentUser?: StudentUser | null): Promise<Listing[]> {
  const data = await request<ApiListing[]>('/api/listings/my');
  return (data || []).map((item) => mapApiListingToListing(item, currentUser));
}

export async function apiGetListingById(id: string): Promise<Listing> {
  const data = await request<ApiListing>(`/api/listings/${id}`);
  return mapApiListingToListing(data);
}

export async function apiCreateListing(
  payload: CreateListingPayload,
  currentUser?: StudentUser | null
): Promise<Listing> {
  const body = {
    title: payload.title,
    description: payload.description,
    listingType: payload.listingType,
    category: mapCategoryToBackend(payload.category),
    price: payload.listingType === 'trade' ? 0 : payload.price ?? 0,
    priceUnit:
      payload.listingType === 'sale' || payload.listingType === 'trade'
        ? 'fixed'
        : payload.priceUnit || 'fixed',
    tradeFor: payload.listingType === 'trade' ? payload.tradeFor : undefined,
    condition: mapConditionToBackend(payload.condition),
    images: payload.images || [],
    location: payload.location,
    isbn: payload.isbn || undefined,
    courseCode: payload.courseCode || undefined,
  };

  const data = await request<ApiListing>('/api/listings', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return mapApiListingToListing(data, currentUser);
}

export async function apiUpdateListing(
  id: string,
  payload: UpdateListingPayload,
  currentUser?: StudentUser | null
): Promise<Listing> {
  const body: Record<string, unknown> = { ...payload };
  if (payload.condition) {
    body.condition = mapConditionToBackend(payload.condition);
  }
  const data = await request<ApiListing>(`/api/listings/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
  return mapApiListingToListing(data, currentUser);
}

export async function apiDeleteListing(id: string): Promise<void> {
  await request<{ message: string }>(`/api/listings/${id}`, {
    method: 'DELETE',
  });
}

/* ---------------- Users API ---------------- */

export async function apiUpdateUser(
  id: string,
  payload: { name?: string; program?: string; password?: string }
): Promise<StudentUser> {
  const data = await request<ApiUser>(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return mapApiUserToStudentUser(data);
}

export async function apiDeleteUser(id: string): Promise<void> {
  await request<{ message: string }>(`/api/users/${id}`, {
    method: 'DELETE',
  });
}
