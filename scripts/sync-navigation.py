"""Copy the Home navigation to the other static pages."""
import argparse
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
PAGES = (
    "contact.html", "faq.html", "local-seo.html", "portfolio.html",
    "ppc.html", "seo.html", "service-details.html", "web-development.html",
)
NAVIGATION = re.compile(r'^  <nav class="navbar\b.*?^  </nav>', re.M | re.S)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    home = (ROOT / "index.html").read_text()
    navigation = NAVIGATION.search(home).group()
    icons = next(line for line in home.splitlines() if "@tabler/icons-webfont" in line)
    stale = []
    for filename in PAGES:
        page = ROOT / filename
        original = page.read_text()
        updated, count = NAVIGATION.subn(lambda _: navigation, original)
        if count != 1:
            parser.exit(1, f"Expected one primary navigation in {filename}\n")
        if "@tabler/icons-webfont" not in updated:
            updated = updated.replace("</head>", icons + "\n</head>", 1)
        if updated != original:
            if args.check:
                stale.append(filename)
            else:
                page.write_text(updated)
    if stale:
        parser.exit(1, "Navigation differs from Home in " + ", ".join(stale) + "\n")


if __name__ == "__main__":
    main()
