import type { Dictionary } from './types';

const dict: Dictionary = {
    meta: {
        title: 'Quartos e Quartos — Quanto custa arrendar um quarto em Lisboa e no Porto',
        description:
            'Preços reais de quartos para arrendar em Lisboa e no Porto, por bairro, e guias práticos para arrendar sem surpresas.',
    },
    demoBanner: 'Dados de demonstração: estes preços são inventados e servem apenas para testar o site.',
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
        cardMedian: 'Mediana {price} · {n} anúncios',
        seeIndex: 'Ver índice',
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
    index: {
        metaTitle: 'Preço de um quarto em {city} por bairro — Quartos e Quartos',
        metaDescription: 'Mediana do preço de arrendamento de um quarto em {city}, por bairro, em {month}.',
        breadcrumbHome: 'Início',
        h1: 'Quanto custa um quarto em {city}',
        heroLabel: 'Mediana de um quarto',
        perMonth: '/mês',
        heroSub: '{n} anúncios · {month}',
        heroRange: 'Metade dos quartos custa entre {p25} e {p75}',
        noData: 'Ainda estamos a recolher anúncios desta cidade. O índice aparece quando houver dados suficientes.',
        zonesTitle: 'Preço por bairro',
        zonesIntro: 'O ponto é a mediana; a barra vai do quartil inferior ao superior (metade dos anúncios).',
        colZone: 'Bairro',
        colRange: 'Intervalo',
        colMedian: 'Mediana',
        colN: 'Anúncios',
        colBills: 'Despesas incl.',
        legendMedian: 'Mediana',
        legendRange: 'Metade central dos anúncios',
        pendingTitle: 'Com menos de {min} anúncios este mês (sem mediana publicada):',
        trendTitle: 'Evolução mensal',
        trendEmpty: 'A evolução aparece a partir do segundo mês com pelo menos {min} anúncios.',
        trendAxis: 'Mediana (€/mês)',
        methodTitle: 'Como calculamos',
        method: [
            'Registamos manualmente anúncios de quartos publicados em portais como Idealista, Imovirtual e OLX.',
            'Só contam quartos individuais e suites com arrendamento mensal; quartos para duas pessoas ficam de fora.',
            'Publicamos a mediana de um bairro apenas quando há pelo menos 5 anúncios no mês.',
            'São preços pedidos, não preços pagos, e podem incluir ou não despesas.',
        ],
        updated: 'Atualizado em {date}',
    },
    footer: {
        contact: 'Contacto',
        disclaimer: 'Valores indicativos com base em anúncios publicados. Não é uma oferta de arrendamento.',
    },
};

export default dict;
