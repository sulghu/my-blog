// ========== 通用响应（与后端 R<T> 对齐） ==========

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

// ========== 分页（与后端 PageResult 对齐） ==========

export interface PageResult<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
  pages: number;
}

// ========== 文章（与后端 PostVO 完全对齐） ==========

export interface PostVO {
  id: number;
  title: string;
  slug: string;
  summary: string | null;
  coverImage: string | null;
  content: string;
  status: string;
  viewCount: number;
  authorId: number;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  tags: TagVO[];
}

// ========== 标签（与后端 TagVO 完全对齐） ==========

export interface TagVO {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  postCount: number;
  createdAt: string;
}

// ========== 客户端扩展：阅读时间（本地计算，不在后端 VO 中） ==========

export type PostWithReadingTime = PostVO & {
  readingTime: string;
};

// ========== 兼容别名（方便渐进迁移，后续可移除） ==========

/** @deprecated 使用 PostVO 代替 */
export type Post = PostVO;

/** @deprecated 使用 TagVO 代替 */
export type Tag = Pick<TagVO, 'name' | 'postCount'>;
