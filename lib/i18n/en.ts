import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Quartos e Quartos — What a room costs to rent in Lisbon and Porto',
        description:
            'Real room rental prices in Lisbon and Porto, neighbourhood by neighbourhood, plus practical guides to renting a room in Portugal.',
    },
    tagline: 'Room prices, neighbourhood by neighbourhood',
    langLabel: 'Language',
    hero: {
        eyebrow: 'Lisbon · Porto',
        h1: 'What does a room cost in your neighbourhood?',
        intro: 'Median room prices by neighbourhood, updated monthly, and guides to renting a room in Portugal safely.',
    },
    cities: {
        title: 'Choose a city',
        comingSoon: 'Price index coming soon',
        blurbs: {
            lisboa: 'Arroios, Alvalade, Benfica, Almada, Amadora and more.',
            porto: 'Cedofeita, Bonfim, Paranhos, Matosinhos, Gaia and more.',
        },
    },
    guides: {
        title: 'Guides to renting a room',
        intro: 'What to know before you pay your first month’s rent.',
        items: [
            { title: 'Contracts and rent receipts', text: 'What the contract should include and how to ask for electronic receipts.' },
            { title: 'Renting without a NIF', text: 'Why landlords ask for one, how to get it and what to do meanwhile.' },
            { title: 'Common scams', text: 'Red flags in listings and requests for upfront payments.' },
        ],
    },
    footer: {
        contact: 'Contact',
        disclaimer: 'Indicative figures based on published listings. Not a rental offer.',
    },
};

export default dict;
