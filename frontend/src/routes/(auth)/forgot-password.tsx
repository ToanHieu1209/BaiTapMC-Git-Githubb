import { useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Cpu, CheckCircle2, AlertCircle } from "lucide-react"
import { authApi, ApiError } from "@/lib/api"

export const Route = createFileRoute("/(auth)/forgot-password")({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    try {
      await authApi.forgotPassword({ email })
      setSent(true)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Không thể gửi email. Vui lòng thử lại."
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
          <p className="mt-1 text-sm text-muted-foreground">
            Khôi phục mật khẩu
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quên mật khẩu</CardTitle>
            <CardDescription>
              Nhập email của bạn và chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sent ? (
              <div className="space-y-4">
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle2 className="size-4 text-green-600" />
                  <AlertTitle className="text-green-800">
                    Email đã được gửi!
                  </AlertTitle>
                  <AlertDescription className="text-green-700">
                    Chúng tôi đã gửi hướng dẫn đặt lại mật khẩu tới{" "}
                    <strong>{email}</strong>. Vui lòng kiểm tra hộp thư.
                  </AlertDescription>
                </Alert>

                <Button asChild className="w-full">
                  <Link to="/reset-password">Đặt lại mật khẩu với token</Link>
                </Button>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => setSent(false)}
                >
                  Gửi lại email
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
                  <Label htmlFor="email">Địa chỉ email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Đang gửi..." : "Gửi email khôi phục"}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  <Link
                    to="/login"
                    className="font-medium text-primary hover:underline"
                  >
                    ← Quay lại đăng nhập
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
