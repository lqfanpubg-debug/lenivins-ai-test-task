"""Сборка одного HTML-файла; для работы дашборда Python не требуется."""
from pathlib import Path
import base64
import re
import sys

root = Path(__file__).resolve().parent
destination = Path(sys.argv[1]) if len(sys.argv)>1 else root / "dist" / "NovaSkill.html"
destination.parent.mkdir(parents=True, exist_ok=True)
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "style.css").read_text(encoding="utf-8")
script = (root / "app.js").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n'+css+'\n</style>')
html = html.replace('<script defer src="app.js"></script>', '')
html = html.replace('</body>', '<script>\n'+script+'\n</script></body>')
for asset in ["brand.svg","rise.svg"]:
    inline = base64.b64encode((root / asset).read_bytes()).decode('ascii')
    html = html.replace('"'+asset+'"', '"data:image/svg+xml;base64,'+inline+'"')
assert not re.search(r'(?:src|href)="(?!data:|https:|#)',html)
assert html.count('data:image/svg+xml;base64,')==3
destination.write_text(html,encoding="utf-8")
