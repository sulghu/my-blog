import { http } from './client';
import type { TagVO } from '@/types';

/**
 * 标签公开 API
 * 对接后端 GET /api/tags
 */

/** 获取所有标签 */
export function fetchTags(): Promise<TagVO[]> {
  return http.get('/tags');
}
