import { useEffect, useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  User,
  KeyRound,
  ShoppingBag,
  ArrowRight,
  Package,
  Clock,
} from "lucide-react"
import { ordersApi } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { useAuth } from "@/lib/use-auth"
import type { OrderSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/(app)/account/")({
  component: AccountHomePage,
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

function formatPrice(n: string) {
  return Number(n).toLocaleString("vi-VN") + "₫"
}

function AccountHomePage() {
  const { user } = useAuth()
  const [recentOrders, setRecentOrders] = useState<OrderSummary[]>([])

  useEffect(() => {
    const token = getToken()
    if (!token) return
    ordersApi
      .getMyOrders(token, { limit: 3 })
      .then((res) => setRecentOrders(res.orders))
      .catch(() => {})
  }, [])

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U"

  const completedCount = recentOrders.filter(
    (o) => o.status === "COMPLETED"
  ).length
  const shippingCount = recentOrders.filter(
    (o) => o.status === "SHIPPING"
  ).length

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-4">
        <Avatar className="size-16">
          {user?.avatar && <AvatarImage src={user.avatar} alt={user.name} />}
          <AvatarFallback className="bg-primary/10 text-xl font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold">
            Xin chào, {user?.name ?? "bạn"}!
          </h1>
          <p className="text-sm text-muted-foreground">
            {user?.email} · {user?.role.name ?? "Khách hàng"}
          </p>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Đơn hàng",
            value: String(recentOrders.length),
            icon: Package,
            to: "/account/orders",
          },
          {
            label: "Đang giao",
            value: String(shippingCount),
            icon: Clock,
            to: "/account/orders",
          },
          {
            label: "Đã hoàn thành",
            value: String(completedCount),
            icon: ShoppingBag,
            to: "/account/orders",
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                <stat.icon className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* Recent orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Đơn hàng gần đây</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/account/orders">
                Xem tất cả
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOrders.map((order) => {
                const status = statusConfig[order.status]
                return (
                  <div
                    key={order.id}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-lg bg-muted text-sm font-bold text-muted-foreground">
                        #{order.id.slice(-3)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString(
                            "vi-VN"
                          )}{" "}
                          · {order.items.length} sản phẩm
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-right">
                      <Badge variant={status.variant} className="text-xs">
                        {status.label}
                      </Badge>
                      <p className="text-sm font-semibold">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Quick links */}
        <div className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quản lý tài khoản</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                {
                  icon: User,
                  label: "Thông tin cá nhân",
                  to: "/account/profile",
                  desc: "Tên, SĐT, địa chỉ",
                },
                {
                  icon: KeyRound,
                  label: "Đổi mật khẩu",
                  to: "/account/password",
                  desc: "Bảo mật tài khoản",
                },
                {
                  icon: ShoppingBag,
                  label: "Đơn hàng",
                  to: "/account/orders",
                  desc: "Lịch sử mua hàng",
                },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-muted/60"
                >
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <item.icon className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <ArrowRight className="ml-auto size-4 text-muted-foreground" />
                </Link>
              ))}
            </CardContent>
          </Card>
          <Separator />
        </div>
      </div>
    </div>
  )
}
