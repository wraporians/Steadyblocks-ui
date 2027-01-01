// DOM/artifact checks. Verifies: SPA shell + fallback, sitemap, catalogue, comfort wiring
// strings, anti-slop bans (gradient/glass/pill), honest pre-release copy.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const fail = [];
const ok = (cond, msg) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`); if (!cond) fail.push(msg); };

const data = readFileSync(join(root, 'src/data.ts'), 'utf8');
const slugs = [...data.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);
ok(slugs.length === 67, `catalogue has 67 components (found ${slugs.length})`);
for (const s of ['button', 'input', 'dialog', 'tabs']) ok(slugs.includes(s), `rich component present: ${s}`);
ok(/slug: "dialog"[^}]*frameworks: \[[^\]]*"react-native"/.test(data), 'dialog lists react-native framework');

const css = readFileSync(join(root, 'src/styles.css'), 'utf8');
ok(!/linear-gradient|backdrop-filter/.test(css), 'no gradient/glass in CSS');
ok(css.includes('--accent:#1668C4'), 'Level logo-blue accent token present');
for (const p of ['level', 'harbour', 'graphite', 'kiln'])
  ok(css.includes(`data-sb-palette="${p}"`), `palette wired: ${p}`);
for (const axis of ['data-sb-density', 'data-sb-text-size', 'data-sb-motion', 'data-sb-mode'])
  ok(css.includes(axis), `comfort axis wired in CSS: ${axis}`);
ok(css.includes(':focus-visible'), 'focus-visible style present');
ok(css.includes('prefers-reduced-motion'), 'reduced-motion fallback present');

const pages = readFileSync(join(root, 'src/pages.tsx'), 'utf8');
ok(pages.includes('v0.2.0 is published on npm') && !pages.includes('not on npm yet'), 'published copy truth (v0.2.0 on npm)');
ok(!/\$\d/.test(pages), 'no invented prices in pages');
for (const banned of ['clears AAA','above 15:1','every component obeys','What ships','afternoon instead','to be confirmed at publish','real form built from'])
  ok(!pages.includes(banned), `P0 copy-truth ban absent: ${banned}`);
ok(pages.includes('Harbour dark') && pages.includes('Kiln dark'), 'all 8 contrast receipts published');
const builder = readFileSync(join(root, 'src/theme-builder.tsx'), 'utf8');
ok(pages.includes('<ThemeBuilder />') && builder.includes('Bring-your-own palette builder'), 'theme builder wired on /themes');
ok(builder.includes('type="color"') && builder.includes('receipts') && builder.includes('DTCG'), 'builder: colour inputs, receipts, DTCG export/import');
ok(builder.includes('Import your Tailwind theme') && builder.includes('parseTailwind'), 'builder: Tailwind paste-import with mapping report');
const framework = readFileSync(join(root, 'src/framework.tsx'), 'utf8');
const frameworkApp = readFileSync(join(root, 'src/App.tsx'), 'utf8');
ok(framework.includes("localStorage") && framework.includes("'sb-framework'") && framework.includes("status: 'planned'") && frameworkApp.includes('<FrameworkSelector />'),
  'framework selector persistent, planned adapters disabled in extensible registry');
ok(pages.includes('installCommand(framework)') && pages.includes('usageCode(framework') && pages.includes('--framework {framework.id}'),
  'component install/import/code + agent CLI note follow framework selection');
const spacingCss = readFileSync(join(root, 'src/styles.css'), 'utf8');
ok(spacingCss.includes('.wrap{max-width:1280px') && spacingCss.includes('.hero{padding-top:40px') && spacingCss.includes('.page{padding-top:32px'),
  'site spacing/width: 1280 wrap, tighter page/hero rhythm');

const dist = join(root, 'dist');
ok(existsSync(join(dist, 'index.html')), 'dist/index.html exists (run npm run build first)');
if (existsSync(dist)) {
  // True SPA: one shell, no prerendered route folders, fallback config present.
  ok(!existsSync(join(dist, 'components', 'index.html')), 'SPA: no prerendered route folders');
  ok(!existsSync(join(dist, '_redirects')), 'no _redirects in dist (Workers SPA handling via wrangler.toml; _redirects /* rule loops)');
  const wranglerToml = readFileSync(join(root, 'wrangler.toml'), 'utf8');
  ok(wranglerToml.includes('not_found_handling = "single-page-application"'), 'wrangler SPA not_found_handling');
  // Branch preview builds run `npx wrangler preview`, which exits without a
  // top-level previews block; it must sit before [assets] to stay top-level.
  ok(/^\s*previews\s*=\s*\{\s*\}/m.test(wranglerToml.split('[assets]')[0]), 'wrangler top-level previews block (Worker Previews)');
  const wranglerRange = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).devDependencies?.wrangler ?? '';
  const wranglerVer = wranglerRange.match(/(\d+)\.(\d+)\.(\d+)/);
  ok(wranglerVer && (+wranglerVer[1] > 4 || (+wranglerVer[1] === 4 && +wranglerVer[2] >= 135)), `wrangler devDependency >= 4.135.0 for Worker Previews (${wranglerRange || 'missing'})`);
  // Cloudflare Workers Builds actually runs from the REPO ROOT (build:
  // npm run build, deploy: npx wrangler preview), so the root wrangler.toml
  // is the config it reads — without it preview builds exit before deploying
  // even though apps/site/wrangler.toml is correct. Guard root config parity
  // and a root wrangler devDependency so `npx wrangler` at root resolves the
  // pinned local binary instead of fetching an unpinned one.
  const repoRoot = join(root, '..', '..');
  const rootWranglerPath = join(repoRoot, 'wrangler.toml');
  ok(existsSync(rootWranglerPath), 'root wrangler.toml exists (Cloudflare builds run from repo root)');
  if (existsSync(rootWranglerPath)) {
    const rootWrangler = readFileSync(rootWranglerPath, 'utf8');
    ok(/^\s*previews\s*=\s*\{\s*\}/m.test(rootWrangler.split('[assets]')[0]), 'root wrangler top-level previews block (Worker Previews)');
    ok(rootWrangler.includes('directory = "./apps/site/dist"'), 'root wrangler assets directory ./apps/site/dist');
    ok(rootWrangler.includes('not_found_handling = "single-page-application"'), 'root wrangler SPA not_found_handling');
    for (const key of ['name', 'compatibility_date']) {
      const pick = (toml) => toml.match(new RegExp(`^${key}\\s*=\\s*"([^"]+)"`, 'm'))?.[1];
      ok(pick(rootWrangler) && pick(rootWrangler) === pick(wranglerToml), `root/site wrangler ${key} parity (${pick(rootWrangler)} vs ${pick(wranglerToml)})`);
    }
  }
  const rootWranglerRange = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')).devDependencies?.wrangler ?? '';
  const rootWranglerVer = rootWranglerRange.match(/(\d+)\.(\d+)\.(\d+)/);
  ok(rootWranglerVer && (+rootWranglerVer[1] > 4 || (+rootWranglerVer[1] === 4 && +rootWranglerVer[2] >= 135)), `root wrangler devDependency >= 4.135.0 for Worker Previews (${rootWranglerRange || 'missing'})`);
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  ok((sitemap.match(/<url>/g) || []).length === 80, 'sitemap lists 80 subroutes');
  const assets = readdirSync(join(dist, 'assets'));
  const js = assets.filter((a) => a.endsWith('.js'));
  const bundle = js.map((a) => readFileSync(join(dist, 'assets', a), 'utf8')).join('');
  for (const needle of ['stay comfortable', 'data-sb-density', 'Book a fitting'])
    ok(bundle.includes(needle), `bundle contains: ${needle}`);
  const fonts = assets.filter((a) => a.endsWith('.woff2'));
  ok(fonts.length > 0, `IBM Plex woff2 bundled (${fonts.length} files)`);
}

