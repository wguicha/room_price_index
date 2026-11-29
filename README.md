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
- `pipeline/` (fase 2): scripts Python que generan `data/*.json`

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:3000
npm test
npm run build
```
