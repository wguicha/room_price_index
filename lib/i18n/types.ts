export interface Dictionary {
    meta: { title: string; description: string };
    demoBanner: string;
    tagline: string;
    langLabel: string;
    hero: {
        eyebrow: string;
        h1: string;
        intro: string;
    };
    cities: {
        title: string;
        comingSoon: string;
        /** Ej.: "Mediana {price} · {n} anúncios" */
        cardMedian: string;
        seeIndex: string;
        blurbs: Record<'lisboa' | 'porto', string>;
    };
    index: {
        /** {city} */
        metaTitle: string;
        /** {city} {month} */
        metaDescription: string;
        breadcrumbHome: string;
        /** {city} */
        h1: string;
        heroLabel: string;
        perMonth: string;
        /** {n} {month} */
        heroSub: string;
        /** {p25} {p75} */
        heroRange: string;
        noData: string;
        zonesTitle: string;
        zonesIntro: string;
        colZone: string;
        colRange: string;
        colMedian: string;
        colN: string;
        colBills: string;
        legendMedian: string;
        legendRange: string;
        /** {min} */
        pendingTitle: string;
        trendTitle: string;
        /** {min} */
        trendEmpty: string;
        trendAxis: string;
        methodTitle: string;
        method: string[];
        /** {date} */
        updated: string;
    };
    guides: {
        title: string;
        intro: string;
        items: { title: string; text: string }[];
    };
    footer: { contact: string; disclaimer: string };
}
