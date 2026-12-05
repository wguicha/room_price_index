import raw from '../data/precios.json';
import type { CityId } from './cities';

/** Estructura de data/precios.json (la genera pipeline/build_index.py). */
export interface ZoneStats {
    id: string;
    name: string;
    concelho: string;
    n: number;
    median: number | null;
    p25: number | null;
    p75: number | null;
    billsIncludedShare: number | null;
}

export interface TrendPoint {
    month: string;
    n: number;
    median: number | null;
}

export interface CityIndex {
    month: string | null;
    n: number;
    median: number | null;
    p25: number | null;
    p75: number | null;
    zones: ZoneStats[];
    trend: TrendPoint[];
}

export interface PriceIndex {
    generatedAt: string;
    /** true cuando el índice se generó con anuncios inventados (pipeline/make_demo_data.py). */
    demo?: boolean;
    minSample: number;
    currency: string;
    cities: Record<CityId, CityIndex>;
}

export const PRICE_INDEX = raw as PriceIndex;

assertNotDemoInProduction(PRICE_INDEX, process.env.VERCEL_ENV);

/** Frena el build si datos de demostración llegan al despliegue de producción. */
export function assertNotDemoInProduction(index: PriceIndex, vercelEnv: string | undefined): void {
    if (index.demo && vercelEnv === 'production') {
        throw new Error(
            'data/precios.json tiene datos de demostración (demo: true) y no se puede publicar en producción. ' +
                'Regenera el índice con datos reales: python pipeline/build_index.py',
        );
    }
}
export function getCityIndex(city: CityId, index: PriceIndex = PRICE_INDEX): CityIndex {
    return index.cities[city];
}

/** Zonas con mediana publicada y zonas con anuncios pero sin muestra suficiente. */
export function splitZones(city: CityIndex) {
    const published = city.zones.filter((z) => z.median !== null);
    const pending = city.zones.filter((z) => z.median === null && z.n > 0);
    return { published, pending };
}

/** Escala común del gráfico de rangos: de p25 mínimo a p75 máximo, redondeada a 50 €. */
export function rangeScale(zones: ZoneStats[]): { min: number; max: number } {
    const lows = zones.map((z) => z.p25 ?? z.median ?? 0);
    const highs = zones.map((z) => z.p75 ?? z.median ?? 0);
    const min = Math.floor(Math.min(...lows) / 50) * 50 - 50;
    const max = Math.ceil(Math.max(...highs) / 50) * 50 + 50;
    return { min: Math.max(0, min), max };
}

/** "2026-11" → "novembro de 2026" en el idioma dado. */
export function formatMonth(month: string, locale: string): string {
    const [y, m] = month.split('-').map(Number);
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
        new Date(Date.UTC(y, m - 1, 1)),
    );
}

export function formatEuros(value: number, locale: string): string {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
}

/** Sustituye {clave} en las plantillas de los diccionarios. */
export function fill(template: string, values: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? `{${k}}`));
}
