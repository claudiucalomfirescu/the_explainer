# Publishing the site

The site is a folder of static files (`out/`), so any static host can serve it.

## GitHub Pages

1. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Open **Actions → Timeline app → Run workflow**.

The site appears at `https://claudiucalomfirescu.github.io/the_explainer/`, and every later push to
`main` that touches `timeline/` or `explainers/` updates it. The animated explainers are published beside
it, at `/explainers/neuron/` and so on. While Pages is off, the same workflow runs the tests and
skips publishing.

The workflow reads the address from GitHub, so a custom domain (**Settings → Pages → Custom domain**)
needs no change here; run the workflow again after adding one.

## Vercel

Import the repository, set **Root Directory** to `timeline`, and keep the other defaults. Leave
`BASE_PATH` unset, because Vercel serves the site at the root. Share previews use the production domain
that Vercel provides; with your own domain, set `NEXT_PUBLIC_SITE_URL` to it.

Share one address only, so that links do not split between two hosts.
