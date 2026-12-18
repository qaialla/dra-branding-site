from pathlib import Path

from tools.seo_audit import audit

ROOT = Path(__file__).resolve().parent.parent


def test_site_real_passa_na_auditoria():
    assert audit((ROOT / "index.html").read_text(encoding="utf-8")) == []


def test_detecta_problemas():
    html = '<html><head><title>Oi</title></head><body><h1>A</h1><h1>B</h1><img src="x.png"><a href="#" target="_blank">x</a></body></html>'
    problems = " | ".join(audit(html))
    for esperado in ("lang", "título", "description", "viewport", "2 tags <h1>", "sem alt", "noopener"):
        assert esperado in problems
