import { useEffect, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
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
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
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
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Pencil, Trash2, Search, ImageIcon, X, Star } from "lucide-react"
import { productsApi, brandsApi, categoriesApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { resolveBackendImageUrl } from "@/lib/utils"
import { toast } from "sonner"
import type {
  ProductSummary,
  BrandSummary,
  CategorySummary,
} from "@/lib/backend-types"

export const Route = createFileRoute("/admin/products")({
  component: AdminProductsPage,
})

const LIMIT = 10

type ProductImageInput = {
  file?: File
  previewUrl: string
  isPrimary: boolean
  isExisting: boolean
  storedUrl?: string
}

function formatPrice(price: string) {
  return Number(price).toLocaleString("vi-VN") + "₫"
}

// ===== Image Manager Component =====
function ImageManager({
  images,
  onChange,
}: {
  images: ProductImageInput[]
  onChange: (imgs: ProductImageInput[]) => void
}) {
  const [newFiles, setNewFiles] = useState<FileList | null>(null)
  const [error, setError] = useState("")

  const handleAdd = () => {
    const files = Array.from(newFiles ?? [])
    if (files.length === 0) {
      setError("Vui lòng chọn ít nhất một ảnh")
      return
    }
    const nextImages = [
      ...images,
      ...files.map((file, index) => ({
        file,
        previewUrl: URL.createObjectURL(file),
        isPrimary: images.length === 0 && index === 0,
        isExisting: false,
      })),
    ]
    if (!nextImages.some((img) => img.isPrimary) && nextImages.length > 0) {
      nextImages[0].isPrimary = true
    }
    onChange(nextImages)
    setNewFiles(null)
    setError("")
  }

  const handleRemove = (index: number) => {
    const removed = images[index]
    const next = images.filter((_, i) => i !== index)
    if (removed.isPrimary && next.length > 0) {
      next[0].isPrimary = true
    }
    if (!removed.isExisting) {
      URL.revokeObjectURL(removed.previewUrl)
    }
    onChange(next)
  }

  const handleSetPrimary = (index: number) => {
    onChange(
      images.map((img, i) => ({
        ...img,
        isPrimary: i === index,
      }))
    )
  }

  return (
    <div className="space-y-3">
      <Label>Hình ảnh sản phẩm</Label>

      <div className="flex gap-2">
        <Input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            setNewFiles(e.target.files)
            setError("")
          }}
          className="flex-1"
        />
        <Button
          type="button"
          size="sm"
          onClick={handleAdd}
          className="shrink-0"
        >
          <Plus className="mr-1 size-4" />
          Thêm ảnh
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}

      {images.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-8 text-center">
          <ImageIcon className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Chưa có ảnh. Chọn file ảnh để tải lên.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img, index) => (
            <div
              key={`${img.previewUrl}-${index}`}
              className={`group relative overflow-hidden rounded-lg border-2 ${
                img.isPrimary ? "border-primary" : "border-border"
              }`}
            >
              <div className="aspect-square bg-muted">
                <img
                  src={img.previewUrl}
                  alt={`product-${index}`}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).src =
                      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect fill='%23f3f4f6' width='100' height='100'/%3E%3Ctext x='50' y='50' text-anchor='middle' dy='.3em' fill='%239ca3af' font-size='12'%3ELỗi ảnh%3C/text%3E%3C/svg%3E"
                  }}
                />
              </div>

              {img.isPrimary && (
                <div className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground shadow">
                  <Star className="size-3 fill-current" />
                  Chính
                </div>
              )}

              <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                {!img.isPrimary && (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(index)}
                    className="flex size-7 items-center justify-center rounded-full bg-background/90 text-foreground shadow hover:bg-background"
                    title="Đặt làm ảnh chính"
                  >
                    <Star className="size-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="text-destructive-foreground flex size-7 items-center justify-center rounded-full bg-destructive shadow hover:bg-destructive/90"
                  title="Xóa ảnh"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length > 0 && (
        <p className="text-xs text-muted-foreground">
          💡 Hover vào ảnh để đặt làm ảnh chính hoặc xóa. Ảnh chính sẽ hiển thị
          đầu tiên.
        </p>
      )}
    </div>
  )
}

