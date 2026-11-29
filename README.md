# BiteChart

Static site for BiteChart, the scientific fishing-reports app for iPhone and iPad. United States lakes, shore, and coastal waters, forecast by ZIP code.

GitHub Pages can serve this repository directly from the `main` branch. There is no build step.

## Pages

- `index.html` — landing page
- `support.html` — App Store support and FAQ
- `privacy.html` — privacy policy, including in-app account deletion

Shared files: `styles.css`, `script.js`, and `favicon.svg`. Fraunces and Outfit are included under the SIL Open Font License (`fonts/`).

## GitHub Pages

In the repository settings, set Pages to deploy from the `main` branch and the `/` (root) folder. The site is then available at `https://mfg001.github.io/bitechart/`.

Links are relative, so the same files work on a custom domain.

## Custom domain

When you are ready, add a `CNAME` file in the repository root whose only line is the domain name, then set that domain under Pages and at your DNS host. No other URLs in the site need to change. Do not add a `CNAME` file until the domain is real. A placeholder would break Pages.

## Local preview

```sh
python3 -m http.server 8080
```

Open `http://127.0.0.1:8080/`. The light and dark control is stored in `localStorage` under `bitechart-theme` and otherwise follows the system appearance.
