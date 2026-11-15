import { useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Cpu, Eye, EyeOff, AlertCircle, CheckCircle2 } from "lucide-react"
import { authApi, ApiError } from "@/lib/api"

export const Route = createFileRoute("/(auth)/reset-password")({
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const password = data.get("password") as string
    const confirm = data.get("confirm") as string
    const token = data.get("token") as string

    if (!token) {
      setError("Vui lòng nhập token khôi phục.")
      return
    }
    if (password !== confirm) {
      setError("Mật khẩu xác nhận không khớp.")
      return
    }

    setError("")
    setIsLoading(true)
    try {
      await authApi.resetPassword({ token, password })
      setSuccess(true)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Đặt lại mật khẩu thất bại. Vui lòng thử lại."
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Cpu className="size-6" />
          </div>
          <h1 className="text-2xl font-bold">Trường Shop</h1>
          <p className="mt-1 text-sm text-muted-foreground">Đặt lại mật khẩu</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Đặt lại mật khẩu</CardTitle>
            <CardDescription>
              Nhập token từ email và mật khẩu mới của bạn.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="space-y-4 text-center">
                <div className="flex justify-center">
                  <CheckCircle2 className="size-12 text-green-500" />
                </div>
                <h3 className="font-semibold">Đặt lại mật khẩu thành công!</h3>
                <p className="text-sm text-muted-foreground">
                  Mật khẩu của bạn đã được thay đổi. Vui lòng đăng nhập lại.
                </p>
                <Button asChild className="w-full">
                  <Link to="/login">Đăng nhập ngay</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="token">Token khôi phục</Label>
                  <Input
                    id="token"
                    name="token"
                    placeholder="Nhập token từ email..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Mật khẩu mới</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Ít nhất 8 ký tự"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-0 right-0 h-full px-3 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm">Xác nhận mật khẩu mới</Label>
                  <div className="relative">
                    <Input
                      id="confirm"
                      name="confirm"
                      type={showConfirm ? "text" : "password"}
                      placeholder="Nhập lại mật khẩu mới"
                      required
                      autoComplete="new-password"
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-0 right-0 h-full px-3 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowConfirm(!showConfirm)}
                    >
                      {showConfirm ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Đang cập nhật..." : "Xác nhận đặt lại"}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  <Link
                    to="/forgot-password"
                    className="text-primary hover:underline"
                  >
                    Gửi lại email khôi phục
                  </Link>
                  {" · "}
                  <Link to="/login" className="text-primary hover:underline">
                    Đăng nhập
                  </Link>
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
