import { useEffect, useState, useCallback } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Search, SlidersHorizontal, ShoppingCart } from "lucide-react"
import { productsApi, brandsApi, categoriesApi } from "@/lib/api"
import { resolveBackendImageUrl } from "@/lib/utils"
import type {
  ProductSummary,
  BrandSummary,
  CategorySummary,
} from "@/lib/backend-types"

export const Route = createFileRoute("/(app)/products/")({
  component: ProductsPage,
})

const LIMIT = 12

function formatPrice(price: string) {
  return Number(price).toLocaleString("vi-VN") + "₫"
}

function ProductCard({ product }: { product: ProductSummary }) {
  const images = Array.isArray(product.images) ? product.images : []
  const primaryImage = images.find((img) => img.isPrimary) ?? images[0]
  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <Link to="/products/$slug" params={{ slug: product.slug }}>
        <div className="relative aspect-square bg-muted/50">
          <img
            src={resolveBackendImageUrl(primaryImage.url)}
            alt={product.name}
            className="h-full w-full object-cover"
          />
          {product.stock < 10 && product.stock > 0 && (
            <div className="absolute top-2 right-2">
              <Badge variant="destructive" className="text-xs">
                Sắp hết
              </Badge>
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute top-2 right-2">
              <Badge variant="destructive" className="text-xs">
                Hết hàng
              </Badge>
            </div>
          )}
        </div>
      </Link>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">
          {product.brand.name} · {product.category.name}
        </p>
        <Link to="/products/$slug" params={{ slug: product.slug }}>
          <h3 className="mt-1 line-clamp-2 leading-snug font-semibold transition-colors hover:text-primary">
            {product.name}
          </h3>
        </Link>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-base font-bold text-primary">
            {formatPrice(product.price)}
          </p>
          <Button size="sm" variant="outline" asChild>
            <Link to="/products/$slug" params={{ slug: product.slug }}>
              <ShoppingCart className="size-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

interface FilterSidebarProps {
  brands: BrandSummary[]
  categories: CategorySummary[]
  selectedBrandId: string
  selectedCategoryId: string
  minPrice: string
  maxPrice: string
  onBrandChange: (id: string) => void
  onCategoryChange: (id: string) => void
  onMinPriceChange: (v: string) => void
  onMaxPriceChange: (v: string) => void
  onApplyPrice: () => void
  onClear: () => void
}

function FilterSidebar({
  brands,
  categories,
  selectedBrandId,
  selectedCategoryId,
  minPrice,
  maxPrice,
  onBrandChange,
  onCategoryChange,
  onMinPriceChange,
  onMaxPriceChange,
  onApplyPrice,
  onClear,
}: FilterSidebarProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-semibold">Thương hiệu</h3>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="brand-all"
              checked={selectedBrandId === ""}
              onCheckedChange={() => onBrandChange("")}
            />
            <Label
              htmlFor="brand-all"
              className="cursor-pointer text-sm font-normal"
            >
              Tất cả
            </Label>
          </div>
          {brands.map((brand) => (
            <div key={brand.id} className="flex items-center gap-2">
              <Checkbox
                id={`brand-${brand.id}`}
                checked={selectedBrandId === brand.id}
                onCheckedChange={() => onBrandChange(brand.id)}
              />
              <Label
                htmlFor={`brand-${brand.id}`}
                className="cursor-pointer text-sm font-normal"
              >
                {brand.name}
              </Label>
            </div>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h3 className="mb-3 font-semibold">Khoảng giá</h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs text-muted-foreground">Từ</Label>
            <Input
              placeholder="0"
              className="mt-1"
              value={minPrice}
              onChange={(e) => onMinPriceChange(e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Đến</Label>
            <Input
              placeholder="50000000"
              className="mt-1"
              value={maxPrice}
              onChange={(e) => onMaxPriceChange(e.target.value)}
            />
          </div>
        </div>
        <Button size="sm" className="mt-3 w-full" onClick={onApplyPrice}>
          Áp dụng
        </Button>
      </div>
      <Separator />
      <div>
        <h3 className="mb-3 font-semibold">Danh mục</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          <button
            className={`block w-full py-1 text-left transition-colors hover:text-foreground ${selectedCategoryId === "" ? "font-medium text-foreground" : ""}`}
            onClick={() => onCategoryChange("")}
          >
            Tất cả
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`block w-full py-1 text-left transition-colors hover:text-foreground ${selectedCategoryId === cat.id ? "font-medium text-foreground" : ""}`}
              onClick={() => onCategoryChange(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
      <Separator />
      <Button variant="ghost" size="sm" className="w-full" onClick={onClear}>
        Xóa bộ lọc
      </Button>
    </div>
  )
}

function ProductsPage() {
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [selectedBrandId, setSelectedBrandId] = useState("")
  const [selectedCategoryId, setSelectedCategoryId] = useState("")
  const [minPriceInput, setMinPriceInput] = useState("")
  const [maxPriceInput, setMaxPriceInput] = useState("")
  const [appliedMinPrice, setAppliedMinPrice] = useState<number | undefined>()
  const [appliedMaxPrice, setAppliedMaxPrice] = useState<number | undefined>()

  const [products, setProducts] = useState<ProductSummary[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const [brandList, setBrandList] = useState<BrandSummary[]>([])
  const [categoryList, setCategoryList] = useState<CategorySummary[]>([])

  useEffect(() => {
    brandsApi
      .findAll({ limit: 50 })
      .then((res) => setBrandList(Array.isArray(res.brands) ? res.brands : []))
      .catch(() => {})
    categoriesApi
      .findAll(true)
      .then((res) => {
        setCategoryList(Array.isArray(res.categories) ? res.categories : [])
      })
      .catch(() => {})
  }, [])

  const fetchProducts = useCallback(() => {
    setLoading(true)
    productsApi
      .findAll({
        search: search || undefined,
        brandId: selectedBrandId || undefined,
        categoryId: selectedCategoryId || undefined,
        minPrice: appliedMinPrice,
        maxPrice: appliedMaxPrice,
        page,
        limit: LIMIT,
      })
      .then((res) => {
        setProducts(Array.isArray(res.products) ? res.products : [])
        setTotal(res.total)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [
    search,
    selectedBrandId,
    selectedCategoryId,
    appliedMinPrice,
    appliedMaxPrice,
    page,
  ])

  useEffect(() => {
    const t = setTimeout(fetchProducts, search ? 400 : 0)
    return () => clearTimeout(t)
  }, [fetchProducts])

  const totalPages = Math.ceil(total / LIMIT)

  const handleApplyPrice = () => {
    setAppliedMinPrice(minPriceInput ? Number(minPriceInput) : undefined)
    setAppliedMaxPrice(maxPriceInput ? Number(maxPriceInput) : undefined)
    setPage(1)
  }

  const handleClearFilters = () => {
    setSelectedBrandId("")
    setSelectedCategoryId("")
    setMinPriceInput("")
    setMaxPriceInput("")
    setAppliedMinPrice(undefined)
    setAppliedMaxPrice(undefined)
    setSearch("")
    setPage(1)
  }

  const filterProps = {
    brands: brandList,
    categories: categoryList,
    selectedBrandId,
    selectedCategoryId,
    minPrice: minPriceInput,
    maxPrice: maxPriceInput,
    onBrandChange: (id: string) => {
      setSelectedBrandId(id)
      setPage(1)
    },
    onCategoryChange: (id: string) => {
      setSelectedCategoryId(id)
      setPage(1)
    },
    onMinPriceChange: setMinPriceInput,
    onMaxPriceChange: setMaxPriceInput,
    onApplyPrice: handleApplyPrice,
    onClear: handleClearFilters,
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Tất cả sản phẩm</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tìm thấy {total} sản phẩm
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm sản phẩm..."
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <Select value={""} onValueChange={() => {}}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sắp xếp theo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Mới nhất</SelectItem>
              <SelectItem value="price-asc">Giá: Thấp → Cao</SelectItem>
              <SelectItem value="price-desc">Giá: Cao → Thấp</SelectItem>
            </SelectContent>
          </Select>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden">
                <SlidersHorizontal className="size-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <SheetHeader>
                <SheetTitle>Bộ lọc</SheetTitle>
              </SheetHeader>
              <div className="mt-4">
                <FilterSidebar {...filterProps} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="flex gap-8">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-24">
            <h2 className="mb-4 font-semibold">Bộ lọc</h2>
            <FilterSidebar {...filterProps} />
          </div>
        </aside>

        <div className="flex-1">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-square" />
                  <CardContent className="space-y-2 p-4">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="mt-3 h-6 w-24" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-4 text-5xl">🔍</div>
              <h3 className="text-lg font-semibold">Không tìm thấy sản phẩm</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={handleClearFilters}
              >
                Xóa bộ lọc
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-8">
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
                  {Array.from({ length: Math.min(totalPages, 5) }).map(
                    (_, i) => {
                      const p = i + 1
                      return (
                        <PaginationItem key={p}>
                          <PaginationLink
                            href="#"
                            isActive={page === p}
                            onClick={(e) => {
                              e.preventDefault()
                              setPage(p)
                            }}
                          >
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    }
                  )}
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
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
