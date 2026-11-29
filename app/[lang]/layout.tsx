import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { isLangId, LOCALES } from '@/lib/locales';
import '../../styles/globals.css';

export default function LangLayout({ children, params }: { children: ReactNode; params: { lang: string } }) {
    if (!isLangId(params.lang)) notFound();
    return (
        <html lang={LOCALES[params.lang].locale}>
            <body>{children}</body>
        </html>
    );
}
