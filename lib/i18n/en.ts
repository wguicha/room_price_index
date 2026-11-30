import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Quartos e Quartos — What a room costs to rent in Lisbon and Porto',
        description:
            'Real room rental prices in Lisbon and Porto, neighbourhood by neighbourhood, plus practical guides to renting a room in Portugal.',
    },
    demoBanner: 'Demo data: these prices are made up and only used to test the site.',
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
        cardMedian: 'Median {price} · {n} listings',
        seeIndex: 'See the index',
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
    index: {
        metaTitle: 'Room rent in {city} by neighbourhood — Quartos e Quartos',
        metaDescription: 'Median asking rent for a room in {city}, neighbourhood by neighbourhood, for {month}.',
        breadcrumbHome: 'Home',
        h1: 'What a room costs in {city}',
        heroLabel: 'Median room rent',
        perMonth: '/month',
        heroSub: '{n} listings · {month}',
        heroRange: 'Half of all rooms cost between {p25} and {p75}',
        noData: 'We are still collecting listings for this city. The index appears once there is enough data.',
        zonesTitle: 'Rent by neighbourhood',
        zonesIntro: 'The dot is the median; the bar runs from the lower to the upper quartile (the middle half of listings).',
        colZone: 'Neighbourhood',
        colRange: 'Range',
        colMedian: 'Median',
        colN: 'Listings',
        colBills: 'Bills incl.',
        legendMedian: 'Median',
        legendRange: 'Middle half of listings',
        pendingTitle: 'Fewer than {min} listings this month (no median published):',
        trendTitle: 'Monthly trend',
        trendEmpty: 'The trend appears from the second month with at least {min} listings.',
        trendAxis: 'Median (€/month)',
        methodTitle: 'How we calculate it',
        method: [
            'We record room listings published on portals such as Idealista, Imovirtual and OLX by hand.',
            'Only single rooms and en-suites on monthly lets count; rooms priced for two people are left out.',
            'A neighbourhood median is published only when there are at least 5 listings that month.',
            'These are asking rents, not rents paid, and may or may not include bills.',
        ],
        updated: 'Updated {date}',
    },
    footer: {
        contact: 'Contact',
        disclaimer: 'Indicative figures based on published listings. Not a rental offer.',
    },
};

export default dict;
