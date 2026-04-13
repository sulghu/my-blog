import { useState, useEffect, useCallback } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { postApi } from "@/api"
import type { PostVO } from "@/types"
import { getStatusLabel, formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { FileText, Plus, Search, MoreHorizontal, Pencil, Trash2, Eye } from "lucide-react"
import { toast } from "sonner"

export default function Posts() {
  const [posts, setPosts] = useState<PostVO[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [size] = useState(10)
  const [statusFilter, setStatusFilter] = useState<string>("")
  const [keyword, setKeyword] = useState("")
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState<PostVO | null>(null)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const loadPosts = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, unknown> = { page, size }
      if (statusFilter) params.status = statusFilter
      const res = await postApi.list(params)
      setPosts(res.records || [])
      setTotal(res.total || 0)
    } catch {
      toast.error("加载文章失败")
    } finally {
      setLoading(false)
    }
  }, [page, size, statusFilter])

  useEffect(() => { loadPosts() }, [loadPosts, location.pathname])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await postApi.delete(deleteTarget.id)
      toast.success("删除成功")
      setDeleteTarget(null)
      loadPosts()
    } catch {
      toast.error("删除失败")
    } finally {
      setDeleting(false)
    }
  }

  const filteredPosts = keyword
    ? posts.filter(p => p.title.toLowerCase().includes(keyword.toLowerCase()))
    : posts

  const totalPages = Math.ceil(total / size)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">文章管理</h1>
          <p className="text-muted-foreground">共 {total} 篇文章</p>
        </div>
        <Button asChild>
          <Link to="/posts/new">
            <Plus className="h-4 w-4 mr-2" />
            写文章
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索文章..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {[
            { label: "全部", value: "" },
            { label: "已发布", value: "published" },
            { label: "草稿", value: "draft" },
          ].map((item) => (
            <Button
              key={item.value}
              variant={statusFilter === item.value ? "default" : "outline"}
              size="sm"
              onClick={() => { setStatusFilter(item.value); setPage(1) }}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Post list */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 rounded-lg" />
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <FileText className="h-12 w-12 mb-4 opacity-20" />
              <p>暂无文章</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredPosts.map((post) => {
                const statusInfo = getStatusLabel(post.status)
                return (
                  <div key={post.id} className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors">
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-medium truncate">{post.title}</h3>
                        <Badge variant={statusInfo.variant} className="shrink-0 text-xs">{statusInfo.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDate(post.createdAt)} · {post.viewCount} 次浏览
                        {post.tags?.length > 0 && (
                          <> · {post.tags.map(t => t.name).join("、")}</>
                        )}
                      </p>
                    </div>

                    {/* Actions */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="shrink-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/posts/edit/${post.id}`)}>
                          <Pencil className="mr-2 h-4 w-4" />编辑
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <a href={`http://localhost:5173/post/${post.slug}`} target="_blank" rel="noopener noreferrer">
                            <Eye className="mr-2 h-4 w-4" />查看
                          </a>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setDeleteTarget(post)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />删除
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            第 {page} / {totalPages} 页
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              上一页
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              下一页
            </Button>
          </div>
        </div>
      )}

      {/* Delete dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除文章「{deleteTarget?.title}」吗？此操作不可撤销。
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
