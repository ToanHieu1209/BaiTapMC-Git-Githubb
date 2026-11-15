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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Search } from "lucide-react"
import { usersApi, ApiError } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { toast } from "sonner"
import type { UserSummary } from "@/lib/backend-types"

export const Route = createFileRoute("/admin/customers")({
  component: AdminCustomersPage,
})

function AdminCustomersPage() {
  const [customers, setCustomers] = useState<UserSummary[]>([])
  const [search, setSearch] = useState("")
  const [toggleId, setToggleId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      // Lấy token từ auth-store
      const token = getToken()
      if (!token) return

      const res = await usersApi.findAll(token, { search })
      setCustomers(res.users)
    } catch (error) {
      console.error("Failed to fetch customers:", error)
      toast.error("Không thể tải danh sách khách hàng")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers()
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  const customerToToggle = toggleId
    ? customers.find((c) => c.id === toggleId)
    : null

  const handleToggle = async () => {
    if (toggleId) {
      try {
        // Lấy token từ auth-store
        const token = getToken()
        if (!token) return

        await usersApi.toggleLock(token, toggleId)

        setCustomers((prev) =>
          prev.map((c) =>
            c.id === toggleId ? { ...c, isActive: !c.isActive } : c
          )
        )

        // Hiển thị thông báo thành công
        toast.success(
          customerToToggle?.isActive
            ? "Đã khóa tài khoản"
            : "Đã mở khóa tài khoản"
        )
      } catch (error) {
        console.error("Failed to toggle user lock:", error)
        // Hiển thị thông báo lỗi từ API nếu có
        toast.error(
          error instanceof ApiError ? error.message : "Thao tác thất bại"
        )
      } finally {
        setToggleId(null)
      }
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Quản lý khách hàng</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {customers.length} khách hàng đã đăng ký
          </p>
        </div>

        <Separator />

        <div className="relative max-w-sm">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm theo tên hoặc email..."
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
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Số điện thoại</TableHead>
                  <TableHead>Vai trò</TableHead>
                  <TableHead>Ngày tham gia</TableHead>
                  <TableHead className="text-center">Trạng thái</TableHead>
                  <TableHead className="text-center">Khóa/Mở</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-4 text-center">
                      Đang tải...
                    </TableCell>
                  </TableRow>
                ) : customers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-4 text-center">
                      Không có khách hàng nào
                    </TableCell>
                  </TableRow>
                ) : (
                  customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9">
                            <AvatarImage
                              src={customer.avatar}
                              alt={customer.name}
                            />
                            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                              {customer.name
                                .split(" ")
                                .map((n) => n[0])
                                .slice(-2)
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">
                              {customer.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {customer.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {customer.phone || "N/A"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {customer.role.name || "N/A"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(customer.createdAt).toLocaleDateString(
                          "vi-VN"
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            customer.isActive ? "secondary" : "destructive"
                          }
                          className="text-xs"
                        >
                          {customer.isActive ? "Hoạt động" : "Bị khóa"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`text-xs ${!customer.isActive ? "text-green-600 hover:text-green-700" : "text-destructive hover:text-destructive"}`}
                          onClick={() => setToggleId(customer.id)}
                        >
                          {customer.isActive ? "Khóa TK" : "Mở khóa"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">2</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <AlertDialog open={!!toggleId} onOpenChange={() => setToggleId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {customerToToggle?.isActive
                ? "Khóa tài khoản?"
                : "Mở khóa tài khoản?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {customerToToggle?.isActive
                ? `Khách hàng ${customerToToggle.name} sẽ không thể đăng nhập sau khi bị khóa.`
                : `Khách hàng ${customerToToggle?.name} sẽ có thể đăng nhập lại.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              className={
                customerToToggle?.isActive
                  ? "text-destructive-foreground bg-destructive hover:bg-destructive/90"
                  : ""
              }
              onClick={handleToggle}
            >
              {customerToToggle?.isActive
                ? "Xác nhận khóa"
                : "Xác nhận mở khóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
