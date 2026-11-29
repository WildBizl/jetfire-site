# Jetfire Apps website

A fast, single-page website with no build step. It's plain HTML, CSS and JavaScript, so any static host can serve it.

```
index.html          the page
css/styles.css      all styling
js/projects.js      your project list (edit this to show your work)
js/main.js          menu, project filters and the request form
img/                logo, footer badge, favicon and social share image
```

## Before you go live

1. **Projects:** open `js/projects.js` and replace the six sample projects with your real ones. Add screenshots to `img/projects/` and set `image` on each project. The "Sample projects shown" note disappears automatically once no project has `sample: true`.
2. **Stats:** the hero numbers (40+ products, 4.9★ rating, 6 weeks) are placeholders. In `index.html`, search for `TODO` and change or remove them.
3. **Email:** replace `hello@jetfireapps.com` in `index.html` (footer) and `js/main.js` (form error message).
4. **Social image:** for link previews to work everywhere, change `og:image` in `index.html` to the full URL once you have a domain, e.g. `https://jetfireapps.com/img/og-image.jpg`.

## Publish on Netlify (free)

The request form uses **Netlify Forms**, so Netlify is the easiest host.

1. Go to https://app.netlify.com/drop and drag the whole `jetfire-site` folder onto the page.
2. In your new site, open **Forms** and turn on form detection if asked, then deploy again (drag the folder again).
3. Under **Forms → Form notifications**, add an email notification so each request is emailed to you.
4. Under **Domain management**, connect your domain (for example jetfireapps.com).

Every request includes: project type, features, budget, timeline, idea description, name, email, phone and business name. Spam bots are filtered by a hidden honeypot field.

## Using another host

The page works anywhere, but the form only delivers on Netlify. On another host, use a form service such as Formspree: create a form there, then in `js/main.js` change `fetch("/", …)` to your Formspree endpoint URL.

## Preview locally

```bash
cd jetfire-site
python3 -m http.server 8000
```

Then open http://localhost:8000. The form will show a "didn't send" message locally, which is expected: it only delivers once deployed to Netlify.
