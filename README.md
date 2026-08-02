# Online Marketplace for Handcrafted Products

COM 225 (Web Technology) Final Semester Project — Group Project #2

## How to Run Locally

XML is loaded via `fetch()`, which most browsers block on `file://` URLs (CORS
restriction). Because of this, the site must be run through a simple local
web server rather than opened by double-clicking `index.html`.

**Option A — Python (built into most systems):**
```
cd online-marketplace-handcrafted-products
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

**Option B — VS Code "Live Server" extension:**
Right-click `index.html` → "Open with Live Server".

**Option C — Node.js:**
```
npx serve .
```

## Folder Structure
See `docs/documentation.docx` for the full project report, including the
step-by-step process (planning → coding → testing → XML/media integration →
validation) and deployment notes.

## Adding Real Images/Media
Replace the placeholder references in `media/images/`, `media/video/`, and
`media/audio/` with real files of the same names, or update the paths in
`data/products.xml` and `about.html`. If a file is missing, product images
automatically fall back to a placeholder graphic so the site never breaks.
# marketplace
