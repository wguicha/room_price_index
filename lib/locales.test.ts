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
