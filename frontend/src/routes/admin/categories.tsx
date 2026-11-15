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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { categoriesApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { toast } from "sonner"
import type { CategorySummary } from "@/lib/backend-types"

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategoriesPage,
})

function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategorySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [editCat, setEditCat] = useState<CategorySummary | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [saving, setSaving] = useState(false)

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const res = await categoriesApi.findAll(true)
      // Handle cả 2 trường hợp: mảng trực tiếp hoặc object có field categories
      const nextCategories = Array.isArray(res)
        ? res
        : Array.isArray(res.categories)
          ? res.categories
          : []
      setCategories(nextCategories)
    } catch (err) {
      console.error("Failed to fetch categories:", err)
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Không thể tải danh sách danh mục"
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  // Lọc danh mục theo ô tìm kiếm ở frontend
  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.description ?? "").toLowerCase().includes(search.toLowerCase())
  )

  const parentCategories = categories.filter((c) => !c.parentId)

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const token = getToken()
    if (!token) return
    const form = e.currentTarget
    const data = new FormData(form)
    const parentIdRaw = data.get("parentId") as string
    const payload = {
      name: data.get("name") as string,
      description: (data.get("description") as string) || undefined,
      parentId: parentIdRaw && parentIdRaw !== "none" ? parentIdRaw : null,
    }
    setSaving(true)
    try {
      if (editCat) {
        const updated = await categoriesApi.update(token, editCat.id, payload)
        setCategories((prev) =>
          prev.map((c) => (c.id === editCat.id ? updated : c))
        )
        setEditCat(null)
        toast.success("Đã cập nhật danh mục")
      } else {
        const created = await categoriesApi.create(token, payload)
        setCategories((prev) => [...prev, created])
        setShowCreate(false)
        toast.success("Đã thêm danh mục")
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
      await categoriesApi.remove(token, deleteId)
      setCategories((prev) => prev.filter((c) => c.id !== deleteId))
      toast.success("Đã xóa danh mục")
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Không thể xóa")
    } finally {
      setDeleteId(null)
    }
  }

  const currentCat = editCat

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Quản lý danh mục</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {categories.length} danh mục
            </p>
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="mr-2 size-4" />
            Thêm danh mục
          </Button>
        </div>

        <Separator />

        {/* Ô tìm kiếm */}
        <div className="relative max-w-sm">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm theo tên hoặc mô tả..."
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
                  <TableHead>Tên danh mục</TableHead>
                  <TableHead>Danh mục cha</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={4}>
                        <Skeleton className="h-6 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-4 text-center">
                      {search
                        ? "Không tìm thấy danh mục phù hợp"
                        : "Chưa có danh mục nào"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((cat) => {
                    const parentName = cat.parentId
                      ? categories.find((c) => c.id === cat.parentId)?.name
                      : undefined
                    return (
                      <TableRow key={cat.id}>
                        <TableCell className="text-sm font-medium">
                          {cat.name}
                        </TableCell>
                        <TableCell>
                          {cat.parentId ? (
                            <Badge variant="secondary" className="text-xs">
                              {parentName ?? cat.parentId}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              Danh mục gốc
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                          {cat.description ?? "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              onClick={() => setEditCat(cat)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-destructive hover:text-destructive"
                              onClick={() => setDeleteId(cat.id)}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit dialog */}
      <Dialog
        open={showCreate || !!editCat}
        onOpenChange={(o) => {
          if (!o) {
            setShowCreate(false)
            setEditCat(null)
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {currentCat ? "Sửa danh mục" : "Thêm danh mục mới"}
            </DialogTitle>
            <DialogDescription>
              Điền thông tin danh mục bên dưới
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Tên danh mục</Label>
              <Input
                id="cat-name"
                name="name"
                defaultValue={currentCat?.name}
                required
                placeholder="VD: Laptop, Điện thoại..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-parent">Danh mục cha (nếu có)</Label>
              <Select
                name="parentId"
                defaultValue={currentCat?.parentId ?? "none"}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn danh mục cha..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    — Không có (Danh mục gốc) —
                  </SelectItem>
                  {parentCategories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc">Mô tả</Label>
              <Textarea
                id="cat-desc"
                name="description"
                defaultValue={currentCat?.description ?? ""}
                rows={2}
                placeholder="Mô tả ngắn..."
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowCreate(false)
                  setEditCat(null)
                }}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Đang lưu..."
                  : currentCat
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
            <AlertDialogTitle>Xóa danh mục?</AlertDialogTitle>
            <AlertDialogDescription>
              Danh mục con và sản phẩm liên quan có thể bị ảnh hưởng.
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
