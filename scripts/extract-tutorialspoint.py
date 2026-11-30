#!/usr/bin/env python3
"""Extrai a taxonomia da biblioteca gratuita do TutorialsPoint.

Fonte: https://www.tutorialspoint.com/tutorialslibrary.htm
A página organiza o acervo em categorias (h3) e tutoriais/cursos (cards com
link para /<tutorial>/index.htm). O site não expõe um nível intermediário de
subcategoria nessa biblioteca; cada tutorial é o curso. Para manter o modelo
de três níveis pedido, a saída usa:

  categoria -> subcategoria (= tutorial) -> curso (= tutorial)

Uso:
  python3 scripts/extract-tutorialspoint.py
  python3 scripts/extract-tutorialspoint.py --input /tmp/tp-tutorialslibrary.htm
  python3 scripts/extract-tutorialspoint.py --out docs/pesquisa/tutorialspoint
"""

from __future__ import annotations

import argparse
import csv
import html
import json
import re
import urllib.request
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

SOURCE = "https://www.tutorialspoint.com/tutorialslibrary.htm"
BASE = "https://www.tutorialspoint.com"
UA = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/125 Safari/537.36"
)


@dataclass
class Tutorial:
    name: str
    url: str
    slug: str
    course: str


@dataclass
class Category:
    name: str
    url: str
    slug: str
    declared: int
    tutorials: list[Tutorial] = field(default_factory=list)


def strip_tags(value: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", " ", value)).strip()


def slugify(value: str) -> str:
    value = value.lower().strip()
    value = re.sub(r"\.htm$", "", value)
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "item"


def course_title(name: str) -> str:
    name = " ".join(name.split())
    if name.lower().endswith("tutorial"):
        return name
    return f"{name} Tutorial"


def fetch(url: str) -> str:
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read().decode("utf-8", errors="replace")


def parse(page: str) -> list[Category]:
    section = re.search(
        r'<section[^>]*id="tlAllTutorials"[^>]*>(.*?)</section>',
        page,
        flags=re.S | re.I,
    )
    if not section:
        raise SystemExit("Seção #tlAllTutorials não encontrada.")

    # Cada categoria começa em um <h3>; o bloco vai até o próximo <h3>.
    chunks = re.split(r"(?=<h3[^>]*>)", section.group(1))[1:]
    categories: list[Category] = []

    for chunk in chunks:
        h3 = re.search(r"<h3[^>]*>(.*?)</h3>", chunk, flags=re.S | re.I)
        if not h3:
            continue
        h3_html = h3.group(1)
        category_href = re.search(r'href="([^"]+)"', h3_html)
        if not category_href:
            continue
        category_url = html.unescape(category_href.group(1))
        if category_url.startswith("/"):
            category_url = BASE + category_url

        category_name = re.split(r"\s*\(", strip_tags(h3_html), maxsplit=1)[0].strip()
        count = re.search(r"\((\d+)\s*Tutorials?\)", strip_tags(h3_html), flags=re.I)
        declared = int(count.group(1)) if count else 0
        category_slug = slugify(
            category_url.rstrip("/").rsplit("/", 1)[-1].replace("_tutorials.htm", "")
        )
        category = Category(
            name=category_name,
            url=category_url,
            slug=category_slug,
            declared=declared,
        )
        seen_urls: set[str] = set()

        # Links do bloco; o primeiro é o link da própria categoria.
        for raw_href, raw_name in re.findall(
            r'<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>', chunk, flags=re.S | re.I
        ):
            href = html.unescape(raw_href)
            if href == category_href.group(1) or not href.endswith("/index.htm"):
                continue
            url = BASE + href if href.startswith("/") else href
            if url in seen_urls:
                continue
            seen_urls.add(url)
            name = " ".join(strip_tags(raw_name).split())
            if not name:
                continue
            tutorial_path = url.split("tutorialspoint.com/", 1)[-1].removesuffix("/index.htm")
            tutorial_slug = slugify(tutorial_path)
            category.tutorials.append(
                Tutorial(
                    name=name,
                    url=url,
                    slug=tutorial_slug,
                    course=course_title(name),
                )
            )

        if category.tutorials:
            categories.append(category)

    return categories


def unique_courses(categories: list[Category]) -> list[dict]:
    by_url: dict[str, dict] = {}
    for category in categories:
        for tutorial in category.tutorials:
            item = by_url.setdefault(
                tutorial.url,
                {
                    "slug": tutorial.slug,
                    "nome": tutorial.course,
                    "url": tutorial.url,
                    "categorias": [],
                },
            )
            if category.name not in item["categorias"]:
                item["categorias"].append(category.name)
    return sorted(by_url.values(), key=lambda item: item["nome"].lower())


def to_payload(categories: list[Category]) -> dict:
    total = sum(len(category.tutorials) for category in categories)
    unique = unique_courses(categories)
    return {
        "fonte": SOURCE,
        "extraidoEm": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "observacao": (
            "A biblioteca gratuita do TutorialsPoint organiza o acervo em "
            "categoria → tutorial. Cada tutorial é o curso; não há um nível "
            "intermediário de subcategoria. Aqui `subcategoria` é o tutorial e "
            "`curso` é o título do curso derivado dele. O site repete alguns "
            "tutoriais dentro da mesma categoria e entre categorias; os totais "
            "separam associações, cursos únicos por categoria e cursos únicos "
            "no acervo."
        ),
        "totais": {
            "categorias": len(categories),
            "associacoesCursoCategoria": total,
            "cursosUnicos": len(unique),
        },
        "categorias": [
            {
                "nome": category.name,
                "slug": category.slug,
                "url": category.url,
                "tutoriaisDeclarados": category.declared,
                "cursosUnicos": len(category.tutorials),
                "subcategorias": [
                    {
                        "nome": tutorial.name,
                        "slug": tutorial.slug,
                        "url": tutorial.url,
                        "cursos": [
                            {
                                "nome": tutorial.course,
                                "url": tutorial.url,
                            }
                        ],
                    }
                    for tutorial in category.tutorials
                ],
            }
            for category in categories
        ],
    }


def write_json(path: Path, payload: dict) -> None:
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def flat_rows(categories: list[Category]) -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    for category in categories:
        for tutorial in category.tutorials:
            rows.append(
                {
                    "categoria": category.name,
                    "subcategoria": tutorial.name,
                    "curso": tutorial.course,
                    "url": tutorial.url,
                }
            )
    return rows


def write_csv(path: Path, rows: list[dict[str, str]]) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=["categoria", "subcategoria", "curso", "url"],
            lineterminator="\n",
        )
        writer.writeheader()
        writer.writerows(rows)


