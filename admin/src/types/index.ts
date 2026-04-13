// ========== 通用响应 ==========
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

// ========== 分页 ==========
export interface PageResult<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
  pages: number;
}

// ========== 认证 ==========
export interface LoginDTO {
  username: string;
  password: string;
}

export interface LoginVO {
  token: string;
  expiresIn: number;
  user: UserVO;
}

export interface UserVO {
  id: number;
  username: string;
  nickname: string;
  avatar: string | null;
  role: string;
  status: number;
  createdAt: string;
}

// ========== 文章 ==========
export interface PostDTO {
  title: string;
  slug?: string;
  summary?: string;
  coverImage?: string;
  content: string;
  status?: string;
  tagIds?: number[];
}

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

// ========== 标签 ==========
export interface TagDTO {
  name: string;
  slug: string;
  description?: string;
}

export interface TagVO {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  postCount: number;
  createdAt: string;
}
