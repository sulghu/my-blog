import type { PostVO, TagVO, PostWithReadingTime, PageResult } from '@/types';
import { getReadingTime } from '@/lib/utils';
import { fetchPosts, fetchPostBySlug, fetchPostsByTag } from '@/services/posts';
import { fetchTags } from '@/services/tags';

// ── 辅助函数 ──

/** 为 PostVO 计算阅读时间 */
export function enrichPost(post: PostVO): PostWithReadingTime {
  return { ...post, readingTime: getReadingTime(post.content) };
}

// ── 文章数据获取（异步，从后端 API） ──

/** 分页获取已发布文章（服务端分页） */
export async function getPostsPaged(page = 1, size = 9): Promise<PageResult<PostWithReadingTime>> {
  const result = await fetchPosts(page, size);
  return {
    ...result,
    records: result.records.map(enrichPost),
  };
}

/** 获取所有已发布文章（自动分页拉取全部，用于搜索等需要全部数据的场景） */
export async function getAllPosts(): Promise<PostWithReadingTime[]> {
  const firstPage = await fetchPosts(1, 100);
  const allPosts = firstPage.records;

  // 如果有多页，继续拉取
  if (firstPage.pages > 1) {
    const remaining = await Promise.all(
      Array.from({ length: firstPage.pages - 1 }, (_, i) =>
        fetchPosts(i + 2, 100).then(p => p.records)
      )
    );
    allPosts.push(...remaining.flat());
  }

  return allPosts.map(enrichPost);
}

/** 根据 slug 获取文章 */
export async function getPostBySlug(slug: string): Promise<PostWithReadingTime | undefined> {
  try {
    const post = await fetchPostBySlug(slug);
    return enrichPost(post);
  } catch {
    return undefined;
  }
}

/** 根据标签 slug 分页获取文章列表（服务端分页） */
export async function getPostsByTagPaged(tagSlug: string, page = 1, size = 9): Promise<PageResult<PostWithReadingTime>> {
  const result = await fetchPostsByTag(tagSlug, page, size);
  return {
    ...result,
    records: result.records.map(enrichPost),
  };
}

/** 根据标签 slug 获取文章列表（获取全部，用于搜索兼容） */
export async function getPostsByTag(tagSlug: string): Promise<PostWithReadingTime[]> {
  const firstPage = await fetchPostsByTag(tagSlug, 1, 100);
  return firstPage.records.map(enrichPost);
}

// ── 标签数据获取（异步，从后端 API） ──

/** 获取所有标签（直接返回后端 TagVO，包含 postCount） */
export async function getAllTags(): Promise<TagVO[]> {
  return fetchTags();
}

/** 搜索文章（前端过滤，适合简单场景） */
export async function searchPosts(query: string): Promise<PostWithReadingTime[]> {
  const allPosts = await getAllPosts();
  const lower = query.toLowerCase();
  return allPosts.filter(
    p =>
      p.title.toLowerCase().includes(lower) ||
      (p.summary ?? '').toLowerCase().includes(lower) ||
      (p.tags ?? []).some(t => t.name.toLowerCase().includes(lower))
  );
}
