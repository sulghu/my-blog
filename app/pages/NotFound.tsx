import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function NotFound() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-20 text-center animate-scale-in">
      <div className="glass inline-flex flex-col items-center rounded-2xl px-12 py-10 shadow-lg">
        <div className="text-8xl font-bold text-muted-foreground/15 mb-4 select-none">404</div>
        <h1 className="text-2xl font-bold mb-2">页面未找到</h1>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          你访问的页面不存在或已被移动。请检查地址是否正确。
        </p>
        <Button asChild className="shadow-md shadow-primary/20 transition-all duration-300 hover:shadow-lg hover:shadow-primary/30">
          <Link to="/">返回首页</Link>
        </Button>
      </div>
    </div>
  );
}
