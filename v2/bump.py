"""Increment the beta build in the page and offline cache before publishing."""
import re
from pathlib import Path

root = Path(__file__).parent
page, worker = root / "index.html", root / "sw.js"
html, js = page.read_text(), worker.read_text()
old = re.search(r"app\.js\?v=(\d+)", html)[1]
new = str(int(old) + 1)
for asset in ("app.js", "studio.js", "studio.css", "auth/welcome.js"):
    current = f"{asset}?v={old}"
    if current not in html or current not in js:
        raise SystemExit(f"Несовпадение версии {asset}")
    html = html.replace(current, f"{asset}?v={new}")
    js = js.replace(current, f"{asset}?v={new}")
if f"version='jade2-{old}'" not in js:
    raise SystemExit("Проверь версию кеша")
page.write_text(html)
worker.write_text(js.replace(f"version='jade2-{old}'", f"version='jade2-{new}'"))
print(f"JadeHSK · сборка {new}")
