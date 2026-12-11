# Logoffatide

A parody leaflet for doomscrolling and chatbot cravings. Not real medicine, not real science, and not affiliated with any drug maker or social network.

The site is static HTML, CSS, and JavaScript. It does not track visitors, collect answers, or send anything off the device. Quiz scores, doses, and the timer stay in the page while it is open.

**Live:** https://stevesmithomaha.github.io/logoffatide/

## Preview locally

```bash
python3 -m http.server 8080
```

Open http://127.0.0.1:8080/

## Publishing

Pushes to `main` run [`.github/workflows/pages.yml`](.github/workflows/pages.yml), which deploys this repository to GitHub Pages with `actions/configure-pages` (`enablement: true`), `actions/upload-pages-artifact`, and `actions/deploy-pages`.

The default `GITHUB_TOKEN` cannot turn Pages on. If a run fails with “Create Pages site failed” or “Resource not accessible by integration”, an owner needs to open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**, then start a new workflow run. Re-running a failed run after an artifact was uploaded can fail with a duplicate artifact.

## Fonts

[Fraunces](https://github.com/undercasetype/Fraunces) and [Source Sans 3](https://github.com/adobe-fonts/source-sans) are shipped under the SIL Open Font License. See `fonts/Fraunces-OFL.txt` and `fonts/SourceSans3-OFL.txt`.
