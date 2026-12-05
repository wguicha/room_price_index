import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Quartos e Quartos — Cuánto cuesta alquilar una habitación en Lisboa y Oporto',
        description:
            'Precios reales de habitaciones (quartos) en alquiler en Lisboa y Oporto, por barrio, y guías prácticas para alquilar sin sorpresas.',
    },
    demoBanner: 'Datos de demostración: estos precios son inventados y solo sirven para probar el sitio.',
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
        cardMedian: 'Mediana {price} · {n} anuncios',
        seeIndex: 'Ver índice',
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
    index: {
        metaTitle: 'Precio de una habitación en {city} por barrio — Quartos e Quartos',
        metaDescription: 'Mediana del alquiler de una habitación (quarto) en {city}, por barrio, en {month}.',
        breadcrumbHome: 'Inicio',
        h1: 'Cuánto cuesta un quarto en {city}',
        heroLabel: 'Mediana de un quarto',
        perMonth: '/mes',
        heroSub: '{n} anuncios · {month}',
        heroRange: 'La mitad de los quartos cuesta entre {p25} y {p75}',
        noData: 'Todavía estamos recogiendo anuncios de esta ciudad. El índice aparece cuando haya datos suficientes.',
        zonesTitle: 'Precio por barrio',
        zonesIntro: 'El punto es la mediana; la barra va del cuartil inferior al superior (la mitad de los anuncios).',
        colZone: 'Barrio',
        colRange: 'Rango',
        colMedian: 'Mediana',
        colN: 'Anuncios',
        colBills: 'Gastos incl.',
        legendMedian: 'Mediana',
        legendRange: 'Mitad central de los anuncios',
        pendingTitle: 'Con menos de {min} anuncios este mes (sin mediana publicada):',
        trendTitle: 'Evolución mensual',
        trendEmpty: 'La evolución aparece a partir del segundo mes con al menos {min} anuncios.',
        trendAxis: 'Mediana (€/mes)',
        methodTitle: 'Cómo lo calculamos',
        method: [
            'Registramos a mano anuncios de quartos publicados en portales como Idealista, Imovirtual y OLX.',
            'Solo cuentan habitaciones individuales y suites con alquiler mensual; las habitaciones para dos quedan fuera.',
            'Publicamos la mediana de un barrio solo cuando hay al menos 5 anuncios en el mes.',
            'Son precios pedidos, no pagados, y pueden incluir o no los gastos.',
        ],
        updated: 'Actualizado el {date}',
    },
    footer: {
        contact: 'Contacto',
        disclaimer: 'Valores orientativos basados en anuncios publicados. No es una oferta de alquiler.',
    },
};

export default dict;
