import type { ZoneStats } from '@/lib/priceIndex';
import { formatEuros, rangeScale } from '@/lib/priceIndex';
import type { Dictionary } from '@/lib/i18n/types';
import styles from './Index.module.css';

interface Props {
    zones: ZoneStats[];
    locale: string;
    dict: Dictionary['index'];
}

/**
 * Tabla de barrios con un gráfico de rango por fila: barra p25–p75 y punto en la mediana,
 * todas sobre la misma escala para que se puedan comparar. La tabla es también la vista accesible.
 */
export default function ZoneRanges({ zones, locale, dict }: Props) {
    const { min, max } = rangeScale(zones);
    const pos = (v: number) => `${((v - min) / (max - min)) * 100}%`;
    const ticks = axisTicks(min, max);
    const money = (v: number) => formatEuros(v, locale);

    return (
        <figure className={styles.ranges}>
            <div className={styles.legend} aria-hidden="true">
                <span>
                    <i className={styles.legendDot} /> {dict.legendMedian}
                </span>
                <span>
                    <i className={styles.legendBar} /> {dict.legendRange}
                </span>
            </div>
            <table className={styles.zoneTable}>
                <thead>
                    <tr>
                        <th scope="col">{dict.colZone}</th>
                        <th scope="col" className={styles.rangeCol}>
                            <span className={styles.srOnly}>{dict.colRange}</span>
                            <div className={styles.axis} aria-hidden="true">
                                {ticks.map((t) => (
                                    <span key={t} style={{ left: pos(t) }}>
                                        {money(t)}
                                    </span>
                                ))}
                            </div>
                        </th>
                        <th scope="col" className={styles.num}>
                            {dict.colMedian}
                        </th>
                        <th scope="col" className={styles.num}>
                            {dict.colN}
                        </th>
                        <th scope="col" className={styles.num}>
                            {dict.colBills}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {zones.map((z) => (
                        <tr key={z.id}>
                            <th scope="row" className={styles.zoneName}>
                                {z.name}
                                {z.concelho !== 'Lisboa' && z.concelho !== 'Porto' && z.concelho !== z.name && (
                                    <small>{z.concelho}</small>
                                )}
                            </th>
                            <td className={styles.rangeCol}>
                                <div
                                    className={styles.track}
                                    role="img"
                                    aria-label={`${money(z.p25!)} – ${money(z.p75!)}, ${dict.colMedian.toLowerCase()} ${money(z.median!)}`}
                                >
                                    {ticks.map((t) => (
                                        <i key={t} className={styles.grid} style={{ left: pos(t) }} />
                                    ))}
                                    <span
                                        className={styles.band}
                                        style={{ left: pos(z.p25!), width: `calc(${pos(z.p75!)} - ${pos(z.p25!)})` }}
                                    />
                                    <span className={styles.dot} style={{ left: pos(z.median!) }} />
                                    <span className={styles.tip} style={{ left: pos(z.median!) }}>
                                        {money(z.p25!)} – {money(z.p75!)}
                                    </span>
                                </div>
                                <span className={styles.mobileCaption} aria-hidden="true">
                                    {money(z.p25!)} – {money(z.p75!)} · {z.n} {dict.colN.toLowerCase()}
                                    {z.billsIncludedShare !== null &&
                                        ` · ${dict.colBills.toLowerCase()} ${Math.round(z.billsIncludedShare * 100)} %`}
                                </span>
                            </td>
                            <td className={`${styles.num} ${styles.median}`}>{money(z.median!)}</td>
                            <td className={styles.num}>{z.n}</td>
                            <td className={styles.num}>
                                {z.billsIncludedShare === null ? '—' : `${Math.round(z.billsIncludedShare * 100)} %`}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </figure>
    );
}

/** 3–5 marcas redondas (cada 50, 100 o 200 €) dentro de la escala. */
function axisTicks(min: number, max: number): number[] {
    const span = max - min;
    const step = span <= 300 ? 50 : span <= 700 ? 100 : 200;
    const ticks: number[] = [];
    for (let t = Math.ceil(min / step) * step; t <= max; t += step) ticks.push(t);
    return ticks;
}
