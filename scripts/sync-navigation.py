"""Copy the Home navigation and footer to the other static pages."""
import argparse
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
PAGES = (
    "ai-chatbots-whatsapp-automation.html", "android-ios-development.html", "blogs.html", "crm-development.html", "contact.html", "faq.html", "local-seo.html", "portfolio.html",
    "ppc.html", "seo.html", "service-details.html", "web-development.html",
    *(page.name for page in sorted(ROOT.glob("blog-*.html"))),
)
NAVIGATION = re.compile(r'^  <nav class="navbar\b.*?^  </nav>', re.M | re.S)
FOOTER = re.compile(r"^  <footer\b.*?^  </footer>", re.M | re.S)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    home = (ROOT / "index.html").read_text()
    shared_sections = (
        (NAVIGATION, "primary navigation", NAVIGATION.search(home).group()),
        (FOOTER, "footer", FOOTER.search(home).group()),
    )
    icons = next(line for line in home.splitlines() if "@tabler/icons-webfont" in line)
    stale = []
    for filename in PAGES:
        page = ROOT / filename
        original = page.read_text()
        updated = original
        for pattern, label, markup in shared_sections:
            updated, count = pattern.subn(lambda _: markup, updated)
            if count != 1:
                parser.exit(1, f"Expected one {label} in {filename}\n")
        if "@tabler/icons-webfont" not in updated:
            updated = updated.replace("</head>", icons + "\n</head>", 1)
        if updated != original:
            if args.check:
                stale.append(filename)
            else:
                page.write_text(updated)
    if stale:
        parser.exit(1, "Navigation or footer differs from Home in " + ", ".join(stale) + "\n")


if __name__ == "__main__":
    main()
