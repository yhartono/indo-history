# Indonesia History Timeline (Beginner Starter)

**You can deploy this in ~10 minutes with zero coding.**

## What is inside?
- `index.html` + `style.css` + `script.js`: a simple interactive timeline that loads events from `content/events.json`.
- `content/events.json`: your data. Edit this file to add or change events.
- `LICENSE` (MIT for code) and `LICENSE-CONTENT` (CC BY-SA 4.0 for content).
- `CONTRIBUTING.md`: how others can help.

## Quick Deploy (GitHub Pages)
1. Create a free GitHub account (if you don't have one).
2. Create a **public** repository named `indo-history` (or any name).
3. Click **Add file → Upload files** and upload everything from this folder.
4. Commit the changes.
5. Go to **Settings → Pages**. Under **Build and deployment**, set:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` and `/ (root)`
6. Wait a minute, then your site will be live at a URL like:
   `https://YOUR-USERNAME.github.io/REPO-NAME/`

## Editing data
Open `content/events.json` in GitHub → click pencil icon → edit → **Commit changes**.
- Each event should include `title_en`/`title_id`, `date` (or `start_date`/`end_date`), `periods`, `themes`, and at least one `citation`.
- Keep summaries short and neutral. Add sources!

## Optional: Run locally
If you want to run this site on your laptop:
- You don't need Node or any framework. Just use a static server or VS Code Live Server extension.
- Or Python 3: `python -m http.server` then visit `http://localhost:8000`.

## Roadmap
- Start with this static site.
- When you're comfortable, migrate to Next.js and a proper content schema.
