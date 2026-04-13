import { useState, useEffect, useRef, useCallback } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { postApi, tagApi, uploadApi } from "@/api"
import type { PostDTO, TagVO } from "@/types"
import "@uiw/react-md-editor/markdown-editor.css"
import "@uiw/react-markdown-preview/markdown.css"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Save, Send, Tags as TagsIcon, FileText, Wand2, Upload } from "lucide-react"
import { toast } from "sonner"
import MDEditor from "@uiw/react-md-editor"

export default function PostEditor() {
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id
  const navigate = useNavigate()
  const editorRef = useRef<HTMLDivElement>(null)

  const [form, setForm] = useState<PostDTO>({
    title: "",
    slug: "",
    summary: "",
    content: "",
    status: "draft",
    tagIds: [],
  })

  const [tags, setTags] = useState<TagVO[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [wordCount, setWordCount] = useState(0)
  const [readTime, setReadTime] = useState(0)

  /** 上传图片并返回 Markdown 图片语法 */
  const uploadImageFile = useCallback(async (file: File): Promise<string | null> => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("图片大小不能超过 5MB")
      return null
    }
    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"]
    if (!allowed.includes(file.type)) {
      toast.error("仅支持 JPG/PNG/GIF/WebP 格式")
      return null
    }

    setUploading(true)
    try {
      const res = await uploadApi.uploadImage(file)
      toast.success("图片上传成功")
      return `![${file.name}](${res.url})`
    } catch {
      toast.error("图片上传失败")
      return null
    } finally {
      setUploading(false)
    }
  }, [])

  /** 在光标位置插入图片语法 */
  const insertImageToEditor = useCallback(async (file: File) => {
    const imgMarkdown = await uploadImageFile(file)
    if (!imgMarkdown) return

    setForm(prev => ({
      ...prev,
      content: prev.content + "\n" + imgMarkdown + "\n",
    }))
  }, [uploadImageFile])

  /** 处理粘贴事件 */
  const handlePaste = useCallback(async (e: ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (!items) return

    for (const item of Array.from(items)) {
      if (item.type.startsWith("image/")) {
        e.preventDefault()
        const file = item.getAsFile()
        if (file) {
          await insertImageToEditor(file)
        }
        return
      }
    }
  }, [insertImageToEditor])

  /** 处理拖拽事件 */
  const handleDrop = useCallback(async (e: DragEvent) => {
    e.preventDefault()
    const files = e.dataTransfer?.files
    if (!files || files.length === 0) return

    const file = files[0]
    if (file.type.startsWith("image/")) {
      await insertImageToEditor(file)
    }
  }, [insertImageToEditor])

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
  }, [])

  useEffect(() => {
    tagApi.list().then(setTags).catch(() => {})
    if (isEdit) {
      setLoading(true)
      postApi.getById(Number(id)).then((post) => {
        setForm({
          title: post.title,
          slug: post.slug,
          summary: post.summary || "",
          content: post.content || "",
          status: post.status,
          tagIds: post.tags?.map(t => t.id) || [],
        })
      }).catch(() => toast.error("加载文章失败")).finally(() => setLoading(false))
    }
  }, [id])

  // 绑定粘贴和拖拽事件
  useEffect(() => {
    const el = editorRef.current
    if (!el) return

    el.addEventListener("paste", handlePaste as unknown as EventListener)
    el.addEventListener("drop", handleDrop as unknown as EventListener)
    el.addEventListener("dragover", handleDragOver as unknown as EventListener)

    return () => {
      el.removeEventListener("paste", handlePaste as unknown as EventListener)
      el.removeEventListener("drop", handleDrop as unknown as EventListener)
      el.removeEventListener("dragover", handleDragOver as unknown as EventListener)
    }
  }, [handlePaste, handleDrop, handleDragOver])

  useEffect(() => {
    const text = form.content.replace(/[#*`\[\]()>_~-]/g, "").trim()
    const count = text.length
    setWordCount(count)
    setReadTime(Math.max(1, Math.ceil(count / 400)))
  }, [form.content])

  const updateField = (field: keyof PostDTO, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const toggleTag = (tagId: number) => {
    setForm(prev => ({
      ...prev,
      tagIds: prev.tagIds?.includes(tagId)
        ? prev.tagIds.filter(id => id !== tagId)
        : [...(prev.tagIds || []), tagId],
    }))
  }

  const generateSlug = () => {
    const slug = form.title
      .toLowerCase()
      .replace(/[\s]+/g, "-")
      .replace(/[^\u4e00-\u9fa5a-z0-9-]/g, "")
      .slice(0, 80)
    updateField("slug", slug)
  }

  const handleSave = async (publish = false) => {
    if (!form.title.trim()) {
      toast.error("请输入标题")
      return
    }
    if (!form.content.trim()) {
      toast.error("请输入内容")
      return
    }

    setSaving(true)
    try {
      const data = { ...form, status: publish ? "published" : "draft" }
      if (isEdit) {
        await postApi.update(Number(id), data)
        toast.success(publish ? "发布成功" : "保存草稿成功")
      } else {
        const newId = await postApi.create(data)
        toast.success(publish ? "发布成功" : "保存草稿成功")
        if (!isEdit) navigate(`/posts/edit/${newId}`, { replace: true })
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "保存失败")
    } finally {
      setSaving(false)
    }
  }

  /** 手动选择文件上传 */
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      await insertImageToEditor(file)
      e.target.value = ""
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 p-1">
        <Skeleton className="h-12 w-72 rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          <div className="space-y-4">
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-[500px] rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-36 rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-1" data-color-mode="light">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 -mx-6 px-6 py-3 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-lg hover:bg-muted"
              onClick={() => navigate("/posts")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                {isEdit ? "编辑文章" : "写文章"}
              </h1>
              {form.title && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[300px]">
                  {form.title || "未命名文章"}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 mr-3 text-xs text-muted-foreground bg-muted/50 px-2.5 py-1.5 rounded-lg">
              <FileText className="h-3.5 w-3.5" />
              <span>{wordCount} 字</span>
              <span className="text-border">·</span>
              <span>约 {readTime} 分钟</span>
            </div>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={handleFileSelect}
                disabled={uploading}
              />
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg shadow-sm"
                disabled={uploading}
                asChild
              >
                <span>
                  <Upload className="h-3.5 w-3.5 mr-1.5" />
                  {uploading ? "上传中..." : "上传图片"}
                </span>
              </Button>
            </label>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleSave(false)}
              disabled={saving}
              className="rounded-lg shadow-sm"
            >
              <Save className="h-3.5 w-3.5 mr-1.5" />
              {saving ? "保存中..." : "存草稿"}
            </Button>
            <Button
              size="sm"
              onClick={() => handleSave(true)}
              disabled={saving}
              className="rounded-lg shadow-sm"
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              {saving ? "发布中..." : "发布"}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Main editor area */}
        <div className="space-y-4" ref={editorRef}>
          {/* Title card */}
          <Card className="border-border/60 shadow-sm">
            <CardContent className="pt-5 pb-5 space-y-5">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  文章标题
                </Label>
                <Input
                  id="title"
                  placeholder="请输入一个引人注目的标题..."
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  className="h-12 text-lg font-medium border-border/60 focus-visible:ring-primary/30 rounded-lg"
                />
              </div>

              {/* Slug & Summary row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="slug" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Slug
                    </Label>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={generateSlug}
                      className="h-6 text-xs text-primary hover:text-primary hover:bg-primary/5"
                    >
                      <Wand2 className="h-3 w-3 mr-1" />
                      自动生成
                    </Button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">/posts/</span>
                    <Input
                      id="slug"
                      placeholder="post-url-slug"
                      value={form.slug}
                      onChange={(e) => updateField("slug", e.target.value)}
                      className="pl-16 h-9 text-xs font-mono border-border/60 focus-visible:ring-primary/30 rounded-lg"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="summary" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    摘要
                  </Label>
                  <Textarea
                    id="summary"
                    placeholder="简短描述文章内容..."
                    rows={1}
                    value={form.summary}
                    onChange={(e) => updateField("summary", e.target.value)}
                    className="text-sm border-border/60 focus-visible:ring-primary/30 rounded-lg resize-none"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Markdown Editor Card */}
          <Card className="border-border/60 shadow-sm overflow-hidden relative">
            <div className="px-5 pt-4 pb-2 flex items-center justify-between">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                正文内容
              </Label>
              <span className="text-[11px] text-muted-foreground/60">
                支持粘贴或拖拽图片上传
              </span>
            </div>
            {uploading && (
              <div className="absolute inset-0 z-20 bg-background/60 backdrop-blur-sm flex items-center justify-center rounded-xl">
                <div className="flex items-center gap-2 text-primary text-sm font-medium">
                  <Upload className="h-4 w-4 animate-bounce" />
                  图片上传中...
                </div>
              </div>
            )}
            <div className="px-1 pb-1">
              <div className="md-editor-wrapper">
                <MDEditor
                  value={form.content}
                  onChange={(val) => updateField("content", val || "")}
                  height={520}
                  preview="live"
                  hideToolbar={false}
                  className="!border-0 !shadow-none"
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status card */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <div className={`h-1.5 w-1.5 rounded-full ${form.status === "published" ? "bg-emerald-500" : "bg-amber-500"}`} />
                发布状态
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <Badge
                variant={form.status === "published" ? "default" : "secondary"}
                className={form.status === "published"
                  ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20"
                  : "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20"
                }
              >
                {form.status === "published" ? "已发布" : "草稿"}
              </Badge>
            </CardContent>
          </Card>

          {/* Tags card */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                <TagsIcon className="h-3.5 w-3.5" />
                标签
                {form.tagIds && form.tagIds.length > 0 && (
                  <Badge variant="secondary" className="ml-auto text-[10px] h-5 px-1.5 font-normal">
                    {form.tagIds.length} 个已选
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => {
                    const selected = form.tagIds?.includes(tag.id)
                    return (
                      <Badge
                        key={tag.id}
                        variant={selected ? "default" : "outline"}
                        className={`cursor-pointer transition-all duration-200 rounded-md text-xs ${
                          selected
                            ? "shadow-sm shadow-primary/20"
                            : "hover:border-primary/40 hover:text-primary"
                        }`}
                        onClick={() => toggleTag(tag.id)}
                      >
                        {selected && <span className="mr-1">✓</span>}
                        {tag.name}
                      </Badge>
                    )
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground/60 py-2">暂无标签，请先创建</p>
              )}
            </CardContent>
          </Card>

          {/* Quick info */}
          <Card className="border-border/60 shadow-sm bg-muted/30">
            <CardContent className="px-4 py-3.5">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold text-primary">{wordCount}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">字数</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-primary">{readTime}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">分钟阅读</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
