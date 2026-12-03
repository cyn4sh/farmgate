export type Role = 'FARMER' | 'BUYER' | 'ADMIN'

export interface User {
  id: number
  name: string
  role: Role
}

export interface LoginResponse {
  access_token: string
  user: User
}

export interface Crop {
  id: number
  name: string
  category: string
  imageUrl: string | null
}

export interface Listing {
  id: number
  farmerId: number
  cropId: number
  quantity: number
  unit: string
  pricePerUnit: number
  state: string
  description: string | null
  status: 'ACTIVE' | 'SOLD' | 'CLOSED'
  createdAt: string
  crop: Crop
  farmer?: { id: number; name: string; state: string | null }
}

export interface Paginated<T> {
  data: T[]
  meta: { total: number; page: number; limit: number; totalPages: number }
}

export interface Enquiry {
  id: number
  listingId: number
  message: string
  status: 'NEW' | 'REPLIED' | 'CLOSED'
  createdAt: string
  listing: Listing
  buyer?: { id: number; name: string; email: string; phone: string | null }
}


export interface PriceHistory {
  crop: { id: number; name: string }
  points: { price: number; state: string; recordedAt: string }[]
}

export interface AdminStats {
  users: number
  farmers: number
  buyers: number
  activeListings: number
  enquiries: number
  newEnquiries: number
}

export interface AdminUser {
  id: number
  name: string
  email: string
  role: Role
  state: string | null
}
