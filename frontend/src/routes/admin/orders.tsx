import { useEffect, useState } from "react"
import {
  createFileRoute,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Eye } from "lucide-react"
import { ApiError, ordersApi } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { toast } from "sonner"
import type { OrderStatus, OrderSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrdersPage,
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

type OrderRow = {
  id: string
  customer: string
  email: string
  amount: string
  status: OrderStatus
  payment: string
  date: string
  items: number
}

function formatPrice(price: string) {
  return Number(price).toLocaleString("vi-VN") + "₫"
}

function mapOrder(order: OrderSummary): OrderRow {
  return {
    id: order.id,
    customer: order.user.name,
    email: order.user.email,
    amount: formatPrice(order.totalAmount),
    status: order.status,
    payment: order.payment?.method ?? "—",
    date: new Date(order.createdAt).toLocaleDateString("vi-VN"),
    items: order.items.length,
  }
}

function AdminOrdersPage() {
  const { location } = useRouterState()
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState("all")
  const [updateOrder, setUpdateOrder] = useState<OrderRow | null>(null)
  const [newStatus, setNewStatus] = useState<OrderStatus>("PENDING")
  const isDetailRoute = location.pathname !== "/admin/orders"

  useEffect(() => {
    const token = getToken()
    if (!token) {
      setLoading(false)
      return
    }

    setLoading(true)
    ordersApi
      .findAll(
        token,
        statusFilter !== "all"
          ? { status: statusFilter as OrderStatus, page, limit: LIMIT }
          : { page, limit: LIMIT }
      )
      .then((res) => {
        setOrders(Array.isArray(res.orders) ? res.orders.map(mapOrder) : [])
        setTotal(res.total)
      })
      .catch((err) => {
        toast.error(
          err instanceof ApiError ? err.message : "Không thể tải đơn hàng"
        )
      })
      .finally(() => setLoading(false))
  }, [statusFilter, page])

  const filtered = orders

  const handleUpdateStatus = async () => {
    const token = getToken()
    if (!token || !updateOrder) return
    try {
      await ordersApi.updateStatus(token, updateOrder.id, { status: newStatus })
      setOrders((prev) =>
        prev.map((o) =>
          o.id === updateOrder.id ? { ...o, status: newStatus } : o
        )
      )
      toast.success("Đã cập nhật trạng thái đơn hàng")
      setUpdateOrder(null)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Cập nhật thất bại")
    }
  }

  const totalPages = Math.ceil(total / LIMIT)

  return isDetailRoute ? (
    <Outlet />
  ) : (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Quản lý đơn hàng</h1>
          <p className="mt-1 text-sm text-muted-foreground">{total} đơn hàng</p>
        </div>

        <Separator />

        <div className="flex items-center gap-3">
          <p className="text-sm font-medium text-muted-foreground">
            Lọc theo trạng thái:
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
              <SelectItem value="all">Tất cả ({total})</SelectItem>
              <SelectItem value="PENDING">Chờ xác nhận</SelectItem>
              <SelectItem value="APPROVED">Đã xác nhận</SelectItem>
              <SelectItem value="SHIPPING">Đang giao</SelectItem>
              <SelectItem value="COMPLETED">Hoàn thành</SelectItem>
              <SelectItem value="CANCELLED">Đã hủy</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Thanh toán</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày đặt</TableHead>
                  <TableHead className="w-28" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={7}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-10 text-center text-sm text-muted-foreground"
                    >
                      Không có đơn hàng nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((order) => {
                    const status = statusConfig[order.status]
                    return (
                      <TableRow key={order.id}>
                        <TableCell>
                          <Link
                            to="/admin/orders/$id"
                            params={{ id: order.id }}
                            className="font-mono text-sm text-primary hover:underline"
                          >
                            {order.id}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm font-medium">
                              {order.customer}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {order.email}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm font-semibold">
                          {order.amount}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {order.payment}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={status.variant} className="text-xs">
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {order.date}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs"
                              onClick={() => {
                                setUpdateOrder(order)
                                setNewStatus(order.status)
                              }}
                            >
                              Cập nhật
                            </Button>
                            <Button
                              asChild
                              variant="ghost"
                              size="icon"
                              className="size-8"
                            >
                              <Link
                                to="/admin/orders/$id"
                                params={{ id: order.id }}
                              >
                                <Eye className="size-3.5" />
                              </Link>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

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
              {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                const current = i + 1
                return (
                  <PaginationItem key={current}>
                    <PaginationLink
                      href="#"
                      isActive={page === current}
                      onClick={(e) => {
                        e.preventDefault()
                        setPage(current)
                      }}
                    >
                      {current}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}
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

      {/* Update status dialog */}
      <Dialog
        open={!!updateOrder}
        onOpenChange={(o) => {
          if (!o) setUpdateOrder(null)
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Cập nhật trạng thái</DialogTitle>
            <DialogDescription>Đơn hàng {updateOrder?.id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Label>Trạng thái mới</Label>
            <Select
              value={newStatus}
              onValueChange={(v) => setNewStatus(v as OrderStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">Chờ xác nhận</SelectItem>
                <SelectItem value="APPROVED">Đã xác nhận</SelectItem>
                <SelectItem value="SHIPPING">Đang giao hàng</SelectItem>
                <SelectItem value="COMPLETED">Hoàn thành</SelectItem>
                <SelectItem value="CANCELLED">Đã hủy</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpdateOrder(null)}>
              Hủy
            </Button>
            <Button onClick={handleUpdateStatus}>Cập nhật</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Outlet />
    </>
  )
}
