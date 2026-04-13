import { lazy, Suspense } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Toaster } from "sonner"
import type { ReactNode } from "react"

// 入口组件直接导入（必须立即可用，避免懒加载瀑布延迟）
import Login from "@/pages/Login"
import AdminLayout from "@/components/AdminLayout"

// 页面内容懒加载 — 仅延迟重型依赖（recharts、md-editor）
const Dashboard = lazy(() => import("@/pages/Dashboard"))
const Posts = lazy(() => import("@/pages/Posts"))
const PostEditor = lazy(() => import("@/pages/PostEditor"))
const Tags = lazy(() => import("@/pages/Tags"))
const SiteSettings = lazy(() => import("@/pages/SiteSettings"))
const SecuritySettings = lazy(() => import("@/pages/SecuritySettings"))
const AccountSettings = lazy(() => import("@/pages/AccountSettings"))

function PageLoader() {
  return (
    <div className="p-6 space-y-4 animate-fade-in">
      <div className="h-7 w-48 rounded-lg bg-muted animate-pulse" />
      <div className="h-4 w-72 rounded bg-muted/70 animate-pulse" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 rounded-xl bg-muted/50 animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
        ))}
      </div>
    </div>
  )
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

function PublicRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/" element={
            <ProtectedRoute><AdminLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="posts" element={<Posts />} />
            <Route path="posts/new" element={<PostEditor />} />
            <Route path="posts/edit/:id" element={<PostEditor />} />
            <Route path="tags" element={<Tags />} />
            <Route path="settings" element={<SiteSettings />} />
            <Route path="security" element={<SecuritySettings />} />
            <Route path="account" element={<AccountSettings />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        <Toaster richColors position="top-right" />
      </Suspense>
    </BrowserRouter>
  )
}