// --- NFR pass ---
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const headers = readFileSync(join(root, 'public/_headers'), 'utf8');
for (const h of ['Content-Security-Policy', "frame-ancestors 'none'", 'X-Content-Type-Options: nosniff',
  'Referrer-Policy', 'Permissions-Policy', 'immutable', 'no-cache'])
  ok(headers.includes(h), `security/cache header: ${h}`);
// CSP hash must match the inline comfort script or first paint breaks.
const shell = readFileSync(join(root, 'index.html'), 'utf8');
const inline = shell.match(/<script>\n([\s\S]*?)<\/script>/)[1];
const hash = createHash('sha256').update('\n' + inline).digest('base64');
ok(headers.includes(`'sha256-${hash}'`), 'CSP hash matches inline script');
// Performance budget (gzip): JS <= 100 kB, CSS <= 10 kB.
if (existsSync(dist)) {
  const assets2 = readdirSync(join(dist, 'assets'));
  const gz = (ext) => assets2.filter((a) => a.endsWith(ext))
    .reduce((n, a) => n + gzipSync(readFileSync(join(dist, 'assets', a))).length, 0);
  const entryJs = readdirSync(join(dist, 'assets')).filter((a) => a.startsWith('index-'));
  const entryGz = entryJs.reduce((n, a) => n + gzipSync(readFileSync(join(dist, 'assets', a))).length, 0);
  ok(entryGz <= 140 * 1024, `initial JS gzip budget ${(entryGz/1024).toFixed(1)}kB <= 140kB (lazy examples excluded, total ${(gz('.js')/1024).toFixed(1)}kB)`);
  ok(gz('.css') <= 30 * 1024, `CSS gzip budget ${(gz('.css')/1024).toFixed(1)}kB <= 30kB (published token CSS for all 66 live examples)`);
}
// A11y basics in shell + app.
ok(shell.includes('lang="en"'), 'html lang set');
const app = readFileSync(join(root, 'src/App.tsx'), 'utf8');
ok(app.includes('Skip to content') && app.includes('aria-current'), 'skip link + aria-current nav');
ok(!/google-analytics|gtag|plausible|posthog|mixpanel/i.test(app + shell), 'no analytics/trackers (privacy)');
ok(existsSync(join(root, '.browserslistrc')), 'browser support declared (.browserslistrc)');

