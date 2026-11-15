export type OrderStatus =
  | "PENDING"
  | "APPROVED"
  | "SHIPPING"
  | "COMPLETED"
  | "CANCELLED"

export type PaymentMethod = "COD" | "VNPAY" | "MOMO"
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED"

export interface ApiErrorResponse {
  success: false
  statusCode: number
  message: string | string[]
  timestamp: string
  path: string
}

export interface ApiMessageResponse {
  message: string
}

export interface RoleSummary {
  id: string
  name: string
  description?: string | null
}

export interface UserSummary {
  id: string
  email: string
  name: string
  avatar: string
  phone?: string | null
  address?: string | null
  isActive: boolean
  role: RoleSummary
  createdAt: string
  updatedAt: string
}

export interface BrandSummary {
  id: string
  name: string
  logoUrl?: string | null
  description?: string | null
}

export interface CategorySummary {
  id: string
  name: string
  description?: string | null
  parentId?: string | null
}

export interface ProductImageSummary {
  id: string
  url: string
  isPrimary: boolean
}

export interface ProductSummary {
  id: string
  name: string
  slug: string
  description?: string | null
  price: string
  stock: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  brand: BrandSummary
  category: CategorySummary
  images: ProductImageSummary[]
}

export interface CartItemSummary {
  id: string
  quantity: number
  product: ProductSummary
}

export interface CartSummary {
  id: string
  userId: string
  createdAt: string
  updatedAt: string
  items: CartItemSummary[]
}

export interface OrderItemSummary {
  id: string
  quantity: number
  unitPrice: string
  product: Pick<ProductSummary, "id" | "name" | "slug" | "images">
}

export interface PaymentSummary {
  id: string
  method: PaymentMethod
  status: PaymentStatus
  transactionCode?: string | null
  createdAt: string
  updatedAt?: string
  order?: {
    id: string
    status: OrderStatus
    totalAmount: string
    shippingAddress: string
    user: Pick<UserSummary, "id" | "name" | "email">
  }
}

export interface OrderSummary {
  id: string
  status: OrderStatus
  totalAmount: string
  shippingAddress: string
  note?: string | null
  createdAt: string
  updatedAt: string
  user: Pick<UserSummary, "id" | "name" | "email">
  items: OrderItemSummary[]
  payment?: PaymentSummary | null
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
}

export interface ProductListResponse extends PaginationMeta {
  products: ProductSummary[]
}

export interface OrderListResponse extends PaginationMeta {
  orders: OrderSummary[]
}

export interface PaymentListResponse extends PaginationMeta {
  payments: PaymentSummary[]
}

export interface UserListResponse extends PaginationMeta {
  users: UserSummary[]
}

export interface BrandListResponse extends PaginationMeta {
  brands: BrandSummary[]
}

export interface CategoryTreeNode extends CategorySummary {
  children?: CategoryTreeNode[]
}

export interface CategoryTreeResponse {
  categories: CategoryTreeNode[]
}

export interface CategoryFlatResponse {
  categories: CategorySummary[]
}

export interface StatsOverview {
  totalRevenue: string
  totalOrders: number
  totalProducts: number
  totalCustomers: number
}

export interface RevenueByMonthItem {
  month: string
  revenue: string
  orders: number
}

export interface TopProductItem {
  productId: string
  name: string
  slug: string
  totalSold: number
  totalRevenue: number
}

export interface OrdersByStatusItem {
  status: OrderStatus
  total: number
}

export interface AuthSession {
  accessToken?: string
  refreshToken?: string
  user: UserSummary
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  token: string
  password: string
}

export interface UpdateProfilePayload {
  name?: string
  phone?: string
  address?: string
  avatar?: string
}

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
}

export interface CreateBrandPayload {
  name: string
  logoUrl?: string
  description?: string
}

export type UpdateBrandPayload = Partial<CreateBrandPayload>

export interface CreateCategoryPayload {
  name: string
  description?: string
  parentId?: string | null
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>

export interface CreateProductPayload {
  name: string
  description?: string
  price: number
  stock?: number
  brandId: string
  categoryId: string
  isActive?: boolean
  images?: Array<{ url: string; isPrimary?: boolean }>
}

export type UpdateProductPayload = Partial<CreateProductPayload>

export interface AddCartItemPayload {
  productId: string
  quantity: number
}

export interface UpdateCartItemPayload {
  quantity: number
}

export interface CreateOrderPayload {
  shippingAddress: string
  note?: string
}

export interface QueryOrderParams {
  status?: OrderStatus
  page?: number
  limit?: number
}

export interface UpdateOrderStatusPayload {
  status: OrderStatus
}

export interface CreatePaymentPayload {
  orderId: string
  method: PaymentMethod
}

export interface QueryPaymentParams {
  status?: PaymentStatus
  page?: number
  limit?: number
}

export interface QueryProductParams {
  search?: string
  brandId?: string
  categoryId?: string
  minPrice?: number
  maxPrice?: number
  page?: number
  limit?: number
  isActive?: boolean
}

export interface QueryBrandParams {
  search?: string
  page?: number
  limit?: number
}

export interface QueryUserParams {
  search?: string
  role?: string
  isActive?: boolean
  page?: number
  limit?: number
}
