import { useEffect, useRef, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { AccountLayout } from "@/components/account-layout"
import { Camera, Save } from "lucide-react"
import { usersApi, ApiError } from "@/lib/api"
import { setSession } from "@/lib/auth-store"
import { useAuth } from "@/lib/use-auth"
import { resolveBackendImageUrl } from "@/lib/utils"
import type { UserSummary } from "@/lib/backend-types"
import { toast } from "sonner"

export const Route = createFileRoute("/(app)/account/profile")({
  component: ProfilePage,
})

function ProfilePage() {
  const { token, user: sessionUser } = useAuth()
  const [profile, setProfile] = useState<UserSummary | null>(sessionUser)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string>("")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const avatarInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!token) return

    let active = true

    const loadProfile = async () => {
      setIsLoading(true)
      try {
        const currentProfile = await usersApi.getProfile(token)
        if (active) {
          setProfile(currentProfile)
          setSession(token, currentProfile)
        }
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof ApiError
              ? err.message
              : "Không thể tải thông tin cá nhân"
          )
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [token])

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U"

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return
    const form = e.currentTarget
    const data = new FormData(form)
    setIsSaving(true)
    try {
      const payload = new FormData()
      payload.append("name", data.get("name") as string)
      const phone = (data.get("phone") as string).trim()
      const address = (data.get("address") as string).trim()
      if (phone) payload.append("phone", phone)
      if (address) payload.append("address", address)
      if (avatarFile) payload.append("avatar", avatarFile)
      await usersApi.updateProfile(token, payload)
      const updatedProfile = await usersApi.getProfile(token)
      setProfile(updatedProfile)
      setSession(token, updatedProfile)
      setAvatarFile(null)
      setAvatarPreview("")
      toast.success("Cập nhật thông tin thành công")
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Cập nhật thất bại")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <AccountLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Thông tin cá nhân</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cập nhật thông tin hồ sơ của bạn
          </p>
        </div>

        <Separator />

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ảnh đại diện</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar className="size-20">
                    {(avatarPreview || profile?.avatar) && (
                      <AvatarImage
                        src={
                          avatarPreview ||
                          resolveBackendImageUrl(profile?.avatar)
                        }
                        alt={profile?.name}
                      />
                    )}
                    <AvatarFallback className="bg-primary/10 text-xl font-semibold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      setAvatarFile(file)
                      setAvatarPreview(URL.createObjectURL(file))
                    }}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="absolute -right-1 -bottom-1 size-7 rounded-full"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    <Camera className="size-3.5" />
                  </Button>
                </div>
                <div>
                  <p className="text-sm font-medium">{profile?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {profile?.role.name ?? "Khách hàng"}
                  </p>
                  {avatarFile && (
                    <p className="mt-1 text-xs text-primary">
                      Đã chọn: {avatarFile.name}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Thông tin cơ bản</CardTitle>
              <CardDescription>Tên và thông tin liên hệ</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Họ và tên</Label>
                  <Input
                    id="name"
                    name="name"
                    defaultValue={profile?.name ?? ""}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    defaultValue={profile?.email ?? ""}
                    disabled
                  />
                  <p className="text-xs text-muted-foreground">
                    Email không thể thay đổi
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Số điện thoại</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="0912 345 678"
                  defaultValue={profile?.phone ?? ""}
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Địa chỉ</Label>
                <Textarea
                  id="address"
                  name="address"
                  placeholder="Địa chỉ giao hàng mặc định"
                  defaultValue={profile?.address ?? ""}
                  rows={2}
                  disabled={isLoading}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={isSaving || isLoading}>
              <Save className="mr-2 size-4" />
              {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </div>
        </form>
      </div>
    </AccountLayout>
  )
}
