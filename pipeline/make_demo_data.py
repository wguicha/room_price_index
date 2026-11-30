"""Genera anuncios inventados para probar la web: data/demo/anuncios-demo.csv.

Los precios NO son reales. Sirven solo para ver cómo se comporta la página con
varios barrios y varios meses. Uso:

    python pipeline/make_demo_data.py
    python pipeline/build_index.py --demo --listings data/demo/anuncios-demo.csv

Es determinista (semilla fija): siempre produce el mismo archivo.
"""

from __future__ import annotations

import csv
import random
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "demo" / "anuncios-demo.csv"

MONTHS = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"]
# Efecto de temporada: sube con la llegada de estudiantes en septiembre y octubre.
SEASON = {"2026-06": 0.97, "2026-07": 0.98, "2026-08": 1.01, "2026-09": 1.05, "2026-10": 1.04, "2026-11": 1.02}

# (ciudad, zona, mediana base €, anuncios por mes)
ZONES = [
    ("lisboa", "Santo António", 640, 9),
    ("lisboa", "Avenidas Novas", 600, 12),
    ("lisboa", "Misericórdia", 620, 6),
    ("lisboa", "Alvalade", 560, 10),
    ("lisboa", "Areeiro", 540, 8),
    ("lisboa", "Arroios", 520, 14),
    ("lisboa", "Penha de França", 470, 11),
    ("lisboa", "Benfica", 480, 7),
    ("lisboa", "Lumiar", 500, 4),
    ("lisboa", "Amadora", 390, 6),
    ("lisboa", "Almada", 400, 3),
    ("porto", "Centro Histórico", 480, 10),
    ("porto", "Cedofeita", 460, 12),
    ("porto", "Lordelo do Ouro e Massarelos", 470, 6),
    ("porto", "Paranhos", 400, 9),
    ("porto", "Bonfim", 410, 8),
    ("porto", "Matosinhos", 430, 3),
]

SOURCES = ["idealista"] * 4 + ["imovirtual"] * 3 + ["olx"] * 2 + ["custojusto", "uniplaces", "facebook"]


def main() -> None:
    rng = random.Random(2026)
    rows = []
    for month in MONTHS:
        y, m = map(int, month.split("-"))
        for city, zone, base, per_month in ZONES:
            for _ in range(per_month + rng.randint(-1, 2)):
                tipo = rng.choices(["", "suite", "duplo"], weights=[78, 15, 7])[0]
                price = base * SEASON[month] * rng.lognormvariate(0, 0.12)
                if tipo == "suite":
                    price *= 1.18
                if tipo == "duplo":
                    price *= 1.6
                rows.append(
                    {
                        "fecha": date(y, m, rng.randint(1, 28)).isoformat(),
                        "ciudad": city,
                        "zona": zone,
                        "precio_mes": round(price / 5) * 5,
                        "gastos_incluidos": rng.choices(["si", "no", "parcial", ""], weights=[60, 25, 10, 5])[0],
                        "tipo": tipo,
                        "fuente": rng.choice(SOURCES),
                        "url": f"https://demo.invalid/{city}/{len(rows) + 1}",
                        "notas": "DEMO",
                    }
                )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), delimiter=";")
        writer.writeheader()
        writer.writerows(rows)
    print(f"{len(rows)} anuncios de demostración en {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
