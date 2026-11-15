import { useEffect, useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {} from "@/components/admin-layout"
import { Save } from "lucide-react"
import { ApiError, ordersApi } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { toast } from "sonner"
import type { OrderStatus, OrderSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/admin/orders/$id")({
  component: AdminOrderDetailPage,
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
  SHIPPING: { label: "Đang giao hàng", variant: "default" },
  COMPLETED: { label: "Hoàn thành", variant: "secondary" },
  CANCELLED: { label: "Đã hủy", variant: "destructive" },
}

const paymentStatusConfig: Record<
  string,
  {
    label: string
    variant: "default" | "secondary" | "destructive" | "outline"
  }
> = {
  PENDING: { label: "Chờ thanh toán", variant: "outline" },
  SUCCESS: { label: "Đã thanh toán", variant: "secondary" },
  FAILED: { label: "Thất bại", variant: "destructive" },
}

function AdminOrderDetailPage() {
  const { id } = Route.useParams()
  const [status, setStatus] = useState<OrderStatus>("PENDING")
  const [saved, setSaved] = useState(false)
  const [order, setOrder] = useState<OrderSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      setLoading(false)
      return
    }

    setLoading(true)
    ordersApi
      .findById(token, id)
      .then((res) => {
        setOrder(res)
        setStatus(res.status)
      })
      .catch((err) => {
        toast.error(
          err instanceof ApiError ? err.message : "Không thể tải đơn hàng"
        )
      })
      .finally(() => setLoading(false))
  }, [id])

  const statusInfo = statusConfig[status]
  const payStatus = paymentStatusConfig[order?.payment?.status ?? "PENDING"]

  const handleSave = async () => {
    const token = getToken()
    if (!token || !order) return
    try {
      await ordersApi.updateStatus(token, order.id, { status })
      setSaved(true)
      toast.success("Đã cập nhật trạng thái")
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Cập nhật thất bại")
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-10 w-80" />
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Chi tiết đơn hàng</h1>
        <p className="text-sm text-muted-foreground">
          Không tìm thấy đơn hàng.
        </p>
      </div>
    )
  }

  const orderDate = new Date(order.createdAt).toLocaleString("vi-VN")

  return (
    <>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/admin">Admin</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/admin/orders">Đơn hàng</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{order.id}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Chi tiết đơn hàng</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.id} · {orderDate}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            <Badge variant={payStatus.variant} className="text-xs">
              {payStatus.label}
            </Badge>
          </div>
        </div>

        <Separator />

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm tracking-wide text-muted-foreground uppercase">
                Khách hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold">{order.user.name}</p>
              <p className="text-muted-foreground">{order.user.email}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm tracking-wide text-muted-foreground uppercase">
                Giao hàng
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="text-muted-foreground">{order.shippingAddress}</p>
              {order.note && (
                <p className="text-muted-foreground italic">
                  Ghi chú: {order.note}
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm tracking-wide text-muted-foreground uppercase">
                Thanh toán
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phương thức</span>
                <Badge variant="outline">{order.payment?.method ?? "—"}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Trạng thái</span>
                <Badge variant={payStatus.variant} className="text-xs">
                  {payStatus.label}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Items */}
        <Card>
          <CardHeader>
            <CardTitle>Sản phẩm</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead className="text-center">SL</TableHead>
                  <TableHead className="text-right">Đơn giá</TableHead>
                  <TableHead className="text-right">Thành tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="py-10 text-center text-sm text-muted-foreground"
                    >
                      Không có sản phẩm
                    </TableCell>
                  </TableRow>
                ) : (
                  order.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-xl">
                            📦
                          </div>
                          <span className="text-sm font-medium">
                            {item.product.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {item.unitPrice}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {Number(item.unitPrice) * item.quantity}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <Separator className="my-4" />
            <div className="flex justify-end">
              <div className="w-48 space-y-1 text-right text-sm">
                <div className="flex justify-between text-base font-bold">
                  <span>Tổng cộng</span>
                  <span className="text-primary">{order.totalAmount}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Update status */}
        <Card>
          <CardHeader>
            <CardTitle>Cập nhật trạng thái đơn hàng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as OrderStatus)}
              >
                <SelectTrigger className="w-48">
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
              <Button onClick={handleSave}>
                <Save className="mr-2 size-4" />
                Lưu thay đổi
              </Button>
              {saved && (
                <span className="text-sm font-medium text-green-600">
                  ✓ Đã cập nhật
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
