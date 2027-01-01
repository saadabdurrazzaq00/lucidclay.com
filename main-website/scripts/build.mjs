/**
 * Builds the site into dist/. No framework: templates in src/pages are filled
 * from src/content, the logo artwork is drawn from src/mark, and esbuild
 * bundles the CSS and JavaScript.
 *
 *   npm run dev      build, watch and serve on http://localhost:5173
 *   npm run build    production build into dist/
 *   FORM_ENDPOINT=https://... npm run build    send enquiries to an endpoint
 */

import { context, build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { watch } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);

const dist = path.join(root, 'dist');
const serve = process.argv.includes('--serve');

const load = (file) =>
  import(`${pathToFileURL(path.join(root, file))}?t=${Date.now()}`);

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
  })[c]);

async function pages() {
  const { DISCIPLINES } = await load('src/content/disciplines.js');
  const { FAQ } = await load('src/content/faq.js');
  const { markSVG } = await load('src/mark/svg.js');

  const line = { mode: 'line' };

  const scattered = {
    software: [.9, -1, 1.2],
    enterprise: [-.6, -1, 1],
    ai: [-.6, -1, -.5],
    integration: [1.1, -1, .1],
    automation: [.1, 0, .1],
    public: [.2, 0, 1.5],
    logistics: [1.2, 0, -.7],
    cloud: [.1, 0, -.3],
  };

  const built = new Set([
    'cloud',
    'automation',
    'public',
    'logistics',
    'ai',
    'enterprise',
  ]);

  const vars = {
    year: new Date().getFullYear(),

    markFull:
      '<img src="mark.svg" width="560" height="640" alt="" loading="lazy">',

    markLine: markSVG({
      layout: () => line,
    }),

    markBrief: markSVG({
      // Separate the eight actual blocks slightly so even the rear cube
      // stays identifiable. The other illustrations keep their wireframe.
      layout: (b) => ({
        mode: 'brief',
        offset: [(b.pos[0] - .5) * .38, b.pos[1] ? 2.35 : 0, (b.pos[2] - .5) * .38],
      }),
      pad: .16,
    }),

    p1: markSVG({
      layout: (b) => ({
        ...line,
        offset: scattered[b.id],
      }),
      attrs: 'preserveAspectRatio="xMinYMax"',
    }),

    p2: markSVG({
      layout: () => line,
      attrs: 'preserveAspectRatio="xMinYMax"',
    }),

    p3: markSVG({
      layout: (b) =>
        built.has(b.id)
          ? {}
          : {
              ...line,
              offset: [0, .55, 0],
            },
      attrs: 'preserveAspectRatio="xMinYMax"',
    }),

    p4:
      '<img src="mark.svg" width="560" height="640" alt="" loading="lazy">',

    // Capability navigation
    blockButtons: DISCIPLINES.map((d) => `
      <li>
        <button
          type="button"
          aria-expanded="false"
          aria-controls="d-${d.id}"
        >
          <span>${esc(d.name)}</span>
        </button>
      </li>
    `).join(''),

    // Capability details — business-focused content only.
    // Technology stacks and enquiry buttons are not displayed here.
    blockDetails: DISCIPLINES.map((d) => `
      <article id="d-${d.id}">
        <h3>${esc(d.name)}</h3>
        <p>${esc(d.text)}</p>
        <ul>
          ${d.gives.map((g) => `<li>${esc(g)}</li>`).join('')}
        </ul>
      </article>
    `).join(''),

    // Project enquiry capability selection
    picks: DISCIPLINES.map((d) => `
      <label>
        <input
          type="checkbox"
          id="pick-${d.id}"
          name="needs"
          value="${esc(d.interest)}"
          data-block="${d.id}"
        >
        <span>${esc(d.name)}</span>
      </label>
    `).join(''),

    // Frequently asked questions
    faq: FAQ.map(([q, a]) => `
      <details>
        <summary>${esc(q)}</summary>
        <p>${esc(a)}</p>
      </details>
    `).join(''),

    // Detailed capability profile
    // Technical stacks remain available for technical decision-makers.
    profileDisciplines: DISCIPLINES.map((d) => `
      <div>
        <h3>${esc(d.interest)}</h3>
        <p>${esc(d.gives.join('. '))}.</p>
        <p class="tools">${esc(d.tools)}</p>
      </div>
    `).join(''),

    // Structured SEO data
    jsonld: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ProfessionalService',
      name: 'Lucid Clay',
      url: 'https://lucidclay.com/',
      logo: 'https://lucidclay.com/logo.webp',
      image: 'https://lucidclay.com/share.png',
      email: 'contact@lucidclay.com',
      foundingDate: '2025',
      description: 'Boutique software engineering and AI consultancy.',
      areaServed: 'Worldwide',

      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Lahore',
        addressCountry: 'PK',
      },

      sameAs: [
        'https://pk.linkedin.com/company/lucidclay',
      ],

      knowsAbout: DISCIPLINES.map((d) => d.interest),
    }).replace(/</g, '\\u003c'),
  };

  // Shared header and footer are resolved at build time on every page.
  // The footer's year placeholder is resolved before the page inserts it.
  const render = (source, label) =>
    source.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      if (!(key in vars)) {
        throw new Error(`${label}: unknown placeholder {{${key}}}`);
      }
      return vars[key];
    });

  for (const [key, file] of [
    ['siteHeader', 'site-header.html'],
    ['siteFooter', 'site-footer.html'],
  ]) {
    const source = await readFile(
      path.join(root, 'src/partials', file),
      'utf8'
    );
    vars[key] = render(source, file);
  }

  for (const page of [
    'index.html',
    'capability-profile.html',
    'privacy-policy.html',
    '404.html',
  ]) {
    const source = await readFile(path.join(root, 'src/pages', page), 'utf8');
    await writeFile(path.join(dist, page), render(source, page));
  }

  // Generate logo artwork
  await writeFile(
    path.join(dist, 'mark.svg'),
    markSVG({
      attrs: 'xmlns="http://www.w3.org/2000/svg"',
    })
  );

  await writeFile(
    path.join(dist, 'favicon.svg'),
    markSVG({
      attrs: 'xmlns="http://www.w3.org/2000/svg"',
    })
  );
}

