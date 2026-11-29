import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/Site/SiteHeader';
import SiteFooter from '@/components/Site/SiteFooter';
import { getDictionary, hreflangAlternates, LANG_IDS, LOCALES, SITE_URL } from '@/lib/locales';
import styles from '@/components/Site/Site.module.css';

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: 'Quartos e Quartos — Room prices in Lisbon and Porto',
    description: 'Preços de quartos em Lisboa e no Porto · Precios de habitaciones · Room prices by neighbourhood.',
    alternates: { canonical: '/', languages: hreflangAlternates() },
};

/**
 * Página x-default: los navegadores con un idioma soportado se redirigen en middleware.ts;
 * el resto (incluidos los rastreadores) ve este selector.
 */
export default function Home() {
    return (
        <>
            <SiteHeader tagline={getDictionary('pt').tagline} langLabel="Idioma / Language" />
            <main className={styles.main}>
                <section className={styles.hero}>
                    <p className={styles.eyebrow}>Lisboa · Porto</p>
                    <h1 className={styles.h1}>Quartos e Quartos</h1>
                    <div className={styles.cards}>
                        {LANG_IDS.map((id) => {
                            const dict = getDictionary(id);
                            return (
                                <Link key={id} href={`/${id}`} hrefLang={LOCALES[id].locale} className={styles.card}>
                                    <strong>{LOCALES[id].label}</strong>
                                    <span>{dict.hero.h1}</span>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            </main>
            <SiteFooter contact="Contacto" />
        </>
    );
}
