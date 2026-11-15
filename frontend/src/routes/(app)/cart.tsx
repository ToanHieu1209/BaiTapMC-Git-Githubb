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
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight } from "lucide-react"
import { cartApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { useAuth } from "@/lib/use-auth"
import { toast } from "sonner"
import type { CartSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/(app)/cart")({ component: CartPage })

function formatPrice(n: number) {
  return n.toLocaleString("vi-VN") + "₫"
}

function CartPage() {
  const { isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [cart, setCart] = useState<CartSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [removeId, setRemoveId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const fetchCart = async () => {
    const token = getToken()
    if (!token) {
      setLoading(false)
      return
    }
    try {
      const data = await cartApi.getCart(token)
      setCart(data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCart()
  }, [isLoggedIn])

  const updateQty = async (itemId: string, newQty: number) => {
    const token = getToken()
    if (!token) return
    setUpdatingId(itemId)
    try {
      const updated = await cartApi.updateItem(token, itemId, {
        quantity: newQty,
      })
      setCart(updated)
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Không thể cập nhật")
    } finally {
      setUpdatingId(null)
    }
  }

  const removeItem = async (itemId: string) => {
    const token = getToken()
    if (!token) return
    setRemoveId(null)
    try {
      await cartApi.removeItem(token, itemId)
      setCart((prev) =>
        prev
          ? { ...prev, items: prev.items.filter((i) => i.id !== itemId) }
          : prev
      )
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Không thể xóa sản phẩm"
      )
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <ShoppingBag className="size-16 text-muted-foreground/40" />
          <h2 className="text-2xl font-bold">Vui lòng đăng nhập</h2>
          <p className="max-w-sm text-muted-foreground">
            Bạn cần đăng nhập để xem giỏ hàng.
          </p>
          <Button asChild size="lg">
            <Link to="/login">Đăng nhập ngay</Link>
          </Button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-8 w-48" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    )
  }

  const items = cart?.items ?? []

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <ShoppingBag className="size-16 text-muted-foreground/40" />
          <h2 className="text-2xl font-bold">Giỏ hàng trống</h2>
          <p className="max-w-sm text-muted-foreground">
            Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy tiếp tục mua sắm!
          </p>
          <Button asChild size="lg">
            <Link to="/products">
              Tiếp tục mua sắm
              <ArrowRight className="ml-2 size-5" />
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  )
  const shipping = subtotal >= 500000 ? 0 : 35000
  const total = subtotal + shipping

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold">
        Giỏ hàng ({items.length} sản phẩm)
      </h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Cart items table */}
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[45%]">Sản phẩm</TableHead>
                <TableHead className="text-right">Đơn giá</TableHead>
                <TableHead className="text-center">Số lượng</TableHead>
                <TableHead className="text-right">Thành tiền</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const primaryImage =
                  item.product.images.find((img) => img.isPrimary) ??
                  item.product.images[0]
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/60">
                          <img
                            src={primaryImage.url}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <Link
                            to="/products/$slug"
                            params={{ slug: item.product.slug }}
                            className="line-clamp-2 text-sm font-medium transition-colors hover:text-primary"
                          >
                            {item.product.name}
                          </Link>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm font-medium">
                      {formatPrice(Number(item.product.price))}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center">
                        <div className="flex items-center rounded-lg border">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-r-none"
                            onClick={() =>
                              updateQty(item.id, item.quantity - 1)
                            }
                            disabled={
                              item.quantity <= 1 || updatingId === item.id
                            }
                          >
                            <Minus className="size-3.5" />
                          </Button>
                          <span className="w-8 text-center text-sm">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-l-none"
                            onClick={() =>
                              updateQty(item.id, item.quantity + 1)
                            }
                            disabled={
                              item.quantity >= item.product.stock ||
                              updatingId === item.id
                            }
                          >
                            <Plus className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-primary">
                      {formatPrice(Number(item.product.price) * item.quantity)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => setRemoveId(item.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        {/* Order summary */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tóm tắt đơn hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tạm tính</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phí vận chuyển</span>
                  {shipping === 0 ? (
                    <Badge variant="secondary" className="text-xs">
                      Miễn phí
                    </Badge>
                  ) : (
                    <span>{formatPrice(shipping)}</span>
                  )}
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Mua thêm {formatPrice(500000 - subtotal)} để được miễn phí
                    ship
                  </p>
                )}
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Tổng cộng</span>
                <span className="text-lg text-primary">
                  {formatPrice(total)}
                </span>
              </div>
              <Button asChild className="w-full" size="lg">
                <Link to="/checkout">
                  Tiến hành thanh toán
                  <ArrowRight className="ml-2 size-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to="/products">Tiếp tục mua sắm</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Remove confirmation dialog */}
      <AlertDialog open={!!removeId} onOpenChange={() => setRemoveId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa sản phẩm khỏi giỏ?</AlertDialogTitle>
            <AlertDialogDescription>
              Sản phẩm sẽ bị xóa khỏi giỏ hàng của bạn.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
              onClick={() => removeId && removeItem(removeId)}
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// type CartItem = {
//   id: string
//   name: string
//   brand: string
//   price: number
//   quantity: number
//   stock: number
//   slug: string
// }

// const initialItems: CartItem[] = [
//   {
//     id: "1",
//     name: 'MacBook Pro 14" M3',
//     brand: "Apple",
//     price: 45990000,
//     quantity: 1,
//     stock: 12,
//     slug: "macbook-pro-14-m3",
//   },
//   {
//     id: "2",
//     name: "Sony WH-1000XM5",
//     brand: "Sony",
//     price: 8990000,
//     quantity: 2,
//     stock: 30,
//     slug: "sony-wh-1000xm5",
//   },
//   {
//     id: "3",
//     name: "Logitech MX Master 3S",
//     brand: "Logitech",
//     price: 2290000,
//     quantity: 1,
//     stock: 45,
//     slug: "logitech-mx-master-3s",
//   },
// ]

// function formatPrice(n: number) {
//   return n.toLocaleString("vi-VN") + "₫"
// }

// function CartPage() {
//   const [items, setItems] = useState<CartItem[]>(initialItems)
//   const [removeId, setRemoveId] = useState<string | null>(null)

//   const updateQty = (id: string, delta: number) => {
//     setItems((prev) =>
//       prev.map((item) =>
//         item.id === id
//           ? {
//               ...item,
//               quantity: Math.max(
//                 1,
//                 Math.min(item.stock, item.quantity + delta)
//               ),
//             }
//           : item
//       )
//     )
//   }

//   const removeItem = (id: string) => {
//     setItems((prev) => prev.filter((item) => item.id !== id))
//     setRemoveId(null)
//   }

//   const subtotal = items.reduce(
//     (sum, item) => sum + item.price * item.quantity,
//     0
//   )
//   const shipping = subtotal >= 500000 ? 0 : 35000
//   const total = subtotal + shipping

//   if (items.length === 0) {
//     return (
//       <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
//         <div className="flex flex-col items-center gap-4 text-center">
//           <ShoppingBag className="size-16 text-muted-foreground/40" />
//           <h2 className="text-2xl font-bold">Giỏ hàng trống</h2>
//           <p className="max-w-sm text-muted-foreground">
//             Bạn chưa có sản phẩm nào trong giỏ hàng. Hãy tiếp tục mua sắm!
//           </p>
//           <Button asChild size="lg">
//             <Link to="/products">
//               Tiếp tục mua sắm
//               <ArrowRight className="ml-2 size-5" />
//             </Link>
//           </Button>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
//       <h1 className="mb-6 text-2xl font-bold">
//         Giỏ hàng ({items.length} sản phẩm)
//       </h1>

//       <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
//         {/* Cart items table */}
//         <div className="rounded-xl border bg-card">
//           <Table>
//             <TableHeader>
//               <TableRow>
//                 <TableHead className="w-[45%]">Sản phẩm</TableHead>
//                 <TableHead className="text-right">Đơn giá</TableHead>
//                 <TableHead className="text-center">Số lượng</TableHead>
//                 <TableHead className="text-right">Thành tiền</TableHead>
//                 <TableHead className="w-10" />
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               {items.map((item) => (
//                 <TableRow key={item.id}>
//                   <TableCell>
//                     <div className="flex items-center gap-3">
//                       <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-2xl">
//                         📦
//                       </div>
//                       <div>
//                         <Link
//                           to="/products/$slug"
//                           params={{ slug: item.slug }}
//                           className="line-clamp-2 text-sm font-medium transition-colors hover:text-primary"
//                         >
//                           {item.name}
//                         </Link>
//                         <p className="text-xs text-muted-foreground">
//                           {item.brand}
//                         </p>
//                       </div>
//                     </div>
//                   </TableCell>
//                   <TableCell className="text-right text-sm font-medium">
//                     {formatPrice(item.price)}
//                   </TableCell>
//                   <TableCell>
//                     <div className="flex items-center justify-center">
//                       <div className="flex items-center rounded-lg border">
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-8 w-8 rounded-r-none"
//                           onClick={() => updateQty(item.id, -1)}
//                           disabled={item.quantity <= 1}
//                         >
//                           <Minus className="size-3.5" />
//                         </Button>
//                         <span className="w-8 text-center text-sm">
//                           {item.quantity}
//                         </span>
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-8 w-8 rounded-l-none"
//                           onClick={() => updateQty(item.id, 1)}
//                           disabled={item.quantity >= item.stock}
//                         >
//                           <Plus className="size-3.5" />
//                         </Button>
//                       </div>
//                     </div>
//                   </TableCell>
//                   <TableCell className="text-right font-semibold text-primary">
//                     {formatPrice(item.price * item.quantity)}
//                   </TableCell>
//                   <TableCell>
//                     <Button
//                       variant="ghost"
//                       size="icon"
//                       className="text-muted-foreground hover:text-destructive"
//                       onClick={() => setRemoveId(item.id)}
//                     >
//                       <Trash2 className="size-4" />
//                     </Button>
//                   </TableCell>
//                 </TableRow>
//               ))}
//             </TableBody>
//           </Table>
//         </div>

//         {/* Order summary */}
//         <div className="space-y-4">
//           <Card>
//             <CardHeader>
//               <CardTitle>Tóm tắt đơn hàng</CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="space-y-2 text-sm">
//                 <div className="flex justify-between">
//                   <span className="text-muted-foreground">Tạm tính</span>
//                   <span>{formatPrice(subtotal)}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span className="text-muted-foreground">Phí vận chuyển</span>
//                   {shipping === 0 ? (
//                     <Badge variant="secondary" className="text-xs">
//                       Miễn phí
//                     </Badge>
//                   ) : (
//                     <span>{formatPrice(shipping)}</span>
//                   )}
//                 </div>
//                 {shipping > 0 && (
//                   <p className="text-xs text-muted-foreground">
//                     Mua thêm {formatPrice(500000 - subtotal)} để được miễn phí
//                     ship
//                   </p>
//                 )}
//               </div>
//               <Separator />
//               <div className="flex justify-between font-semibold">
//                 <span>Tổng cộng</span>
//                 <span className="text-lg text-primary">
//                   {formatPrice(total)}
//                 </span>
//               </div>
//               <Button asChild className="w-full" size="lg">
//                 <Link to="/checkout">
//                   Tiến hành thanh toán
//                   <ArrowRight className="ml-2 size-5" />
//                 </Link>
//               </Button>
//               <Button asChild variant="outline" className="w-full">
//                 <Link to="/products">Tiếp tục mua sắm</Link>
//               </Button>
//             </CardContent>
//           </Card>
//         </div>
//       </div>

//       {/* Remove confirmation dialog */}
//       <AlertDialog open={!!removeId} onOpenChange={() => setRemoveId(null)}>
//         <AlertDialogContent>
//           <AlertDialogHeader>
//             <AlertDialogTitle>Xóa sản phẩm khỏi giỏ?</AlertDialogTitle>
//             <AlertDialogDescription>
//               Sản phẩm sẽ bị xóa khỏi giỏ hàng của bạn.
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter>
//             <AlertDialogCancel>Hủy</AlertDialogCancel>
//             <AlertDialogAction
//               className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
//               onClick={() => removeId && removeItem(removeId)}
//             >
//               Xóa
//             </AlertDialogAction>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   )
// }

// function CartPage() {
//   return (
//     <PageShell
//       eyebrow="Commerce"
//       title="Giỏ hàng"
//       description="Trang này sẽ đọc dữ liệu từ cartApi.getCart, cho phép tăng giảm số lượng, xóa item và chuyển sang checkout."
//       actions={[
//         { label: "Thanh toán", to: "/checkout" },
//         { label: "Tiếp tục mua", to: "/products", variant: "outline" },
//       ]}
//       highlights={["table", "alert-dialog", "skeleton", "empty", "sonner"]}
//     >
//       <div className="rounded-2xl border border-border/60 bg-background/80 p-5 shadow-sm shadow-black/5">
//         <div className="flex items-center gap-2 text-sm font-medium text-foreground">
//           <ShoppingCart className="size-4 text-primary" />
//           Bảng cart placeholder
//         </div>
//         <div className="mt-4 rounded-2xl border border-dashed border-border/70 bg-muted/30 p-5 text-sm text-muted-foreground">
//           Khi kết nối dữ liệu thật, khu vực này sẽ là table danh sách sản phẩm
//           trong giỏ.
//         </div>
//         <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
//           <AlertCircle className="size-4" />
//           Backend cart đã sẵn endpoint riêng cho customer.
//         </div>
//         <Button asChild className="mt-4 w-full">
//           <Link to="/checkout">
//             Đi tới thanh toán
//             <ArrowRight className="size-4" />
//           </Link>
//         </Button>
//       </div>
//     </PageShell>
//   )
// }