// ===== Main Page =====
function AdminProductsPage() {
  const [products, setProducts] = useState<ProductSummary[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [editProduct, setEditProduct] = useState<ProductSummary | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [saving, setSaving] = useState(false)
  const [brandList, setBrandList] = useState<BrandSummary[]>([])
  const [categoryList, setCategoryList] = useState<CategorySummary[]>([])
  const [images, setImages] = useState<ProductImageInput[]>([])

  const [showInactive, setShowInactive] = useState(false)

  // Thêm state cho form fields
  const [selectedBrandId, setSelectedBrandId] = useState<string>("")
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("")

  useEffect(() => {
    brandsApi
      .findAll({ limit: 50 })
      .then((r) => setBrandList(Array.isArray(r.brands) ? r.brands : []))
      .catch(() => {})
    categoriesApi
      .findAll(true)
      .then((r) => {
        const cats = Array.isArray(r)
          ? r
          : Array.isArray(r.categories)
            ? r.categories
            : []
        setCategoryList(cats)
      })
      .catch(() => {})
  }, [])

  const fetchProducts = () => {
    setLoading(true)
    productsApi
      .findAll({
        search: search || undefined,
        page,
        limit: LIMIT,
        isActive: showInactive ? false : true,
      })
      .then((r) => {
        setProducts(r.products)
        setTotal(r.total)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const t = setTimeout(fetchProducts, search ? 400 : 0)
    return () => clearTimeout(t)
  }, [search, page, showInactive])

  const toggleActive = async (product: ProductSummary) => {
    const token = getToken()
    if (!token) return
    try {
      const updated = await productsApi.update(token, product.id, {
        isActive: !product.isActive,
      })
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? updated : p))
      )
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Thao tác thất bại")
    }
  }

  const openCreateDialog = () => {
    setImages([])
    setSelectedBrandId("")
    setSelectedCategoryId("")
    setShowCreate(true)
  }

  const openEditDialog = (product: ProductSummary) => {
    setImages(
      product.images.map((img) => ({
        previewUrl: resolveBackendImageUrl(img.url),
        isPrimary: img.isPrimary,
        isExisting: true,
        storedUrl: img.url,
      }))
    )
    setSelectedBrandId(product.brand.id)
    setSelectedCategoryId(product.category.id)
    setEditProduct(product)
  }

  const closeDialog = () => {
    setShowCreate(false)
    setEditProduct(null)
    setImages([])
    setSelectedBrandId("")
    setSelectedCategoryId("")
  }

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const token = getToken()
    if (!token) return
    if (!selectedBrandId) {
      toast.error("Vui lòng chọn thương hiệu")
      return
    }
    if (!selectedCategoryId) {
      toast.error("Vui lòng chọn danh mục")
      return
    }
    const form = e.currentTarget
    const data = new FormData(form)
    const payload = new FormData()
    payload.append("name", String(data.get("name") ?? ""))
    payload.append("brandId", selectedBrandId)
    payload.append("categoryId", selectedCategoryId)
    payload.append("price", String(Number(data.get("price"))))
    payload.append("stock", String(Number(data.get("stock")) || 0))
    const description = String(data.get("description") ?? "").trim()
    if (description) payload.append("description", description)

    const existingImageUrls = images
      .filter((image) => image.isExisting && image.storedUrl)
      .map((image) => image.storedUrl as string)
    payload.append("existingImageUrls", JSON.stringify(existingImageUrls))

    const primaryExistingImage = images.find(
      (image) => image.isExisting && image.isPrimary && image.storedUrl
    )
    const primaryUploadedIndex = images
      .filter((image) => !image.isExisting && image.file)
      .findIndex((image) => image.isPrimary)
    if (primaryExistingImage?.storedUrl) {
      payload.append("primaryImageUrl", primaryExistingImage.storedUrl)
    } else if (primaryUploadedIndex >= 0) {
      payload.append("primaryImageUploadIndex", String(primaryUploadedIndex))
    }

    for (const image of images) {
      if (!image.isExisting && image.file) {
        payload.append("images", image.file)
      }
    }
    setSaving(true)
    try {
      if (editProduct) {
        const updated = await productsApi.update(token, editProduct.id, payload)
        setProducts((prev) =>
          prev.map((p) => (p.id === editProduct.id ? updated : p))
        )
        closeDialog()
        toast.success("Đã cập nhật sản phẩm")
      } else {
        await productsApi.create(token, payload)
        setPage(1)
        fetchProducts()
        closeDialog()
        toast.success("Đã thêm sản phẩm")
      }
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Thao tác thất bại")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    const token = getToken()
    if (!token || !deleteId) return
    try {
      await productsApi.remove(token, deleteId)
      setProducts((prev) => prev.filter((p) => p.id !== deleteId))
      setTotal((t) => t - 1)
      toast.success("Đã xóa sản phẩm")
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Không thể xóa")
    } finally {
      setDeleteId(null)
    }
  }

  const totalPages = Math.ceil(total / LIMIT)
  const currentProduct = editProduct

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Quản lý sản phẩm</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {total} sản phẩm
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 size-4" />
            Thêm sản phẩm
          </Button>
        </div>

        <Separator />

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Tìm sản phẩm..."
              className="pl-9"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="show-inactive"
              checked={showInactive}
              onCheckedChange={(v) => {
                setShowInactive(v)
                setPage(1)
              }}
            />
            <Label htmlFor="show-inactive" className="cursor-pointer text-sm">
              Xem sản phẩm ẩn
            </Label>
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Danh mục</TableHead>
                  <TableHead className="text-right">Giá</TableHead>
                  <TableHead className="text-center">Tồn kho</TableHead>
                  <TableHead className="text-center">Hiển thị</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={6}>
                          <Skeleton className="h-8 w-full" />
                        </TableCell>
                      </TableRow>
                    ))
                  : products.map((product) => {
                      const primaryImage =
                        product.images.find((img) => img.isPrimary) ??
                        product.images[0]
                      return (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/60">
                                <img
                                  src={resolveBackendImageUrl(primaryImage.url)}
                                  alt={product.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div>
                                <p className="line-clamp-1 text-sm font-medium">
                                  {product.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {product.brand.name}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {product.category.name}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-sm font-medium">
                            {formatPrice(product.price)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant={
                                product.stock < 10 ? "destructive" : "secondary"
                              }
                              className="text-xs"
                            >
                              {product.stock}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <Switch
                              checked={product.isActive}
                              onCheckedChange={() => toggleActive(product)}
                              className="data-[state=checked]:bg-green-500"
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                onClick={() => openEditDialog(product)}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 text-destructive hover:text-destructive"
                                onClick={() => setDeleteId(product.id)}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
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
              {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => (
                <PaginationItem key={i + 1}>
                  <PaginationLink
                    href="#"
                    isActive={page === i + 1}
                    onClick={(e) => {
                      e.preventDefault()
                      setPage(i + 1)
                    }}
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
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

      {/* Create/Edit dialog */}
      <Dialog
        open={showCreate || !!editProduct}
        onOpenChange={(o) => {
          if (!o) closeDialog()
        }}
      >
        <DialogContent
          className="max-h-[90vh] max-w-2xl overflow-y-auto"
          onInteractOutside={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>
              {currentProduct ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}
            </DialogTitle>
            <DialogDescription>
              Điền thông tin sản phẩm bên dưới
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="prod-name">Tên sản phẩm</Label>
              <Input
                id="prod-name"
                name="name"
                defaultValue={currentProduct?.name}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Thương hiệu</Label>
                <Select
                  value={selectedBrandId}
                  onValueChange={setSelectedBrandId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn thương hiệu" />
                  </SelectTrigger>
                  <SelectContent>
                    {brandList.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Danh mục</Label>
                <Select
                  value={selectedCategoryId}
                  onValueChange={setSelectedCategoryId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryList.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prod-price">Giá (VNĐ)</Label>
                <Input
                  id="prod-price"
                  name="price"
                  type="number"
                  defaultValue={
                    currentProduct ? Number(currentProduct.price) : ""
                  }
                  required
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prod-stock">Tồn kho</Label>
                <Input
                  id="prod-stock"
                  name="stock"
                  type="number"
                  defaultValue={currentProduct?.stock}
                  required
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="prod-desc">Mô tả sản phẩm</Label>
              <Textarea
                id="prod-desc"
                name="description"
                defaultValue={currentProduct?.description ?? ""}
                rows={3}
                placeholder="Mô tả chi tiết sản phẩm..."
              />
            </div>

            {/* Image Manager */}
            <Separator />
            <ImageManager images={images} onChange={setImages} />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Hủy
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Đang lưu..."
                  : currentProduct
                    ? "Lưu thay đổi"
                    : "Thêm mới"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa sản phẩm?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
