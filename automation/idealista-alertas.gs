/**
 * Alertas de Idealista → hoja "Índice quartos – anuncios".
 *
 * Instalación (una sola vez): abre el proyecto en script.google.com, elige la función
 * `instalar` y pulsa Ejecutar. Acepta los permisos (Gmail y Hojas). Desde ahí corre sola
 * cada hora. Funciona igual pegado dentro de la hoja (Extensiones → Apps Script).
 *
 * Qué hace en cada corrida:
 *   - Lee las alertas "Novo quarto…" y "Desceu o preço…" que llegan a williamalbertoguicha+quartos@gmail.com.
 *   - Extrae fecha, ciudad, zona, precio, tipo, gastos, url y notas.
 *   - Agrega una fila en "anuncios". Si el anuncio ya está ese mes, no lo duplica; si bajó de
 *     precio, actualiza el precio de su fila.
 *   - Lo dudoso (zona no reconocida, residencias, varios anuncios en un correo) va a la pestaña
 *     "revisar" con el motivo, para que decidas tú.
 *   - Quita el correo de la bandeja de entrada y le pone la etiqueta "quartos-alertas/procesados".
 *   - Mueve a la papelera los procesados con más de DIAS_GUARDAR días (Gmail los borra del todo
 *     30 días después).
 */

const CONFIG = {
  // Hoja "Índice quartos – anuncios" en Google Drive.
  HOJA_ID: '17SATk2qP6uNjKzPFnewIKSyzuS8njG9R9rEzHhBT3BY',
  ALIAS: 'williamalbertoguicha+quartos@gmail.com',
  ETIQUETA: 'quartos-alertas/procesados',
  HOJA_ANUNCIOS: 'anuncios',
  HOJA_REVISAR: 'revisar',
  HOJA_ZONAS: 'Zonas',
  DIAS_GUARDAR: 7,
  MAX_HILOS_POR_CORRIDA: 100,
};

const COLUMNAS = ['fecha', 'ciudad', 'zona', 'precio_mes', 'gastos_incluidos', 'tipo', 'fuente', 'url', 'notas'];

// ---------------------------------------------------------------------------
// Entrada: instalación y corrida
// ---------------------------------------------------------------------------

function instalar() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'procesarAlertas')
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('procesarAlertas').timeBased().everyHours(1).create();
  hojaRevisar_();
  GmailApp.getUserLabelByName(CONFIG.ETIQUETA) || GmailApp.createLabel(CONFIG.ETIQUETA);
  procesarAlertas();
}

function procesarAlertas() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30 * 1000)) return;
  try {
    const ss = libro_();
    const anuncios = ss.getSheetByName(CONFIG.HOJA_ANUNCIOS);
    const revisar = hojaRevisar_();
    const zonas = leerZonas_(ss.getSheetByName(CONFIG.HOJA_ZONAS));
    const etiqueta = GmailApp.getUserLabelByName(CONFIG.ETIQUETA) || GmailApp.createLabel(CONFIG.ETIQUETA);
    const indice = indiceAnuncios_(anuncios);
    const enRevisar = indiceRevisar_(revisar);

    const query =
      `to:${CONFIG.ALIAS} from:idealista.pt (subject:"Novo quarto" OR subject:"Desceu o preço") ` +
      `-label:${CONFIG.ETIQUETA.replace('/', '-')}`;
    const hilos = GmailApp.search(query, 0, CONFIG.MAX_HILOS_POR_CORRIDA);
    let nuevas = 0, actualizadas = 0, aRevisar = 0;

    hilos.forEach((hilo) => {
      hilo.getMessages().forEach((msg) => {
        const r = parseAlerta({
          subject: msg.getSubject(),
          body: msg.getPlainBody(),
          html: msg.getBody(),
          date: msg.getDate(),
        }, zonas);
        const clave = `${r.adId}|${r.fila.fecha.slice(0, 7)}`;
        if (!r.ok) {
          // Gmail junta las alertas de una búsqueda en una conversación y la conversación se
          // relee entera cuando llega un correo nuevo: cada anuncio entra a "revisar" una vez al mes.
          const k = r.adId ? clave : msg.getId();
          if (enRevisar[k] || indice[clave]) return;
          revisar.appendRow([...filaParaHoja_(r.fila), r.motivo, msg.getId()]);
          enRevisar[k] = true;
          aRevisar++;
          return;
        }
        const existente = indice[clave];
        if (existente) {
          if (r.tipoAlerta === 'priceDrop') {
            anuncios.getRange(existente.fila, 4).setValue(r.fila.precio_mes);
            const notas = anuncios.getRange(existente.fila, 9);
            const actuales = String(notas.getValue());
            // La misma alerta puede llegar dos veces: no repetir la nota.
            if (!actuales.includes(r.fila.notas)) notas.setValue(`${actuales} ${r.fila.notas}`.trim());
            actualizadas++;
          }
          return;
        }
        anuncios.appendRow(filaParaHoja_(r.fila));
        indice[clave] = { fila: anuncios.getLastRow() };
        nuevas++;
      });
      hilo.addLabel(etiqueta);
      hilo.moveToArchive();
    });

    limpiarAntiguos_();
    console.log(`Hilos: ${hilos.length} · nuevas: ${nuevas} · actualizadas: ${actualizadas} · a revisar: ${aRevisar}`);
  } finally {
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------------------
// Lógica pura (sin servicios de Google): se prueba en automation/tests
// ---------------------------------------------------------------------------

/** Normaliza para comparar: minúsculas, sin tildes, espacios simples. */
function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[\s\-_]+/g, ' ')
    .trim();
}

