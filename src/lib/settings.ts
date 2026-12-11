import { prisma } from './prisma';

export interface SiteSettings {
  logoText: string;
  logoUrl: string;
  faviconUrl: string;
  siteTitle: string;
  seoDescription: string;
  footerText: string;
  footerMailAddress: string;
  footerOfficeAddress: string;
  socialFacebook: string;
  socialTwitter: string;
  socialYoutube: string;
  socialInstagram: string;
  currencyCode: string;
  logoDisplayType: string;
  heroBanners: string;
}

export async function getSettings(): Promise<SiteSettings> {
  try {
    const settingsList = await prisma.setting.findMany();
    const settings: Record<string, string> = {};
    settingsList.forEach((s) => {
      settings[s.key] = s.value;
    });

    return {
      logoText: settings.logoText || 'ghizlaneStore',
      logoUrl: settings.logoUrl || '',
      faviconUrl: settings.faviconUrl || '/favicon.ico',
      siteTitle: settings.siteTitle || 'ghizlaneStore - Premium E-Commerce Storefront',
      seoDescription: settings.seoDescription || 'A secure, modern, and beautiful online shopping experience.',
      footerText: settings.footerText || `© ${new Date().getFullYear()} ghizlaneStore.com Inc. All rights reserved.`,
      footerMailAddress: settings.footerMailAddress || '',
      footerOfficeAddress: settings.footerOfficeAddress || '',
      socialFacebook: settings.socialFacebook || '',
      socialTwitter: settings.socialTwitter || '',
      socialYoutube: settings.socialYoutube || '',
      socialInstagram: settings.socialInstagram || '',
      currencyCode: settings.currencyCode || 'USD',
      logoDisplayType: settings.logoDisplayType || 'both',
      heroBanners: settings.heroBanners || defaultBanners,
    };
  } catch (err) {
    console.error('Error fetching settings from database:', err);
    return {
      logoText: 'ghizlaneStore',
      logoUrl: '',
      faviconUrl: '/favicon.ico',
      siteTitle: 'ghizlaneStore - Premium E-Commerce Storefront',
      seoDescription: 'A secure, modern, and beautiful online shopping experience.',
      footerText: `© ${new Date().getFullYear()} ghizlaneStore.com Inc. All rights reserved.`,
      footerMailAddress: '',
      footerOfficeAddress: '',
      socialFacebook: '',
      socialTwitter: '',
      socialYoutube: '',
      socialInstagram: '',
      currencyCode: 'USD',
      logoDisplayType: 'both',
      heroBanners: defaultBanners,
    };
  }
}

export const defaultBanners = JSON.stringify([
  {
    id: '1',
    imageUrl:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80',
    title: 'Elevate Your Space with Curated Essentials',
    subtitle: 'Explore handpicked electronics, premium apparel, and modern home utilities.',
    buttonText: 'Shop the catalog',
    buttonLink: '/shop'
  },
  {
    id: '2',
    imageUrl:
      'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=80',
    title: 'Big Deals on Electronics',
    subtitle: 'Discover verified deals on smartphones, apparel, and coffee appliances.',
    buttonText: 'Explore tech',
    buttonLink: '/shop?category=electronics#catalog'
  }
]);
