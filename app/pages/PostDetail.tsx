import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPostBySlug, getAllPosts } from '@/data/posts';
import { formatDate } from '@/lib/utils';
import type { PostWithReadingTime } from '@/types';

export function PostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<PostWithReadingTime | null>(null);
  const [prevPost, setPrevPost] = useState<PostWithReadingTime | null>(null);
  const [nextPost, setNextPost] = useState<PostWithReadingTime | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getPostBySlug(slug).then(async (p) => {
      setPost(p ?? null);
      if (p) {
        const all = await getAllPosts();
        const idx = all.findIndex(x => x.slug === slug);
        setPrevPost(idx < all.length - 1 ? all[idx + 1] : null);
        setNextPost(idx > 0 ? all[idx - 1] : null);
      }
    }).catch(console.error).finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-12 animate-fade-in">
        <div className="space-y-6">
          <div className="h-8 w-20 rounded-lg skeleton-shimmer" />
          <div className="h-10 w-3/4 rounded-xl skeleton-shimmer" />
          <div className="flex gap-3">
            <div className="h-6 w-24 rounded-full skeleton-shimmer" />
            <div className="h-6 w-24 rounded-full skeleton-shimmer" />
          </div>
          <div className="glass rounded-2xl h-64 skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center animate-scale-in">
        <div className="glass inline-flex rounded-2xl px-8 py-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">文章未找到</h1>
            <p className="text-muted-foreground">你访问的文章不存在或已被删除</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate('/')}>
              返回首页
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-6 py-12">
      {/* Back button */}
      <Button
        variant="ghost"
        size="sm"
        className="mb-8 -ml-2 gap-1.5 text-muted-foreground transition-all duration-300 hover:text-foreground"
        onClick={() => navigate(-1)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m15 18-6-6 6-6" />
        </svg>
        返回
      </Button>

      {/* Header */}
      <header className="mb-10 animate-fade-in-up">
        <div className="flex flex-wrap gap-2 mb-4">
          {(post.tags ?? []).map(tag => (
            <Link key={tag.id} to={`/tags?tag=${tag.name}`}>
              <Badge
                variant="secondary"
                className="cursor-pointer glass-badge transition-all duration-300 hover:bg-secondary/80 hover:border-primary/30"
              >
                {tag.name}
              </Badge>
            </Link>
          ))}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl leading-tight">
          {post.title}
        </h1>
        <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
          <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
          <span className="h-1 w-1 rounded-full bg-primary/40" />
          <span>{post.readingTime}</span>
        </div>
      </header>

      {/* Content */}
      <div
        className="glass rounded-2xl p-6 sm:p-10 animate-fade-in-up"
        style={{ animationDelay: '100ms' }}
      >
        <div className="prose prose-neutral dark:prose-invert max-w-none
          prose-headings:font-bold prose-headings:tracking-tight
          prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl
          prose-p:leading-relaxed prose-p:text-foreground/85
          prose-a:text-primary prose-a:underline-offset-4 hover:prose-a:text-primary/80
          prose-code:before:content-[''] prose-code:after:content-['']
          prose-code:rounded prose-code:bg-muted/80 prose-code:px-1.5 prose-code:py-0.5
          prose-code:text-sm prose-code:font-mono
          prose-pre:rounded-xl prose-pre:border prose-pre:border-border/30
          prose-pre:bg-muted/40 prose-pre:backdrop-blur-sm
          prose-img:rounded-xl prose-img:border prose-img:border-border/30
          prose-blockquote:border-l-primary prose-blockquote:bg-muted/20 prose-blockquote:rounded-r-lg prose-blockquote:py-2 prose-blockquote:px-4
          prose-table:border prose-table:border-border
          prose-th:border prose-th:border-border prose-th:bg-muted/30 prose-th:px-4 prose-th:py-2
          prose-td:border prose-td:border-border prose-td:px-4 prose-td:py-2
          prose-li:marker:text-primary
          prose-hr:border-border/30
          [&>*:first-child]:mt-0
          [&>*:last-child]:mb-0
        ">
          <Markdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight, rehypeRaw, rehypeSlug]}
          >
            {post.content}
          </Markdown>
        </div>
      </div>

      {/* Post navigation */}
      <nav
        className="mt-16 grid gap-4 pt-8 sm:grid-cols-2 animate-fade-in-up"
        style={{ animationDelay: '200ms' }}
      >
        {prevPost ? (
          <Link
            to={`/post/${prevPost.slug}`}
            className="glass-card group rounded-xl p-4"
          >
            <span className="text-xs text-muted-foreground">上一篇</span>
            <p className="mt-1 text-sm font-medium line-clamp-2 group-hover:text-primary transition-colors duration-300">
              {prevPost.title}
            </p>
          </Link>
        ) : (
          <div />
        )}
        {nextPost && (
          <Link
            to={`/post/${nextPost.slug}`}
            className="glass-card group rounded-xl p-4 text-right"
          >
            <span className="text-xs text-muted-foreground">下一篇</span>
            <p className="mt-1 text-sm font-medium line-clamp-2 group-hover:text-primary transition-colors duration-300">
              {nextPost.title}
            </p>
          </Link>
        )}
      </nav>
    </article>
  );
}
