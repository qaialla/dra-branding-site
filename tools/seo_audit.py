"""Auditoria de SEO e acessibilidade de páginas HTML, só com a biblioteca padrão.

Uso: python tools/seo_audit.py index.html
Sai com código 1 se encontrar problemas (o CI usa isso para barrar o deploy).
"""
import sys
from html.parser import HTMLParser
from pathlib import Path


class PageScanner(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self.meta = {}
        self.h1_count = 0
        self.html_lang = None
        self.imgs_without_alt = 0
        self.links_blank_without_noopener = 0
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.html_lang = a.get("lang")
        elif tag == "title":
            self._in_title = True
        elif tag == "meta" and ("name" in a or "property" in a):
            self.meta[a.get("name") or a.get("property")] = a.get("content", "")
        elif tag == "h1":
            self.h1_count += 1
        elif tag == "img" and "alt" not in a:  # alt="" é válido para imagem decorativa
            self.imgs_without_alt += 1
        elif tag == "a" and a.get("target") == "_blank" and "noopener" not in (a.get("rel") or ""):
            self.links_blank_without_noopener += 1

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data


def audit(html: str) -> list[str]:
    page = PageScanner()
    page.feed(html)
    problems = []
    if not page.html_lang:
        problems.append("<html> sem atributo lang")
    if not 10 <= len(page.title.strip()) <= 60:
        problems.append(f"título com {len(page.title.strip())} caracteres (ideal: 10 a 60)")
    desc = page.meta.get("description", "")
    if not 50 <= len(desc) <= 170:
        problems.append(f"meta description com {len(desc)} caracteres (ideal: 50 a 170)")
    if "viewport" not in page.meta:
        problems.append("falta meta viewport (mobile)")
    if "og:title" not in page.meta:
        problems.append("falta og:title (compartilhamento em redes sociais)")
    if page.h1_count != 1:
        problems.append(f"{page.h1_count} tags <h1> (deve haver exatamente 1)")
    if page.imgs_without_alt:
        problems.append(f"{page.imgs_without_alt} imagem(ns) sem alt")
    if page.links_blank_without_noopener:
        problems.append(f"{page.links_blank_without_noopener} link(s) target=_blank sem rel=noopener")
    return problems


def main(paths: list[str]) -> int:
    failed = False
    for path in paths:
        problems = audit(Path(path).read_text(encoding="utf-8"))
        if problems:
            failed = True
            print(f"✗ {path}")
            for p in problems:
                print(f"  - {p}")
        else:
            print(f"✓ {path}: nenhum problema encontrado")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or ["index.html"]))
