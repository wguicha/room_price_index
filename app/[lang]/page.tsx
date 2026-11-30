import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fill, formatEuros, getCityIndex, PRICE_INDEX } from '@/lib/priceIndex';
import SiteHeader from '@/components/Site/SiteHeader';
import SiteFooter from '@/components/Site/SiteFooter';
import { CITIES, CITY_IDS } from '@/lib/cities';
import { getDictionary, hreflangAlternates, isLangId, LANG_IDS, LOCALES, SITE_NAME, SITE_URL } from '@/lib/locales';
import styles from '@/components/Site/Site.module.css';

export const dynamicParams = false;

export function generateStaticParams() {
    return LANG_IDS.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
    if (!isLangId(params.lang)) return {};
    const dict = getDictionary(params.lang);
    return {
        metadataBase: new URL(SITE_URL),
        title: dict.meta.title,
        description: dict.meta.description,
        alternates: { canonical: `/${params.lang}`, languages: hreflangAlternates() },
        openGraph: {
            title: dict.meta.title,
            description: dict.meta.description,
            url: `/${params.lang}`,
            siteName: SITE_NAME,
            locale: LOCALES[params.lang].locale.replace('-', '_'),
            type: 'website',
        },
    };
}

export default function LangPage({ params }: { params: { lang: string } }) {
    if (!isLangId(params.lang)) notFound();
    const lang = params.lang;
    const dict = getDictionary(lang);

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: `${SITE_URL}/${lang}`,
        inLanguage: LOCALES[lang].locale,
        description: dict.meta.description,
    };

    return (
        <>
            <SiteHeader tagline={dict.tagline} current={lang} langLabel={dict.langLabel} demoBanner={PRICE_INDEX.demo ? dict.demoBanner : undefined} />
            <main className={styles.main}>
                <section className={styles.hero}>
                    <p className={styles.eyebrow}>{dict.hero.eyebrow}</p>
                    <h1 className={styles.h1}>{dict.hero.h1}</h1>
                    <p className={styles.intro}>{dict.hero.intro}</p>
                </section>

                <section className={styles.section} aria-labelledby="cities">
                    <h2 id="cities" className={styles.h2}>
                        {dict.cities.title}
                    </h2>
                    <div className={styles.cards}>
                        {CITY_IDS.map((id) => {
                            const data = getCityIndex(id);
                            return (
                                <Link key={id} href={`/${lang}/${id}`} className={`${styles.card} ${styles.cityCard}`}>
                                    <strong>{CITIES[id].name[lang]}</strong>
                                    <span>{dict.cities.blurbs[id]}</span>
                                    <em className={styles.badge}>
                                        {data.median !== null
                                            ? fill(dict.cities.cardMedian, {
                                                  price: formatEuros(data.median, LOCALES[lang].locale),
                                                  n: data.n,
                                              })
                                            : dict.cities.comingSoon}
                                    </em>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                <section className={styles.section} aria-labelledby="guides">
                    <h2 id="guides" className={styles.h2}>
                        {dict.guides.title}
                    </h2>
                    <p className={styles.sectionIntro}>{dict.guides.intro}</p>
                    <ul className={styles.guideList}>
                        {dict.guides.items.map((g) => (
                            <li key={g.title}>
                                <h3>{g.title}</h3>
                                <p>{g.text}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            </main>
            <SiteFooter contact={dict.footer.contact} disclaimer={dict.footer.disclaimer} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        </>
    );
}
