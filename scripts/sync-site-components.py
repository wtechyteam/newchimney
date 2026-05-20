#!/usr/bin/env python3
"""Sync canonical navbar, footer, and scripts across all HTML pages."""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INCLUDES = ROOT / "assets" / "includes"

SKIP_FILES = {"index_old.html"}

SERVICE_PAGES = {
    "chimney-cap-service.html",
    "chimney-repair.html",
    "chimney-shrouds.html",
    "chimney-shrouds-newnan-ga.html",
    "chimney-chase-newnan-ga.html",
    "chimney-inspections-newnan-ga.html",
    "masonry-repair-newnan-ga.html",
    "crown-repair-newnan-ga.html",
    "fascia-soffit-newnan-ga.html",
    "brick-mortar-newnan-ga.html",
    "animal-guards-newnan-ga.html",
    "slate-roofing-service.html",
}

LOCATION_PAGES = {
    "newnan.html",
    "tyrone.html",
    "peachtree-city.html",
    "griffin.html",
    "fairburn.html",
    "atlanta.html",
}

NAV_RE = re.compile(
    r"<nav\s+class=\"navbar\s+navbar-expand-lg\s+navbar-custom[^>]*>.*?</nav>",
    re.DOTALL | re.IGNORECASE,
)

FOOTER_RE = re.compile(
    r"<footer\s+class=\"footer-section\".*?</footer>",
    re.DOTALL | re.IGNORECASE,
)

INLINE_NAVBAR_STYLE_RE = re.compile(
    r"<style>\s*@media only screen and \(max-width: 480px\)\s*\{[^}]*navbar-custom[^}]*\}[^<]*</style>",
    re.DOTALL | re.IGNORECASE,
)

MAIN_CSS_RE = re.compile(
    r'\s*<link rel="stylesheet" href="assets/css/main\.css">\s*',
    re.IGNORECASE,
)

IE_SHIM_RE = re.compile(
    r"\s*<!-- HTML5 shim.*?<!\[endif\]-->\s*",
    re.DOTALL | re.IGNORECASE,
)


def load_template(name: str) -> str:
    return (INCLUDES / name).read_text(encoding="utf-8")


def build_navbar(filename: str) -> str:
    template = load_template("navbar.html")
    replacements = {
        "{{ACTIVE_HOME}}": "",
        "{{ACTIVE_ABOUT}}": "",
        "{{ACTIVE_SERVICES}}": "",
        "{{ACTIVE_GALLERY}}": "",
        "{{ACTIVE_CONTACT}}": "",
    }
    for key in list(replacements):
        template = template.replace(key, "")

    for page in SERVICE_PAGES | LOCATION_PAGES:
        template = template.replace(f"{{{{ACTIVE_{page}}}}}", "")

    if filename == "index.html":
        template = template.replace('class="nav-item"', 'class="nav-item active"', 1)
    elif filename == "about.html":
        template = template.replace(
            '<li class="nav-item"><a href="about.html"',
            '<li class="nav-item active"><a href="about.html"',
        )
    elif filename == "gallery.html":
        template = template.replace(
            '<li class="nav-item"><a href="gallery.html"',
            '<li class="nav-item active"><a href="gallery.html"',
        )
    elif filename == "contact.html":
        template = template.replace(
            'nav-cta-item"><a href="contact.html"',
            'nav-cta-item active"><a href="contact.html"',
        )
    elif filename in SERVICE_PAGES or filename in LOCATION_PAGES:
        template = template.replace(
            'class="nav-item dropdown">',
            'class="nav-item dropdown active">',
            1,
        )
        marker = f'href="{filename}" class="dropdown-item"'
        template = template.replace(
            marker,
            f'href="{filename}" class="dropdown-item active"',
        )

    return template


def build_footer() -> str:
    return load_template("footer.html")


def build_scripts() -> str:
    return load_template("scripts.html")


def normalize_viewport(content: str) -> str:
    return re.sub(
        r'<meta\s+name="viewport"\s+content="[^"]*">',
        '<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">',
        content,
        count=1,
        flags=re.IGNORECASE,
    )


def sync_scripts_block(content: str) -> str:
    canonical = build_scripts()
    script_block_re = re.compile(
        r"(<!-- Scripts -->.*?)?<script src=\"https://code\.jquery\.com/jquery.*?</script>\s*"
        r"<script src=\"assets/js/template\.js\"></script>",
        re.DOTALL,
    )
    if script_block_re.search(content):
        return script_block_re.sub(canonical.strip(), content, count=1)

    if "</body>" in content and canonical.strip() not in content:
        return content.replace("</body>", f"\n{canonical}\n</body>")
    return content


def process_file(path: Path) -> bool:
    filename = path.name
    if filename in SKIP_FILES:
        return False

    content = path.read_text(encoding="utf-8")
    original = content

    navbar = build_navbar(filename)
    if NAV_RE.search(content):
        content = NAV_RE.sub(navbar.strip(), content, count=1)
    else:
        return False

    footer = build_footer()
    if FOOTER_RE.search(content):
        content = FOOTER_RE.sub(footer.strip(), content, count=1)

    content = INLINE_NAVBAR_STYLE_RE.sub("", content)
    content = MAIN_CSS_RE.sub("\n", content)
    content = IE_SHIM_RE.sub("\n", content)
    content = normalize_viewport(content)
    content = sync_scripts_block(content)

    if content != original:
        path.write_text(content, encoding="utf-8")
        return True
    return False


def main():
    updated = []
    for html_file in sorted(ROOT.glob("*.html")):
        if process_file(html_file):
            updated.append(html_file.name)

    print(f"Updated {len(updated)} files:")
    for name in updated:
        print(f"  - {name}")


if __name__ == "__main__":
    main()
