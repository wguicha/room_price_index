export type CityId = 'lisboa' | 'porto';

export interface CityConfig {
    id: CityId;
    /** Nombre por idioma (en español es "Oporto", en inglés "Lisbon"). */
    name: { pt: string; es: string; en: string };
    /** Con su preposición: en portugués "em Lisboa" pero "no Porto". */
    inName: { pt: string; es: string; en: string };
}

export const CITIES: Record<CityId, CityConfig> = {
    lisboa: {
        id: 'lisboa',
        name: { pt: 'Lisboa', es: 'Lisboa', en: 'Lisbon' },
        inName: { pt: 'em Lisboa', es: 'en Lisboa', en: 'in Lisbon' },
    },
    porto: {
        id: 'porto',
        name: { pt: 'Porto', es: 'Oporto', en: 'Porto' },
        inName: { pt: 'no Porto', es: 'en Oporto', en: 'in Porto' },
    },
};

export const CITY_IDS = Object.keys(CITIES) as CityId[];
