import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { cn, formatDate } from '@/lib/utils';
import type { PostWithReadingTime } from '@/types';

interface PostCardProps {
  post: PostWithReadingTime;
  featured?: boolean;
  index?: number;
}

export function PostCard({ post, featured, index = 0 }: PostCardProps) {
  const staggerDelay = Math.min(index * 80, 400);

  return (
    <Link
      to={`/post/${post.slug}`}
      className={cn(
        // Glass card base
        'glass-card group block rounded-2xl p-6',
        // Featured variant
        featured && 'glass-card-featured sm:p-8',
      )}
      style={{ animationDelay: `${staggerDelay}ms` }}
    >
      <article className={cn('flex flex-col gap-3 animate-fade-in-up', featured && 'sm:gap-4')}>
        {/* Tags row */}
        <div className="flex flex-wrap gap-2">
          {(post.tags ?? []).map(tag => (
            <Badge
              key={tag.id}
              variant="secondary"
              className={cn(
                'text-xs font-normal glass-badge transition-all duration-300',
                'group-hover:border-primary/30 group-hover:bg-primary/5',
              )}
            >
              {tag.name}
            </Badge>
          ))}
        </div>

        {/* Title */}
        <h2
          className={cn(
            'font-bold tracking-tight text-foreground transition-colors duration-300 group-hover:text-primary',
            featured ? 'text-2xl sm:text-3xl' : 'text-xl'
          )}
        >
          {post.title}
        </h2>

        {/* Summary */}
        <p className="text-muted-foreground leading-relaxed line-clamp-2 transition-colors duration-300 group-hover:text-foreground/70">
          {post.summary}
        </p>

        {/* Meta footer */}
        <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
          <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
          <span className="h-1 w-1 rounded-full bg-primary/40" />
          <span>{post.readingTime}</span>
        </div>
      </article>
    </Link>
  );
}
