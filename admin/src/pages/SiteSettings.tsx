import { useState, useEffect, useRef } from "react"
import { settingsApi, uploadApi } from "@/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Globe, ImageIcon, Save, Upload, Type } from "lucide-react"
import { toast } from "sonner"

const defaultSettings: Record<string, string> = {
  siteName: "",
  siteLogo: "",
  footerText: "",
  heroTitle: "",
  heroSubtitle: "",
}

export default function SiteSettings() {
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const logoRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const data = await settingsApi.getAll()
      setSettings({
        siteName: data.siteName || "",
        siteLogo: data.siteLogo || "",
        footerText: data.footerText || "",
        heroTitle: data.heroTitle || "",
        heroSubtitle: data.heroSubtitle || "",
      })
    } catch {
      toast.error("加载设置失败")
    } finally {
      setLoading(false)
    }
  }

  const update = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleImageUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("图片大小不能超过 5MB")
      return
    }
    try {
      const data = await uploadApi.uploadImage(file)
      update("siteLogo", data.url)
      toast.success("图片上传成功")
    } catch {
      toast.error("图片上传失败")
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      await settingsApi.batchUpdate(settings)
      toast.success("设置保存成功")
    } catch {
      toast.error("保存失败")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-8 w-32" />
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">站点设置</h1>
          <p className="text-muted-foreground">自定义网站名称和 Logo</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "保存中..." : "保存设置"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">站点信息</CardTitle>
          </div>
          <CardDescription>网站名称和 Logo，显示在导航栏</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="siteName">站点名称</Label>
              <Input
                id="siteName"
                value={settings.siteName}
                onChange={e => update("siteName", e.target.value)}
                placeholder="我的博客"
              />
            </div>
            <div className="space-y-2">
              <Label>站点 Logo</Label>
              <div className="flex items-center gap-3">
                <input
                  ref={logoRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0]
                    if (file) handleImageUpload(file)
                    e.target.value = ""
                  }}
                />
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border bg-muted/50 overflow-hidden shrink-0">
                  {settings.siteLogo ? (
                    <img src={settings.siteLogo} alt="Logo" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <Input
                    value={settings.siteLogo}
                    onChange={e => update("siteLogo", e.target.value)}
                    placeholder="图片 URL（或点击右侧上传）"
                    className="text-sm"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => logoRef.current?.click()}
                  title="上传图片"
                >
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 首页 Hero */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Type className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">首页横幅</CardTitle>
          </div>
          <CardDescription>首页顶部大标题和描述文字，留空则使用站点名称和默认描述</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="heroTitle">标题</Label>
            <Input
              id="heroTitle"
              value={settings.heroTitle}
              onChange={e => update("heroTitle", e.target.value)}
              placeholder="留空则使用站点名称"
            />
            <p className="text-xs text-muted-foreground">最多 100 个字符</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="heroSubtitle">描述</Label>
            <Textarea
              id="heroSubtitle"
              value={settings.heroSubtitle}
              onChange={e => update("heroSubtitle", e.target.value)}
              placeholder="留空则显示默认描述"
              rows={3}
            />
            <p className="text-xs text-muted-foreground">最多 500 个字符</p>
          </div>
        </CardContent>
      </Card>

      {/* 页脚文案 */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Type className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">页脚文案</CardTitle>
          </div>
          <CardDescription>自定义页脚显示的文字，留空则显示默认版权信息</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-w-lg">
            <Input
              value={settings.footerText}
              onChange={e => update("footerText", e.target.value)}
              placeholder={`© ${new Date().getFullYear()} 我的博客`}
            />
            <p className="text-xs text-muted-foreground">留空默认显示：© 年份 站点名称</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
