import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '@/hooks/useSiteSettings';

/** 安全地将 Markdown 粗体语法 (**text**) 渲染为 React 节点 */
function renderBoldText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    const match = part.match(/^\*\*(.+?)\*\*$/);
    if (match) {
      return <strong key={i} className="text-foreground">{match[1]}</strong>;
    }
    return part;
  });
}

export function About() {
  const s = useSiteSettings();

  if (!s) return null;

  const techStack = s.techStack
    ? s.techStack.split(',').map(t => t.trim()).filter(Boolean)
    : [];
  const bioParagraphs = s.bio
    ? s.bio.split('\n').filter(p => p.trim())
    : [];

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl mb-10 animate-fade-in-up">
        关于我
      </h1>

      <div className="grid gap-10 md:grid-cols-[280px_1fr] animate-fade-in-up" style={{ animationDelay: '80ms' }}>
        {/* Avatar & basic info */}
        <aside className="flex flex-col items-center md:items-start gap-4">
          <div className="glass flex h-32 w-32 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-border/30 shadow-lg shadow-primary/5 overflow-hidden">
            {s.avatarUrl ? (
              <img src={s.avatarUrl} alt={s.authorName} className="h-full w-full object-cover" />
            ) : (
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            )}
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-xl font-bold">{s.authorName}</h2>
            <p className="text-sm text-muted-foreground mt-1">{s.authorTitle}</p>
          </div>
          <div className="flex gap-2 w-full">
            {s.githubUrl && (
              <Button variant="outline" size="sm" className="glass flex-1 gap-1.5 transition-all duration-300 hover:shadow-md" asChild>
                <a href={s.githubUrl} target="_blank" rel="noopener noreferrer">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                  GitHub
                </a>
              </Button>
            )}
            <Button variant="outline" size="sm" className="glass flex-1 gap-1.5 transition-all duration-300 hover:shadow-md" asChild>
              <Link to="/">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>
                </svg>
                {s.siteName || '博客'}
              </Link>
            </Button>
          </div>
        </aside>

        {/* Bio content */}
        <div className="space-y-6">
          {bioParagraphs.length > 0 && (
            <section className="glass-card rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-semibold">个人简介</h3>
              <div className="text-muted-foreground leading-relaxed space-y-3">
                {bioParagraphs.map((p, i) => (
                  <p key={i}>{renderBoldText(p)}</p>
                ))}
              </div>
            </section>
          )}

          {techStack.length > 0 && (
            <section className="glass-card rounded-2xl p-6 space-y-4" style={{ animationDelay: '150ms' }}>
              <h3 className="text-lg font-semibold">技术栈</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {techStack.map((tech, i) => (
                  <span
                    key={tech}
                    className="glass-badge inline-flex items-center rounded-lg px-3 py-2 text-sm text-foreground transition-all duration-300 hover:scale-105 hover:shadow-sm hover:border-primary/30"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}

          {(s.email || s.location) && (
            <section className="glass-card rounded-2xl p-6 space-y-4" style={{ animationDelay: '250ms' }}>
              <h3 className="text-lg font-semibold">联系方式</h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                {s.email && (
                  <div className="flex items-center gap-2 transition-colors duration-300 hover:text-foreground">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                    </svg>
                    <span>{s.email}</span>
                  </div>
                )}
                {s.location && (
                  <div className="flex items-center gap-2 transition-colors duration-300 hover:text-foreground">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                    <span>{s.location}</span>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
