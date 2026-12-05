import { describe, expect, it } from 'vitest';
import {
    assertNotDemoInProduction,
    fill,
    formatMonth,
    rangeScale,
    splitZones,
    type CityIndex,
    type PriceIndex,
    type ZoneStats,
} from './priceIndex';

const zone = (id: string, n: number, median: number | null, p25: number | null, p75: number | null): ZoneStats => ({
    id,
    name: id,
    concelho: 'Lisboa',
    n,
    median,
    p25,
    p75,
    billsIncludedShare: null,
});

describe('priceIndex', () => {
    it('separa zonas publicadas, pendientes y sin anuncios', () => {
        const city: CityIndex = {
            month: '2026-11',
            n: 8,
            median: 500,
            p25: 450,
            p75: 600,
            zones: [zone('arroios', 5, 630, 400, 650), zone('alvalade', 3, null, null, null), zone('ajuda', 0, null, null, null)],
            trend: [],
        };
        const { published, pending } = splitZones(city);
        expect(published.map((z) => z.id)).toEqual(['arroios']);
        expect(pending.map((z) => z.id)).toEqual(['alvalade']);
    });

    it('la escala de rangos cubre todos los cuartiles con margen y redondeo a 50', () => {
        expect(rangeScale([zone('a', 5, 630, 400, 650), zone('b', 5, 520, 470, 560)])).toEqual({ min: 350, max: 700 });
    });

    it('rellena plantillas y deja visibles las claves que faltan', () => {
        expect(fill('Mediana {price} · {n}', { price: '630 €', n: 5 })).toBe('Mediana 630 € · 5');
        expect(fill('{x}', {})).toBe('{x}');
    });

    it('formatea el mes en cada idioma', () => {
        expect(formatMonth('2026-11', 'pt-PT')).toBe('novembro de 2026');
        expect(formatMonth('2026-11', 'es-ES')).toBe('noviembre de 2026');
        expect(formatMonth('2026-11', 'en')).toBe('November 2026');
    });

    it('bloquea los datos de demostración solo en producción', () => {
        const demo = { demo: true } as PriceIndex;
        expect(() => assertNotDemoInProduction(demo, 'production')).toThrow(/demostración/);
        expect(() => assertNotDemoInProduction(demo, 'preview')).not.toThrow();
        expect(() => assertNotDemoInProduction(demo, undefined)).not.toThrow();
        expect(() => assertNotDemoInProduction({ demo: false } as PriceIndex, 'production')).not.toThrow();
    });
});
