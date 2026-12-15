# lzrbit.github.io

Homepage of Zirui Li: <https://lzrbit.github.io>

## Layout

```
index.html                 homepage
assets/css/style.css       all styles (the colour palette is at the top)
assets/js/main.js          menu, news toggle, section highlighting
assets/js/publications.js  publication data, area filter, author links, BibTeX
assets/videos/             videos shown in the Highlights section
publications/              PDFs of published papers
projects/<name>/           one folder per project page
scripts/build_site.sh      assembles the published site into _site/
```

## Project pages keep their public links

Project pages live in `projects/`, but they are published at the site root:
`projects/ALTER/` is served at `https://lzrbit.github.io/ALTER/`, and so on.
`scripts/build_site.sh` does this when the site is deployed
(`.github/workflows/pages.yml`), so links that are already public do not change.

This needs **Settings → Pages → Build and deployment → Source: GitHub Actions**
in the repository settings.

To add a project page, create `projects/<name>/index.html`; it will be published
at `/<name>/`. On the homepage, link to it as `<name>/`.

## Preview locally

```bash
bash scripts/build_site.sh
python3 -m http.server 8765 --directory _site
```

Then open <http://localhost:8765>.

## Common edits

- **Add a paper**: add one entry to `PUBS` in `assets/js/publications.js`
  (the format is described at the top of that file). The BibTeX entry is generated.
- **Link a co-author**: add their name and homepage to `PEOPLE` in the same file.
- **Add news**: add an `<li>` at the top of the list in the News section of `index.html`.

## Visitor globe

The footer has a hidden slot for the MapMyVisitors rotating globe. To switch it on,
register `https://lzrbit.github.io` at mapmyvisitors.com, choose the Globe widget, and
paste the token (the string after `globe.js?d=`) into the `data-token` attribute of
`#visitors` in `index.html`.