/**
 * Convierte una alerta en una fila del índice.
 * @param {{subject: string, body: string, html?: string, date: Date}} alerta
 * @param {Array<{ciudad: string, zona: string, claves: string[]}>} zonas
 */
function parseAlerta(alerta, zonas) {
  const texto = `${alerta.body || ''}\n${alerta.html || ''}`;
  const tipoAlerta = /priceDrop|Desceu o pre/i.test(texto + alerta.subject) ? 'priceDrop' : 'newAd';
  const anunciante = /_professional/.test(texto) ? 'profissional' : /_particular/.test(texto) ? 'particular' : '';
  const ids = Array.from(new Set((texto.match(/idealista\.pt\/imovel\/(\d+)/g) || []).map((m) => m.match(/\d+$/)[0])));
  const fecha = Utilities_formatDate(alerta.date);

  const base = {
    fecha,
    ciudad: '',
    zona: '',
    precio_mes: '',
    gastos_incluidos: '',
    tipo: '',
    fuente: 'idealista',
    url: ids.length ? `https://www.idealista.pt/imovel/${ids[0]}/` : '',
    notas: '',
  };

  // Encabezado del correo, antes del primer enlace o del saludo:
  // "Quarto na <calle>, <barrio>, <freguesia> 460 €/mês. <inicio de la descripción>…"
  // getPlainBody() de Apps Script corta las líneas a ~76 caracteres: se unen antes de leer.
  const encabezado = (alerta.body || '')
    .split(/<https?:|\[[^\]]*\]\(https?:|Olá /)[0]
    .replace(/\s*\n\s*/g, ' ');
  const cabecera = encabezado.match(/Quarto (?:n[ao]s?|em) (.+?)\s+(\d[\d.\s]*)\s*€\/m[eê]s/i);
  if (!cabecera || !ids.length) {
    return { ok: false, motivo: 'formato de correo no reconocido', fila: base, tipoAlerta };
  }
  const partes = cabecera[1].split(',').map((p) => p.trim()).filter(Boolean);
  const precio = Number(cabecera[2].replace(/[.\s]/g, ''));
  const descripcion = encabezado.slice(cabecera.index + cabecera[0].length);

  const fila = Object.assign({}, base, { precio_mes: precio });
  const notas = [];
  if (anunciante) notas.push(anunciante);
  const bajada = texto.match(/baixou de\s*([\d.]+)\s*€\s*a\s*([\d.]+)\s*€/i);
  if (bajada) notas.push(`bajó de ${bajada[1]} €`);

  // Zona: se prueba de la freguesia (último tramo) hacia la calle.
  const zona = resolverZona(partes, zonas);
  if (zona) {
    fila.ciudad = zona.ciudad;
    fila.zona = zona.zona;
  }

  // Tipo y gastos a partir de la descripción (es un extracto: si no lo dice, queda vacío).
  // Solo la descripción: la dirección trae nombres como "Casal Vistoso" (un barrio de Areeiro).
  const desc = normalizar(descripcion);
  if (/casa de banho privativa|wc privativo|banho privado|\bsuite\b/.test(desc)) fila.tipo = 'suite';
  if (/despesas (nao incluidas|a parte|extra)|\+ ?despesas|acresce(m)? despesas/.test(desc)) fila.gastos_incluidos = 'no';
  else if (/(despesas|contas) incluidas|inclui (as )?(despesas|contas)|tudo incluido/.test(desc)) fila.gastos_incluidos = 'si';
  fila.notas = notas.join(' · ');

  // Casos que decide la persona.
  if (ids.length > 1) return { ok: false, motivo: `el correo trae ${ids.length} anuncios; solo se leyó el primero`, fila, tipoAlerta, adId: ids[0] };
  if (!zona) return { ok: false, motivo: `zona no reconocida: "${partes.slice(-2).join(', ')}"`, fila, tipoAlerta, adId: ids[0] };
  if (/residencia|\bresidence\b|coliving|co living|student housing/.test(desc)) return { ok: false, motivo: 'parece residencia o coliving', fila, tipoAlerta, adId: ids[0] };
  if (esDuplo(desc)) return { ok: false, motivo: 'puede ser para dos personas (duplo)', fila, tipoAlerta, adId: ids[0] };
  if (!(precio >= 150 && precio <= 2500)) return { ok: false, motivo: `precio fuera de rango: ${precio}`, fila, tipoAlerta, adId: ids[0] };

  return { ok: true, fila, tipoAlerta, adId: ids[0] };
}

