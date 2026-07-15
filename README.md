# Command Center — How to gather your files & connect them

This guide shows how to pull your scattered HTML files (and PDFs, notebooks,
project folders…) **into the hub** and wire them to cards so every click opens
the right thing — both when you double-click the page locally **and** when it's
live on GitHub.

---

## TL;DR — the one rule

> **Put your files inside the hub folder, then link them with a _relative path_.**
> Relative links are the only kind that work in *both* places (local + hosted).

```
artifact-hub/
├── index.html      ← the hub (do not rename)
├── README.md       ← this file
└── pages/          ← ⬅ drop ALL your gathered files in here
    ├── python-oop-mastery.html
    ├── sql-course-analysis.html
    └── korean-topik.html
```

In the hub's `CONFIG`, you then link a file like this:

```js
links: [ { label: "Open Page", url: "pages/python-oop-mastery.html", type: "primary" } ]
```

That `url` has no `https://` and no `file://` — it's **relative**, so the browser
looks for the file *next to index.html*. Works locally, works on GitHub. Done.

---

## Why relative links (and not the others)

There are three ways to point a card at something. Only one works everywhere:

| Link style | Example | Opens when you **double-click** the page? | Opens when it's **hosted on GitHub**? |
|---|---|:--:|:--:|
| **Relative** ✅ *(recommended)* | `pages/oop.html` | ✅ yes | ✅ yes |
| Absolute local `file://` | `file:///Users/shavkatjon/Desktop/oop.html` | ✅ yes (Chrome) | ❌ **blocked** by the browser |
| External `https://` | `https://github.com/you/repo` | ✅ yes | ✅ yes |

**Takeaway:** for *your own files*, gather them into `pages/` and use relative
links. Use `https://` only for things that already live on the web (GitHub,
Kaggle, Drive, YouTube…). Avoid `file://` unless you'll *only ever* open the hub
locally — those links break the moment you host it.

---

## Step 1 — Gather your files into `pages/`

Make the folder, then copy your files in. Copying (not moving) is safe — your
originals stay put until you're sure everything works.

```bash
cd ~/Desktop/artifact-hub
mkdir -p pages
```

Copy your existing Desktop HTML files in — and **rename them to clean names**
while you do (no spaces, no `+`, no `( )` — those break URLs):

```bash
cp ~/Desktop/python-oop-mastery.html   pages/python-oop-mastery.html
cp ~/Desktop/python_roadmap.html        pages/python-roadmap.html
cp ~/Desktop/sql_course_analysis.html   pages/sql-course-analysis.html
cp ~/Desktop/"korean -4.html"           pages/korean-topik.html   # note: quote only the part with the space
cp ~/Desktop/terminal-git-mastery.html  pages/terminal-git-mastery.html
```

> **Filename rule:** stick to lowercase letters, numbers, and hyphens
> (`sql-course-analysis.html`). A space in a filename must be written as `%20`
> in a URL — renaming is far less painful. Also: GitHub is **case-sensitive**, so
> `Pages/Oop.html` ≠ `pages/oop.html`. Keep everything lowercase.

PDFs and notebooks go in the same place:

```bash
cp ~/Desktop/"Python+Syntax+Cheat+Sheet+Booklet+v2.pdf" pages/python-cheatsheet.pdf
```

**Project folders** (like `dpec-platform`, `mnist-neural-network`): you *can*
copy the whole folder into `pages/`, but a browser can only open a **file**, not
a folder. So either:
- link to that project's own `index.html`: `pages/dpec-platform/index.html`, or
- (better for code projects) link to its **GitHub repo** with an `https://` link.

---

## Step 2 — Connect a file to a card

Open `index.html` in any editor and find the `CONFIG` object near the top of the
`<script>`. Add one object to the `artifacts: [ ... ]` list. Copy this template:

```js
{
  id: "oop-page",                       // any unique short id
  title: "Python OOP Mastery",
  description: "Deep interactive page on classes, dunder methods, and patterns.",
  category: "python",                   // must match a category id below
  icon: "🧬",                            // any emoji
  tags: ["Python", "OOP"],
  status: "completed",                  // completed | progress | planned | archived
  lastUpdated: "2026-04-18",
  progress: 100,                        // optional 0–100 (adds a progress bar)
  links: [
    { label: "Open Page", url: "pages/python-oop-mastery.html", type: "primary" }
  ]
},
```

Rules that keep it working:
- **`category`** must equal one of the `id`s in the `categories: [...]` list
  (e.g. `projects`, `datascience`, `ml`, `sql`, `python`, `career`…). Add new
  categories there if you need them.
