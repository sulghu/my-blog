import { http } from '@/services/client';
import { fetchAuthorProfile, type AuthorProfile } from '@/services/author-profile';

/** 站点设置（来自 site_setting 表，仅站点级配置） */
export interface SiteConfig {
  siteName: string;
  siteLogo: string;
  footerText: string;
  heroTitle: string;
  heroSubtitle: string;
}

/** 合并后的全局设置 = 站点配置 + 作者资料 */
export interface SiteSettings extends SiteConfig, AuthorProfile {}

const siteDefaults: SiteConfig = {
  siteName: '博客',
  siteLogo: '',
  footerText: '',
  heroTitle: '',
  heroSubtitle: '',
};

/** 获取站点配置（公开接口） */
export async function fetchSiteConfig(): Promise<SiteConfig> {
  const data = await http.get<Record<string, string>>('/site-settings');
  return { ...siteDefaults, ...data } as SiteConfig;
}

/** 获取全局设置（站点配置 + 作者资料，合并两个 API） */
export async function fetchSiteSettings(): Promise<SiteSettings> {
  const [siteConfig, authorProfile] = await Promise.all([
    fetchSiteConfig(),
    fetchAuthorProfile(),
  ]);
  return { ...siteConfig, ...authorProfile };
}

export { fetchAuthorProfile };
export type { AuthorProfile };
