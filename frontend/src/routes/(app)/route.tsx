import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
} from "@tanstack/react-router"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import {
  ShoppingCart,
  Menu,
  Cpu,
  User,
  Package,
  LogIn,
  Settings,
  LogOut,
} from "lucide-react"
import { useAuth } from "@/lib/use-auth"
import { clearSession } from "@/lib/auth-store"
import { resolveBackendImageUrl } from "@/lib/utils"

export const Route = createFileRoute("/(app)")({
  component: AppLayout,
})

const navLinks = [
  { label: "Trang chủ", to: "/" },
  { label: "Sản phẩm", to: "/products" },
] as const

function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}

function Header() {
  const { user, isLoggedIn } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    navigate({ to: "/" })
  }

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U"

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Cpu className="size-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">Trường Shop</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <Button
              key={item.to}
              asChild
              variant="ghost"
              size="sm"
              className="text-sm"
            >
              <Link to={item.to}>{item.label}</Link>
            </Button>
          ))}
        </nav>

        {/* Right side actions */}
        <div className="flex items-center gap-1.5">
          {/* Cart button */}
          <Button asChild variant="ghost" size="icon">
            <Link to="/cart" aria-label="Giỏ hàng">
              <ShoppingCart className="size-5" />
            </Link>
          </Button>

          {/* User dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="size-8">
                  {user?.avatar && (
                    <AvatarImage
                      src={resolveBackendImageUrl(user.avatar)}
                      alt={user.name}
                    />
                  )}
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-52">
              {isLoggedIn ? (
                <>
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      to="/account/profile"
                      className="flex items-center gap-2"
                    >
                      <User className="size-4" />
                      Tài khoản của tôi
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link
                      to="/account/orders"
                      className="flex items-center gap-2"
                    >
                      <Package className="size-4" />
                      Đơn hàng của tôi
                    </Link>
                  </DropdownMenuItem>

                  {user?.role.name === "admin" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/admin" className="flex items-center gap-2">
                          <Settings className="size-4" />
                          Trang quản trị
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    className="flex items-center gap-2 text-destructive focus:text-destructive"
                    onClick={handleLogout}
                  >
                    <LogOut className="size-4" />
                    Đăng xuất
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem asChild>
                    <Link to="/login" className="flex items-center gap-2">
                      <LogIn className="size-4" />
                      Đăng nhập
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/register" className="flex items-center gap-2">
                      <User className="size-4" />
                      Đăng ký
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Mobile menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="size-5" />
                <span className="sr-only">Mở menu</span>
              </Button>
            </SheetTrigger>

            <SheetContent side="left" className="flex w-72 flex-col p-0">
              {/* Header */}
              <div className="flex items-center gap-2.5 border-b px-6 py-4">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Cpu className="size-4" />
                </div>
                <span className="font-bold">Trường Shop</span>
              </div>

              {/* Navigation - scrollable */}
              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
                {navLinks.map((item) => (
                  <Button
                    key={item.to}
                    asChild
                    variant="ghost"
                    className="w-full justify-start"
                  >
                    <Link to={item.to}>{item.label}</Link>
                  </Button>
                ))}

                <Separator className="my-2" />

                <Button
                  asChild
                  variant="ghost"
                  className="w-full justify-start"
                >
                  <Link to="/cart">
                    <ShoppingCart className="mr-2 size-4" />
                    Giỏ hàng
                  </Link>
                </Button>

                {isLoggedIn && (
                  <>
                    <Separator className="my-2" />

                    <Button
                      asChild
                      variant="ghost"
                      className="w-full justify-start"
                    >
                      <Link to="/account/profile">
                        <User className="mr-2 size-4" />
                        Tài khoản của tôi
                      </Link>
                    </Button>

                    <Button
                      asChild
                      variant="ghost"
                      className="w-full justify-start"
                    >
                      <Link to="/account/orders">
                        <Package className="mr-2 size-4" />
                        Đơn hàng của tôi
                      </Link>
                    </Button>

                    {user?.role.name === "admin" && (
                      <Button
                        asChild
                        variant="ghost"
                        className="w-full justify-start"
                      >
                        <Link to="/admin">
                          <Settings className="mr-2 size-4" />
                          Trang quản trị
                        </Link>
                      </Button>
                    )}
                  </>
                )}
              </nav>

              {/* Footer actions - sticky bottom */}
              <div className="border-t px-4 py-4">
                <div className="flex flex-col gap-2">
                  {isLoggedIn ? (
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-2 size-4" />
                      Đăng xuất
                    </Button>
                  ) : (
                    <>
                      <Button asChild className="w-full">
                        <Link to="/login">Đăng nhập</Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full">
                        <Link to="/register">Tạo tài khoản</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top section - Info & Links */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand & Contact */}
          <div className="sm:col-span-2 lg:col-span-2">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Cpu className="size-3.5" />
              </div>
              <span className="font-bold">Trường Shop</span>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
              Cửa hàng công nghệ chính hãng, chất lượng cao với giá cả hợp lý
              nhất Việt Nam.
            </p>

            {/* Contact Info - Compact */}
            <div className="space-y-1 text-xs">
              <p className="flex items-start gap-2 text-muted-foreground">
                <span className="shrink-0">📍</span>
                <span>123 Nguyễn Văn A, Phường 1, Quận 5, TP. HCM</span>
              </p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <span className="shrink-0">📞</span>
                <span>1900 1234</span>
              </p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <span className="shrink-0">✉️</span>
                <span>support@truongshop.com</span>
              </p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <span className="shrink-0">🕐</span>
                <span>8:00 - 21:00 (T2 - CN)</span>
              </p>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h3 className="mb-2 text-xs font-semibold">Danh mục</h3>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>
                <Link to="/products" className="hover:text-foreground">
                  Laptop
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-foreground">
                  Điện thoại
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-foreground">
                  Tai nghe
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-foreground">
                  Phụ kiện
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold">Chính sách</h3>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>
                <a href="#" className="hover:text-foreground">
                  Đổi trả
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Bảo hành
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Mua hàng
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-foreground">
                  Hỗ trợ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold">Tài khoản</h3>
            <ul className="space-y-1 text-xs text-muted-foreground">
              <li>
                <Link to="/login" className="hover:text-foreground">
                  Đăng nhập
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-foreground">
                  Đăng ký
                </Link>
              </li>
              <li>
                <Link to="/account/orders" className="hover:text-foreground">
                  Đơn hàng
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Google Map - Compact */}
        <div className="mt-6">
          <h3 className="mb-2 text-xs font-semibold">Vị trí cửa hàng</h3>
          <div className="overflow-hidden rounded-md border bg-background">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.1234567890123!2d106.68123456789012!3d10.751234567890123!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTDCsDQ1JzA0LjQiTiAxMDbCsDQwJzUyLjQiRQ!5e0!3m2!1svi!2s!4v1234567890123!5m2!1svi!2s"
              width="100%"
              height="250"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Bản đồ vị trí Trường Shop"
              className="grayscale transition-all duration-300 hover:grayscale-0"
            />
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t pt-4 text-xs text-muted-foreground sm:flex-row">
          <p>© 2025 Trường Shop. All rights reserved.</p>
          <p>support@truongshop.com</p>
        </div>
      </div>
    </footer>
  )
}
