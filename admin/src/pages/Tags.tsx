import { useState, useEffect } from "react"
import { tagApi } from "@/api"
import type { TagVO, TagDTO } from "@/types"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogFooter, DialogDescription,
} from "@/components/ui/dialog"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Tags as TagsIcon, Plus, Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"

const emptyForm: TagDTO = { name: "", slug: "", description: "" }

export default function Tags() {
  const [tags, setTags] = useState<TagVO[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<TagVO | null>(null)
  const [form, setForm] = useState<TagDTO>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<TagVO | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadTags = async () => {
    try {
      setLoading(true)
      const res = await tagApi.list()
      setTags(res || [])
    } catch {
      toast.error("加载标签失败")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadTags() }, [])

  const openCreate = () => {
    setEditingTag(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (tag: TagVO) => {
    setEditingTag(tag)
    setForm({ name: tag.name, slug: tag.slug, description: tag.description || "" })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("标签名称和 Slug 不能为空")
      return
    }
    setSaving(true)
    try {
      if (editingTag) {
        await tagApi.update(editingTag.id, form)
        toast.success("更新成功")
      } else {
        await tagApi.create(form)
        toast.success("创建成功")
      }
      setDialogOpen(false)
      loadTags()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "操作失败")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await tagApi.delete(deleteTarget.id)
      toast.success("删除成功")
      setDeleteTarget(null)
      loadTags()
    } catch {
      toast.error("删除失败")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">标签管理</h1>
          <p className="text-muted-foreground">共 {tags.length} 个标签</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          新建标签
        </Button>
      </div>

      {/* Tags grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : tags.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <TagsIcon className="h-12 w-12 mb-4 opacity-20" />
            <p>暂无标签</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tags.map((tag) => (
            <Card key={tag.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-base">{tag.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1 font-mono">/{tag.slug}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(tag)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(tag)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                {tag.description && (
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{tag.description}</p>
                )}
                <div className="flex items-center gap-3 mt-4 text-xs text-muted-foreground">
                  <Badge variant="secondary" className="text-xs">{tag.postCount} 篇文章</Badge>
                  <span>{formatDate(tag.createdAt)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTag ? "编辑标签" : "新建标签"}</DialogTitle>
            <DialogDescription>
              {editingTag ? "修改标签信息" : "填写标签信息创建新标签"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>标签名称</Label>
              <Input
                placeholder="例如：前端开发"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input
                placeholder="例如：frontend"
                value={form.slug}
                onChange={(e) => setForm(prev => ({ ...prev, slug: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>描述 (可选)</Label>
              <Textarea
                placeholder="标签描述"
                rows={2}
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>取消</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "保存中..." : "保存"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除标签「{deleteTarget?.name}」吗？该标签下的文章不会被删除。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {deleting ? "删除中..." : "删除"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
