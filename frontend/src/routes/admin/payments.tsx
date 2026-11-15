import { useEffect, useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { paymentsApi } from "@/lib/api"
import { getToken } from "@/lib/auth-store"
import { toast } from "sonner"
import type {
  PaymentSummary,
  PaymentMethod,
  PaymentStatus,
} from "@/lib/backend-types"

export const Route = createFileRoute("/admin/payments")({
  component: AdminPaymentsPage,
})

const paymentStatusConfig: Record<
  PaymentStatus,
  {
    label: string
    variant: "default" | "secondary" | "destructive" | "outline"
  }
> = {
  PENDING: { label: "Chờ thanh toán", variant: "outline" },
  SUCCESS: { label: "Thành công", variant: "secondary" },
  FAILED: { label: "Thất bại", variant: "destructive" },
}

const methodConfig: Record<PaymentMethod, { label: string }> = {
  COD: { label: "COD" },
  VNPAY: { label: "VNPay" },
  MOMO: { label: "MoMo" },
}

function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [methodFilter, setMethodFilter] = useState<string>("all")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchPayments = async () => {
    setLoading(true)
    try {
      const token = getToken()
      if (!token) return

      const query: any = { page, limit: 10 }
      if (statusFilter !== "all") {
        query.status = statusFilter
      }

      const res = await paymentsApi.findAll(token, query)
      setPayments(res.payments)
      setTotalPages(Math.ceil(res.total / res.limit))
    } catch (error) {
      console.error("Failed to fetch payments:", error)
      toast.error("Không thể tải danh sách thanh toán")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPayments()
  }, [statusFilter, page])

  // Filter theo method ở frontend vì API không hỗ trợ
  const filtered = payments.filter((p) => {
    const methodMatch = methodFilter === "all" || p.method === methodFilter
    return methodMatch
  })

  const totalSuccess = payments.filter((p) => p.status === "SUCCESS").length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Lịch sử thanh toán</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {totalSuccess} giao dịch thành công
        </p>
      </div>

      <Separator />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted-foreground">Trạng thái:</p>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="PENDING">Chờ thanh toán</SelectItem>
              <SelectItem value="SUCCESS">Thành công</SelectItem>
              <SelectItem value="FAILED">Thất bại</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted-foreground">Phương thức:</p>
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="COD">COD</SelectItem>
              <SelectItem value="VNPAY">VNPay</SelectItem>
              <SelectItem value="MOMO">MoMo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <span className="ml-auto text-xs text-muted-foreground">
          Hiển thị {filtered.length}/{payments.length} giao dịch
        </span>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã GD</TableHead>
                <TableHead>Đơn hàng</TableHead>
                <TableHead>Khách hàng</TableHead>
                <TableHead>Phương thức</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Số tiền</TableHead>
                <TableHead>Mã giao dịch</TableHead>
                <TableHead>Ngày</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-4 text-center">
                    Đang tải...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-4 text-center">
                    Không có giao dịch nào
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((payment) => {
                  const status = paymentStatusConfig[payment.status]
                  const method = methodConfig[payment.method]
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {payment.id}
                      </TableCell>
                      <TableCell>
                        {payment.order ? (
                          <Button
                            asChild
                            variant="link"
                            className="h-auto p-0 font-mono text-xs"
                          >
                            <Link
                              to="/admin/orders/$id"
                              params={{ id: payment.order.id }}
                            >
                              {payment.order.id}
                            </Link>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {payment.order?.user.name ?? "N/A"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {method.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant} className="text-xs">
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm font-semibold">
                        {payment.order?.totalAmount ?? "—"}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {payment.transactionCode ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(payment.createdAt).toLocaleDateString(
                          "vi-VN"
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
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
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <PaginationItem key={p}>
                <PaginationLink
                  href="#"
                  isActive={p === page}
                  onClick={(e) => {
                    e.preventDefault()
                    setPage(p)
                  }}
                >
                  {p}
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
  )
}
