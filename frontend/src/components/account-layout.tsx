import { Link, useRouterState } from "@tanstack/react-router"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { User, KeyRound, ShoppingBag, LogOut } from "lucide-react"
import type { ReactNode } from "react"
import { resolveBackendImageUrl } from "@/lib/utils"
import { useAuth } from "@/lib/use-auth"

const navItems = [
  { label: "Thông tin cá nhân", to: "/account/profile", icon: User },
  { label: "Đổi mật khẩu", to: "/account/password", icon: KeyRound },
  { label: "Đơn hàng của tôi", to: "/account/orders", icon: ShoppingBag },
] as const

export function AccountLayout({ children }: { children: ReactNode }) {
  const { user, isLoggedIn } = useAuth()
  const router = useRouterState()
  const currentPath = router.location.pathname

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="hidden w-56 shrink-0 md:block">
          <div className="sticky top-24 space-y-4">
            {/* User info */}
            <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
              <Avatar className="size-10">
                <AvatarImage
                  src={resolveBackendImageUrl(user?.avatar)}
                  alt={user?.name}
                />
                <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                  NV
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </div>

            <Separator />

            {/* Nav links */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive =
                  currentPath === item.to ||
                  (item.to === "/account/orders" &&
                    currentPath.startsWith("/account/orders"))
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
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-destructive"
              size="sm"
              asChild
            >
              <Link to="/login">
                <LogOut className="mr-2 size-4" />
                Đăng xuất
              </Link>
            </Button>
          </div>
        </aside>

        {/* Content */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  )
}
