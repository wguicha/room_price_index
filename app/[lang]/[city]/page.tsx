import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/Site/SiteHeader';
import SiteFooter from '@/components/Site/SiteFooter';
import ZoneRanges from '@/components/Index/ZoneRanges';
import TrendChart from '@/components/Index/TrendChart';
import { CITIES, CITY_IDS, type CityId } from '@/lib/cities';
import { getDictionary, hreflangAlternates, isLangId, LANG_IDS, LOCALES, SITE_NAME, SITE_URL } from '@/lib/locales';
import { fill, formatEuros, formatMonth, getCityIndex, PRICE_INDEX, splitZones } from '@/lib/priceIndex';
import site from '@/components/Site/Site.module.css';
import styles from '@/components/Index/Index.module.css';

export const dynamicParams = false;

interface Params {
    lang: string;
    city: string;
}

function isCityId(value: string): value is CityId {
    return (CITY_IDS as string[]).includes(value);
}

export function generateStaticParams() {
    return LANG_IDS.flatMap((lang) => CITY_IDS.map((city) => ({ lang, city })));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
    if (!isLangId(params.lang) || !isCityId(params.city)) return {};
    const { lang, city } = params;
    const t = getDictionary(lang).index;
    const data = getCityIndex(city);
    const month = data.month ? formatMonth(data.month, LOCALES[lang].locale) : '';
    return {
        metadataBase: new URL(SITE_URL),
        title: fill(t.metaTitle, { inCity: CITIES[city].inName[lang] }),
        description: fill(t.metaDescription, { inCity: CITIES[city].inName[lang], month }),
        alternates: { canonical: `/${lang}/${city}`, languages: hreflangAlternates(`/${city}`) },
        openGraph: {
            title: fill(t.metaTitle, { inCity: CITIES[city].inName[lang] }),
            url: `/${lang}/${city}`,
            siteName: SITE_NAME,
            locale: LOCALES[lang].locale.replace('-', '_'),
            type: 'website',
        },
    };
}

export default function CityPage({ params }: { params: Params }) {
    if (!isLangId(params.lang) || !isCityId(params.city)) notFound();
    const { lang, city } = params;
    const dict = getDictionary(lang);
    const t = dict.index;
    const locale = LOCALES[lang].locale;
    const cityName = CITIES[city].name[lang];
    const data = getCityIndex(city);
    const { published, pending } = splitZones(data);
    const min = PRICE_INDEX.minSample;
    const money = (v: number) => formatEuros(v, locale);
    const trendPoints = data.trend.filter((p) => p.median !== null);
    const updated = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'Europe/Lisbon' }).format(
        new Date(PRICE_INDEX.generatedAt),
    );

    return (
        <>
            <SiteHeader tagline={dict.tagline} current={lang} langLabel={dict.langLabel} demoBanner={PRICE_INDEX.demo ? dict.demoBanner : undefined} subpath={`/${city}`} />
            <main className={site.main}>
                <nav className={styles.breadcrumb} aria-label="breadcrumb">
                    <Link href={`/${lang}`}>{t.breadcrumbHome}</Link> / {cityName}
                </nav>

                <section className={styles.hero}>
                    <div>
                        <p className={site.eyebrow}>{data.month ? formatMonth(data.month, locale) : cityName}</p>
                        <h1 className={site.h1}>{fill(t.h1, { inCity: CITIES[city].inName[lang] })}</h1>
                    </div>
                    {data.median !== null && data.month && (
                        <div className={styles.statTile}>
                            <div className={styles.statLabel}>{t.heroLabel}</div>
                            <div className={styles.statValue}>
                                {money(data.median)}
                                <small>{t.perMonth}</small>
                            </div>
                            <div className={styles.statSub}>
                                {fill(t.heroSub, { n: data.n, month: formatMonth(data.month, locale) })}
                            </div>
                            <div className={styles.statRange}>
                                {fill(t.heroRange, { p25: money(data.p25!), p75: money(data.p75!) })}
                            </div>
                        </div>
                    )}
                </section>

                {published.length === 0 && pending.length === 0 ? (
                    <p className={styles.notice}>{t.noData}</p>
                ) : (
                    <section className={site.section} aria-labelledby="zones">
                        <h2 id="zones" className={site.h2}>
                            {t.zonesTitle}
                        </h2>
                        <p className={site.sectionIntro}>{t.zonesIntro}</p>
                        {published.length > 0 && <ZoneRanges zones={published} locale={locale} dict={t} />}
                        {pending.length > 0 && (
                            <div className={styles.pending}>
                                {fill(t.pendingTitle, { min })}
                                <ul>
                                    {pending.map((z) => (
                                        <li key={z.id}>
                                            {z.name} · {z.n}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </section>
                )}

                <section className={site.section} aria-labelledby="trend">
                    <h2 id="trend" className={site.h2}>
                        {t.trendTitle}
                    </h2>
                    {trendPoints.length >= 2 ? (
                        <TrendChart points={data.trend} locale={locale} axisLabel={`${t.trendTitle} — ${cityName}`} />
                    ) : (
                        <p className={site.sectionIntro}>{fill(t.trendEmpty, { min })}</p>
                    )}
                </section>

                <section className={`${site.section} ${styles.method}`} aria-labelledby="method">
                    <h2 id="method" className={site.h2}>
                        {t.methodTitle}
                    </h2>
                    <ul>
                        {t.method.map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                    <p className={styles.updated}>{fill(t.updated, { date: updated })}</p>
                </section>
            </main>
            <SiteFooter contact={dict.footer.contact} disclaimer={dict.footer.disclaimer} />
        </>
    );
}
