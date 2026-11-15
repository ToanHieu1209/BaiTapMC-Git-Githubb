import { Link, useRouterState } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  LayoutDashboard,
  Package,
  Tag,
  FolderTree,
  ShoppingCart,
  Users,
  CreditCard,
  ChevronLeft,
  Cpu,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { AdminHeader } from "./admin-header"
import { AdminFooter } from "./admin-footer"

type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  exact?: boolean
}

// Export navItems để admin-header có thể dùng cho breadcrumb
export const navItems: NavItem[] = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Sản phẩm", to: "/admin/products", icon: Package },
  { label: "Thương hiệu", to: "/admin/brands", icon: Tag },
  { label: "Danh mục", to: "/admin/categories", icon: FolderTree },
  { label: "Đơn hàng", to: "/admin/orders", icon: ShoppingCart },
  { label: "Khách hàng", to: "/admin/customers", icon: Users },
  { label: "Thanh toán", to: "/admin/payments", icon: CreditCard },
] as const

export function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouterState()
  const currentPath = router.location.pathname

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Header - Cố định trên cùng */}
      <AdminHeader />

      {/* Main area: Sidebar + Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Cố định bên trái */}
        <aside className="hidden w-60 shrink-0 border-r bg-muted/30 md:flex md:flex-col">
          <div className="flex h-full flex-col">
            {/* Navigation - Cuộn nếu quá dài */}
            <ScrollArea className="flex-1">
              <div className="space-y-4 p-4">
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const isActive = item.exact
                      ? currentPath === item.to
                      : currentPath === item.to ||
                        currentPath.startsWith(item.to + "/")
                    return (
                      <Button
                        key={item.to}
                        asChild
                        variant={isActive ? "secondary" : "ghost"}
                        className="w-full justify-start"
                        size="sm"
                      >
                        <Link to={item.to}>
                          <item.icon className="mr-2 size-4" />
                          {item.label}
                        </Link>
                      </Button>
                    )
                  })}
                </nav>

                <Separator />

                <Button
                  asChild
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground"
                  size="sm"
                >
                  <Link to="/">
                    <ChevronLeft className="mr-2 size-4" />
                    Về trang khách
                  </Link>
                </Button>
              </div>
            </ScrollArea>
          </div>
        </aside>

        {/* Content Area - Chỉ phần này cuộn */}
        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="p-6">{children}</div>
        </main>
      </div>

      {/* Footer - Cố định dưới cùng */}
      <AdminFooter />
    </div>
  )
}
