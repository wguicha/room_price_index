export type CityId = 'lisboa' | 'porto';

export interface CityConfig {
    id: CityId;
    /** Nombre por idioma (en español es "Oporto", en inglés "Lisbon"). */
    name: { pt: string; es: string; en: string };
}

export const CITIES: Record<CityId, CityConfig> = {
    lisboa: { id: 'lisboa', name: { pt: 'Lisboa', es: 'Lisboa', en: 'Lisbon' } },
    porto: { id: 'porto', name: { pt: 'Porto', es: 'Oporto', en: 'Porto' } },
};

export const CITY_IDS = Object.keys(CITIES) as CityId[];
