import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { postApi, tagApi } from "@/api"
import type { PostVO } from "@/types"
import { getStatusLabel, formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  FileText, Tag, BarChart3, Eye, TrendingUp,
} from "lucide-react"
import { toast } from "sonner"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts"

const STATUS_COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6"]

export default function Dashboard() {
  const [posts, setPosts] = useState<PostVO[]>([])
  const [totalPosts, setTotalPosts] = useState(0)
  const [totalTags, setTotalTags] = useState(0)
  const [totalViews, setTotalViews] = useState(0)
  const [publishedCount, setPublishedCount] = useState(0)
  const [draftCount, setDraftCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [topPosts, setTopPosts] = useState<{ title: string; views: number }[]>([])
  const [statusData, setStatusData] = useState<{ name: string; value: number }[]>([])
  const [monthlyData, setMonthlyData] = useState<{ month: string; count: number }[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [postRes, tagRes, allPostsRes] = await Promise.all([
        postApi.list({ page: 1, size: 5 }),
        tagApi.list(),
        postApi.list({ page: 1, size: 100 }),
      ])
      const recentPosts = postRes.records || []
      setPosts(recentPosts)
      setTotalPosts(postRes.total || 0)
      setTotalTags(tagRes.length || 0)

      const allPosts = allPostsRes.records || []
      const views = allPosts.reduce((sum, p) => sum + (p.viewCount || 0), 0)
      setTotalViews(views)
      setPublishedCount(allPosts.filter(p => p.status === "published").length)
      setDraftCount(allPosts.filter(p => p.status === "draft").length)

      // Top 5 浏览量
      const sorted = [...allPosts].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0)).slice(0, 5)
      setTopPosts(sorted.map(p => ({ title: p.title.length > 8 ? p.title.slice(0, 8) + "…" : p.title, views: p.viewCount || 0 })))

      // 发布状态分布
      const statusMap: Record<string, number> = {}
      allPosts.forEach(p => {
        const label = getStatusLabel(p.status).label
        statusMap[label] = (statusMap[label] || 0) + 1
      })
      setStatusData(Object.entries(statusMap).map(([name, value]) => ({ name, value })))

      // 月度趋势（最近 6 个月）
      const monthMap: Record<string, number> = {}
      const now = new Date()
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
        monthMap[key] = 0
      }
      allPosts.forEach(p => {
        if (p.createdAt) {
          const key = p.createdAt.slice(0, 7)
          if (key in monthMap) monthMap[key]++
        }
      })
      setMonthlyData(
        Object.entries(monthMap).map(([month, count]) => ({
          month: month.slice(5), // "MM"
          count,
        }))
      )
    } catch {
      toast.error("加载数据失败")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">仪表盘</h1>
        <p className="text-muted-foreground">博客数据概览</p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">文章总数</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPosts}</div>
            <p className="text-xs text-muted-foreground mt-1">
              已发布 {publishedCount} · 草稿 {draftCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">标签总数</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTags}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">总浏览量</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalViews.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">发布率</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalPosts > 0 ? Math.round((publishedCount / totalPosts) * 100) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top 5 浏览量 */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">热门文章 Top 5</CardTitle>
          </CardHeader>
          <CardContent>
            {topPosts.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={topPosts} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <XAxis dataKey="title" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value) => [`${value} 次`, "浏览量"]} />
                  <Bar dataKey="views" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">暂无数据</p>
            )}
          </CardContent>
        </Card>

        {/* 发布状态饼图 */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">文章状态分布</CardTitle>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={200}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {statusData.map((_, i) => (
                        <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-col gap-2">
                  {statusData.map((item, i) => (
                    <div key={item.name} className="flex items-center gap-2 text-sm">
                      <span
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: STATUS_COLORS[i % STATUS_COLORS.length] }}
                      />
                      <span className="text-muted-foreground">{item.name}</span>
                      <span className="font-medium ml-auto">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-12">暂无数据</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly trend */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2 pb-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-base">月度发布趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip formatter={(value) => [`${value} 篇`, "发布数"]} />
              <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} fill="url(#colorCount)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent posts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>最近文章</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link to="/posts">查看全部</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {posts.map((post) => {
              const statusInfo = getStatusLabel(post.status)
              return (
                <div key={post.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{post.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDate(post.createdAt)} · {post.viewCount} 次浏览
                    </p>
                  </div>
                  <Badge variant={statusInfo.variant} className="ml-3 shrink-0">
                    {statusInfo.label}
                  </Badge>
                </div>
              )
            })}
            {posts.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">暂无文章</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
