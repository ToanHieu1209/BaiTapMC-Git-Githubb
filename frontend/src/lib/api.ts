import type {
  AddCartItemPayload,
  ApiErrorResponse,
  ApiMessageResponse,
  AuthSession,
  BrandListResponse,
  BrandSummary,
  CartSummary,
  CategoryFlatResponse,
  CategorySummary,
  CategoryTreeResponse,
  ChangePasswordPayload,
  CreateBrandPayload,
  CreateCategoryPayload,
  CreateOrderPayload,
  CreatePaymentPayload,
  CreateProductPayload,
  ForgotPasswordPayload,
  LoginPayload,
  OrderListResponse,
  OrderSummary,
  OrdersByStatusItem,
  PaymentListResponse,
  PaymentSummary,
  ProductListResponse,
  ProductSummary,
  QueryBrandParams,
  QueryOrderParams,
  QueryPaymentParams,
  QueryProductParams,
  QueryUserParams,
  RegisterPayload,
  ResetPasswordPayload,
  RevenueByMonthItem,
  StatsOverview,
  TopProductItem,
  UpdateBrandPayload,
  UpdateCartItemPayload,
  UpdateCategoryPayload,
  UpdateOrderStatusPayload,
  UpdateProductPayload,
  UpdateProfilePayload,
  UserListResponse,
  UserSummary,
} from "./backend-types"
import { logout } from "./auth-store"

const DEFAULT_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3100"

type QueryValue = string | number | boolean | null | undefined

type RequestOptions = {
  method?: string
  token?: string
  query?: object
  body?: unknown
  headers?: HeadersInit
}

export class ApiError extends Error {
  status: number
  payload: ApiErrorResponse | null

  constructor(
    message: string,
    status: number,
    payload: ApiErrorResponse | null
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.payload = payload
  }
}

function toQueryString(query?: object) {
  if (!query) return ""

  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(
    query as Record<string, QueryValue>
  )) {
    if (value === undefined || value === null || value === "") continue
    params.set(key, String(value))
  }

  const serialized = params.toString()
  return serialized ? `?${serialized}` : ""
}

async function parseError(
  response: Response
): Promise<ApiErrorResponse | null> {
  try {
    return (await response.json()) as ApiErrorResponse
  } catch {
    return null
  }
}

