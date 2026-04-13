import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { PostCard } from '@/components/PostCard';
import { Pagination } from '@/components/Pagination';
import { getAllTags, getPostsByTagPaged } from '@/data/posts';
import { cn } from '@/lib/utils';
import type { PostWithReadingTime, TagVO } from '@/types';

const PAGE_SIZE = 9;

export function Tags() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTagName = searchParams.get('tag');
  const currentPage = Number(searchParams.get('page')) || 1;

  const [allTags, setAllTags] = useState<TagVO[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<PostWithReadingTime[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // 加载标签
  useEffect(() => {
    getAllTags()
      .then(setAllTags)
      .catch(console.error);
  }, []);

  // 分页加载标签下的文章
  useEffect(() => {
    if (!activeTagName) {
      setFilteredPosts([]);
      setTotalPages(1);
      setTotal(0);
      return;
    }
    const tag = allTags.find(t => t.name === activeTagName);
    if (!tag) {
      setFilteredPosts([]);
      setTotalPages(1);
      setTotal(0);
      return;
    }
    setLoading(true);
    getPostsByTagPaged(tag.slug, currentPage, PAGE_SIZE)
      .then(res => {
        setFilteredPosts(res.records);
        setTotalPages(res.pages);
        setTotal(res.total);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [activeTagName, currentPage, allTags]);

  // 翻页
  const handlePageChange = (page: number) => {
    const params: Record<string, string> = { tag: activeTagName! };
    if (page > 1) params.page = String(page);
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      {/* Page header */}
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl mb-2">标签分类</h1>
        <p className="text-muted-foreground mb-10">按标签浏览所有文章</p>
      </div>

      {/* Tags cloud */}
      {allTags.length > 0 && (
        <section className="mb-12 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
          <div className="flex flex-wrap gap-3">
            {allTags.map((tag, i) => (
              <button
                key={tag.id}
                onClick={() => {
                  if (activeTagName === tag.name) {
                    setSearchParams({});
                  } else {
                    setSearchParams({ tag: tag.name });
                  }
                }}
                className={cn(
                  'glass-badge inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300',
                  activeTagName === tag.name
                    ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:shadow-lg'
                    : 'text-muted-foreground hover:border-primary/40 hover:text-foreground hover:shadow-sm'
                )}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {tag.name}
                <span className={cn(
                  'text-xs rounded-full px-1.5 py-0.5 transition-all duration-300',
                  activeTagName === tag.name
                    ? 'bg-primary-foreground/20'
                    : 'bg-muted'
                )}>
                  {tag.postCount}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Filtered posts */}
      {activeTagName && (
        <section className="animate-fade-in" style={{ animationDelay: '150ms' }}>
          <div className="flex items-center gap-2 mb-6">
            <Badge variant="default" className="shadow-sm">{activeTagName}</Badge>
            <span className="text-sm text-muted-foreground">
              共 {total} 篇文章
            </span>
          </div>
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="glass rounded-2xl h-48 skeleton-shimmer" />
              ))}
            </div>
          ) : filteredPosts.length > 0 ? (
            <>
              <div className="grid gap-6 sm:grid-cols-2">
                {filteredPosts.map((post, i) => (
                  <PostCard key={post.id} post={post} index={i} />
                ))}
              </div>
              <Pagination
                page={currentPage}
                pages={totalPages}
                total={total}
                onChange={handlePageChange}
              />
            </>
          ) : (
            <div className="glass rounded-2xl py-16 text-center">
              <p className="text-muted-foreground">暂无文章</p>
            </div>
          )}
        </section>
      )}

      {!activeTagName && (
        <div className="text-center py-16 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <svg className="mx-auto mb-4 text-muted-foreground/30" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>
          </svg>
          <p className="text-muted-foreground">选择一个标签来浏览相关文章</p>
        </div>
      )}
    </div>
  );
}
