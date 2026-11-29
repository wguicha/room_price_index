import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Quartos e Quartos — Quanto custa arrendar um quarto em Lisboa e no Porto',
        description:
            'Preços reais de quartos para arrendar em Lisboa e no Porto, por bairro, e guias práticos para arrendar sem surpresas.',
    },
    tagline: 'Preços de quartos, bairro a bairro',
    langLabel: 'Idioma',
    hero: {
        eyebrow: 'Lisboa · Porto',
        h1: 'Quanto custa um quarto no teu bairro?',
        intro: 'Medianas de preço por bairro, atualizadas todos os meses, e guias para arrendar um quarto com segurança.',
    },
    cities: {
        title: 'Escolhe a cidade',
        comingSoon: 'Índice de preços em breve',
        blurbs: {
            lisboa: 'Arroios, Alvalade, Benfica, Almada, Amadora e mais.',
            porto: 'Cedofeita, Bonfim, Paranhos, Matosinhos, Gaia e mais.',
        },
    },
    guides: {
        title: 'Guias para arrendar um quarto',
        intro: 'O que precisas de saber antes de pagar a primeira renda.',
        items: [
            { title: 'Contrato e recibos de renda', text: 'O que deve constar no contrato e como pedir recibos eletrónicos.' },
            { title: 'Arrendar sem NIF', text: 'Porque te pedem NIF, como obtê-lo e o que fazer entretanto.' },
            { title: 'Burlas comuns', text: 'Sinais de alerta em anúncios e pedidos de pagamento antecipado.' },
        ],
    },
    footer: {
        contact: 'Contacto',
        disclaimer: 'Valores indicativos com base em anúncios publicados. Não é uma oferta de arrendamento.',
    },
};

export default dict;
