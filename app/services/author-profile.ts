import { http } from '@/services/client';

/** 作者个人资料（来自 author_profile 表） */
export interface AuthorProfile {
  avatarUrl: string;
  authorName: string;
  authorTitle: string;
  bio: string;
  techStack: string;
  email: string;
  location: string;
  githubUrl: string;
}

const defaults: AuthorProfile = {
  avatarUrl: '',
  authorName: '博客作者',
  authorTitle: '全栈开发者 / 写作者',
  bio: '',
  techStack: 'TypeScript,React,Vue,Node.js',
  email: '',
  location: '',
  githubUrl: 'https://github.com',
};

/** 获取作者个人资料（公开接口） */
export async function fetchAuthorProfile(): Promise<AuthorProfile> {
  const data = await http.get<AuthorProfile>('/author-profile');
  return { ...defaults, ...data };
}