// Build configuration
const options = {
  absWorkingDir: root,

  entryPoints: {
    site: 'src/scripts/main.js',
    shell: 'src/scripts/shell.js',
    stage: 'src/scripts/stage.js',
    'site-css': 'src/styles/site.css',
  },

  entryNames: '[name]',
  outdir: 'dist',
  bundle: true,
  minify: !serve,
  sourcemap: serve,

  // Allows dist/index.html to open directly from disk.
  format: 'iife',

  target: [
    'es2021',
    'safari15.4',
    'chrome109',
    'firefox115',
  ],

  external: ['fonts/*'],

  define: {
    __FORM_ENDPOINT__: JSON.stringify(
      process.env.FORM_ENDPOINT || ''
    ),
  },

  legalComments: 'linked',
  logLevel: 'warning',

  plugins: [
    {
      name: 'css-name',

      setup(b) {
        b.onEnd(async () => {
          await cp(
            path.join(dist, 'site-css.css'),
            path.join(dist, 'site.css')
          )
            .then(() =>
              rm(path.join(dist, 'site-css.css'))
            )
            .catch(() => {});
        });
      },
    },
  ],
};

// Prepare production directory
await rm(dist, {
  recursive: true,
  force: true,
});

await mkdir(dist, {
  recursive: true,
});

await cp(
  path.join(root, 'public'),
  dist,
  { recursive: true }
);

await pages();

// Development or production build
if (serve) {
  const ctx = await context(options);

  await ctx.watch();

  const { port } = await ctx.serve({
    servedir: dist,
    port: 5173,
    fallback: path.join(dist, '404.html'),
  });

  watch(
    path.join(root, 'src'),
    { recursive: true },
    () => pages().catch((e) => console.error(e.message))
  );

  console.log(
    `Lucid Clay is running at http://localhost:${port}`
  );
} else {
  await build(options);
  console.log('Built into dist/');
}
