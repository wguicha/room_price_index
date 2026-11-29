export interface Dictionary {
    meta: { title: string; description: string };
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
        blurbs: Record<'lisboa' | 'porto', string>;
    };
    guides: {
        title: string;
        intro: string;
        items: { title: string; text: string }[];
    };
    footer: { contact: string; disclaimer: string };
}
