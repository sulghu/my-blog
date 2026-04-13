import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@/hooks/useTheme';
import { SiteSettingsProvider } from '@/hooks/useSiteSettings';
import { Layout } from '@/components/Layout';

const Home = lazy(() => import('@/pages/Home').then(m => ({ default: m.Home })));
const PostDetail = lazy(() => import('@/pages/PostDetail').then(m => ({ default: m.PostDetail })));
const Tags = lazy(() => import('@/pages/Tags').then(m => ({ default: m.Tags })));
const About = lazy(() => import('@/pages/About').then(m => ({ default: m.About })));
const NotFound = lazy(() => import('@/pages/NotFound').then(m => ({ default: m.NotFound })));

function PageLoader() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-20 animate-fade-in">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 rounded-xl skeleton-shimmer" />
        <div className="h-6 w-48 rounded-lg skeleton-shimmer" />
        <div className="h-4 w-72 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SiteSettingsProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="post/:slug" element={<PostDetail />} />
                <Route path="tags" element={<Tags />} />
                <Route path="tags/:tag" element={<Tags />} />
                <Route path="about" element={<About />} />
                <Route path="404" element={<NotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </SiteSettingsProvider>
    </ThemeProvider>
  );
}
