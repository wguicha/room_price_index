# quartosequartos.com

Índice de precios de habitaciones (quartos) en alquiler en Lisboa y Oporto, por barrio, y guías para alquilar.

## Stack

- Next.js 14 (App Router) + TypeScript + CSS Modules, sitio estático
- Idiomas: `/pt` (por defecto), `/es`, `/en`. La raíz `/` redirige según `Accept-Language` (`middleware.ts`)
- Despliegue en Vercel; DNS en Hostinger

## Estructura

- `lib/locales.ts`: idiomas, hreflang, detección de idioma
- `lib/i18n/*`: diccionarios por idioma (mismas claves; lo verifica un test)
- `lib/cities.ts`: ciudades cubiertas
- `app/[lang]/`: páginas por idioma
- `data/zonas.csv`: catálogo de zonas (freguesias de Lisboa y Porto + concelhos del área metropolitana) con alias
- `data/anuncios.csv`: anuncios registrados a mano (fuente de datos)
- `data/precios.json`: índice generado; lo consume la web
- `pipeline/build_index.py`: valida, deduplica y calcula medianas (solo biblioteca estándar de Python)

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # tests de la web + tests del pipeline
npm run build
npm run data       # regenera data/precios.json
```

## Cómo registrar anuncios

Abre `data/anuncios.csv` en Excel (separador `;`) y agrega una fila por anuncio:

| Columna | Valores | Ejemplo |
|---|---|---|
| `fecha` | día en que viste el anuncio, `AAAA-MM-DD` o `DD/MM/AAAA` | `2026-12-03` |
| `ciudad` | `lisboa` o `porto` | `lisboa` |
| `zona` | nombre o alias de `zonas.csv` (con o sin tildes) | `Anjos` → Arroios |
| `precio_mes` | euros/mes | `450` o `450,00` |
| `gastos_incluidos` | `si`, `no`, `parcial` o vacío | `si` |
| `tipo` | `individual` (o vacío), `suite`, `duplo` | |
| `fuente` | `idealista`, `olx`, `uniplaces`, `facebook`, `otro` | `idealista` |
| `url` | opcional; evita contar dos veces el mismo anuncio en el mes | |
| `notas` | libre | |

Guarda como **CSV UTF-8** y ejecuta `npm run data`. El script muestra las filas con error y por qué.

Reglas del índice:
- Se publica la mediana de una zona solo con **5 o más anuncios** en el mes.
- Los `duplo` no entran en la mediana (son para dos personas).
- Precios fuera de 150–2500 €/mes se descartan como error de registro.
- El mes del índice es el más reciente con datos en cada ciudad.

## Datos de demostración

Para probar la web sin datos reales:

```bash
python pipeline/make_demo_data.py                                    # data/demo/anuncios-demo.csv (precios inventados)
python pipeline/build_index.py --demo --listings data/demo/anuncios-demo.csv
```

El índice queda marcado con `"demo": true`: la web muestra un aviso amarillo y el build de **producción** en Vercel falla a propósito, para que estos datos nunca se publiquen. Antes de pasar a `main`, regenera el índice con los datos reales (`npm run data`).
