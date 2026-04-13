import { cn } from '@/lib/utils';

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pages, total, onChange }: PaginationProps) {
  if (pages <= 1) return null;

  /** 生成页码数组，中间用 ... 省略 */
  function getPageNumbers(): (number | 'ellipsis')[] {
    const items: (number | 'ellipsis')[] = [];

    if (pages <= 7) {
      for (let i = 1; i <= pages; i++) items.push(i);
      return items;
    }

    // 始终显示第 1 页
    items.push(1);

    if (page > 3) {
      items.push('ellipsis');
    }

    // 当前页附近的页码
    const start = Math.max(2, page - 1);
    const end = Math.min(pages - 1, page + 1);
    for (let i = start; i <= end; i++) {
      items.push(i);
    }

    if (page < pages - 2) {
      items.push('ellipsis');
    }

    // 始终显示最后一页
    items.push(pages);

    return items;
  }

  const pageNumbers = getPageNumbers();

  return (
    <nav className="flex items-center justify-center gap-1 mt-12 animate-fade-in" aria-label="分页">
      {/* 上一页 */}
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={cn(
          'inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
          page <= 1
            ? 'pointer-events-none text-muted-foreground/30'
            : 'text-muted-foreground hover:text-foreground glass hover:border-primary/30'
        )}
        aria-label="上一页"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>

      {/* 页码 */}
      {pageNumbers.map((item, i) =>
        item === 'ellipsis' ? (
          <span key={`e${i}`} className="px-2 text-muted-foreground/40 select-none">…</span>
        ) : (
          <button
            key={item}
            onClick={() => onChange(item)}
            className={cn(
              'inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-200 min-w-[36px]',
              page === item
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                : 'text-muted-foreground hover:text-foreground glass hover:border-primary/30'
            )}
            aria-current={page === item ? 'page' : undefined}
          >
            {item}
          </button>
        )
      )}

      {/* 下一页 */}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        className={cn(
          'inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
          page >= pages
            ? 'pointer-events-none text-muted-foreground/30'
            : 'text-muted-foreground hover:text-foreground glass hover:border-primary/30'
        )}
        aria-label="下一页"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>

      {/* 总数 */}
      <span className="ml-4 text-xs text-muted-foreground/50">
        共 {total} 篇
      </span>
    </nav>
  );
}
