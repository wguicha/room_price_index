import { describe, expect, it } from 'vitest';
import { getDictionary, hreflangAlternates, LANG_IDS, langFromAcceptLanguage } from './locales';

describe('langFromAcceptLanguage', () => {
    it('elige por prioridad q', () => {
        expect(langFromAcceptLanguage('en;q=0.5,es-CO;q=0.9')).toBe('es');
    });
    it('reconoce variantes regionales', () => {
        expect(langFromAcceptLanguage('pt-BR,pt;q=0.9')).toBe('pt');
        expect(langFromAcceptLanguage('en-GB')).toBe('en');
    });
    it('devuelve null si no hay idioma soportado o no hay cabecera', () => {
        expect(langFromAcceptLanguage('fr-FR,de;q=0.8')).toBeNull();
        expect(langFromAcceptLanguage(null)).toBeNull();
    });
});

describe('diccionarios', () => {
    it('todos los idiomas tienen las mismas claves', () => {
        const keys = (o: object, prefix = ''): string[] =>
            Object.entries(o).flatMap(([k, v]) =>
                v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
            );
        const reference = keys(getDictionary('pt')).sort();
        for (const id of LANG_IDS) expect(keys(getDictionary(id)).sort()).toEqual(reference);
    });
    it('todas las guías tienen el mismo número de entradas', () => {
        const n = getDictionary('pt').guides.items.length;
        for (const id of LANG_IDS) expect(getDictionary(id).guides.items).toHaveLength(n);
    });
});

describe('hreflangAlternates', () => {
    it('raíz con x-default en /', () => {
        expect(hreflangAlternates()).toEqual({ 'pt-PT': '/pt', 'es-ES': '/es', en: '/en', 'x-default': '/' });
    });
    it('subruta con x-default en portugués', () => {
        expect(hreflangAlternates('/lisboa')['x-default']).toBe('/pt/lisboa');
    });
});

describe('nombre de ciudad con preposición', () => {
    it('usa "no Porto" en portugués y "en Oporto" en español', async () => {
        const { CITIES } = await import('./cities');
        const { fill } = await import('./priceIndex');
        expect(fill(getDictionary('pt').index.h1, { inCity: CITIES.porto.inName.pt })).toBe('Quanto custa um quarto no Porto');
        expect(fill(getDictionary('pt').index.h1, { inCity: CITIES.lisboa.inName.pt })).toBe('Quanto custa um quarto em Lisboa');
        expect(fill(getDictionary('es').index.h1, { inCity: CITIES.porto.inName.es })).toBe('Cuánto cuesta un quarto en Oporto');
        expect(fill(getDictionary('en').index.metaTitle, { inCity: CITIES.lisboa.inName.en })).toMatch(/^Room rent in Lisbon by/);
    });
});
