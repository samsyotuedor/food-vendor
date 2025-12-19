// Core type definitions for the food vendor platform

export type UserRole = "customer" | "vendor" | "superadmin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  phone?: string
  address?: string
  vendorId?: string // For vendor users
  createdAt: string
  updatedAt: string
}

export interface Vendor {
  id: string
  name: string
  description: string
  logo?: string
  banner?: string
  address: string
  phone: string
  email: string
  rating: number
  isActive: boolean
  categories: string[]
  deliveryFee: number
  minOrder: number
  createdAt: string
  updatedAt: string
}

export interface MenuItem {
  id: string
  vendorId: string
  name: string
  description: string
  price: number
  image?: string
  category: string
  isAvailable: boolean
  preparationTime: number // in minutes
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface CartItem {
  menuItem: MenuItem
  quantity: number
  specialInstructions?: string
}

export interface Order {
  id: string
  customerId: string
  vendorId: string
  items: CartItem[]
  subtotal: number
  deliveryFee: number
  total: number
  status: OrderStatus
  deliveryAddress: string
  customerPhone: string
  customerName: string
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  specialInstructions?: string
  createdAt: string
  updatedAt: string
  estimatedDeliveryTime?: string
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"

export type PaymentMethod = "cash" | "card" | "paystack" | "stripe"
export type PaymentStatus = "pending" | "completed" | "failed" | "refunded"

export interface Review {
  id: string
  orderId: string
  customerId: string
  vendorId: string
  rating: number
  comment: string
  createdAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface VendorStats {
  totalOrders: number
  totalRevenue: number
  activeOrders: number
  averageRating: number
  totalMenuItems: number
}

export interface AdminStats {
  totalVendors: number
  totalCustomers: number
  totalOrders: number
  totalRevenue: number
  activeVendors: number
  recentOrders: Order[]
}
