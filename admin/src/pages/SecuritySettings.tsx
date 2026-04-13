import { useState, useEffect } from "react"
import { settingsApi } from "@/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Shield, Save, AlertTriangle } from "lucide-react"
import { toast } from "sonner"

interface SecuritySettings {
  loginMaxAttempts: number
  loginLockMinutes: number
}

const defaults: SecuritySettings = {
  loginMaxAttempts: 5,
  loginLockMinutes: 15,
}

export default function SecuritySettings() {
  const [settings, setSettings] = useState<SecuritySettings>(defaults)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const data = await settingsApi.getAll()
      setSettings({
        loginMaxAttempts: parseInt(data.loginMaxAttempts) || defaults.loginMaxAttempts,
        loginLockMinutes: parseInt(data.loginLockMinutes) || defaults.loginLockMinutes,
      })
    } catch {
      toast.error("加载安全设置失败")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (settings.loginMaxAttempts < 1 || settings.loginMaxAttempts > 20) {
      toast.error("最大尝试次数应在 1-20 之间")
      return
    }
    if (settings.loginLockMinutes < 1 || settings.loginLockMinutes > 1440) {
      toast.error("锁定时长应在 1-1440 分钟（24小时）之间")
      return
    }
    try {
      setSaving(true)
      // 同时保存全部站点设置（合并当前已有的站点设置 + 安全设置）
      const allSettings = await settingsApi.getAll()
      await settingsApi.batchUpdate({
        ...allSettings,
        loginMaxAttempts: String(settings.loginMaxAttempts),
        loginLockMinutes: String(settings.loginLockMinutes),
      })
      toast.success("安全设置已保存，30 秒内生效")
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
          <h1 className="text-2xl font-bold tracking-tight">安全设置</h1>
          <p className="text-muted-foreground">登录限流与安全防护配置</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "保存中..." : "保存设置"}
        </Button>
      </div>

      {/* 登录限流 */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">登录限流</CardTitle>
          </div>
          <CardDescription>防止暴力破解，连续登录失败后自动锁定 IP</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 max-w-lg">
            <div className="space-y-2">
              <Label htmlFor="loginMaxAttempts">最大尝试次数</Label>
              <Input
                id="loginMaxAttempts"
                type="number"
                min={1}
                max={20}
                value={settings.loginMaxAttempts}
                onChange={e => setSettings(prev => ({ ...prev, loginMaxAttempts: parseInt(e.target.value) || 1 }))}
              />
              <p className="text-xs text-muted-foreground">
                连续失败达到此次数后锁定 IP，范围 1-20
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="loginLockMinutes">锁定时长（分钟）</Label>
              <Input
                id="loginLockMinutes"
                type="number"
                min={1}
                max={1440}
                value={settings.loginLockMinutes}
                onChange={e => setSettings(prev => ({ ...prev, loginLockMinutes: parseInt(e.target.value) || 15 }))}
              />
              <p className="text-xs text-muted-foreground">
                锁定持续时间，范围 1-1440（24 小时）
              </p>
            </div>
          </div>

          {/* 预览效果 */}
          <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
              <div className="text-sm text-muted-foreground">
                <p className="font-medium text-foreground">当前策略预览</p>
                <p className="mt-1">
                  同一 IP 连续登录失败 <span className="font-semibold text-foreground">{settings.loginMaxAttempts}</span> 次后，
                  将被锁定 <span className="font-semibold text-foreground">{settings.loginLockMinutes}</span> 分钟。
                  期间该 IP 的所有登录请求将被拒绝。
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
