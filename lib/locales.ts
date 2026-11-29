import type { Dictionary } from './i18n/types';
import ptPT from './i18n/pt-PT';
import esES from './i18n/es-ES';
import en from './i18n/en';

export const SITE_URL = 'https://www.quartosequartos.com';
export const SITE_NAME = 'quartosequartos.com';

export type LangId = 'pt' | 'es' | 'en';

export interface LocaleConfig {
    id: LangId;
    /** Etiqueta BCP 47 para lang, hreflang e Intl. */
    locale: string;
    /** Nombre del idioma en su propio idioma, para el selector. */
    label: string;
}

export const LOCALES: Record<LangId, LocaleConfig> = {
    pt: { id: 'pt', locale: 'pt-PT', label: 'Português' },
    es: { id: 'es', locale: 'es-ES', label: 'Español' },
    en: { id: 'en', locale: 'en', label: 'English' },
};

export const LANG_IDS = Object.keys(LOCALES) as LangId[];

/** El portugués es el idioma por defecto (x-default) del sitio. */
export const DEFAULT_LANG: LangId = 'pt';

const DICTIONARIES: Record<LangId, Dictionary> = { pt: ptPT, es: esES, en };

export function isLangId(value: string): value is LangId {
    return (LANG_IDS as string[]).includes(value);
}

export function getDictionary(id: LangId): Dictionary {
    return DICTIONARIES[id];
}

/** Mapa hreflang → ruta para una subruta (p. ej. '' o '/lisboa'), incluido x-default. */
export function hreflangAlternates(subpath = ''): Record<string, string> {
    const langs: Record<string, string> = {};
    for (const id of LANG_IDS) langs[LOCALES[id].locale] = `/${id}${subpath}`;
    langs['x-default'] = subpath ? `/${DEFAULT_LANG}${subpath}` : '/';
    return langs;
}

/** Elige el idioma a partir de Accept-Language: es → es, pt → pt, en → en. */
export function langFromAcceptLanguage(header: string | null): LangId | null {
    if (!header) return null;
    const tags = header
        .split(',')
        .map((part) => {
            const [tag, q] = part.trim().split(';q=');
            return { tag: tag.toLowerCase(), q: q ? parseFloat(q) : 1 };
        })
        .filter((t) => t.tag && !Number.isNaN(t.q))
        .sort((a, b) => b.q - a.q);
    for (const { tag } of tags) {
        const base = tag.split('-')[0];
        if (isLangId(base)) return base;
    }
    return null;
}
