import { http, type PageResult } from './client';
import type { PostVO } from '@/types';

/**
 * 文章公开 API
 * 对接后端 GET /api/posts, GET /api/posts/{slug}, GET /api/posts/tag/{tagSlug}
 */

/** 分页查询已发布文章 */
export function fetchPosts(page = 1, size = 10): Promise<PageResult<PostVO>> {
  return http.get('/posts', { page, size });
}

/** 根据 slug 获取文章详情 */
export function fetchPostBySlug(slug: string): Promise<PostVO> {
  return http.get(`/posts/${encodeURIComponent(slug)}`);
}

/** 根据标签 slug 分页查询文章 */
export function fetchPostsByTag(tagSlug: string, page = 1, size = 10): Promise<PageResult<PostVO>> {
  return http.get(`/posts/tag/${encodeURIComponent(tagSlug)}`, { page, size });
}
