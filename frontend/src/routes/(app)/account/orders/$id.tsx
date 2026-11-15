import { useEffect, useState } from "react"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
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
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { AccountLayout } from "@/components/account-layout"
import { XCircle } from "lucide-react"
import { ordersApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { toast } from "sonner"
import type { OrderSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/(app)/account/orders/$id")({
  component: OrderDetailPage,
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
  FAILED: { label: "Thanh toán thất bại", variant: "destructive" },
}

function formatPrice(n: string | number) {
  return Number(n).toLocaleString("vi-VN") + "₫"
}

function OrderDetailPage() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState<OrderSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [showCancel, setShowCancel] = useState(false)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      navigate({ to: "/login" })
      return
    }
    ordersApi
      .getMyOrderById(token, id)
      .then((o) => setOrder(o))
      .catch(() => navigate({ to: "/account/orders" }))
      .finally(() => setLoading(false))
  }, [id, navigate])

  const handleCancel = async () => {
    const token = getToken()
    if (!token || !order) return
    setShowCancel(false)
    try {
      await ordersApi.cancelMyOrder(token, id)
      toast.success("Đã hủy đơn hàng")
      setOrder((prev) => (prev ? { ...prev, status: "CANCELLED" } : prev))
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Không thể hủy đơn hàng"
      )
    }
  }

  if (loading) {
    return (
      <AccountLayout>
        <Skeleton className="h-96 rounded-xl" />
      </AccountLayout>
    )
  }

  if (!order) return null

  const orderStatus = statusConfig[order.status]
  const canCancel = order.status === "PENDING"

  return (
    <AccountLayout>
      <div className="space-y-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/account/orders">Đơn hàng của tôi</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>
                {order.id.slice(0, 8).toUpperCase()}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Chi tiết đơn hàng</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {new Date(order.createdAt).toLocaleString("vi-VN")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={orderStatus.variant}>{orderStatus.label}</Badge>
            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                className="border-destructive/30 text-destructive hover:bg-destructive/5"
                onClick={() => setShowCancel(true)}
              >
                <XCircle className="mr-1.5 size-3.5" />
                Hủy đơn
              </Button>
            )}
          </div>
        </div>

        <Separator />

        {/* Shipping info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Thông tin giao hàng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex gap-2">
              <span className="w-32 text-muted-foreground">Khách hàng:</span>
              <span>{order.user.name}</span>
            </div>
            <div className="flex gap-2">
              <span className="w-32 text-muted-foreground">Email:</span>
              <span>{order.user.email}</span>
            </div>
            <div className="flex gap-2">
              <span className="w-32 text-muted-foreground">Địa chỉ:</span>
              <span>{order.shippingAddress}</span>
            </div>
            {order.note && (
              <div className="flex gap-2">
                <span className="w-32 text-muted-foreground">Ghi chú:</span>
                <span>{order.note}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment info */}
        {order.payment && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Thông tin thanh toán</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex gap-2">
                <span className="w-32 text-muted-foreground">Phương thức:</span>
                <Badge variant="outline">{order.payment.method}</Badge>
              </div>
              <div className="flex gap-2">
                <span className="w-32 text-muted-foreground">Trạng thái:</span>
                <Badge
                  variant={paymentStatusConfig[order.payment.status].variant}
                >
                  {paymentStatusConfig[order.payment.status].label}
                </Badge>
              </div>
              {order.payment.transactionCode && (
                <div className="flex gap-2">
                  <span className="w-32 text-muted-foreground">Mã GD:</span>
                  <span className="font-mono text-xs">
                    {order.payment.transactionCode}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Order items */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Sản phẩm ({order.items.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead className="text-center">Số lượng</TableHead>
                  <TableHead className="text-right">Đơn giá</TableHead>
                  <TableHead className="text-right">Thành tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => {
                  const primaryImage =
                    item.product.images.find((img) => img.isPrimary) ??
                    item.product.images[0]
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/60">
                            <img
                              src={primaryImage.url}
                              alt={item.product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <Link
                            to="/products/$slug"
                            params={{ slug: item.product.slug }}
                            className="text-sm font-medium hover:text-primary"
                          >
                            {item.product.name}
                          </Link>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatPrice(item.unitPrice)}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatPrice(Number(item.unitPrice) * item.quantity)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Total */}
        <div className="flex justify-end">
          <div className="w-64 space-y-2 text-sm">
            <div className="flex justify-between text-base font-bold">
              <span>Tổng cộng</span>
              <span className="text-primary">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={showCancel} onOpenChange={setShowCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hủy đơn hàng?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn hủy đơn hàng này không? Hành động này không thể
              hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Không</AlertDialogCancel>
            <AlertDialogAction
              className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
              onClick={handleCancel}
            >
              Hủy đơn
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AccountLayout>
  )
}
