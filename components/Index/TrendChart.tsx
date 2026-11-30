'use client';

import { useEffect, useRef, useState } from 'react';
import type { TrendPoint } from '@/lib/priceIndex';
import { formatEuros, formatMonth } from '@/lib/priceIndex';
import styles from './Index.module.css';

interface Props {
    points: TrendPoint[];
    locale: string;
    axisLabel: string;
}

const PAD = { top: 24, right: 28, bottom: 32, left: 60 };

/** Línea de la mediana mensual de la ciudad, con cruz y tooltip al pasar el cursor. */
export default function TrendChart({ points, locale, axisLabel }: Props) {
    const data = points.filter((p): p is TrendPoint & { median: number } => p.median !== null);
    const [active, setActive] = useState<number | null>(null);
    // Se dibuja al ancho real del contenedor para que el texto conserve su tamaño en móvil.
    const ref = useRef<HTMLElement>(null);
    const [W, setW] = useState(640);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new ResizeObserver(([entry]) => setW(Math.max(300, Math.round(entry.contentRect.width))));
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    const H = W < 480 ? 220 : 260;

    const values = data.map((p) => p.median);
    const step = 50;
    const yMin = Math.floor((Math.min(...values) - 25) / step) * step;
    const yMax = Math.ceil((Math.max(...values) + 25) / step) * step;
    const innerW = W - PAD.left - PAD.right;
    const innerH = H - PAD.top - PAD.bottom;
    const x = (i: number) => PAD.left + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * innerH;
    const yTicks: number[] = [];
    for (let t = yMin; t <= yMax; t += (yMax - yMin) / step > 6 ? step * 2 : step) yTicks.push(t);
    const path = data.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.median)}`).join(' ');
    const shortMonth = (m: string) =>
        new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(new Date(`${m}-01T00:00:00Z`));
    const last = data.length - 1;
    const shown = active ?? null;

    return (
        <figure className={styles.trend} ref={ref}>
            <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={axisLabel}
                onMouseLeave={() => setActive(null)}
                onMouseMove={(e) => {
                    const box = e.currentTarget.getBoundingClientRect();
                    const px = ((e.clientX - box.left) / box.width) * W;
                    let best = 0;
                    data.forEach((_, i) => {
                        if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
                    });
                    setActive(best);
                }}
            >
                {yTicks.map((t) => (
                    <g key={t}>
                        <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className={styles.gridLine} />
                        <text x={PAD.left - 10} y={y(t)} className={styles.axisText} textAnchor="end" dominantBaseline="middle">
                            {formatEuros(t, locale)}
                        </text>
                    </g>
                ))}
                {data.map((p, i) => (
                    <text key={p.month} x={x(i)} y={H - 8} className={styles.axisText} textAnchor="middle">
                        {shortMonth(p.month)}
                    </text>
                ))}
                {shown !== null && (
                    <line x1={x(shown)} x2={x(shown)} y1={PAD.top} y2={PAD.top + innerH} className={styles.crosshair} />
                )}
                <path d={path} className={styles.line} />
                {data.map((p, i) => (
                    <circle
                        key={p.month}
                        cx={x(i)}
                        cy={y(p.median)}
                        r={i === shown || i === last ? 5 : 4}
                        className={styles.marker}
                    />
                ))}
                {shown === null && (
                    <text x={x(last)} y={y(data[last].median) - 14} className={styles.endLabel} textAnchor="middle">
                        {formatEuros(data[last].median, locale)}
                    </text>
                )}
            </svg>
            {shown !== null && (
                <div
                    className={styles.chartTip}
                    style={{ left: `${(x(shown) / W) * 100}%`, top: `${(y(data[shown].median) / H) * 100}%` }}
                >
                    <strong>{formatEuros(data[shown].median, locale)}</strong>
                    <span>
                        {formatMonth(data[shown].month, locale)} · n = {data[shown].n}
                    </span>
                </div>
            )}
            <figcaption className={styles.srOnly}>
                {data.map((p) => `${formatMonth(p.month, locale)}: ${formatEuros(p.median, locale)}`).join('; ')}
            </figcaption>
        </figure>
    );
}
