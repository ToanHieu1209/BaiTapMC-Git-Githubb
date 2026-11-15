import { useEffect, useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import {
  TrendingUp,
  ShoppingCart,
  Package,
  Users,
  ArrowRight,
} from "lucide-react"
import { statsApi, ordersApi, ApiError } from "@/lib/api"
import { getToken, logout } from "@/lib/auth-store"
import { toast } from "sonner"
import type {
  StatsOverview,
  TopProductItem,
  OrderSummary,
} from "@/lib/backend-types"

export const Route = createFileRoute("/admin/")({ component: AdminHomePage })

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

function formatPrice(n: string | number) {
  return Number(n).toLocaleString("vi-VN") + "₫"
}

function AdminHomePage() {
  const [overview, setOverview] = useState<StatsOverview | null>(null)
  const [topProducts, setTopProducts] = useState<TopProductItem[]>([])
  const [recentOrders, setRecentOrders] = useState<OrderSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      logout("Vui lòng đăng nhập để tiếp tục")
      return
    }

    Promise.all([
      statsApi.getOverview(token),
      statsApi.getTopProducts(token, 5),
      ordersApi.findAll(token, { limit: 5 }),
    ])
      .then(([ov, tp, orders]) => {
        setOverview(ov)
        setTopProducts(tp)
        setRecentOrders(orders.orders)
      })
      .catch((err) => {
        console.error("Failed to fetch dashboard data:", err)

        // Xử lý lỗi 401 - token hết hạn
        if (
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          logout("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.")
        } else {
          toast.error("Không thể tải dữ liệu dashboard")
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const kpiCards = overview
    ? [
        {
          title: "Tổng doanh thu",
          value: formatPrice(overview.totalRevenue),
          icon: TrendingUp,
        },
        {
          title: "Tổng đơn hàng",
          value: String(overview.totalOrders),
          icon: ShoppingCart,
        },
        {
          title: "Sản phẩm",
          value: String(overview.totalProducts),
          icon: Package,
        },
        {
          title: "Khách hàng",
          value: String(overview.totalCustomers),
          icon: Users,
        },
      ]
    : []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tổng quan hoạt động của cửa hàng
        </p>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((kpi) => (
            <Card key={kpi.title}>
              <CardContent className="p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-medium text-muted-foreground">
                    {kpi.title}
                  </p>
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                    <kpi.icon className="size-4 text-primary" />
                  </div>
                </div>
                <p className="text-2xl font-bold">{kpi.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        {/* Recent orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Đơn hàng gần đây</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/orders">
                Xem tất cả
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-4 text-center">
                      Chưa có đơn hàng nào
                    </TableCell>
                  </TableRow>
                ) : (
                  recentOrders.map((order) => {
                    const status = statusConfig[order.status]
                    return (
                      <TableRow key={order.id}>
                        <TableCell>
                          <Link
                            to="/admin/orders/$id"
                            params={{ id: order.id }}
                            className="font-mono text-sm text-primary hover:underline"
                          >
                            {order.id.slice(0, 8).toUpperCase()}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm">
                          {order.user.name}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {formatPrice(order.totalAmount)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={status.variant} className="text-xs">
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString(
                            "vi-VN"
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Top products */}
        <Card>
          <CardHeader>
            <CardTitle>Top sản phẩm bán chạy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topProducts.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Chưa có dữ liệu
                </p>
              ) : (
                topProducts.map((product, i) => (
                  <div key={product.productId}>
                    <div className="flex items-center gap-3">
                      <span className="w-5 text-right text-sm font-bold text-muted-foreground">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {product.totalSold} đã bán
                        </p>
                      </div>
                      <p className="shrink-0 text-right text-sm font-semibold">
                        {formatPrice(product.totalRevenue)}
                      </p>
                    </div>
                    {i < topProducts.length - 1 && (
                      <Separator className="mt-3" />
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