async function request<T>(path: string, options: RequestOptions = {}) {
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData
  const response = await fetch(
    `${DEFAULT_API_BASE_URL}${path}${toQueryString(options.query)}`,
    {
      method: options.method ?? "GET",
      headers: {
        ...(options.body && !isFormData
          ? { "Content-Type": "application/json" }
          : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
        ...options.headers,
      },
      body: options.body
        ? isFormData
          ? (options.body as BodyInit)
          : JSON.stringify(options.body)
        : undefined,
    }
  )

  if (!response.ok) {
    const payload = await parseError(response)
    if (response.status === 401 || response.status === 403) {
      logout("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.")
    }
    throw new ApiError(
      payload?.message
        ? Array.isArray(payload.message)
          ? payload.message.join(", ")
          : payload.message
        : response.statusText,
      response.status,
      payload
    )
  }

  if (response.status === 204) return undefined as T

  return (await response.json()) as T
}

export const authApi = {
  register: (body: RegisterPayload) =>
    request<AuthSession>("/api/auth/register", { method: "POST", body }),
  login: (body: LoginPayload) =>
    request<AuthSession>("/api/auth/login", { method: "POST", body }),
  forgotPassword: (body: ForgotPasswordPayload) =>
    request<ApiMessageResponse>("/api/auth/forgot-password", {
      method: "POST",
      body,
    }),
  resetPassword: (body: ResetPasswordPayload) =>
    request<ApiMessageResponse>("/api/auth/reset-password", {
      method: "POST",
      body,
    }),
}

export const usersApi = {
  getProfile: (token: string) =>
    request<UserSummary>("/api/users/profile", { token }),
  updateProfile: (token: string, body: UpdateProfilePayload | FormData) =>
    request<UserSummary>("/api/users/profile", {
      method: "PATCH",
      token,
      body,
    }),
  changePassword: (token: string, body: ChangePasswordPayload) =>
    request<ApiMessageResponse>("/api/users/change-password", {
      method: "PATCH",
      token,
      body,
    }),
  findAll: (token: string, query?: QueryUserParams) =>
    request<UserListResponse>("/api/users", { token, query }),
  findById: (token: string, id: string) =>
    request<UserSummary>(`/api/users/${id}`, { token }),
  toggleLock: (token: string, id: string) =>
    request<UserSummary>(`/api/users/${id}/toggle-lock`, {
      method: "PATCH",
      token,
    }),
}

export const brandsApi = {
  findAll: (query?: QueryBrandParams) =>
    request<BrandListResponse>("/api/brands", { query }),
  findById: (id: string) => request<BrandSummary>(`/api/brands/${id}`),
  create: (token: string, body: CreateBrandPayload | FormData) =>
    request<BrandSummary>("/api/brands", { method: "POST", token, body }),
  update: (token: string, id: string, body: UpdateBrandPayload | FormData) =>
    request<BrandSummary>(`/api/brands/${id}`, {
      method: "PATCH",
      token,
      body,
    }),
  remove: (token: string, id: string) =>
    request<ApiMessageResponse>(`/api/brands/${id}`, {
      method: "DELETE",
      token,
    }),
}

export const categoriesApi = {
  findAll: (flat = false) =>
    request<CategoryTreeResponse | CategoryFlatResponse>("/api/categories", {
      query: flat ? { flat: true } : undefined,
    }),
  findById: (id: string) => request<CategorySummary>(`/api/categories/${id}`),
  create: (token: string, body: CreateCategoryPayload) =>
    request<CategorySummary>("/api/categories", {
      method: "POST",
      token,
      body,
    }),
  update: (token: string, id: string, body: UpdateCategoryPayload) =>
    request<CategorySummary>(`/api/categories/${id}`, {
      method: "PATCH",
      token,
      body,
    }),
  remove: (token: string, id: string) =>
    request<ApiMessageResponse>(`/api/categories/${id}`, {
      method: "DELETE",
      token,
    }),
}

export const productsApi = {
  findAll: (query?: QueryProductParams) =>
    request<ProductListResponse>("/api/products", { query }),
  findById: (id: string) => request<ProductSummary>(`/api/products/${id}`),
  findBySlug: (slug: string) =>
    request<ProductSummary>(`/api/products/by-slug/${slug}`),
  create: (token: string, body: CreateProductPayload | FormData) =>
    request<ProductSummary>("/api/products", { method: "POST", token, body }),
  update: (token: string, id: string, body: UpdateProductPayload | FormData) =>
    request<ProductSummary>(`/api/products/${id}`, {
      method: "PATCH",
      token,
      body,
    }),
  remove: (token: string, id: string) =>
    request<ApiMessageResponse>(`/api/products/${id}`, {
      method: "DELETE",
      token,
    }),
}

export const cartApi = {
  getCart: (token: string) => request<CartSummary>("/api/cart", { token }),
  addItem: (token: string, body: AddCartItemPayload) =>
    request<CartSummary>("/api/cart/items", { method: "POST", token, body }),
  updateItem: (token: string, id: string, body: UpdateCartItemPayload) =>
    request<CartSummary>(`/api/cart/items/${id}`, {
      method: "PATCH",
      token,
      body,
    }),
  removeItem: (token: string, id: string) =>
    request<ApiMessageResponse>(`/api/cart/items/${id}`, {
      method: "DELETE",
      token,
    }),
}

export const ordersApi = {
  create: (token: string, body: CreateOrderPayload) =>
    request<OrderSummary>("/api/orders", { method: "POST", token, body }),
  getMyOrders: (token: string, query?: QueryOrderParams) =>
    request<OrderListResponse>("/api/orders/my", { token, query }),
  getMyOrderById: (token: string, id: string) =>
    request<OrderSummary>(`/api/orders/my/${id}`, { token }),
  cancelMyOrder: (token: string, id: string) =>
    request<ApiMessageResponse>(`/api/orders/my/${id}/cancel`, {
      method: "PATCH",
      token,
    }),
  findAll: (token: string, query?: QueryOrderParams) =>
    request<OrderListResponse>("/api/orders", { token, query }),
  findById: (token: string, id: string) =>
    request<OrderSummary>(`/api/orders/${id}`, { token }),
  updateStatus: (token: string, id: string, body: UpdateOrderStatusPayload) =>
    request<OrderSummary>(`/api/orders/${id}/status`, {
      method: "PATCH",
      token,
      body,
    }),
}

export const paymentsApi = {
  pay: (token: string, body: CreatePaymentPayload) =>
    request<PaymentSummary & ApiMessageResponse>("/api/payments", {
      method: "POST",
      token,
      body,
    }),
  getByOrderId: (token: string, orderId: string) =>
    request<PaymentSummary>(`/api/payments/order/${orderId}`, { token }),
  findAll: (token: string, query?: QueryPaymentParams) =>
    request<PaymentListResponse>("/api/payments", { token, query }),
  findById: (token: string, id: string) =>
    request<PaymentSummary>(`/api/payments/${id}`, { token }),
}

export const statsApi = {
  getOverview: (token: string) =>
    request<StatsOverview>("/api/stats/overview", { token }),
  getRevenueByMonth: (token: string) =>
    request<RevenueByMonthItem[]>("/api/stats/revenue", { token }),
  getTopProducts: (token: string, limit = 10) =>
    request<TopProductItem[]>("/api/stats/top-products", {
      token,
      query: { limit },
    }),
  getOrdersByStatus: (token: string) =>
    request<OrdersByStatusItem[]>("/api/stats/orders-by-status", { token }),
}
