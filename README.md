# Screen2Scope — Landing Page (Test Site)

Static marketing landing page for **Screen2Scope**, a preliminary renovation scoping service that turns a 360° virtual tour into a photo-backed Preliminary Scope of Work (PDF) and a ready-to-price Excel Schedule of Values (SOV).

> This is a public **test** repository for building and previewing the site via GitHub Pages.

## Live preview

https://ikegilbert.github.io/screen2scope-site/

## Structure

```
index.html   Page markup and all content (inline SVG illustrations, no external images)
styles.css   Styles, layout, and responsive breakpoints
script.js    Mobile nav toggle and FAQ accordion
README.md    This file
```

No build step is required — plain HTML, CSS, and JavaScript. The only external resource is the Inter font from Google Fonts, with system sans-serif fallbacks.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Page sections

- **Hero** — positioning for small GCs, renovation teams, and project managers
- **How It Works** — send tour link → receive Scope PDF + Master SOV → field-verify & finalize
- **Services** — Scope-Only (Nationwide) and Scan + Scope (Select Markets)
- **Deliverables** — Preliminary Scope PDF and Master SOV (.xlsx), plus the preliminary scope disclaimer
- **FAQ** — tour platforms, vacancy, own pricing/vendors, delivery
- **Get Started** — contact / request CTA

## Placeholders to replace before launch

- [ ] Pricing for both service tiers (currently "Pricing TBD" / "Custom / Contact for Pricing")
- [ ] Contact email (`orders@screen2scope.com`) in the Get Started section — placeholder pending email setup
- [ ] Intake form URL (link the "Request a Scope" buttons to it)
- [ ] Final custom domain (and a `CNAME` file if used)
- [ ] Remove `<meta name="robots" content="noindex, nofollow">` from `index.html` when the site is ready to be indexed
- [ ] Open Graph image / social preview, if desired

## Deployment

Hosted with GitHub Pages from the `main` branch, `/` (root). Pushing to `main` redeploys the site.
