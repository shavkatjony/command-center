# Start here — simple guide

Everything is ready. Here is what I did and what you do next. Simple words.

---

## 1. Your pages are connected ✅

I put **20 of your pages** into the hub as cards (Python, SQL, Korean,
portfolio, projects, and more). Each card has a button. Click it → the page
opens. Nothing else to do.

To see them: open `index.html` (double-click it), then click **All Artifacts**
in the left menu.

---

## 2. Your private (Islamic) pages are hidden 🔒

Your 4 private pages are hidden. No one can see them by looking at the hub.

**How to open them (your secret):**

1. Look at the **top-left corner**. You see small text: `DWG. CC-2026`.
2. **Click on `CC-2026` five (5) times, fast.**
   *(Or press the letter `p` three times fast.)*
3. A passcode box opens.
4. **First time:** type a new passcode → it becomes YOUR code. Only you know it.
   **Next times:** type your code to open.
5. Your 4 private pages appear. Click **Open** to read them.

Nobody who doesn't know the secret clicks + your code can ever see them.

**Important — these private pages stay ONLY on your computer.**
They are **not** uploaded to GitHub. So:
- On your computer → the secret + code shows them. ✅
- On the internet → they do not exist there at all. Fully private. ✅
- The price: you can read them **only on this computer**, not on your phone.

Your 4 private pages right now:
- Az-Zuxruf — Tarjima va Tafsir
- Surat Az-Zuxruf — O'zbek
- The Red Pill & The Light — Matrix × Quran
- The Wanting — On the Only Real Purpose

*(Want one of these public instead? Move its file from `pages/private/` back to
`pages/` and tell me — I'll add it as a normal card.)*

---

## 3. Put it on the internet (GitHub) 🌍

Do this once. Copy each line, press Enter.

**Step A — make the account/repo**
1. Go to github.com and sign in (make a free account if you don't have one).
2. Click **New repository**. Name it `command-center`. Keep it **Public**. Click **Create**.

**Step B — upload from your Mac.** Open the Terminal app and paste:

```bash
cd ~/Desktop/artifact-hub
git init
git add .
git commit -m "My command center hub"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/command-center.git
git push -u origin main
```

*(Change `YOUR-USERNAME` to your real GitHub name.)*

**Step C — turn on the website**
1. In your repo on GitHub: **Settings → Pages**.
2. Under "Branch", choose **main**, folder **/ (root)**, click **Save**.
3. Wait ~1 minute. Your link appears at the top, like:
   `https://YOUR-USERNAME.github.io/command-center/`
4. Open that link. It works from any phone or computer. Bookmark it. Done. 🎉

**Your private pages will NOT upload** — I set that up already (the `.gitignore`
file blocks the `pages/private/` folder). I tested it: git refuses to upload it.

---

## 4. "Can other people see my link?" — the honest answer

You asked: can I make it open **only with the link**, so only I use it?

**The truth about GitHub:** GitHub's free website (Pages) is **public**. There is
**no password**. So:

- **Anyone who has the link can open it.** You cannot lock it with a password on
  free GitHub.
- **But** I added a "no-index" tag. This means **Google will not show it** in
  search. So people cannot *find* it by searching. Only people you *give the
  link to* will see it. For your study pages and portfolio, this is fine.
- **Your private (Islamic) pages are safe** anyway, because they are **never
  uploaded**. They are not on the internet at all.

So the simple rule:
- **Public stuff** (Python, SQL, portfolio) → goes to GitHub → share the link with
  who you want. Hidden from Google.
- **Private stuff** → stays on your computer only, behind the secret + passcode.

**If you REALLY want a password on the whole website** (not just hidden from
Google), GitHub can't do it for free. A site called **Netlify** can add a
password (paid feature). Tell me if you want that and I'll guide you.

---

## Quick reference

| I want to… | Do this |
|---|---|
| Open my private pages | Click `CC-2026` 5× fast → type passcode |
| Add a new page | Put file in `pages/`, add a card in `index.html` (see `README.md`) |
| Add a new private page | Put file in `pages/private/`, add a line in `pages/private/private.js` |
| Put it online | Follow section 3 above |
| Change my name/title | Edit the `CONFIG` at the top of `index.html` |

Full details for adding files are in **`README.md`**. This page is the simple version.
