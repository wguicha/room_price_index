import type { MetadataRoute } from 'next';
import { hreflangAlternates, LANG_IDS, SITE_URL } from '@/lib/locales';

export default function sitemap(): MetadataRoute.Sitemap {
    const languages = Object.fromEntries(
        Object.entries(hreflangAlternates()).map(([lang, path]) => [lang, `${SITE_URL}${path}`]),
    );
    return ['', ...LANG_IDS.map((id) => `/${id}`)].map((path) => ({
        url: `${SITE_URL}${path || '/'}`,
        changeFrequency: 'monthly',
        priority: path ? 1 : 0.5,
        alternates: { languages },
    }));
}
