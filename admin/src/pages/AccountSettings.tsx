import { useState, useEffect, useRef } from "react"
import { useAuth } from "@/hooks/useAuth"
import { accountApi, authorProfileApi, uploadApi } from "@/api"
import type { AuthorProfileData } from "@/api/author-profile"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { Camera, Save, Lock, User, Code, Mail, MapPin, Github } from "lucide-react"

export default function AccountSettings() {
  const { user, updateUser } = useAuth()
  const [username, setUsername] = useState("")
  const [nickname, setNickname] = useState("")
  const [avatar, setAvatar] = useState("")
  const [profile, setProfile] = useState<AuthorProfileData>({
    avatarUrl: "", authorName: "", authorTitle: "",
    bio: "", techStack: "", email: "", location: "", githubUrl: "",
  })
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [changingPwd, setChangingPwd] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const [accountRes, profileRes] = await Promise.all([
        accountApi.getProfile(),
        authorProfileApi.getProfile(),
      ])
      setUsername(accountRes.username || "")
      setNickname(accountRes.nickname || "")
      setAvatar(accountRes.avatar || "")
      setProfile({
        avatarUrl: profileRes.avatarUrl || "",
        authorName: profileRes.authorName || "",
        authorTitle: profileRes.authorTitle || "",
        bio: profileRes.bio || "",
        techStack: profileRes.techStack || "",
        email: profileRes.email || "",
        location: profileRes.location || "",
        githubUrl: profileRes.githubUrl || "",
      })
    } catch {
      toast.error("加载信息失败")
    } finally {
      setLoading(false)
    }
  }

  const update = (key: keyof AuthorProfileData, value: string) => {
    setProfile(prev => ({ ...prev, [key]: value }))
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error("图片大小不能超过 5MB")
      return
    }
    try {
      const res = await uploadApi.uploadImage(file)
      setAvatar(res.url)
      update("avatarUrl", res.url)
      toast.success("头像上传成功，请保存")
    } catch {
      toast.error("上传失败")
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      // 并行更新：账户信息（用户名/昵称/头像）+ 作者资料
      await Promise.all([
        accountApi.updateProfile({ username, nickname, avatar }),
        authorProfileApi.updateProfile({
          avatarUrl: avatar,
          authorName: profile.authorName,
          authorTitle: profile.authorTitle,
          bio: profile.bio,
          techStack: profile.techStack,
          email: profile.email,
          location: profile.location,
          githubUrl: profile.githubUrl,
        }),
      ])
      const updatedUser = { ...(user || {}), username, nickname, avatar } as typeof user
      localStorage.setItem("user", JSON.stringify(updatedUser))
      updateUser(updatedUser!)
      toast.success("个人信息已更新")
    } catch {
      toast.error("保存失败")
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error("请填写所有密码字段")
      return
    }
    if (newPassword.length < 6) {
      toast.error("新密码长度至少 6 位")
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error("两次输入的密码不一致")
      return
    }
    try {
      setChangingPwd(true)
      await accountApi.changePassword({ oldPassword, newPassword })
      toast.success("密码修改成功，即将跳转到登录页...")
      setOldPassword("")
      setNewPassword("")
      setConfirmPassword("")
      // 清除 token 并延迟跳转登录页
      setTimeout(() => {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        window.location.href = "/login"
      }, 1500)
    } catch {
      toast.error("修改失败，请检查旧密码是否正确")
    } finally {
      setChangingPwd(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 mt-2" />
        </div>
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">账号设置</h1>
          <p className="text-muted-foreground">管理你的个人信息、关于页面内容和账户安全</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-1.5" />
          {saving ? "保存中..." : "保存全部"}
        </Button>
      </div>

      {/* 基本信息：头像 + 账户信息 */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">基本信息</CardTitle>
          </div>
          <CardDescription>头像、昵称和账户信息</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <Avatar className="h-20 w-20">
                <AvatarImage src={avatar} alt={profile.authorName || nickname} />
                <AvatarFallback className="text-xl font-semibold">
                  {(profile.authorName || nickname || user?.username || "U")[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
              <Button variant="outline" size="sm" className="text-xs" onClick={() => fileRef.current?.click()}>
                <Camera className="h-3.5 w-3.5 mr-1" />
                更换头像
              </Button>
            </div>
            <div className="flex-1 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="username">用户名</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="字母、数字、下划线，3-20 位"
                />
                <p className="text-xs text-muted-foreground">修改用户名后需重新登录</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="nickname">昵称</Label>
                <Input
                  id="nickname"
                  value={nickname}
                  onChange={e => setNickname(e.target.value)}
                  placeholder="输入你的昵称"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="authorName">作者名称</Label>
                <Input
                  id="authorName"
                  value={profile.authorName}
                  onChange={e => update("authorName", e.target.value)}
                  placeholder="关于页面显示的名称"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="authorTitle">作者头衔</Label>
                <Input
                  id="authorTitle"
                  value={profile.authorTitle}
                  onChange={e => update("authorTitle", e.target.value)}
                  placeholder="全栈开发者 / 写作者"
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">个人简介</Label>
            <Textarea
              id="bio"
              value={profile.bio}
              onChange={e => update("bio", e.target.value)}
              placeholder="写点关于你的介绍..."
              rows={4}
            />
            <p className="text-xs text-muted-foreground">显示在关于页面，换行会自动分段</p>
          </div>
        </CardContent>
      </Card>

      {/* 技术栈 & 联系方式 */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Code className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">技术栈</CardTitle>
            </div>
            <CardDescription>用英文逗号分隔</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={profile.techStack}
              onChange={e => update("techStack", e.target.value)}
              placeholder="TypeScript, React, Vue, Node.js"
              rows={4}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">联系方式</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-muted-foreground" />邮箱
              </Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                onChange={e => update("email", e.target.value)}
                placeholder="hello@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location" className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />所在地
              </Label>
              <Input
                id="location"
                value={profile.location}
                onChange={e => update("location", e.target.value)}
                placeholder="中国"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="githubUrl" className="flex items-center gap-1.5">
                <Github className="h-3.5 w-3.5 text-muted-foreground" />GitHub
              </Label>
              <Input
                id="githubUrl"
                value={profile.githubUrl}
                onChange={e => update("githubUrl", e.target.value)}
                placeholder="https://github.com/yourname"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 修改密码 */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">修改密码</CardTitle>
          </div>
          <CardDescription>修改后需要重新登录</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 max-w-md">
          <div className="space-y-2">
            <Label htmlFor="oldPassword">当前密码</Label>
            <Input
              id="oldPassword"
              type="password"
              value={oldPassword}
              onChange={e => setOldPassword(e.target.value)}
              placeholder="输入当前密码"
            />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="newPassword">新密码</Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="至少 6 位"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">确认新密码</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="再次输入新密码"
            />
          </div>
          <Button onClick={handleChangePassword} disabled={changingPwd}>
            <Lock className="h-4 w-4 mr-1.5" />
            {changingPwd ? "修改中..." : "修改密码"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
