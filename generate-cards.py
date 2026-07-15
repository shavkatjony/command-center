# generate-cards.py — prints CONFIG entries for every file in ./pages
import pathlib, datetime, json

FOLDER   = "pages"          # folder to scan (relative to index.html)
CATEGORY = "reference"      # default category id for everything found
ICONS = {".html":"📄", ".pdf":"📕", ".ipynb":"📓", ".md":"📝", ".sql":"🗄️"}

cards = []
for p in sorted(pathlib.Path(FOLDER).rglob("*")):
    if not p.is_file() or p.suffix.lower() not in ICONS:
        continue
    stem = p.stem.replace("-", " ").replace("_", " ").strip()
    cards.append({
        "id":          "gen-" + p.stem.lower().replace(" ", "-"),
        "title":       stem.title(),
        "description": "",                                  # fill in later
        "category":    CATEGORY,
        "icon":        ICONS[p.suffix.lower()],
        "tags":        [p.suffix.lower().lstrip(".")],
        "status":      "archived",
        "lastUpdated": datetime.date.fromtimestamp(p.stat().st_mtime).isoformat(),
        "links":       [{"label": "Open", "url": p.as_posix(), "type": "primary"}],
    })

# This prints valid JavaScript — paste it inside artifacts: [ ... ]
print(json.dumps(cards, indent=2, ensure_ascii=False).strip("[]"))
print(f"\n// {len(cards)} cards generated", )
