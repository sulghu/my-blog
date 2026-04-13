import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { PostCard } from '@/components/PostCard';
import { Pagination } from '@/components/Pagination';
import { getPostsPaged, getPostsByTagPaged, getAllTags, searchPosts } from '@/data/posts';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { cn } from '@/lib/utils';
import type { PostWithReadingTime, TagVO } from '@/types';

const PAGE_SIZE = 9;

export function Home() {
  const siteSettings = useSiteSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = Number(searchParams.get('page')) || 1;
  const activeTagName = searchParams.get('tag');

  const [allTags, setAllTags] = useState<TagVO[]>([]);
  const [displayPosts, setDisplayPosts] = useState<PostWithReadingTime[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PostWithReadingTime[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  // 加载标签
  useEffect(() => {
    getAllTags()
      .then(setAllTags)
      .catch(console.error);
  }, []);

  // 服务端分页加载文章（非搜索模式）
  useEffect(() => {
    // 搜索模式不走分页
    if (searchResults !== null) return;
    setLoading(true);

    let promise;
    if (activeTagName) {
      const tag = allTags.find(t => t.name === activeTagName);
      if (tag) {
        promise = getPostsByTagPaged(tag.slug, currentPage, PAGE_SIZE);
      } else {
        promise = Promise.resolve({ records: [] as PostWithReadingTime[], total: 0, pages: 1, current: 1, size: PAGE_SIZE });
      }
    } else {
      promise = getPostsPaged(currentPage, PAGE_SIZE);
    }

    promise
      .then(res => {
        setDisplayPosts(res.records);
        setTotalPages(res.pages);
        setTotal(res.total);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [currentPage, activeTagName, allTags, searchResults]);

  // 搜索
  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults(null);
      if (activeTagName) {
        setSearchParams({ tag: activeTagName });
      } else {
        setSearchParams({});
      }
      return;
    }
    setIsSearching(true);
    setSearchParams({}, { replace: true }); // 搜索时清空 URL 参数
    try {
      const results = await searchPosts(query);
      setSearchResults(results);
      setDisplayPosts(results);
      setTotalPages(1);
      setTotal(results.length);
    } catch {
      setSearchResults([]);
      setDisplayPosts([]);
      setTotal(0);
    } finally {
      setIsSearching(false);
    }
  }, [activeTagName, setSearchParams]);

  // 翻页
  const handlePageChange = (page: number) => {
    const params: Record<string, string> = {};
    if (activeTagName) params.tag = activeTagName;
    if (page > 1) params.page = String(page);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 点击标签
  const handleTagClick = (tagName: string | null) => {
    setSearchQuery('');
    setSearchResults(null);
    if (tagName) {
      setSearchParams({ tag: tagName });
    } else {
      setSearchParams({});
    }
  };

  // 当前显示数据
  const isSearchMode = searchResults !== null;
  const featuredPost = !isSearchMode && currentPage === 1 ? displayPosts[0] : null;
  const restPosts = featuredPost ? displayPosts.slice(1) : displayPosts;

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      {/* Hero */}
      <section className="mb-12 animate-fade-in-up">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          <span className="bg-gradient-to-r from-foreground via-foreground/90 to-foreground/70 bg-clip-text text-transparent">
            {siteSettings?.heroTitle || siteSettings?.siteName || '博客'}
          </span>
        </h1>
        <p className="mt-3 text-lg text-muted-foreground leading-relaxed max-w-2xl">
          {siteSettings?.heroSubtitle || '记录技术探索、读书笔记与生活感悟。'}
        </p>
      </section>

      {/* Search bar */}
      <section className="mb-10 animate-fade-in-up" style={{ animationDelay: '40ms' }}>
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={e => handleSearch(e.target.value)}
            placeholder="搜索文章..."
            className="glass w-full rounded-xl border border-border/40 bg-background/60 py-3 pl-11 pr-10 text-sm outline-none transition-all duration-300 placeholder:text-muted-foreground/50 focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
              </svg>
            </button>
          )}
        </div>
      </section>

      {/* Tags filter */}
      {allTags.length > 0 && (
        <section className="mb-10 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
          <div className="flex flex-wrap gap-2">
            <Badge
              variant={!activeTagName ? 'default' : 'outline'}
              className={cn(
                'cursor-pointer transition-all duration-300',
                !activeTagName
                  ? 'shadow-md shadow-primary/20'
                  : 'glass-badge hover:border-primary/30'
              )}
              onClick={() => handleTagClick(null)}
            >
              全部文章
            </Badge>
            {allTags.map(tag => (
              <Badge
                key={tag.id}
                variant={activeTagName === tag.name ? 'default' : 'outline'}
                className={cn(
                  'cursor-pointer transition-all duration-300',
                  activeTagName === tag.name
                    ? 'shadow-md shadow-primary/20'
                    : 'glass-badge hover:border-primary/30'
                )}
                onClick={() => handleTagClick(activeTagName === tag.name ? null : tag.name)}
              >
                {tag.name}
                <span className="ml-1.5 text-[10px] opacity-60">{tag.postCount}</span>
              </Badge>
            ))}
          </div>
        </section>
      )}

      {/* Posts */}
      <section className="space-y-6 min-h-[400px]">
        {isSearching || loading ? (
          <div className="space-y-6">
            {/* 保留列表布局的骨架屏，不遮挡 Hero/搜索/标签 */}
            {currentPage === 1 && (
              <div className="glass rounded-2xl h-52 skeleton-shimmer" />
            )}
            <div className="grid gap-6 sm:grid-cols-2">
              {(currentPage === 1 ? [1, 2] : [1, 2, 3, 4, 5, 6]).map(i => (
                <div key={i} className="glass rounded-2xl h-48 skeleton-shimmer" />
              ))}
            </div>
          </div>
        ) : displayPosts.length === 0 ? (
          <div className="py-20 text-center animate-fade-in">
            <p className="text-muted-foreground">
              {searchQuery ? `未找到与 "${searchQuery}" 相关的文章` : '暂无相关文章'}
            </p>
            {searchQuery && (
              <button
                onClick={() => handleSearch('')}
                className="mt-3 text-sm text-primary hover:underline"
              >
                清除搜索
              </button>
            )}
          </div>
        ) : (
          <>
            {featuredPost && (
              <div className="animate-fade-in-up" style={{ animationDelay: '160ms' }}>
                <PostCard post={featuredPost} featured index={0} />
              </div>
            )}
            {restPosts.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2">
                {restPosts.map((post, i) => (
                  <PostCard key={post.id} post={post} index={i + 1} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Pagination — 搜索模式不显示分页 */}
      {!isSearchMode && (
        <Pagination
          page={currentPage}
          pages={totalPages}
          total={total}
          onChange={handlePageChange}
        />
      )}
    </div>
  );
}
