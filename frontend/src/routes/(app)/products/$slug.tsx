import { useEffect, useState } from "react"
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ShoppingCart,
  Zap,
  Truck,
  ShieldCheck,
  RotateCcw,
  Minus,
  Plus,
} from "lucide-react"
import { productsApi, cartApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { resolveBackendImageUrl } from "@/lib/utils"
import { toast } from "sonner"
import type { ProductSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/(app)/products/$slug")({
  component: ProductDetailPage,
})

function formatPrice(price: string) {
  return Number(price).toLocaleString("vi-VN") + "₫"
}

function ProductDetailPage() {
  const { slug } = Route.useParams()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [product, setProduct] = useState<ProductSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [addingToCart, setAddingToCart] = useState(false)

  useEffect(() => {
    setLoading(true)
    productsApi
      .findBySlug(slug)
      .then((p) => setProduct(p))
      .catch(() => navigate({ to: "/products" }))
      .finally(() => setLoading(false))
  }, [slug, navigate])

  const handleAddToCart = async () => {
    const token = getToken()
    if (!token) {
      toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng")
      navigate({ to: "/login" })
      return
    }
    if (!product) return
    setAddingToCart(true)
    try {
      await cartApi.addItem(token, { productId: product.id, quantity })
      toast.success("Đã thêm vào giỏ hàng")
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Không thể thêm vào giỏ hàng"
      )
    } finally {
      setAddingToCart(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) return null

  // const primaryImage =
  //   product.images?.find((img) => img.isPrimary) ?? product.images[0]
  const images = product.images

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/">Trang chủ</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/products">Sản phẩm</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="max-w-50 truncate">
              {product.name}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Product layout */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Images */}
        <div className="space-y-3">
          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border bg-muted/50">
            {images[selectedImage] ? (
              <img
                src={resolveBackendImageUrl(images[selectedImage].url)}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-8xl text-muted-foreground/20">📦</span>
            )}
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImage(i)}
                  className={`flex aspect-square items-center justify-center overflow-hidden rounded-lg border-2 bg-muted/50 transition-colors ${
                    selectedImage === i
                      ? "border-primary"
                      : "border-transparent hover:border-border"
                  }`}
                >
                  <img
                    src={resolveBackendImageUrl(img.url)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col gap-5">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="secondary">{product.category.name}</Badge>
              <Badge variant="outline">{product.brand.name}</Badge>
              {product.stock > 0 ? (
                <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                  Còn hàng
                </Badge>
              ) : (
                <Badge variant="destructive">Hết hàng</Badge>
              )}
            </div>
            <h1 className="text-2xl leading-snug font-bold sm:text-3xl">
              {product.name}
            </h1>
          </div>

          <div>
            <p className="text-3xl font-bold text-primary">
              {formatPrice(product.price)}
            </p>
          </div>

          <Separator />

          {/* Quantity */}
          <div>
            <Label className="mb-2 block text-sm font-medium">Số lượng</Label>
            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-lg border">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-r-none"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="size-4" />
                </Button>
                <span className="w-12 text-center text-sm font-medium">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-l-none"
                  onClick={() =>
                    setQuantity(Math.min(product.stock, quantity + 1))
                  }
                >
                  <Plus className="size-4" />
                </Button>
              </div>
              <span className="text-xs text-muted-foreground">
                Còn {product.stock} sản phẩm
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              className="flex-1"
              size="lg"
              disabled={product.stock === 0 || addingToCart}
              onClick={handleAddToCart}
            >
              <ShoppingCart className="mr-2 size-5" />
              {addingToCart ? "Đang thêm..." : "Thêm vào giỏ hàng"}
            </Button>
            <Button variant="outline" size="lg" className="flex-1" asChild>
              <Link to="/cart">
                <Zap className="mr-2 size-5" />
                Giỏ hàng
              </Link>
            </Button>
          </div>

          <Separator />

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <ShieldCheck className="size-5 text-primary" />
              <p className="text-xs text-muted-foreground">Bảo hành 24 tháng</p>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <Truck className="size-5 text-primary" />
              <p className="text-xs text-muted-foreground">
                Giao hàng toàn quốc
              </p>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <RotateCcw className="size-5 text-primary" />
              <p className="text-xs text-muted-foreground">Đổi trả 30 ngày</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description */}
      <div className="mt-10">
        <Tabs defaultValue="description">
          <TabsList className="w-full sm:w-auto">
            <TabsTrigger value="description">Mô tả sản phẩm</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-4">
            <Card>
              <CardContent className="p-6">
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                  {product.description ?? "Chưa có mô tả cho sản phẩm này."}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
