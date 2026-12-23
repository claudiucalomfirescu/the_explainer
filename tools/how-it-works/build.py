"""Build a how-it-works visual: <dir>/scene.js + the shared stage -> <dir>/index.html (one self-contained file).

Usage: python3 tools/how-it-works/build.py [--check] <dir> [<dir> ...]
--check writes nothing and fails if an index.html is out of date.
"""
import pathlib
import re
import sys

TOOLS = pathlib.Path(__file__).parent


def read(path):
    return path.read_text(encoding="utf-8")


def build(folder):
    scene = read(folder / "scene.js")
    title = re.match(r"// title: (.+)\n", scene)
    if not title:
        sys.exit(f"{folder}/scene.js must start with '// title: ...'")
    parts = {
        "title": title[1],
        "css": read(TOOLS / "stage.css").strip(),
        "gsap": read(TOOLS / "gsap-3.12.5.min.js").strip(),
        "stage": read(TOOLS / "stage.js").strip(),
        "scene": scene.strip(),
    }
    return re.sub(r"\{\{(\w+)\}\}", lambda m: parts[m[1]], read(TOOLS / "page.html"))


check = "--check" in sys.argv
folders = [pathlib.Path(a) for a in sys.argv[1:] if a != "--check"]
if not folders:
    sys.exit(__doc__)
for folder in folders:
    page, target = build(folder), folder / "index.html"
    if check:
        if not target.exists() or read(target) != page:
            sys.exit(f"{target} is out of date: run build.py {folder}")
        print(f"{target} is up to date")
    else:
        target.write_text(page, encoding="utf-8")
        print(f"wrote {target} ({len(page) // 1024} KB)")
