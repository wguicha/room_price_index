import type { MetadataRoute } from 'next';
import { CITY_IDS } from '@/lib/cities';
import { hreflangAlternates, LANG_IDS, SITE_URL } from '@/lib/locales';
import { PRICE_INDEX } from '@/lib/priceIndex';

function languages(subpath: string) {
    return Object.fromEntries(
        Object.entries(hreflangAlternates(subpath)).map(([lang, path]) => [lang, `${SITE_URL}${path}`]),
    );
}

export default function sitemap(): MetadataRoute.Sitemap {
    const home = ['', ...LANG_IDS.map((id) => `/${id}`)].map((path) => ({
        url: `${SITE_URL}${path || '/'}`,
        changeFrequency: 'monthly' as const,
        priority: path ? 1 : 0.5,
        alternates: { languages: languages('') },
    }));
    const cities = LANG_IDS.flatMap((lang) =>
        CITY_IDS.map((city) => ({
            url: `${SITE_URL}/${lang}/${city}`,
            lastModified: PRICE_INDEX.generatedAt,
            changeFrequency: 'weekly' as const,
            priority: 0.9,
            alternates: { languages: languages(`/${city}`) },
        })),
    );
    return [...home, ...cities];
}
