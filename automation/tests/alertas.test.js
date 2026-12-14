// Tests del parser de alertas con extractos de correos reales de Idealista (4 dic 2026).
// Ejecutar: node --test automation/tests
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseAlerta, resolverZona, normalizar } = require('../idealista-alertas.gs');

// Catálogo de zonas como lo tiene la pestaña "Zonas" (desde data/zonas.csv).
const ZONAS = fs
  .readFileSync(path.join(__dirname, '../../data/zonas.csv'), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((l) => l.split(';'))
  .map(([ciudad, , nombre, , alias]) => ({
    ciudad,
    zona: nombre,
    claves: [nombre, ...(alias || '').split('|')].map(normalizar).filter(Boolean),
  }));

const url = (campaign, id) =>
  `[x](https://www.idealista.pt/imovel/${id}/?utm_medium=email&utm_campaign=${campaign}&utm_link=propertyNewLink)`;

const ALERTAS = {
  arroiosNuevo: {
    subject: 'Novo quarto na tua pesquisa: Quartos em Arroios!',
    date: new Date('2026-12-04T14:01:56Z'),
    body:
      ' Alertas\nQuarto na Rua António Pedro, 50, Alameda - Praça do Chile - Almirante Reis, Arroios 460 €/mês. Casa equipada, localizada perto da Portugália / IST, bem servida de transportes, comércio e serviços, ambiente tranquilo que pretendemos manter. Disponivel em janeiro Valor inclui ...\n' +
      url('express_newAd_rent_particular', 29561264) +
      '\n| 460 €/mês | Particular |',
  },
  arroiosBajada: {
    subject: 'Desceu o preço na tua pesquisa: Quartos em Arroios!',
    date: new Date('2026-12-04T14:00:54Z'),
    body:
      ' Alertas\nQuarto na Rua de Dona Estefânia, Estefânia, Arroios 525 €/mês. *** Residência de Estudantes - Estefânia | Saldanha Inserido em edifício residencial a 5 mins a pé do Saldanha que é o principal centro de comercio de Lisboa com todos os transpor...\n' +
      url('express_priceDrop_rent_professional', 35476551) +
      '\n| O preço deste anúncio baixou de 600€ a 525€ |',
  },
  paranhos: {
    subject: 'Novo quarto na tua pesquisa: Quartos em Paranhos!',
    date: new Date('2026-12-04T14:06:08Z'),
    body:
      ' Alertas\nQuarto na Rua do Amial, 357, Amial, Paranhos 350 €/mês. Excelente quarto individual para estudante, em uma casa próxima da Universidade Fernando Pessoa, ISEP e Pólo Universitário. O quarto tem móveis\n' +
      url('express_newAd_rent_particular', 11111111),
  },
  santoAntonio: {
    subject: 'Desceu o preço na tua pesquisa: Quartos em Santo António!',
    date: new Date('2026-12-04T14:24:26Z'),
    body:
      ' Alertas\nQuarto na Rua Luciano Cordeiro, Santa Marta - Campo de Santana, Santo António 510 €/mês. RESERVAS E PEDIDOS DE INFORMAÇÃO Para obter informações detalhadas e reservar online, clique abaixo do mapa em\n' +
      url('express_priceDrop_rent_professional', 22222222),
  },
  penha: {
    subject: 'Novo quarto na tua pesquisa: Quartos na Penha de França!',
    date: new Date('2026-12-04T14:27:38Z'),
    body:
      ' Alertas\nQuarto na Avenida Mouzinho de Albuquerque, 69, Alto de São João - Alto do Varejão, Penha de França 350 €/mês. Olá William Guicha, 1 anúncio publicado recentemente com os teus critérios Ver 2 fotos\n' +
      url('express_newAd_rent_particular', 33333333),
  },
};

test('anuncio nuevo de particular en Arroios', () => {
  const r = parseAlerta(ALERTAS.arroiosNuevo, ZONAS);
  assert.equal(r.ok, true);
  assert.equal(r.tipoAlerta, 'newAd');
  assert.equal(r.adId, '29561264');
  assert.deepEqual(r.fila, {
    fecha: '2026-12-04',
    ciudad: 'lisboa',
    zona: 'Arroios',
    precio_mes: 460,
    gastos_incluidos: '',
    tipo: '',
    fuente: 'idealista',
    url: 'https://www.idealista.pt/imovel/29561264/',
    notas: 'particular',
  });
});

test('residencia de estudiantes va a revisar, con la bajada de precio anotada', () => {
  const r = parseAlerta(ALERTAS.arroiosBajada, ZONAS);
  assert.equal(r.ok, false);
  assert.match(r.motivo, /residencia/);
  assert.equal(r.tipoAlerta, 'priceDrop');
  assert.equal(r.fila.precio_mes, 525);
  assert.equal(r.fila.zona, 'Arroios');
  assert.equal(r.fila.notas, 'profissional · bajó de 600 €');
});

test('Porto: Paranhos', () => {
  const r = parseAlerta(ALERTAS.paranhos, ZONAS);
  assert.equal(r.ok, true);
  assert.equal(r.fila.ciudad, 'porto');
  assert.equal(r.fila.zona, 'Paranhos');
  assert.equal(r.fila.precio_mes, 350);
});

test('Santo António y Penha de França (nombres con tilde)', () => {
  const a = parseAlerta(ALERTAS.santoAntonio, ZONAS);
  const b = parseAlerta(ALERTAS.penha, ZONAS);
  assert.equal(a.ok, true);
  assert.equal(a.fila.zona, 'Santo António');
  assert.equal(a.tipoAlerta, 'priceDrop');
  assert.equal(b.ok, true);
  assert.equal(b.fila.zona, 'Penha de França');
  assert.equal(b.fila.precio_mes, 350);
});

test('precios con separador de miles', () => {
  const alerta = {
    ...ALERTAS.penha,
    body: ALERTAS.penha.body.replace('350 €/mês', '1.050 €/mês'),
  };
  assert.equal(parseAlerta(alerta, ZONAS).fila.precio_mes, 1050);
});

test('gastos y suite a partir de la descripción', () => {
  const alerta = {
    ...ALERTAS.paranhos,
    body: ALERTAS.paranhos.body.replace('O quarto tem móveis', 'Suite com casa de banho privativa, despesas incluídas'),
  };
  const r = parseAlerta(alerta, ZONAS);
  assert.equal(r.fila.tipo, 'suite');
  assert.equal(r.fila.gastos_incluidos, 'si');
});

test('freguesia agrupada del centro de Porto: va a la zona Centro', () => {
  const agrupada = 'Cedofeita - Santo Ildefonso - Sé - Miragaia - São Nicolau - Vitória';
  for (const barrio of ['Ribeira', 'Cedofeita', 'Casa da Música', 'Constituição']) {
    assert.equal(resolverZona(['Rua X', barrio, agrupada], ZONAS).zona, 'Centro');
  }
});

test('duplo: "cama de casal" y el barrio "Casal Vistoso" no cuentan', () => {
  const { esDuplo } = require('../idealista-alertas.gs');
  assert.equal(esDuplo(normalizar('O quarto Cama de casal com roupa de cama e toalhas')), false);
  assert.equal(esDuplo(normalizar('Quarto com cama individual ou de casal ( a escolher), para uma só pessoa.')), false);
  assert.equal(esDuplo(normalizar('Quarto ideal para casal, 2 roupeiros')), true);
  assert.equal(esDuplo(normalizar('Confortável quarto duplo interior em apartamento')), true);
  assert.equal(esDuplo(normalizar('Preço para 2 pessoas 700€')), true);
  const r = parseAlerta({
    subject: 'Novo quarto na tua pesquisa: Quartos no Areeiro!',
    date: new Date('2026-12-10T10:00:00Z'),
    body: ' Alertas\nQuarto no Praça Bernardo Santareno, 2, Casal Vistoso, Areeiro 750 €/mês. Quarto Principal, Com varanda...\n' +
      url('express_newAd_rent_particular', 1234),
  }, ZONAS);
  assert.equal(r.ok, true, r.motivo);
  assert.equal(r.fila.zona, 'Areeiro');
});

// Texto tal como lo entrega getPlainBody() en Apps Script: líneas cortadas a ~76 caracteres.
const PLAIN = {
  penha: {
    subject: 'Novo quarto na tua pesquisa: Quartos na Penha de França!',
    date: new Date('2026-12-04T14:27:38Z'),
    body:
      ' Alertas\nQuarto na Avenida Mouzinho de Albuquerque, 69, Alto de São João - Alto do \nVarejão, Penha de França 350 €/mês. \n<https://www.idealista.pt/imovel/35523570/?utm_campaign=express_newAd_rent_particular>\nOlá William Guicha,\n1 anúncio publicado recentemente com os teus critérios \n<https://www.idealista.pt/imovel/35523570/?utm_link=propertyNewLink>',
  },
  santoAntonio: {
    subject: 'Desceu o preço na tua pesquisa: Quartos em Santo António!',
    date: new Date('2026-12-04T14:24:26Z'),
    body:
      ' Alertas\nQuarto na Rua Luciano Cordeiro, Santa Marta - Campo de Santana, Santo \nAntónio 510 €/mês. RESERVAS E PEDIDOS DE INFORMAÇÃO Para obter informações \ndetalhadas e reservar online, clique abaixo do mapa em “Link Adicional”. \nTERMOS E CONDIÇÕES DE ALOJAMENTO: - Data de Dispon... \n<https://www.idealista.pt/imovel/35376938/?utm_campaign=express_priceDrop_rent_professional>\nOlá William Guicha,\nO preço deste anúncio baixou de 540€ a 510€ \n',
  },
  residencia: {
    subject: 'Desceu o preço na tua pesquisa: Quartos em Arroios!',
    date: new Date('2026-12-04T14:00:54Z'),
    body:
      ' Alertas\nQuarto na Rua de Dona Estefânia, Estefânia, Arroios 525 €/mês. *** \nResidência de Estudantes - Estefânia | Saldanha Inserido em edifício \nresidencial a 5 mins a pé do Saldanha que é o principal centro de comercio \nde Lisboa com todos os transpor... \n<https://www.idealista.pt/imovel/35476551/?utm_campaign=express_priceDrop_rent_professional>\nOlá William Guicha,\nO preço deste anúncio baixou de 600€ a 525€ \n',
  },
};

test('getPlainBody: zona partida en dos líneas', () => {
  const a = parseAlerta(PLAIN.penha, ZONAS);
  assert.equal(a.ok, true, a.motivo);
  assert.equal(a.fila.zona, 'Penha de França');
  assert.equal(a.fila.precio_mes, 350);
  assert.equal(a.fila.url, 'https://www.idealista.pt/imovel/35523570/');
  const b = parseAlerta(PLAIN.santoAntonio, ZONAS);
  assert.equal(b.ok, true, b.motivo);
  assert.equal(b.fila.zona, 'Santo António');
  assert.equal(b.fila.precio_mes, 510);
  assert.equal(b.fila.notas, 'profissional · bajó de 540 €');
});

test('getPlainBody: la residencia en la segunda línea va a revisar', () => {
  const r = parseAlerta(PLAIN.residencia, ZONAS);
  assert.equal(r.ok, false);
  assert.match(r.motivo, /residencia/);
});

test('correo sin formato conocido no inventa datos', () => {
  const r = parseAlerta({ subject: 'Bem-vindo ao idealista', body: 'Olá', date: new Date() }, ZONAS);
  assert.equal(r.ok, false);
  assert.match(r.motivo, /formato/);
  assert.equal(r.fila.precio_mes, '');
});
