import { Link, useRouterState } from "@tanstack/react-router"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Bell, LogOut, User as UserIcon, HelpCircle, Cpu } from "lucide-react"
import { getUser, logout } from "@/lib/auth-store"
import { navItems } from "./admin-layout"
import { resolveBackendImageUrl } from "@/lib/utils"

export function AdminHeader() {
  const router = useRouterState()
  const currentPath = router.location.pathname
  const user = getUser()

  // Tìm breadcrumb dựa vào current path
  const currentPage = navItems.find(
    (item) =>
      currentPath === item.to ||
      (item.to !== "/admin" && currentPath.startsWith(item.to + "/"))
  )

  const handleLogout = () => {
    logout("Đã đăng xuất thành công")
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(-2)
      .join("")
      .toUpperCase()
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/60 md:px-6">
      {/* Left: Logo + Breadcrumb */}
      <div className="flex items-center gap-4">
        {/* Mobile logo */}
        <Link to="/admin" className="flex items-center gap-2 md:hidden">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Cpu className="size-4" />
          </div>
          <span className="text-sm font-semibold">Admin</span>
        </Link>

        {/* Breadcrumb */}
        <nav className="hidden items-center gap-2 text-sm md:flex">
          <div className="flex items-center gap-2 py-3">
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Cpu className="size-4" />
            </div>
            <span className="text-sm font-semibold">Admin Panel</span>
          </div>
          {currentPage && currentPage.to !== "/admin" && (
            <>
              <span className="text-muted-foreground">/</span>
              <span className="font-medium text-foreground">
                {currentPage.label}
              </span>
            </>
          )}
        </nav>
      </div>

      {/* Right: Actions + User Menu */}
      <div className="flex items-center gap-2">
        {/* Notification Bell */}
        <Button
          variant="ghost"
          size="icon"
          className="relative size-9"
          aria-label="Thông báo"
        >
          <Bell className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive" />
        </Button>

        {/* Help */}
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label="Trợ giúp"
        >
          <HelpCircle className="size-4" />
        </Button>

        <div className="mx-2 h-6 w-px bg-border" />

        {/* User Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex h-auto items-center gap-2 px-2 py-1.5"
            >
              <Avatar className="size-8">
                <AvatarImage
                  src={resolveBackendImageUrl(user?.avatar)}
                  alt={user?.name}
                />
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {user?.name ? getInitials(user.name) : "AD"}
                </AvatarFallback>
              </Avatar>
              <div className="hidden flex-col items-start text-left md:flex">
                <span className="text-sm leading-tight font-medium">
                  {user?.name ?? "Administrator"}
                </span>
                <span className="text-xs leading-tight text-muted-foreground">
                  {user?.role.name ?? "Admin"}
                </span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link
                to="/account/profile"
                className="flex cursor-pointer items-center"
              >
                <UserIcon className="mr-2 size-4" />
                Thông tin cá nhân
              </Link>
            </DropdownMenuItem>
            {/* <DropdownMenuItem asChild>
              <Link
                to="/account/settings"
                className="flex cursor-pointer items-center"
              >
                <Settings className="mr-2 size-4" />
                Cài đặt
              </Link>
            </DropdownMenuItem> */}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer text-destructive focus:text-destructive"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 size-4" />
              Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
