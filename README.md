# Wollecru — farm website

A small static site built with [Eleventy](https://www.11ty.dev/), editable through [Pages CMS](https://pagescms.org/), and hosted on Netlify.

## Local development

```sh
npm install
npm start          # http://localhost:8080 (live reload)
npm run build      # outputs _site/
```

## Where content lives

| File | What it is | Edited by |
|------|------------|-----------|
| `src/_data/site.json` | Name, tagline, browser title, search description, shop link, contact email, logo | CMS |
| `src/_data/meta.js` | The live site's URL (canonical link, link previews, sitemap) and the Substack address | Maintainers |
| `src/_data/newsletter.js` | Fetches the latest posts from Substack's RSS feed at build time | Maintainers |
| `src/_data/intro.json` | "Farming Healthy Soil" intro | CMS |
| `src/_data/wool.json`, `flora.json`, `wine.json` | Each section: a list of parts (heading + Markdown text + photos) | CMS |
| `src/_data/contact.json` | Contact section, newsletter embed, bottom photo, credits | CMS |
| `src/img/` | All images, including photos uploaded through the CMS | CMS |
| `src/index.njk` | The home page template (same markup as the old hand-written `index.html`) | Maintainers |
| `src/newsletter.njk` | The Newsletter page: sign-up box and past posts from Substack | Maintainers |
| `src/_includes/` | `<head>` tags and the menu, shared by both pages | Maintainers |
| `src/styles.css` | Styles. Section header background photos are set here. | Maintainers |
| `.pages.yml` | What the CMS shows editors | Maintainers |

The menu is in `src/_includes/nav.njk`; the section anchors (`#wool`, `#flora`, …) are fixed in `src/index.njk`.

## Images

`<img>` tags in the page are resized to several widths and converted to WebP at build time (Eleventy Image), with `loading="lazy"`. Add `eleventy:ignore` to an `<img>` to skip this. The section header backgrounds in `styles.css` are shrunk in place after the build, keeping their file names. The link preview image (`og-image.jpg`) and favicons are generated from photos in `src/img/`; see `eleventy.config.js`.

## Deployment

Netlify builds every push using `netlify.toml` (`npm run build`, publish `_site/`). That file overrides the build settings in the Netlify UI. Saves in Pages CMS are commits, so they deploy too.

### Newsletter posts

The Newsletter page lists posts from the Substack RSS feed as of the last build. If Substack can't be reached, the build still succeeds and the page links to the Substack archive instead.

To pick up new posts automatically, `.github/workflows/rebuild.yml` triggers a Netlify build every morning. To turn it on:

1. Netlify → **Site configuration → Build & deploy → Build hooks** → **Add build hook** (branch: `master`). Copy the URL.
2. GitHub → repo **Settings → Secrets and variables → Actions** → **New repository secret** named `NETLIFY_BUILD_HOOK` with that URL.

Run it by hand from the repo's **Actions** tab (**Daily rebuild → Run workflow**) to publish a new post right away.

## Pages CMS setup

1. Go to [app.pagescms.org](https://app.pagescms.org), sign in with GitHub, and install the Pages CMS app on this repo.
2. Open the repo → **Settings → Collaborators** → invite editors by email.
