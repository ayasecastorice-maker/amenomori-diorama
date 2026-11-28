"""Build the portable single-file viewer from the local static entry point."""

import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
OUTPUT = ROOT / "offline" / "雨ノ森.html"


def read_asset(name):
    return (DIST / name).read_text(encoding="utf-8-sig")


def inline_script(match):
    script = re.sub(r"</script", lambda m: r"<\/" + m[0][2:], read_asset(match[1]), flags=re.I)
    return f"<script>\n{script}\n</script>"


def main():
    html = read_asset("index.html")
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: f"<style>\n{read_asset(m[1])}\n</style>", html)
    html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
    licenses = "\n".join(read_asset(f"vendor/{name}") for name in ("THREE-LICENSE.txt", "LTC-LICENSE.txt"))
    html = html.replace("</head>", f"<!--\n{licenses}\n-->\n</head>", 1)
    OUTPUT.parent.mkdir(exist_ok=True)
    with OUTPUT.open("w", encoding="utf-8", newline="\n") as file:
        file.write(html)
    print(OUTPUT.name)


if __name__ == "__main__":
    main()