def write_markdown(path: Path, categories: list[Category], total: int) -> None:
    unique = unique_courses(categories)
    lines = [
        "# TutorialsPoint — categorias e cursos",
        "",
        f"Fonte: <{SOURCE}>",
        f"Extraído em: {datetime.now(timezone.utc).strftime('%Y-%m-%d')}",
        "",
        "A biblioteca gratuita do TutorialsPoint tem **duas camadas** na prática:",
        "categoria → tutorial. Cada tutorial é o curso. Para o modelo de três níveis,",
        "a lista abaixo usa `categoria → subcategoria (tutorial) → curso`.",
        "",
        f"**Totais:** {len(categories)} categorias, {total} associações curso/categoria",
        f"e {len(unique)} cursos únicos.",
        "",
        "> O site repete alguns tutoriais na mesma categoria e entre categorias.",
        "> A coluna “Cursos” abaixo conta os links únicos por categoria;",
        "> `tutoriaisDeclarados` no JSON preserva o número exibido pelo site.",
        "",
        "## Escopo",
        "",
        "Esta lista cobre a **biblioteca gratuita**. O marketplace pago",
        "`market.tutorialspoint.com` é outro catálogo: a vitrine tem 21 categorias,",
        "o sitemap lista 1.019 URLs de categoria e 11.148 cursos. Essa parte não foi",
        "incluída aqui.",
        "",
        "> Nomes e URLs são metadados públicos. O conteúdo dos tutoriais pertence ao",
        "> TutorialsPoint; use esta lista como referência de taxonomia, não como cópia",
        "> de conteúdo.",
        "",
        "## Como regenerar",
        "",
        "```bash",
        "python3 scripts/extract-tutorialspoint.py",
        "```",
        "",
        "## Resumo",
        "",
        "| Categoria | Cursos (únicos) | Declarado | URL |",
        "|---|---:|---:|---|",
    ]
    for category in categories:
        lines.append(
            f"| {category.name} | {len(category.tutorials)} | "
            f"{category.declared} | [abrir]({category.url}) |"
        )
    lines += ["", "## Lista completa", ""]
    for category in categories:
        lines += [
            "<details>",
            f"<summary><strong>{category.name}</strong> — "
            f"{len(category.tutorials)} cursos/tutoriais</summary>",
            "",
        ]
        for tutorial in category.tutorials:
            lines.append(f"- [{tutorial.course}]({tutorial.url})")
        lines += ["", "</details>", ""]
    path.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="HTML local (evita rede)")
    parser.add_argument(
        "--out",
        type=Path,
        default=Path("docs/pesquisa/tutorialspoint"),
        help="diretório de saída",
    )
    args = parser.parse_args()

    page = args.input.read_text(encoding="utf-8", errors="replace") if args.input else fetch(SOURCE)
    categories = parse(page)
    total = sum(len(category.tutorials) for category in categories)
    payload = to_payload(categories)
    rows = flat_rows(categories)

    args.out.mkdir(parents=True, exist_ok=True)
    unique = unique_courses(categories)
    write_json(args.out / "categorias.json", payload)
    write_json(args.out / "cursos.json", {"fonte": SOURCE, "cursos": rows})
    write_json(
        args.out / "cursos-unicos.json",
        {"fonte": SOURCE, "total": len(unique), "cursos": unique},
    )
    write_csv(args.out / "cursos.csv", rows)
    write_markdown(args.out / "README.md", categories, total)

    print(
        f"{len(categories)} categorias, {total} associações curso/categoria, "
        f"{len(unique_courses(categories))} cursos únicos"
    )
    print(f"saída: {args.out}")


if __name__ == "__main__":
    main()