const comfortSrc = readFileSync(join(root,'src/comfort.tsx'),'utf8');
ok(comfortSrc.includes('role="group"') && comfortSrc.includes('aria-label={props.label}'), 'segmented control group label');
const pagesSrc = readFileSync(join(root,'src/pages.tsx'),'utf8');
ok(pagesSrc.includes('border-strong 3.33:1'), 'Kiln dark border receipt regenerated');
ok(/\.docs article\{order:-1/.test(css) && css.includes('.comp-nav:not(.open)'), 'mobile article first, sidebar collapsed');
// Live-review regressions (2026-12-29): menu cascade, mode toggle semantics,
// copy-button target, compact height arithmetic, pending boilerplate, llms link.
ok(css.includes('.tool-btn.menu-toggle{display:none}') && css.includes('.tool-btn.menu-toggle{display:inline-flex}'), 'menu toggle hidden on desktop, shown mobile (specificity beats .tool-btn)');
ok(!app.includes("aria-pressed={comfort.mode") && app.includes('Switch to light mode'), 'mode toggle is action-labelled, no aria-pressed mismatch');
ok(/\.code-head button\{[^}]*min-height:44px/.test(css), 'copy button min-height 44px');
ok(/\.btn\{[^}]*line-height:1\.2/.test(css), 'btn line-height keeps compact at 36px floor');
ok(!data.includes('Spec below is from the registry'), 'no pending boilerplate claiming spec below on index rows');
ok(pagesSrc.includes('href="/llms.txt"'), 'llms.txt is a link on agents page');
ok(app.includes("padding: '12px 16px 16px'"), 'search dialog footer clear of results');

// Remaining site UX (2026-12-29): search keyboard/backdrop, comfort disclosure,
// copy live region, docs target, heading order, motion wiring, licence.
ok(app.includes('ArrowDown') && app.includes('ArrowUp') && app.includes("e.key === 'Enter'"), 'search arrow/Enter keyboard navigation');
ok(app.includes('e.target === e.currentTarget'), 'search/dialog backdrop click closes');
ok(app.includes('aria-controls="comfort-panel"') && app.includes('id="comfort-panel"') && app.includes("e.key === 'Escape'"), 'comfort panel aria-controls + Esc close');
const uiSrc = readFileSync(join(root,'src/ui.tsx'),'utf8');
ok(uiSrc.includes('aria-live="polite"') && uiSrc.includes('Copy failed'), 'copy button live region + error state');
ok(/\.docs nav a\{[^}]*min-height:44px/.test(css), 'docs nav links meet 44px target');
ok(pagesSrc.indexOf('<h1>{entry.name}</h1>') < pagesSrc.indexOf('<h2>Components</h2>'), 'component article h1 precedes nav headings in DOM');
ok(css.includes('html[data-sb-motion]{--motion-fast:0ms'), 'OS reduced-motion beats motion axis specificity');
const routerSrc = readFileSync(join(root,'src/router.tsx'),'utf8');
ok(routerSrc.includes('prefers-reduced-motion: reduce') && routerSrc.includes("behavior: reduced ? 'auto' : 'smooth'"), 'smooth scroll guarded by axis + OS');
ok((css.match(/var\(--motion-base\)/g) || []).length >= 5 && css.includes('var(--motion-slow)'), 'motion base/slow tokens consumed by transitions');
ok(existsSync(join(root,'LICENSE')) && readFileSync(join(root,'LICENSE'),'utf8').includes('MIT License'), 'site LICENSE present (MIT)');
const readme = readFileSync(join(root,'README.md'),'utf8');
ok(!readme.includes('to be confirmed at publish'), 'README licence wording matches MIT LICENSE');

// Monorepo dogfooding: published packages pinned, examples for the 66 in 0.2.0;
// Icon (67th) is catalogue-preview only until the next release + pin bump.
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
ok(pkg.dependencies['@steadyblocks/react'] === '0.2.0' && pkg.dependencies['@steadyblocks/tokens'] === '0.2.0',
  'site pins published @steadyblocks/react+tokens 0.2.0 (not workspace:*)');
ok(!css.includes('sb-sidebar--collapsed:not(:has('), 'Sidebar CSS bridge removed (0.2.0 ships initials)');
ok(!readFileSync(join(root, 'scripts/generate-examples.mjs'), 'utf8').includes('UNRELEASED_STORIES'), 'UNRELEASED_STORIES strip removed (SkeletonRegion in 0.2.0)');
// R3 course S logo (adopted 2026-12-30): SB monogram retired everywhere.
const ui = readFileSync(join(root, 'src/ui.tsx'), 'utf8');
ok(ui.includes('R3 course S') && !ui.includes('M24 104'), 'header Logo is R3 course S, SB monogram retired');
for (const f of ['public/favicon.svg', 'public/logo.svg']) {
  const svg = readFileSync(join(root, f), 'utf8');
  ok(svg.includes('viewBox="0 0 96 96"') && svg.includes('#1668C4') && !svg.includes('M24 104'), `${f} is R3 course S`);
}
ok(css.includes('.logo-mid{fill:#1668C4}') && css.includes('html[data-sb-mode="dark"] .logo-mid{fill:#2DB4F2}'),
  'logo colours fixed by mode (Level blue light, cyan dark), never per palette');
const rootReadme = readFileSync(join(root, '..', '..', 'README.md'), 'utf8');
const rootLlms = readFileSync(join(root, '..', '..', 'llms.txt'), 'utf8');
ok(rootReadme.includes('`0.2.0` is published on npm') && !rootReadme.includes('@0.1.0'),
  'root README names 0.2.0 as current (install pins swept)');
ok(rootLlms.includes('currently 0.2.0 published on npm'), 'root llms.txt names 0.2.0 as current');
ok(readFileSync(join(root, 'scripts/generate-examples.mjs'), 'utf8').includes("UNRELEASED = new Set(['icon'])"), 'Icon excluded from live examples until it ships (not in pinned 0.2.0)');
ok(readFileSync(join(root, '..', '..', '.npmrc'), 'utf8').includes('link-workspace-packages=false'),
  'root .npmrc forces registry resolution for pinned packages');
const exampleFiles = readdirSync(join(root, 'src/examples')).filter((f) => f.endsWith('.tsx'));
ok(exampleFiles.length === 66, `live examples generated for the 66 published components (found ${exampleFiles.length})`);
ok(exampleFiles.every((f) => readFileSync(join(root, 'src/examples', f), 'utf8').includes('"@steadyblocks/react"')),
  'every example imports the published package');
if (existsSync(dist)) {
  const reg = JSON.parse(readFileSync(join(dist, 'registry.json'), 'utf8'));
  ok(reg.components.length === 67 && reg.version === pkg.version, 'dist/registry.json hosted, 67 components, version matches site package (pins stay on published release until pin-bump)');
}
ok(pages.includes("title: 'Versions'") && pages.includes("title: 'Migration'"), 'versions + migration guides present');
// Example-mapping regressions (2026-12-30): Slider/Input OTP showed the
// InputGroup "Price" example because LiveExample state survived SPA
// navigation. Guard the fix and the published-66 mapping itself.
ok(pagesSrc.includes('key={`${entry.slug}-${framework.id}`}') && pagesSrc.includes('mod.slug !== slug') && pagesSrc.includes('}, [slug]);'),
  'LiveExample resets per slug (key + slug-tagged state + effect dep)');
const loaderSlugs = [...readFileSync(join(root, 'src/examples/index.ts'), 'utf8').matchAll(/'([a-z0-9-]+)': \(\) => import/g)].map((m) => m[1]);
ok(loaderSlugs.length === 66 && slugs.filter((s) => s !== 'icon').every((s) => loaderSlugs.includes(s)) && !loaderSlugs.includes('icon'),
  'example loaders cover the 66 published slugs; icon has no live example yet');
const codes = exampleFiles.map((f) => {
  const m = readFileSync(join(root, 'src/examples', f), 'utf8').match(/export const CODE = ("(?:[^"\\]|\\.)*");/);
  return [f.replace('.tsx', ''), m ? JSON.parse(m[1]) : ''];
});
ok(codes.every(([, c]) => c.includes('from "@steadyblocks/react"') && c.includes('export const Example')),
  'every example CODE imports the package and exports Example');
ok(new Set(codes.map(([, c]) => c)).size === 66, 'all 66 example CODE bodies are unique (no duplicate/wrong mapping)');
ok(codes.every(([_slug, c]) => {
  const names = [...c.matchAll(/import \{([^}]+)\} from "@steadyblocks\/react"/g)]
    .flatMap((m) => m[1].split(',').map((n) => n.trim()).filter(Boolean));
  return names.some((n) => new RegExp(`<${n}[\\s/>]`).test(c));
}), 'every example renders a component it imports');
ok(!data.includes('**'), 'no raw markdown emphasis in catalogue descriptions');
// Sidebar first-impression regression (2026-12-30): example opens expanded
// with groups/labels/current, never defaultCollapsed; no chosen example
// opens collapsed or with empty data (audit of all 66 chosen stories).
const sidebarCode = codes.find(([s]) => s === 'sidebar')?.[1] ?? '';
ok(!sidebarCode.includes('icon:'), 'sidebar example strips unreleased item icons (0.2.0 renders initials)');
ok(sidebarCode.includes('defaultCollapsed={false}') && sidebarCode.includes('label: "Main"') &&
  sidebarCode.includes('label: "Home"') && sidebarCode.includes('current: true'),
  'sidebar example opens expanded with groups, labels and current item');
ok(codes.every(([, c]) => !/defaultCollapsed(?!=\{false\})/.test(c) &&
  !/\b(data|rows|questions|steps)=\{\[\]\}/.test(c)),
  'no chosen example defaults collapsed or renders empty data');
console.log(fail.length ? `\n${fail.length} check(s) failed` : '\nAll checks passed');
process.exit(fail.length ? 1 : 0);
