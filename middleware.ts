import { NextResponse, type NextRequest } from 'next/server';
import { langFromAcceptLanguage } from '@/lib/locales';

/** Solo en la raíz: lleva a cada visitante a su idioma según el navegador. */
export function middleware(request: NextRequest) {
    const lang = langFromAcceptLanguage(request.headers.get('accept-language'));
    if (!lang) return NextResponse.next();
    const response = NextResponse.redirect(new URL(`/${lang}`, request.url), 307);
    response.headers.set('Vary', 'Accept-Language');
    return response;
}

export const config = { matcher: '/' };