- **`id`** must be unique across all artifacts.
- **`links`** can hold as many buttons as you want — mix relative and external:

```js
links: [
  { label: "Open Page", url: "pages/telco-churn.html",        type: "primary"   },
  { label: "GitHub",     url: "https://github.com/you/telco",  type: "secondary" },
  { label: "Notebook",   url: "pages/telco.ipynb",             type: "secondary" },
  { label: "Dataset",    url: "https://kaggle.com/...",        type: "secondary" }
]
```

Save, refresh the page — the card appears. No HTML editing, ever.

---

## Link recipes — one line per source type

Paste any of these as a `url`. First group = **relative** (gather into `pages/`);
second group = **external** (already on the web).

**Your own files (relative — put the file in `pages/`)**
```text
HTML page      pages/python-roadmap.html
PDF            pages/python-cheatsheet.pdf
Jupyter (.ipynb) pages/analysis.ipynb        (GitHub renders these when hosted)
Markdown       pages/notes.md
SQL file       pages/queries.sql
Project index  pages/dpec-platform/index.html
```

**Already on the web (external — use the full https link)**
```text
GitHub repo    https://github.com/you/repo
Kaggle nb      https://www.kaggle.com/code/you/notebook
Google Drive   https://drive.google.com/drive/folders/FOLDER_ID
Google Doc     https://docs.google.com/document/d/DOC_ID/edit
Google Sheet   https://docs.google.com/spreadsheets/d/SHEET_ID/edit
Colab          https://colab.research.google.com/drive/NOTEBOOK_ID
YouTube        https://youtu.be/VIDEO_ID
Notion         https://www.notion.so/your-page
LinkedIn       https://www.linkedin.com/in/you
Any website    https://example.com
Email          mailto:you@example.com
```

**Local-only (works when double-clicking, breaks when hosted — use sparingly)**
```text
Local file     file:///Users/shavkatjon/Desktop/thing.html
Open in VS Code vscode://file/Users/shavkatjon/Desktop/project
```

---

## Bulk import — auto-generate cards from a folder

Got 15 files and don't want to type 15 entries? Run this **one-time** helper. It
scans `pages/` and prints ready-to-paste `CONFIG.artifacts` objects (you still
tidy up titles/tags after). It only *reads* — it changes nothing.

Save as `~/Desktop/artifact-hub/generate-cards.py` and run `python3 generate-cards.py`:

```python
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
```

Copy the printed block, paste it into the `artifacts: [ ... ]` array in
`index.html`, then edit descriptions/tags/categories to taste. That's the fast
path from "folder full of files" to "populated hub."

---

## Step 3 — Put it online so it works from anywhere

Once files are in `pages/` and linked with relative paths, host the whole folder
and every link works from any device — no `file://` headaches.

```bash
cd ~/Desktop/artifact-hub
git init
git add .
git commit -m "Command Center hub + gathered pages"
# create an empty repo on github.com first, then:
git remote add origin git@github.com:shavkatjony/command-center.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Branch: `main` / root → Save**. A minute
later it's live at `https://shavkatjony.github.io/command-center/`. Bookmark it.

> The **Vault** needs a "secure context." GitHub Pages is HTTPS, so it works
> there. Locally it works in Chrome (which treats `file://` as secure). If a
> browser ever refuses, host it on Pages and use that.

---

## Troubleshooting

| Symptom | Cause & fix |
|---|---|
| Click opens a **blank tab** or 404 | Path/typo. The `url` must match the file's location relative to `index.html`, case included. `pages/oop.html`, not `Pages/OOP.html`. |
| Works locally, **breaks on GitHub** | You used a `file://` link. Move the file into `pages/` and switch to a relative link. |
| Link with a **space** doesn't open | Rename the file to use hyphens, or write the space as `%20` in the url. |
| Card **doesn't appear** | Its `category` doesn't match any category `id`, or there's a JS syntax error — check for a missing comma. Open the browser console (F12) to see the error. |
| PDF/notebook downloads instead of opening | Normal for some browsers on `file://`. Hosted on GitHub it previews inline. |
| I moved files and now nothing opens | Links are relative to `index.html`. Keep `index.html` and `pages/` together; move them as a pair. |

---

## Mental model (keep this in your head)

1. **Gather** everything you own into `pages/` (clean, lowercase, hyphenated names).
2. **Connect** each one with a relative `url` in a `CONFIG` card — mix in
   `https://` links for things already on the web.
3. **Host** the folder on GitHub Pages so it's live everywhere and the vault works.

Relative links are the glue. Once your files sit beside `index.html`, the hub
stops being "a list of links" and becomes the single front door to everything
you've built.