/**
 * ¿El anuncio es para dos personas? "Cama de casal" es solo una cama doble y no cuenta.
 * @param {string} desc descripción ya normalizada
 */
function esDuplo(desc) {
  const sinCama = desc.replace(/cama (de )?casal/g, '');
  return /\bquarto duplo\b|para (um )?casal\b|para (2|duas) pessoas|(preco|valor|renda) (por|para) (o )?casal|\bcasal\b.{0,25}\d+ ?(€|eur)|\b(2|duas) pessoas\b.{0,25}\d+ ?(€|eur)/.test(sinCama)
    && !/para (uma )?(so|unica) pessoa|1 pessoa\b/.test(sinCama);
}

/**
 * Busca la zona recorriendo los tramos de la dirección desde el final (freguesia → barrio → calle).
 * La freguesia agrupada del centro de Porto ("Cedofeita - Santo Ildefonso - Sé…") es la zona Centro.
 */
function resolverZona(partes, zonas) {
  for (let i = partes.length - 1; i >= 0; i--) {
    const tramo = normalizar(partes[i]);
    const z = zonas.find((zona) => zona.claves.includes(tramo));
    if (z) return z;
  }
  return null;
}

function Utilities_formatDate(date) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  // Hora de Lisboa ≈ UTC (±1 h); para el día basta.
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

// ---------------------------------------------------------------------------
// Ayudantes de hoja y Gmail
// ---------------------------------------------------------------------------

/** La hoja de anuncios: la del proyecto si el script está dentro de ella, o la de HOJA_ID. */
function libro_() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(CONFIG.HOJA_ID);
}

function leerZonas_(hoja) {
  return hoja.getDataRange().getValues().slice(1)
    .filter((r) => r[0] && r[2])
    .map((r) => ({
      ciudad: String(r[0]).trim(),
      zona: String(r[2]).trim(),
      claves: [r[2], ...String(r[3] || '').split(',')].map(normalizar).filter(Boolean),
    }));
}

function indiceAnuncios_(hoja) {
  const valores = hoja.getDataRange().getValues();
  const indice = {};
  valores.slice(1).forEach((r, i) => {
    const id = String(r[7] || '').match(/imovel\/(\d+)/);
    if (!id || !r[0]) return;
    const fecha = r[0] instanceof Date ? Utilities_formatDate(r[0]) : String(r[0]);
    indice[`${id[1]}|${fecha.slice(0, 7)}`] = { fila: i + 2 };
  });
  return indice;
}

function filaParaHoja_(f) {
  return COLUMNAS.map((c) => f[c]);
}

function hojaRevisar_() {
  const ss = libro_();
  let hoja = ss.getSheetByName(CONFIG.HOJA_REVISAR);
  if (!hoja) {
    hoja = ss.insertSheet(CONFIG.HOJA_REVISAR);
    hoja.appendRow([...COLUMNAS, 'motivo', 'id_correo']);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, COLUMNAS.length + 2).setFontWeight('bold');
  }
  return hoja;
}

/**
 * Manda a la papelera los correos procesados con más de DIAS_GUARDAR días, uno por uno: una
 * conversación puede tener alertas viejas y nuevas, y las nuevas pueden no estar procesadas aún.
 */
function limpiarAntiguos_() {
  const limite = Date.now() - CONFIG.DIAS_GUARDAR * 24 * 3600 * 1000;
  const query = `label:${CONFIG.ETIQUETA.replace('/', '-')} older_than:${CONFIG.DIAS_GUARDAR}d`;
  GmailApp.search(query, 0, 100).forEach((hilo) => {
    hilo.getMessages()
      .filter((m) => !m.isInTrash() && m.getDate().getTime() < limite)
      .forEach((m) => m.moveToTrash());
  });
}

/** Anuncio|mes (o id de correo) de lo que ya está en "revisar". */
function indiceRevisar_(hoja) {
  const indice = {};
  hoja.getDataRange().getValues().slice(1).forEach((r) => {
    const id = String(r[7] || '').match(/imovel\/(\d+)/);
    const fecha = r[0] instanceof Date ? Utilities_formatDate(r[0]) : String(r[0] || '');
    if (id && fecha) indice[`${id[1]}|${fecha.slice(0, 7)}`] = true;
    if (r[10]) indice[String(r[10])] = true;
  });
  return indice;
}

// Para los tests en Node.
if (typeof module !== 'undefined') {
  module.exports = { parseAlerta, resolverZona, normalizar, esDuplo };
}
