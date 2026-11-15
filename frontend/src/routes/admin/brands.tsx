import { useEffect, useRef, useState } from "react"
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
import { Textarea } from "@/components/ui/textarea"
import { Plus, Pencil, Trash2, Search, ImageIcon, X } from "lucide-react"
import { brandsApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { resolveBackendImageUrl } from "@/lib/utils"
import { toast } from "sonner"
import type { BrandSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/admin/brands")({
  component: AdminBrandsPage,
})

function AdminBrandsPage() {
  const [brands, setBrands] = useState<BrandSummary[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [editBrand, setEditBrand] = useState<BrandSummary | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [saving, setSaving] = useState(false)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string>("")
  const logoInputRef = useRef<HTMLInputElement>(null)

  const fetchBrands = () => {
    setLoading(true)
    brandsApi
      .findAll({ search: search || undefined, limit: 50 })
      .then((res) => {
        setBrands(res.brands)
        setTotal(res.total)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const t = setTimeout(fetchBrands, search ? 400 : 0)
    return () => clearTimeout(t)
  }, [search])

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const token = getToken()
    if (!token) return
    const form = e.currentTarget
    const data = new FormData(form)
    const payload = new FormData()
    payload.append("name", data.get("name") as string)
    const description = (data.get("description") as string).trim()
    if (description) payload.append("description", description)
    if (logoFile) payload.append("logo", logoFile)
    setSaving(true)
    try {
      if (editBrand) {
        const updated = await brandsApi.update(token, editBrand.id, payload)
        setBrands((prev) =>
          prev.map((b) => (b.id === editBrand.id ? updated : b))
        )
        closeDialog()
        toast.success("Đã cập nhật thương hiệu")
      } else {
        const created = await brandsApi.create(token, payload)
        setBrands((prev) => [created, ...prev])
        setTotal((t) => t + 1)
        closeDialog()
        toast.success("Đã thêm thương hiệu")
      }
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Thao tác thất bại")
    } finally {
      setSaving(false)
    }
  }

  const closeDialog = () => {
    setShowCreate(false)
    setEditBrand(null)
    setLogoFile(null)
    setLogoPreview("")
    if (logoInputRef.current) logoInputRef.current.value = ""
  }

  const openEditDialog = (brand: BrandSummary) => {
    setLogoFile(null)
    setLogoPreview(resolveBackendImageUrl(brand.logoUrl))
    setEditBrand(brand)
  }

  const openCreateDialog = () => {
    setLogoFile(null)
    setLogoPreview("")
    setShowCreate(true)
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  const handleDelete = async () => {
    const token = getToken()
    if (!token || !deleteId) return
    try {
      await brandsApi.remove(token, deleteId)
      setBrands((prev) => prev.filter((b) => b.id !== deleteId))
      setTotal((t) => t - 1)
      toast.success("Đã xóa thương hiệu")
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Không thể xóa")
    } finally {
      setDeleteId(null)
    }
  }

  const currentBrand = editBrand

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Quản lý thương hiệu</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {total} thương hiệu
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 size-4" />
            Thêm thương hiệu
          </Button>
        </div>

        <Separator />

        <div className="relative max-w-sm">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm thương hiệu..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Thương hiệu</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={3}>
                          <Skeleton className="h-6 w-full" />
                        </TableCell>
                      </TableRow>
                    ))
                  : brands.map((brand) => (
                      <TableRow key={brand.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/50">
                              {brand.logoUrl ? (
                                <img
                                  src={resolveBackendImageUrl(brand.logoUrl)}
                                  alt={brand.name}
                                  className="h-full w-full object-contain p-1"
                                />
                              ) : (
                                <span className="text-sm font-bold text-muted-foreground">
                                  {brand.name[0]}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-semibold">
                              {brand.name}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                          {brand.description ?? "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              onClick={() => openEditDialog(brand)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-destructive hover:text-destructive"
                              onClick={() => setDeleteId(brand.id)}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit dialog */}
      <Dialog
        open={showCreate || !!editBrand}
        onOpenChange={(o) => {
          if (!o) closeDialog()
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {currentBrand ? "Sửa thương hiệu" : "Thêm thương hiệu mới"}
            </DialogTitle>
            <DialogDescription>
              Điền thông tin thương hiệu bên dưới
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="brand-name">Tên thương hiệu</Label>
              <Input
                id="brand-name"
                name="name"
                defaultValue={currentBrand?.name}
                required
                placeholder="VD: Apple, Samsung..."
              />
            </div>
            <div className="space-y-2">
              <Label>Logo thương hiệu</Label>
              <div className="flex items-center gap-3">
                <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/50">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="logo preview"
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <ImageIcon className="size-6 text-muted-foreground" />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <Input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                  />
                  {logoPreview && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 w-fit text-destructive hover:text-destructive"
                      onClick={() => {
                        setLogoFile(null)
                        setLogoPreview("")
                        if (logoInputRef.current)
                          logoInputRef.current.value = ""
                      }}
                    >
                      <X className="mr-1 size-3" />
                      Xóa logo
                    </Button>
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand-desc">Mô tả</Label>
              <Textarea
                id="brand-desc"
                name="description"
                defaultValue={currentBrand?.description ?? ""}
                rows={3}
                placeholder="Mô tả ngắn về thương hiệu..."
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Hủy
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Đang lưu..."
                  : currentBrand
                    ? "Lưu thay đổi"
                    : "Thêm mới"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa thương hiệu?</AlertDialogTitle>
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
