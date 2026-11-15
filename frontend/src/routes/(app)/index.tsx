import { useEffect, useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
  RotateCcw,
  Zap,
  Monitor,
  Smartphone,
  Laptop,
  Mouse,
} from "lucide-react"
import { productsApi, brandsApi } from "@/lib/api"
import { resolveBackendImageUrl } from "@/lib/utils"
import type { ProductSummary, BrandSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/(app)/")({ component: HomePage })

const features = [
  {
    icon: Truck,
    title: "Miễn phí vận chuyển",
    description: "Đơn hàng từ 500.000đ",
  },
  {
    icon: ShieldCheck,
    title: "Bảo hành chính hãng",
    description: "12–24 tháng tại TTBH",
  },
  {
    icon: Headphones,
    title: "Hỗ trợ 24/7",
    description: "Tư vấn tận tâm mọi lúc",
  },
  {
    icon: RotateCcw,
    title: "Đổi trả 30 ngày",
    description: "Hoàn tiền 100% nếu lỗi",
  },
]

const categories = [
  {
    name: "Laptop",
    icon: Laptop,
    count: 124,
    color: "bg-blue-50 text-blue-600",
  },
  {
    name: "Điện thoại",
    icon: Smartphone,
    count: 89,
    color: "bg-purple-50 text-purple-600",
  },
  {
    name: "Màn hình",
    icon: Monitor,
    count: 56,
    color: "bg-green-50 text-green-600",
  },
  {
    name: "Tai nghe",
    icon: Headphones,
    count: 73,
    color: "bg-orange-50 text-orange-600",
  },
  {
    name: "Chuột & Bàn phím",
    icon: Mouse,
    count: 48,
    color: "bg-pink-50 text-pink-600",
  },
  {
    name: "Phụ kiện",
    icon: Zap,
    count: 210,
    color: "bg-yellow-50 text-yellow-600",
  },
]

const brands = [
  "Apple",
  "Samsung",
  "Dell",
  "Sony",
  "Logitech",
  "Lenovo",
  "Asus",
  "LG",
]

function formatPrice(price: string) {
  return Number(price).toLocaleString("vi-VN") + "₫"
}

function ProductCard({ product }: { product: ProductSummary }) {
  const primaryImage =
    product.images.find((img) => img.isPrimary) ?? product.images[0]
  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-square bg-muted/50">
        <img
          src={resolveBackendImageUrl(primaryImage.url)}
          alt={product.name}
          className="h-full w-full object-cover"
        />
      </div>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{product.brand.name}</p>
        <h3 className="mt-1 line-clamp-2 leading-snug font-semibold">
          {product.name}
        </h3>
        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-base font-bold text-primary">
              {formatPrice(product.price)}
            </p>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link to="/products/$slug" params={{ slug: product.slug }}>
              Xem
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<ProductSummary[]>([])
  const [brandList, setBrandList] = useState<BrandSummary[]>([])

  useEffect(() => {
    productsApi
      .findAll({ limit: 6 })
      .then((res) => setFeaturedProducts(res.products))
      .catch(() => {})
    brandsApi
      .findAll({ limit: 12 })
      .then((res) => setBrandList(res.brands))
      .catch(() => {})
  }, [])

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="bg-linear-to-br from-primary/5 via-background to-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <Badge variant="secondary" className="mb-4">
                🎉 Khuyến mãi cuối năm — Giảm đến 30%
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Công nghệ <span className="text-primary">chính hãng</span>,
                <br />
                giá tốt nhất
              </h1>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
                Hơn 500 sản phẩm công nghệ từ các thương hiệu hàng đầu thế giới.
                Bảo hành chính hãng, giao hàng nhanh toàn quốc.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/products">
                    Mua sắm ngay
                    <ArrowRight className="ml-2 size-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/register">Tạo tài khoản miễn phí</Link>
                </Button>
              </div>
            </div>
            {/* <div className="hidden items-center justify-center lg:flex">
              <div className="relative grid grid-cols-2 gap-4">
                {featuredProducts.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="flex h-32 w-40 flex-col items-center justify-center gap-2 rounded-2xl border bg-card shadow-sm"
                  >
                    <span className="text-3xl">📦</span>
                    <span className="line-clamp-2 px-2 text-center text-xs font-medium">
                      {p.name}
                    </span>
                  </div>
                ))}
              </div>
            </div> */}
            {/* <div className="hidden lg:flex">
              <div className="relative grid w-full grid-cols-2 gap-4">
                {featuredProducts.slice(0, 4).map((p, index) => {
                  const primaryImage =
                    p.images.find((img) => img.isPrimary) ?? p.images[0]
                  return (
                    <div
                      key={p.id}
                      className={`group relative overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:shadow-md ${
                        index % 2 === 0 ? "mt-0" : "mt-8"
                      }`}
                    >
                      <Link to="/products/$slug" params={{ slug: p.slug }}>
                        <div className="aspect-square bg-muted/50 p-4">
                          <img
                            src={resolveBackendImageUrl(primaryImage.url || "/placeholder.png")}
                            alt={p.name}
                            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                          />
                        </div>
                        <div className="p-3">
                          <p className="text-xs text-muted-foreground">
                            {p.brand.name}
                          </p>
                          <h3 className="line-clamp-2 text-sm leading-tight font-semibold">
                            {p.name}
                          </h3>
                          <p className="mt-2 text-sm font-bold text-primary">
                            {formatPrice(p.price)}
                          </p>
                        </div>
                      </Link>
                    </div>
                  )
                })}
              </div>
            </div> */}
            {/* Product Showcase */}
            <div className="hidden lg:block">
              <div className="grid grid-cols-2 gap-3">
                {featuredProducts.slice(0, 4).map((p) => {
                  const primaryImage =
                    p.images.find((img) => img.isPrimary) ?? p.images[0]
                  return (
                    <Link
                      key={p.id}
                      to="/products/$slug"
                      params={{ slug: p.slug }}
                      className="group overflow-hidden rounded-xl border bg-card transition-all hover:shadow-md"
                    >
                      <div className="aspect-square bg-muted/30 p-3">
                        <img
                          src={resolveBackendImageUrl(
                            primaryImage.url || "/placeholder.png"
                          )}
                          alt={p.name}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="border-t p-2.5">
                        <p className="text-[10px] text-muted-foreground">
                          {p.brand.name}
                        </p>
                        <h3 className="line-clamp-1 text-xs leading-tight font-semibold">
                          {p.name}
                        </h3>
                        <p className="mt-1 text-xs font-bold text-primary">
                          {formatPrice(p.price)}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-4 rounded-xl border bg-card p-5"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <feature.icon className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{feature.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Danh mục sản phẩm</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Khám phá theo danh mục yêu thích
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/products">
              Xem tất cả
              <ArrowRight className="ml-1 size-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              to="/products"
              className="group flex flex-col items-center gap-3 rounded-xl border bg-card p-5 text-center transition-all hover:border-primary/30 hover:shadow-md"
            >
              <div
                className={`flex size-12 items-center justify-center rounded-xl ${cat.color}`}
              >
                <cat.icon className="size-6" />
              </div>
              <div>
                <p className="text-sm font-medium">{cat.name}</p>
                <p className="text-xs text-muted-foreground">
                  {cat.count} sản phẩm
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Sản phẩm nổi bật</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Được khách hàng yêu thích nhất
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/products">
              Xem tất cả
              <ArrowRight className="ml-1 size-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Brands */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Separator className="mb-10" />
        <div className="mb-6 text-center">
          <h2 className="text-xl font-bold text-muted-foreground">
            Thương hiệu đối tác
          </h2>
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          {(brandList.length > 0
            ? brandList
            : brands.map((b) => ({ id: b, name: b }))
          ).map((brand) => (
            <div
              key={brand.id}
              className="flex h-12 w-28 items-center justify-center rounded-lg border bg-card text-sm font-semibold text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
            >
              {brand.name}
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="to-primary-dark overflow-hidden rounded-2xl bg-linear-to-br from-primary via-primary/95 p-8 text-center text-primary-foreground sm:p-12">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Nhận ưu đãi độc quyền
          </h2>
          <p className="mx-auto mt-3 max-w-md text-primary-foreground/90">
            Đăng ký tài khoản ngay hôm nay để nhận khuyến mãi 10% cho đơn hàng
            đầu tiên.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="bg-white text-primary hover:bg-white/90"
            >
              <Link to="/register">
                Đăng ký ngay
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-2 border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link to="/products">
                Xem sản phẩm
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
