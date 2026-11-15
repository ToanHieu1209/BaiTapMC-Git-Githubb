import { useEffect, useState } from "react"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  CheckCircle2,
  CreditCard,
  Smartphone,
  Banknote,
  ArrowRight,
} from "lucide-react"
import { cartApi, ordersApi, paymentsApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { useAuth } from "@/lib/use-auth"
import { toast } from "sonner"
import type { CartSummary, PaymentMethod } from "@/lib/backend-types"
import { Badge } from "@/components/ui/badge"

export const Route = createFileRoute("/(app)/checkout")({
  component: CheckoutPage,
})

function formatPrice(n: number) {
  return n.toLocaleString("vi-VN") + "₫"
}

const paymentMethods = [
  {
    value: "COD" as PaymentMethod,
    label: "Thanh toán khi nhận hàng (COD)",
    description: "Trả tiền mặt khi nhận hàng",
    icon: Banknote,
  },
  {
    value: "VNPAY" as PaymentMethod,
    label: "VNPay",
    description: "Thanh toán qua cổng VNPay",
    icon: CreditCard,
  },
  {
    value: "MOMO" as PaymentMethod,
    label: "Ví MoMo",
    description: "Thanh toán qua ví điện tử MoMo",
    icon: Smartphone,
  },
]

function CheckoutPage() {
  const { isLoggedIn, user } = useAuth()
  const navigate = useNavigate()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD")
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [cart, setCart] = useState<CartSummary | null>(null)
  const [cartLoading, setCartLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      setCartLoading(false)
      return
    }
    cartApi
      .getCart(token)
      .then((data) => setCart(data))
      .catch(() => {})
      .finally(() => setCartLoading(false))
  }, [isLoggedIn])

  const items = cart?.items ?? []
  const subtotal = items.reduce(
    (sum, i) => sum + Number(i.product.price) * i.quantity,
    0
  )
  const shipping = subtotal >= 500000 ? 0 : 35000
  const total = subtotal + shipping

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const token = getToken()
    if (!token) {
      navigate({ to: "/login" })
      return
    }
    const form = e.currentTarget
    const data = new FormData(form)
    const shippingAddress = data.get("address") as string
    const note = data.get("note") as string

    setIsLoading(true)
    try {
      const order = await ordersApi.create(token, {
        shippingAddress,
        note: note || undefined,
      })
      await paymentsApi.pay(token, { orderId: order.id, method: paymentMethod })
      setOrderId(order.id)
      setSuccess(true)
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Đặt hàng thất bại. Vui lòng thử lại."
      )
    } finally {
      setIsLoading(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="mb-4 text-muted-foreground">
          Vui lòng đăng nhập để thanh toán.
        </p>
        <Button asChild>
          <Link to="/login">Đăng nhập</Link>
        </Button>
      </div>
    )
  }

  if (cartLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-8 w-48" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    )
  }

  if (items.length === 0 && !success) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="mb-4 text-muted-foreground">
          Giỏ hàng của bạn đang trống.
        </p>
        <Button asChild>
          <Link to="/products">Mua sắm ngay</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Thanh toán</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kiểm tra thông tin và xác nhận đơn hàng
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Left: Form */}
          <div className="space-y-6">
            {/* Shipping info */}
            <Card>
              <CardHeader>
                <CardTitle>Thông tin giao hàng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Họ và tên</Label>
                    <Input
                      id="name"
                      name="name"
                      defaultValue={user?.name}
                      placeholder="Nguyễn Văn A"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Số điện thoại</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      defaultValue={user?.phone ?? ""}
                      placeholder="0912 345 678"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Địa chỉ giao hàng</Label>
                  <Input
                    id="address"
                    name="address"
                    defaultValue={user?.address ?? ""}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="note">Ghi chú (tùy chọn)</Label>
                  <Textarea
                    id="note"
                    name="note"
                    placeholder="Ghi chú thêm cho người giao hàng..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment method */}
            <Card>
              <CardHeader>
                <CardTitle>Phương thức thanh toán</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={paymentMethod}
                  onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
                  className="gap-3"
                >
                  {paymentMethods.map((method) => (
                    <Label
                      key={method.value}
                      htmlFor={method.value}
                      className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors ${
                        paymentMethod === method.value
                          ? "border-primary bg-primary/5"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <RadioGroupItem value={method.value} id={method.value} />
                      <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                        <method.icon className="size-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{method.label}</p>
                        <p className="text-xs text-muted-foreground">
                          {method.description}
                        </p>
                      </div>
                    </Label>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* Right: Order summary */}
          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Tóm tắt đơn hàng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <div className="flex items-start gap-2">
                        <span className="text-muted-foreground">
                          ×{item.quantity}
                        </span>
                        <span className="line-clamp-2">
                          {item.product.name}
                        </span>
                      </div>
                      <span className="ml-4 shrink-0 font-medium">
                        {formatPrice(
                          Number(item.product.price) * item.quantity
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tạm tính</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vận chuyển</span>
                    <Badge variant="secondary" className="text-xs">
                      Miễn phí
                    </Badge>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between font-semibold">
                  <span>Tổng cộng</span>
                  <span className="text-lg text-primary">
                    {formatPrice(total)}
                  </span>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    "Đang xử lý..."
                  ) : (
                    <>
                      Đặt hàng
                      <ArrowRight className="ml-2 size-5" />
                    </>
                  )}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  Bằng cách đặt hàng, bạn đồng ý với{" "}
                  <a href="#" className="underline">
                    điều khoản sử dụng
                  </a>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>

      {/* Success dialog */}
      <Dialog open={success} onOpenChange={setSuccess}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader>
            <div className="mb-2 flex justify-center">
              <CheckCircle2 className="size-14 text-green-500" />
            </div>
            <DialogTitle>Đặt hàng thành công!</DialogTitle>
            <DialogDescription>
              Cảm ơn bạn đã mua hàng. Đơn hàng của bạn đã được tiếp nhận và đang
              được xử lý.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-2">
            {orderId ? (
              <Button asChild>
                <Link to="/account/orders/$id" params={{ id: orderId }}>
                  Xem đơn hàng
                </Link>
              </Button>
            ) : (
              <Button asChild>
                <Link to="/account/orders">Xem đơn hàng của tôi</Link>
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link to="/products">Tiếp tục mua sắm</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
