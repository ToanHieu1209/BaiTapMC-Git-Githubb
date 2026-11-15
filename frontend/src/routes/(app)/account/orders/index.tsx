import { useEffect, useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { AccountLayout } from "@/components/account-layout"
import { ShoppingBag, ArrowRight, Eye, XCircle } from "lucide-react"
import { ordersApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { toast } from "sonner"
import type { OrderSummary, OrderStatus } from "@/lib/backend-types"

export const Route = createFileRoute("/(app)/account/orders/")({
  component: OrdersPage,
})

const statusConfig: Record<
  string,
  {
    label: string
    variant: "default" | "secondary" | "destructive" | "outline"
  }
> = {
  PENDING: { label: "Chờ xác nhận", variant: "outline" },
  APPROVED: { label: "Đã xác nhận", variant: "secondary" },
  SHIPPING: { label: "Đang giao", variant: "default" },
  COMPLETED: { label: "Hoàn thành", variant: "secondary" },
  CANCELLED: { label: "Đã hủy", variant: "destructive" },
}

const LIMIT = 10

function formatPrice(n: string) {
  return Number(n).toLocaleString("vi-VN") + "₫"
}

function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [cancelId, setCancelId] = useState<string | null>(null)

  const fetchOrders = () => {
    const token = getToken()
    if (!token) {
      setLoading(false)
      return
    }
    setLoading(true)
    ordersApi
      .getMyOrders(token, {
        status:
          statusFilter !== "all" ? (statusFilter as OrderStatus) : undefined,
        page,
        limit: LIMIT,
      })
      .then((res) => {
        setOrders(res.orders)
        setTotal(res.total)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrders()
  }, [statusFilter, page])

  const handleCancel = async (id: string) => {
    const token = getToken()
    if (!token) return
    setCancelId(null)
    try {
      await ordersApi.cancelMyOrder(token, id)
      toast.success("Đã hủy đơn hàng")
      fetchOrders()
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Không thể hủy đơn hàng"
      )
    }
  }

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <AccountLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Đơn hàng của tôi</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi và quản lý đơn hàng của bạn
          </p>
        </div>

        <Separator />

        {/* Filter */}
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium text-muted-foreground">
            Trạng thái:
          </p>
          <Select
            value={statusFilter}
            onValueChange={(v) => {
              setStatusFilter(v)
              setPage(1)
            }}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="PENDING">Chờ xác nhận</SelectItem>
              <SelectItem value="APPROVED">Đã xác nhận</SelectItem>
              <SelectItem value="SHIPPING">Đang giao</SelectItem>
              <SelectItem value="COMPLETED">Hoàn thành</SelectItem>
              <SelectItem value="CANCELLED">Đã hủy</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground">
            ({total} đơn hàng)
          </span>
        </div>

        {/* Orders list */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <ShoppingBag className="size-10 text-muted-foreground/40" />
              <p className="font-medium">Không có đơn hàng</p>
              <p className="text-sm text-muted-foreground">
                Bạn chưa có đơn hàng nào ở trạng thái này
              </p>
              <Button asChild variant="outline" size="sm">
                <Link to="/products">Mua sắm ngay</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const status = statusConfig[order.status]
              const canCancel = order.status === "PENDING"
              return (
                <Card key={order.id} className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-3">
                      <div className="flex items-center gap-3 text-sm">
                        <span className="font-mono font-semibold">
                          {order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <span className="text-muted-foreground">·</span>
                        <span className="text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString(
                            "vi-VN"
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={status.variant} className="text-xs">
                          {status.label}
                        </Badge>
                        {order.payment && (
                          <Badge variant="outline" className="text-xs">
                            {order.payment.method}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="mb-2 text-sm text-muted-foreground">
                        {order.items.map((i) => i.product.name).join(", ")}
                      </p>
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-primary">
                          {formatPrice(order.totalAmount)}
                        </p>
                        <div className="flex gap-2">
                          {canCancel && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-destructive/30 text-destructive hover:bg-destructive/5"
                              onClick={() => setCancelId(order.id)}
                            >
                              <XCircle className="mr-1.5 size-3.5" />
                              Hủy đơn
                            </Button>
                          )}
                          <Button asChild size="sm" variant="outline">
                            <Link
                              to="/account/orders/$id"
                              params={{ id: order.id }}
                            >
                              <Eye className="mr-1.5 size-3.5" />
                              Chi tiết
                              <ArrowRight className="ml-1.5 size-3.5" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    if (page > 1) setPage(page - 1)
                  }}
                />
              </PaginationItem>
              {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => (
                <PaginationItem key={i + 1}>
                  <PaginationLink
                    href="#"
                    isActive={page === i + 1}
                    onClick={(e) => {
                      e.preventDefault()
                      setPage(i + 1)
                    }}
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    if (page < totalPages) setPage(page + 1)
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>

      <AlertDialog open={!!cancelId} onOpenChange={() => setCancelId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hủy đơn hàng?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn hủy đơn hàng này không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Không</AlertDialogCancel>
            <AlertDialogAction
              className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
              onClick={() => cancelId && handleCancel(cancelId)}
            >
              Hủy đơn
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AccountLayout>
  )
}
