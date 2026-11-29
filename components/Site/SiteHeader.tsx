import Link from 'next/link';
import { LANG_IDS, LOCALES, type LangId } from '@/lib/locales';
import styles from './Site.module.css';

interface Props {
    tagline: string;
    current?: LangId;
    langLabel: string;
}

export default function SiteHeader({ tagline, current, langLabel }: Props) {
    return (
        <header className={styles.header}>
            <div className={styles.headerInner}>
                <Link href={current ? `/${current}` : '/'} className={styles.brand}>
                    quartos<span>e</span>quartos
                </Link>
                <p className={styles.tagline}>{tagline}</p>
                <nav aria-label={langLabel} className={styles.langs}>
                    {LANG_IDS.map((id) => (
                        <Link
                            key={id}
                            href={`/${id}`}
                            hrefLang={LOCALES[id].locale}
                            className={`${styles.lang} ${id === current ? styles.langActive : ''}`}
                            aria-current={id === current ? 'page' : undefined}
                            title={LOCALES[id].label}
                        >
                            {id.toUpperCase()}
                        </Link>
                    ))}
                </nav>
            </div>
        </header>
    );
}
