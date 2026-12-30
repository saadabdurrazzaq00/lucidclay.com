# Lucid Clay website

The finished site is in `dist/`. Upload it as it is, or open `dist/index.html` to look at it now.
To change something, edit `src/` and build again.

## Put it online

**Any web host:** upload everything inside `dist/` to the public folder (often `public_html`). No server code is needed.

**Netlify:** drag the `dist` folder onto app.netlify.com/drop, or connect the repository. `netlify.toml` has the settings.

**Vercel:** import the repository. `vercel.json` has the settings.

Then point lucidclay.com at the host. Page addresses, the share image and the sitemap assume `https://lucidclay.com/`.

## Work on it

Needs Node.js 18 or newer.

    npm install
    npm run dev      # http://localhost:5173, rebuilds on save, refresh to see changes
    npm run build    # writes dist/
    npm test         # settlement arithmetic, portal rules, content checks

| To change | Edit |
| --- | --- |
| The eight disciplines | `src/content/disciplines.js` (same order as the blocks) |
| Questions and answers | `src/content/faq.js` |
| Other text | `src/pages/index.html`, `src/pages/capability-profile.html` |
| Colours, type, spacing | top of `src/styles/base.css` |
| The mark's geometry | `src/mark/blocks.js` (drives the 3D stage and every drawing) |
| Demonstrations | `src/scripts/portal.js`, `settlement.js`, `reader.js` |
| Share image and icons | `scripts/render-images.py` |

## Receiving enquiries

By default the form writes the enquiry and the visitor sends it from their own email app, or copies it.
To receive enquiries directly, build with an endpoint that accepts a JSON POST (Formspree, your own API):

    FORM_ENDPOINT=https://example.com/enquiries npm run build

The endpoint must allow requests from your domain. Add a privacy notice before collecting enquiries this way.

## How it is put together

- Plain HTML, CSS and JavaScript bundled by esbuild. Three.js is the only runtime dependency.
- The 3D code is a separate file that loads after the page has painted, and stops drawing when nothing moves.
- Without WebGL or JavaScript, or on a very short screen, the opening becomes an ordinary page with a drawn logo.
- Visitors who ask their device for reduced motion receive the standard, unpinned layout without the 3D animation.
- Demonstrations use invented data and are labelled as such. Keep those labels.

## Licences

Mona Sans: SIL Open Font License, included in `public/fonts/LICENSE.txt`. Three.js: MIT.
The supplied logo is in `brand/logo-original.jpg`; `public/logo.webp` is the same image with the white background removed.
