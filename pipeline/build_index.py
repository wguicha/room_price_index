"""Genera data/precios.json a partir de data/anuncios.csv y data/zonas.csv.

Uso:
    python pipeline/build_index.py            # escribe data/precios.json
    python pipeline/build_index.py --check    # solo valida y muestra el informe

Solo usa la biblioteca estándar, para que corra igual en local y en GitHub Actions.

Formato de anuncios.csv (separador ; o , — Excel en español guarda con ;):
    fecha            AAAA-MM-DD o DD/MM/AAAA (fecha en que se vio el anuncio)
    ciudad           lisboa | porto
    zona             nombre o alias de la zona (ver zonas.csv); sin tildes también vale
    precio_mes       euros al mes; acepta "450", "450,00", "450.5", "450 €"
    gastos_incluidos si | no | parcial  (vacío = desconocido)
    tipo             individual | duplo | suite  (vacío = individual)
    fuente           idealista | olx | uniplaces | facebook | otro ...
    url              opcional; si se repite, el anuncio cuenta una sola vez por mes
    notas            libre
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import os
import re
import statistics
import sys
import unicodedata
import urllib.request
from dataclasses import dataclass, field
from datetime import date, datetime, timezone
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

CITIES = ("lisboa", "porto")
# Por debajo de este número de anuncios no se publica la mediana de una zona.
MIN_SAMPLE = 5
# Rango plausible de renta mensual de un quarto; fuera de él se descarta como error.
PRICE_MIN, PRICE_MAX = 150, 2500
# Meses que se muestran en la tendencia.
TREND_MONTHS = 12

BILLS = {"si": True, "sim": True, "yes": True, "no": False, "nao": False, "parcial": None, "": None}
TYPES = {"": "individual", "individual": "individual", "duplo": "duplo", "doble": "duplo", "double": "duplo", "suite": "suite"}


def normalize(text: str) -> str:
    """Minúsculas, sin tildes ni espacios sobrantes: 'São Vicente ' -> 'sao vicente'."""
    text = unicodedata.normalize("NFKD", text or "")
    text = "".join(c for c in text if not unicodedata.combining(c))
    return re.sub(r"[\s\-_]+", " ", text.lower()).strip()


def read_text(source: Path | str) -> str:
    """Contenido de un CSV local o de una URL (p. ej. la Google Sheet publicada como CSV)."""
    if isinstance(source, str) and source.startswith(("http://", "https://", "file://")):
        with urllib.request.urlopen(source, timeout=60) as resp:
            return resp.read().decode("utf-8-sig")
    return Path(source).read_text(encoding="utf-8-sig")


def read_rows(source: Path | str) -> list[dict[str, str]]:
    """Lee un CSV detectando ; o , y tolerando el BOM que pone Excel."""
    text = read_text(source)
    header = text.split("\n", 1)[0]
    delimiter = ";" if header.count(";") >= header.count(",") else ","
    reader = csv.DictReader(io.StringIO(text, newline=""), delimiter=delimiter)
    return [{(k or "").strip().lower(): (v or "").strip() for k, v in row.items()} for row in reader]


@dataclass
class Zone:
    city: str
    id: str
    name: str
    concelho: str


def load_zones(path: Path) -> tuple[dict[str, Zone], dict[tuple[str, str], str]]:
    """Devuelve las zonas por id y un índice (ciudad, nombre normalizado) -> id."""
    zones: dict[str, Zone] = {}
    lookup: dict[tuple[str, str], str] = {}
    for row in read_rows(path):
        zone = Zone(row["ciudad"], row["zona_id"], row["nombre"], row["concelho"])
        if zone.id in zones:
            raise ValueError(f"zona_id duplicado en zonas.csv: {zone.id}")
        zones[zone.id] = zone
        names = [zone.id, zone.name, *row.get("alias", "").split("|")]
        for name in names:
            key = (zone.city, normalize(name))
            if not key[1]:
                continue
            if key in lookup and lookup[key] != zone.id:
                raise ValueError(f"alias ambiguo en zonas.csv: '{name}' ({lookup[key]} y {zone.id})")
            lookup[key] = zone.id
    return zones, lookup


def parse_price(raw: str) -> float | None:
    text = raw.replace("€", "").replace("eur", "").replace(" ", "").strip()
    if not text:
        return None
    if "," in text and "." in text:  # 1.200,50 o 1,200.50
        text = text.replace(".", "").replace(",", ".") if text.rfind(",") > text.rfind(".") else text.replace(",", "")
    elif "," in text:
        text = text.replace(",", ".")
    try:
        return float(text)
    except ValueError:
        return None


def parse_date(raw: str) -> date | None:
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y"):
        try:
            return datetime.strptime(raw, fmt).date()
        except ValueError:
            continue
    return None


@dataclass
class Listing:
    month: str
    city: str
    zone_id: str
    price: float
    bills_included: bool | None
    type: str
    url: str


@dataclass
class Report:
    total: int = 0
    accepted: int = 0
    duplicates: int = 0
    errors: list[str] = field(default_factory=list)


def load_listings(source: Path | str, lookup: dict[tuple[str, str], str]) -> tuple[list[Listing], Report]:
    report = Report()
    listings: list[Listing] = []
    seen: set[tuple[str, str]] = set()
    for line, row in enumerate(read_rows(source), start=2):  # línea 1 es la cabecera
        if not any(row.values()):
            continue
        report.total += 1

        def fail(msg: str) -> None:
            report.errors.append(f"línea {line}: {msg}")

        day = parse_date(row.get("fecha", ""))
        if not day:
            fail(f"fecha inválida '{row.get('fecha', '')}'")
            continue
        city = normalize(row.get("ciudad", ""))
        if city not in CITIES:
            fail(f"ciudad desconocida '{row.get('ciudad', '')}'")
            continue
        zone_id = lookup.get((city, normalize(row.get("zona", ""))))
        if not zone_id:
            fail(f"zona desconocida en {city}: '{row.get('zona', '')}' (agrégala o un alias en zonas.csv)")
            continue
        price = parse_price(row.get("precio_mes", ""))
        if price is None:
            fail(f"precio inválido '{row.get('precio_mes', '')}'")
            continue
        if not PRICE_MIN <= price <= PRICE_MAX:
            fail(f"precio fuera de rango ({PRICE_MIN}–{PRICE_MAX} €): {price:g}")
            continue
        bills_raw = normalize(row.get("gastos_incluidos", ""))
        if bills_raw not in BILLS:
            fail(f"gastos_incluidos debe ser si/no/parcial, no '{row.get('gastos_incluidos', '')}'")
            continue
        type_raw = normalize(row.get("tipo", ""))
        if type_raw not in TYPES:
            fail(f"tipo debe ser individual/duplo/suite, no '{row.get('tipo', '')}'")
            continue

        month = day.strftime("%Y-%m")
        url = row.get("url", "")
        if url:
            key = (month, url.rstrip("/").lower())
            if key in seen:
                report.duplicates += 1
                continue
            seen.add(key)

        listings.append(Listing(month, city, zone_id, price, BILLS[bills_raw], TYPES[type_raw], url))
        report.accepted += 1
    return listings, report


def euros(value: float) -> int:
    """Redondeo a euros con medios hacia arriba, como REDONDEAR de Excel (round() de Python redondea al par)."""
    return int(Decimal(str(value)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def summarize(prices: list[float]) -> dict:
    """Mediana y cuartiles (método inclusivo, como PERCENTIL.INC de Excel)."""
    n = len(prices)
    if n < MIN_SAMPLE:
        return {"n": n, "median": None, "p25": None, "p75": None}
    q1, q2, q3 = statistics.quantiles(prices, n=4, method="inclusive")
    return {"n": n, "median": euros(q2), "p25": euros(q1), "p75": euros(q3)}


def build_index(listings: list[Listing], zones: dict[str, Zone], generated_at: str, demo: bool = False) -> dict:
    """Índice del mes más reciente con datos por ciudad, más la tendencia mensual.

    Solo cuentan los quartos individuales y suite; los duplos (para dos personas)
    distorsionan la mediana y se dejan fuera del índice.
    """
    usable = [l for l in listings if l.type != "duplo"]
    cities: dict[str, dict] = {}
    for city in CITIES:
        city_listings = [l for l in usable if l.city == city]
        months = sorted({l.month for l in city_listings})
        latest = months[-1] if months else None
        current = [l for l in city_listings if l.month == latest]

        zone_rows = []
        for zone in (z for z in zones.values() if z.city == city):
            prices = [l.price for l in current if l.zone_id == zone.id]
            known_bills = [l.bills_included for l in current if l.zone_id == zone.id and l.bills_included is not None]
            zone_rows.append(
                {
                    "id": zone.id,
                    "name": zone.name,
                    "concelho": zone.concelho,
                    **summarize(prices),
                    "billsIncludedShare": round(sum(known_bills) / len(known_bills), 2) if known_bills else None,
                }
            )
        zone_rows.sort(key=lambda z: (z["median"] is None, -(z["median"] or 0), z["name"]))

        trend = []
        for month in months[-TREND_MONTHS:]:
            stats = summarize([l.price for l in city_listings if l.month == month])
            trend.append({"month": month, "n": stats["n"], "median": stats["median"]})

        cities[city] = {
            "month": latest,
            **summarize([l.price for l in current]),
            "zones": zone_rows,
            "trend": trend,
        }

    return {
        "generatedAt": generated_at,
        "demo": demo,
        "minSample": MIN_SAMPLE,
        "currency": "EUR",
        "cities": cities,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n", 1)[0])
    parser.add_argument(
        "--listings",
        default=os.environ.get("LISTINGS_URL") or str(DATA / "anuncios.csv"),
        help="ruta o URL del CSV de anuncios (por defecto $LISTINGS_URL o data/anuncios.csv)",
    )
    parser.add_argument("--zones", type=Path, default=DATA / "zonas.csv")
    parser.add_argument("--out", type=Path, default=DATA / "precios.json")
    parser.add_argument("--check", action="store_true", help="solo valida, no escribe el JSON")
    parser.add_argument("--strict", action="store_true", help="termina con error si hay filas inválidas")
    parser.add_argument("--demo", action="store_true", help="marca el índice como datos de demostración")
    args = parser.parse_args(argv)

    zones, lookup = load_zones(args.zones)
    listings, report = load_listings(args.listings, lookup)

    print(f"Filas leídas: {report.total} · aceptadas: {report.accepted} · duplicadas: {report.duplicates} · con error: {len(report.errors)}")
    for err in report.errors:
        print(f"  ✗ {err}")

    index = build_index(listings, zones, datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), demo=args.demo)
    for city, data in index["cities"].items():
        published = sum(1 for z in data["zones"] if z["median"] is not None)
        median = f"{data['median']} €" if data["median"] is not None else "sin muestra suficiente"
        print(f"{city}: mes {data['month'] or '—'} · {data['n']} anuncios · mediana {median} · {published} zonas publicadas")

    if not args.check:
        args.out.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Escrito {args.out.relative_to(ROOT) if args.out.is_relative_to(ROOT) else args.out}")

    return 1 if args.strict and report.errors else 0


if __name__ == "__main__":
    sys.exit(main())
