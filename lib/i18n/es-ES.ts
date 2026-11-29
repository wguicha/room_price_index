import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Quartos e Quartos — Cuánto cuesta alquilar una habitación en Lisboa y Oporto',
        description:
            'Precios reales de habitaciones (quartos) en alquiler en Lisboa y Oporto, por barrio, y guías prácticas para alquilar sin sorpresas.',
    },
    tagline: 'Precios de habitaciones, barrio a barrio',
    langLabel: 'Idioma',
    hero: {
        eyebrow: 'Lisboa · Oporto',
        h1: '¿Cuánto cuesta un quarto en tu barrio?',
        intro: 'Medianas de precio por barrio, actualizadas cada mes, y guías para alquilar una habitación en Portugal con seguridad.',
    },
    cities: {
        title: 'Elige la ciudad',
        comingSoon: 'Índice de precios próximamente',
        blurbs: {
            lisboa: 'Arroios, Alvalade, Benfica, Almada, Amadora y más.',
            porto: 'Cedofeita, Bonfim, Paranhos, Matosinhos, Gaia y más.',
        },
    },
    guides: {
        title: 'Guías para alquilar un quarto',
        intro: 'Lo que necesitas saber antes de pagar la primera renta.',
        items: [
            { title: 'Contrato y recibos de renta', text: 'Qué debe incluir el contrato y cómo pedir recibos electrónicos.' },
            { title: 'Alquilar sin NIF', text: 'Por qué te lo piden, cómo conseguirlo y qué hacer mientras tanto.' },
            { title: 'Estafas comunes', text: 'Señales de alerta en anuncios y pedidos de pago por adelantado.' },
        ],
    },
    footer: {
        contact: 'Contacto',
        disclaimer: 'Valores orientativos basados en anuncios publicados. No es una oferta de alquiler.',
    },
};

export default dict;
