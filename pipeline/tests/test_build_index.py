import json
import tempfile
import unittest
from pathlib import Path

from pipeline.build_index import (
    DATA,
    build_index,
    euros,
    load_listings,
    load_zones,
    main,
    normalize,
    parse_date,
    parse_price,
)

FIXTURES = Path(__file__).parent / "fixtures"


class ParsingTests(unittest.TestCase):
    def test_normalize(self):
        self.assertEqual(normalize("  São  Vicente "), "sao vicente")
        self.assertEqual(normalize("Parque-das-Nações"), "parque das nacoes")

    def test_parse_price(self):
        self.assertEqual(parse_price("450"), 450)
        self.assertEqual(parse_price("450,50"), 450.5)
        self.assertEqual(parse_price("450 €"), 450)
        self.assertEqual(parse_price("1.200,00"), 1200)
        self.assertEqual(parse_price("1,200.00"), 1200)
        self.assertIsNone(parse_price("abc"))
        self.assertIsNone(parse_price(""))

    def test_euros_rounds_half_up_like_excel(self):
        self.assertEqual(euros(462.5), 463)
        self.assertEqual(euros(427.5), 428)
        self.assertEqual(euros(427.49), 427)

    def test_parse_date(self):
        self.assertEqual(str(parse_date("2026-11-03")), "2026-11-03")
        self.assertEqual(str(parse_date("03/11/2026")), "2026-11-03")
        self.assertIsNone(parse_date("11/2026"))


class ZonesTests(unittest.TestCase):
    def test_real_catalog_loads_without_ambiguous_aliases(self):
        zones, lookup = load_zones(DATA / "zonas.csv")
        self.assertEqual({z.city for z in zones.values()}, {"lisboa", "porto"})
        self.assertEqual(lookup[("lisboa", "graca")], "sao-vicente")
        self.assertEqual(lookup[("porto", "boavista")], "massarelos")
        self.assertEqual(lookup[("lisboa", "sao domingos de benfica")], "sao-domingos-de-benfica")


class PipelineTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.zones, lookup = load_zones(DATA / "zonas.csv")
        cls.listings, cls.report = load_listings(FIXTURES / "anuncios.csv", lookup)
        cls.index = build_index(cls.listings, cls.zones, "2026-11-29T00:00:00Z")

    def test_report(self):
        # 18 filas con contenido (la vacía no cuenta), 1 duplicada por url, 4 con error.
        self.assertEqual(self.report.total, 18)
        self.assertEqual(self.report.duplicates, 1)
        self.assertEqual(len(self.report.errors), 4)
        self.assertEqual(self.report.accepted, 13)
        joined = " ".join(self.report.errors)
        for fragment in ("Narnia", "madrid", "fuera de rango", "fecha inválida"):
            self.assertIn(fragment, joined)

    def zone(self, city, zone_id):
        return next(z for z in self.index["cities"][city]["zones"] if z["id"] == zone_id)

    def test_zone_median_excludes_duplicates_and_duplos(self):
        # Arroios nov: 450, 500, 420, 600, 480, 380 (sin el duplicado ni el duplo de 900).
        arroios = self.zone("lisboa", "arroios")
        self.assertEqual(arroios["n"], 6)
        self.assertEqual(arroios["median"], 465)  # (450 + 480) / 2
        self.assertEqual(arroios["p25"], 428)  # 427.5 → 428 (PERCENTIL.INC)
        self.assertEqual(arroios["p75"], 495)
        self.assertEqual(arroios["billsIncludedShare"], 0.75)  # 3 de 4 conocidos (parcial y vacío no cuentan)

    def test_small_sample_is_not_published(self):
        alvalade = self.zone("lisboa", "alvalade")
        self.assertEqual(alvalade["n"], 3)
        self.assertIsNone(alvalade["median"])

    def test_city_summary_and_trend(self):
        lisboa = self.index["cities"]["lisboa"]
        self.assertEqual(lisboa["month"], "2026-11")
        self.assertEqual(lisboa["n"], 9)
        self.assertEqual(lisboa["median"], 500)  # 6 de Arroios + 3 de Alvalade
        self.assertEqual([t["month"] for t in lisboa["trend"]], ["2026-10", "2026-11"])
        self.assertEqual(lisboa["trend"][0], {"month": "2026-10", "n": 2, "median": None})

    def test_published_zones_first(self):
        zones = self.index["cities"]["lisboa"]["zones"]
        self.assertEqual(zones[0]["id"], "arroios")
        self.assertTrue(all(z["median"] is None for z in zones[1:]))

    def test_porto_alias(self):
        porto = self.index["cities"]["porto"]
        self.assertEqual(self.zone("porto", "massarelos")["n"], 1)
        self.assertIsNone(porto["median"])

    def test_empty_template_produces_valid_json(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "precios.json"
            code = main(["--listings", str(DATA / "anuncios.csv"), "--out", str(out)])
            self.assertEqual(code, 0)
            data = json.loads(out.read_text(encoding="utf-8"))
            self.assertEqual(set(data["cities"]), {"lisboa", "porto"})
            self.assertIsNone(data["cities"]["lisboa"]["month"])

    def test_reads_google_sheets_csv_from_url(self):
        # La hoja publicada se exporta con comas, sin BOM y con comillas cuando hace falta.
        csv_text = (
            "fecha,ciudad,zona,precio_mes,gastos_incluidos,tipo,fuente,url,notas\n"
            '2026-12-02,lisboa,Arroios,480,si,individual,imovirtual,https://x/9,"Estefânia, 3º andar"\n'
            "2026-12-03,porto,Boavista,390,parcial,,olx,,\n"
            ",,,,,,,,\n"
        )
        _, lookup = load_zones(DATA / "zonas.csv")
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "sheet.csv"
            path.write_text(csv_text, encoding="utf-8")
            listings, report = load_listings(path.as_uri(), lookup)
        self.assertEqual(report.errors, [])
        self.assertEqual([(l.zone_id, l.price) for l in listings], [("arroios", 480), ("massarelos", 390)])

    def test_demo_flag(self):
        self.assertFalse(self.index["demo"])
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "x.json"
            main(["--listings", str(FIXTURES / "anuncios.csv"), "--out", str(out), "--demo"])
            self.assertTrue(json.loads(out.read_text(encoding="utf-8"))["demo"])

    def test_strict_mode_fails_on_errors(self):
        with tempfile.TemporaryDirectory() as tmp:
            code = main(["--listings", str(FIXTURES / "anuncios.csv"), "--out", str(Path(tmp) / "x.json"), "--strict"])
            self.assertEqual(code, 1)


if __name__ == "__main__":
    unittest.main()
