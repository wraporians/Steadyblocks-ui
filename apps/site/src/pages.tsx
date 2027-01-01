import { Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from 'react';
import type React from 'react';
import { Button, Checkbox, Input } from '@steadyblocks/react';
import { EXAMPLE_LOADERS } from './examples';
import { COMPONENTS, CATEGORIES, type ComponentEntry } from './data';
import { ComfortControls, comfortCode, useComfort } from './comfort';
import { ThemeBuilder } from './theme-builder';
import { importCode, installCommand, usageCode, useFramework } from './framework';
import { spaClick, type Nav } from './router';
import { ButtonExamples, CodePanel, DialogExample, InputExamples, PreviewCode, RICH_EXAMPLES, TabsExample } from './ui';

export type { Nav };
export function A({ to, nav, children, className }: { to: string; nav: Nav; children: ReactNode; className?: string }) {
  return <a href={to} className={className} onClick={spaClick(nav, to)}>{children}</a>;
}

/* ---------------- Home ---------------- */

function Bench({ nav }: { nav: Nav }) {
  const { comfort } = useComfort();
  const [slot, setSlot] = useState('10:30');
  const [name, setName] = useState('');
  const [done, setDone] = useState('');
  const slots = ['09:00', '10:30', '13:00', '15:30'];
  return (
    <div className="bench">
      <div className="bench-scene">
        <h2 className="bench-title">Book a fitting</h2>
        <p className="muted small">A working form built from the published @steadyblocks/react@0.2.0 package. Change density, text size or motion and watch it settle.</p>
        <form onSubmit={(e) => { e.preventDefault(); setDone(name ? `Booked ${slot} for ${name} (demo).` : `Booked ${slot} (demo).`); }}>
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
          <div className="field">
            <span id="bench-slot-label" style={{ fontWeight: 600 }}>Time</span>
            <div className="slot-row" role="group" aria-labelledby="bench-slot-label">
              {slots.map((s) => (
                <button key={s} type="button" className="slot" aria-pressed={slot === s} onClick={() => setSlot(s)}>{s}</button>
              ))}
            </div>
          </div>
          <Checkbox label="Send a reminder the day before" defaultChecked />
          <div className="example-row">
            <Button type="submit">Confirm {slot}</Button>
            <A to="/playground" nav={nav} className="btn btn-secondary">Open playground</A>
          </div>
          <p className="live-note" aria-live="polite" style={{ marginTop: 12 }}>{done}</p>
        </form>
      </div>
      <div className="bench-side">
        <div>
          <h2 className="bench-title">Comfort settings</h2>
          <ComfortControls />
        </div>
        <CodePanel title="Your root element" code={comfortCode(comfort)} />
      </div>
    </div>
  );
}

const RECEIPTS: [string, string, string, string][] = [
  ['Level light', '14.59', '6.99', '5.11'],
  ['Level dark', '15.84', '9.47', '7.68'],
  ['Harbour light', '15.29', '7.19', '6.63'],
  ['Harbour dark', '15.21', '9.22', '8.04'],
  ['Graphite light', '16.30', '7.82', '5.38'],
  ['Graphite dark', '15.39', '9.13', '8.43'],
  ['Kiln light', '15.82', '7.97', '5.87'],
  ['Kiln dark', '15.08', '8.51', '7.61'],
];

export function Home({ nav }: { nav: Nav }) {
  return (
    <>
      <section className="hero wrap">
        <h1>UI components that stay comfortable to use</h1>
        <p className="lede">
          Steadyblocks is a component library for React, Vue and React Native. Density, text size and motion
          are theme settings the components are built to obey. Contrast ratios are computed from the tokens
          and published below; keyboard behaviour is documented on the live-example pages.
        </p>
        <div className="hero-actions">
          <A to="/components" nav={nav} className="btn btn-primary">Browse components</A>
          <A to="/docs/getting-started" nav={nav} className="btn btn-secondary">Getting started</A>
        </div>
        <Bench nav={nav} />
      </section>

      <hr className="datum wrap" aria-hidden="true" />

      <section className="block wrap" aria-labelledby="receipts-h">
        <div className="spec-grid">
          <div>
            <h2 id="receipts-h">Receipts, computed from the tokens</h2>
            <p>
              Across all eight palette and mode combinations, body text measures at least 14.59:1, muted
              helper text at least 6.99:1, and accent/focus at least 5.11:1 against the surface — WCAG AA
              throughout, AAA for body text. The table is the full set.
            </p>
            <p className="muted">
              v0.2.0 is published on npm with provenance. This site runs the published
              packages, so what you see here is what installing gets you.
            </p>
          </div>
          <div className="table-scroll">
            <table>
              <caption className="small muted" style={{ textAlign: 'left', paddingBottom: 8 }}>Contrast ratios (WCAG 2.x), computed 2026-12-27</caption>
              <thead><tr><th scope="col">Palette</th><th scope="col">Text</th><th scope="col">Muted</th><th scope="col">Accent / focus</th></tr></thead>
              <tbody>
                {RECEIPTS.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th><td>{r[1]}:1</td><td>{r[2]}:1</td><td>{r[3]}:1</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <hr className="datum wrap" aria-hidden="true" />

      <section className="block wrap" aria-labelledby="spec-h">
        <h2 id="spec-h">What exists, what is planned</h2>
        <div className="table-scroll">
          <table>
            <tbody>
              <tr><th scope="row">Catalogue</th><td>67 components for React, Vue and React Native; 66 with a live example on this site running the published React package, Icon (200 stroke icons) shipping in the next release. <A to="/components" nav={nav}>Search the catalogue</A>.</td></tr>
              <tr><th scope="row">Comfort axes</th><td>Density (36 / 44 / 52px controls), text size (100 / 112.5 / 125%), motion (full / reduced / none), four palettes, light and dark.</td></tr>
              <tr><th scope="row">Accessibility</th><td>Every component page shows a live example; keyboard behaviour follows the WAI-ARIA pattern for its role. Focus ring has its own token; forced-colors support in the token CSS.</td></tr>
              <tr><th scope="row">Agents</th><td><a href="/llms.txt">llms.txt</a> and <a href="/registry.json">registry.json</a> are live on this site; <code>@steadyblocks/cli</code> and <code>@steadyblocks/mcp</code> are published on npm at v0.2.0. <A to="/docs/agents" nav={nav}>Agent docs</A>.</td></tr>
              <tr><th scope="row">Blocks</th><td>Composed sections are planned as a paid layer. The core catalogue stays free. <A to="/blocks" nav={nav}>Blocks</A> and <A to="/pricing" nav={nav}>pricing</A>.</td></tr>
              <tr><th scope="row">Install</th><td><code>npm install @steadyblocks/react@0.2.0 @steadyblocks/tokens@0.2.0</code></td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/* ---------------- Components index ---------------- */

export function ComponentsIndex({ nav }: { nav: Nav }) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const filtered = useMemo(() => COMPONENTS.filter((c) =>
    (cat === 'All' || c.category === cat) &&
    (c.name + ' ' + c.slug + ' ' + c.category).toLowerCase().includes(query.trim().toLowerCase())), [query, cat]);
  return (
    <section className="wrap page">
      <h1>Components</h1>
      <p className="lede">67 components for React, Vue and React Native. 66 pages run a live example from the published @steadyblocks/react@0.2.0 package; Icon ships in the next release and previews its searchable catalogue.</p>
      <div className="catalogue-tools">
        <div className="field search" style={{ margin: 0 }}>
          <label htmlFor="comp-search">Search components</label>
          <input id="comp-search" className="input" type="search" value={query} placeholder="Try dialog, tabs, chart…"
            onChange={(e) => setQuery(e.target.value)} />
        </div>
        <p className="muted" aria-live="polite" style={{ margin: 0 }}>{filtered.length} of {COMPONENTS.length} shown</p>
      </div>
      <div className="cat-row" role="group" aria-label="Filter by category">
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      {filtered.length === 0
        ? <div className="pending"><p style={{ margin: 0 }}>No component matches “{query}”. <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setQuery(''); setCat('All'); }}>Clear search</button></p></div>
        : (
          <ul className="comp-list">
            {filtered.map((c) => (
              <li key={c.slug}>
                <A to={`/components/${c.slug}`} nav={nav}>
                  <span className="cname">{c.name}</span>
                  <span className="cdesc">{c.description}</span>
                  <span className="cmeta">{c.category}{c.rich ? ' · live example' : ''}</span>
                </A>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}

/* ---------------- Component detail ---------------- */

const KEYBOARD: Record<string, [string, string][]> = {
  button: [['Enter / Space', 'Activates the button'], ['Tab', 'Moves focus to the next control']],
  input: [['Tab', 'Moves focus in and out; label click focuses the field'], ['Esc', 'Clears the field in search-type inputs only']],
  dialog: [['Esc', 'Closes and returns focus to the trigger'], ['Tab / Shift+Tab', 'Cycles inside the dialog (focus trapped)']],
  icon: [['Tab', 'Not focusable; the control around it owns focus']],
  tabs: [['← / →', 'Moves between tabs'], ['Home / End', 'First / last tab'], ['Tab', 'Moves into the active panel']],
};

const PROPS: Record<string, [string, string, string][]> = {
  button: [['variant', '"primary" | "secondary" | "ghost" | "danger"', '"primary"'], ['size', '"sm" | "md" | "lg"', '"md"'], ['loading', 'boolean', 'false'], ['disabled', 'boolean', 'false']],
  input: [['label', 'string', '—'], ['description', 'string', '—'], ['error', 'string', '—'], ['required', 'boolean', 'false'], ['size', '"sm" | "md" | "lg"', '"md"'], ['readOnly', 'boolean', 'false'], ['disabled', 'boolean', 'false']],
  dialog: [['open', 'boolean', '—'], ['onClose', '() => void', '—'], ['title', 'string', '—'], ['description', 'string', '—'], ['footer', 'ReactNode', '—'], ['size', '"sm" | "md" | "lg"', '"md"'], ['closeLabel', 'string', '"Close"']],
  icon: [['name', 'IconName (200 icons)', '—'], ['paths', 'string[] (custom SVG paths)', '—'], ['size', '"sm" | "md" | "lg" | number', '"md"'], ['strokeWidth', 'number', '2'], ['color', 'string', '"currentColor"'], ['label', 'string', '— (decorative)'], ['rotate', 'number (degrees)', '0'], ['flipHorizontal / flipVertical', 'boolean', 'false']],
  tabs: [['value', 'string', '—'], ['defaultValue', 'string', 'first tab'], ['onValueChange', '(value: string) => void', '—'], ['orientation', '"horizontal" | "vertical"', '"horizontal"'], ['activationMode', '"automatic" | "manual"', '"automatic"']],
};

/* Live example: lazy module generated from the component story, running
   the published @steadyblocks/react@0.2.0 package. Code tab shows the
   exact story source with the package import. */
function LiveExample({ slug, codeOverride, codeTitle }: { slug: string; codeOverride?: string; codeTitle?: string }) {
  // State is tagged with its slug and reset on every slug change: without
  // this, SPA navigation between component pages kept the first loaded
  // example (e.g. InputGroup "Price") on Slider/Input OTP pages, preview
  // and Code tab alike, because this component stays mounted in place.
  const [mod, setMod] = useState<{ slug: string; Example: React.ComponentType; code: string } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const loader = EXAMPLE_LOADERS[slug];
    if (!loader) { setFailed(slug); return; }
    loader().then(
      (m) => { if (!cancelled) setMod({ slug, Example: m.default, code: m.CODE }); },
      () => { if (!cancelled) setFailed(slug); },
    );
    return () => { cancelled = true; };
  }, [slug]);
  if (failed === slug) return <div className="pending" role="alert">Live example failed to load. Reload the page to retry.</div>;
  if (!mod || mod.slug !== slug) return <div className="pending" role="status">Loading live example…</div>;
  const { Example, code } = mod;
  return <PreviewCode key={slug} preview={<Example />} code={codeOverride ?? code} codeTitle={codeTitle ?? `${slug}.tsx`} />;
}


const IconCatalogue = lazy(() => import('./icon-catalogue-page'));

export function ComponentDetail({ entry, nav }: { entry: ComponentEntry; nav: Nav }) {
  const { framework } = useFramework();
  const [navOpen, setNavOpen] = useState(false);
  const rich = RICH_EXAMPLES[entry.slug];
  const importName = entry.name.replace(/ /g, '');
  return (
    <div className="docs wrap">
      <article>
        <p className="breadcrumb"><A to="/components" nav={nav}>Components</A> / {entry.category} / {entry.name}</p>
        <h1>{entry.name}</h1>
        <p className="lede">{entry.description}</p>
        <p className="small muted">
          Frameworks: {entry.frameworks.join(', ')}.
          {entry.variants.length > 0 && <> Variants: {entry.variants.join(', ')}.</>}
          {entry.sizes.length > 0 && <> Sizes: {entry.sizes.join(', ')}.</>}
        </p>

        {framework.id !== 'react' && entry.slug !== 'icon' && <p className="small muted">Preview runs the React package live; the Code tab, install and import below follow your {framework.label} selection.</p>}
        {entry.slug === 'icon'
          ? <PreviewCode key={`${entry.slug}-${framework.id}`} preview={<Suspense fallback={<div className="pending" role="status">Loading icon catalogue…</div>}><IconCatalogue /></Suspense>}
              code={framework.id === 'react' ? 'import { HomeIcon, Icon } from "@steadyblocks/react";\nimport "@steadyblocks/tokens/icon.css";\n\n<HomeIcon />\n<Icon name="settings" size="lg" />\n<Icon paths={["M4 18 L12 6 L20 18"]} label="Peak" />' : usageCode(framework, importName, entry.variants[0], entry.css)}
              codeTitle={`icon.${framework.ext}`} />
          : rich
            ? <PreviewCode key={`${entry.slug}-${framework.id}`} preview={rich.preview()}
                code={framework.id === 'react' ? rich.code : usageCode(framework, importName, entry.variants[0], entry.css)}
                codeTitle={`${entry.slug}.${framework.ext}`} />
            : <LiveExample key={`${entry.slug}-${framework.id}`} slug={entry.slug}
                codeOverride={framework.id === 'react' ? undefined : usageCode(framework, importName, entry.variants[0], entry.css)}
                codeTitle={`${entry.slug}.${framework.ext}`} />}

        <h2 style={{ marginTop: 32 }}>Installation</h2>
        {entry.slug === 'icon'
          ? <p className="muted">Icon ships in the next release; published v0.2.0 does not contain it yet. The catalogue above previews the exact geometry.</p>
          : <p className="muted">Published on npm at v0.2.0 with provenance — the same version this page is running.</p>}
        <CodePanel title={`Terminal (${framework.label})`} code={installCommand(framework).replace('<component>', entry.slug)} />
        <div style={{ height: 12 }} />
        <CodePanel title={`Import (${framework.label})`} code={importCode(framework, importName, entry.css)} />

        <h2 style={{ marginTop: 32 }}>Usage ({framework.label})</h2>
        <CodePanel title={`Usage (${framework.label})`} code={framework.id === 'react' && rich ? rich.usage : usageCode(framework, importName, entry.variants[0], entry.css)} />
        <p className="small muted">For AI agents: run <code>npx @steadyblocks/cli add {entry.slug} --framework {framework.id}</code> — it prints the same install/import steps and records the component in steadyblocks.json. Svelte, Angular and Solid adapters are planned; the selector enables them when they ship.</p>

        <h2 style={{ marginTop: 32 }}>Comfort behaviour</h2>
        <p>
          {entry.name} reads control height, padding, gap, font scale and motion duration from the comfort
          tokens. That is the contract registry components are built to;{' '}
          the live example above proves it for this component — change density or motion in the header and watch it settle.
        </p>

        <h2 style={{ marginTop: 32 }}>Keyboard</h2>
        <div className="table-scroll">
          <table>
            <thead><tr><th scope="col">Key</th><th scope="col">Action</th></tr></thead>
            <tbody>
              {(KEYBOARD[entry.slug] ?? [['Tab', 'Moves focus through interactive parts'], ['Enter / Space', 'Activates the focused control']])
                .map((r) => <tr key={r[0]}><th scope="row"><kbd>{r[0]}</kbd></th><td>{r[1]}</td></tr>)}
            </tbody>
          </table>
        </div>

        <h2 style={{ marginTop: 32 }}>Accessibility</h2>
        <ul className="plain">
          <li>Focus ring is 2px in the palette focus token, offset 2px, visible in forced-colors mode.</li>
          <li>State is never colour alone: text, icon or shape carries it too.</li>
          <li>Motion durations come from tokens; <code>prefers-reduced-motion</code> forces them to zero.</li>
          <li>Touch target floor: 36px compact, 44px comfortable, 52px spacious (44px minimum on React Native).</li>
        </ul>

        <h2 style={{ marginTop: 32 }}>Props</h2>
        {!PROPS[entry.slug] && (
          <p className="muted">Variant and size from the registry; the Code tab above shows the full
            prop surface in a working example, and the package types are the reference.</p>
        )}
        <div className="table-scroll">
          <table>
            <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th></tr></thead>
            <tbody>
              {(PROPS[entry.slug] ?? [
                ...(entry.variants.length ? [['variant', entry.variants.map((v) => `"${v}"`).join(' | '), `"${entry.variants[0]}"`] as [string, string, string]] : []),
                ...(entry.sizes.length ? [['size', entry.sizes.map((s) => `"${s}"`).join(' | '), '"md"'] as [string, string, string]] : []),
                ['className', 'string', '—'] as [string, string, string],
              ]).map((r) => <tr key={r[0]}><th scope="row"><code>{r[0]}</code></th><td className="mono">{r[1]}</td><td className="mono">{r[2]}</td></tr>)}
            </tbody>
          </table>
        </div>
      </article>
      <nav aria-label="Components" className={navOpen ? 'comp-nav open' : 'comp-nav'}>
        <button type="button" className="comp-nav-toggle tool-btn" aria-expanded={navOpen} onClick={() => setNavOpen(!navOpen)}>All components</button>
        <h2>Components</h2>
        {CATEGORIES.map((cat) => (
          <div key={cat}>
            <h3 className="nav-cat">{cat}</h3>
            <ul>
              {COMPONENTS.filter((c) => c.category === cat).map((c) => (
                <li key={c.slug}><a href={`/components/${c.slug}`} aria-current={c.slug === entry.slug ? 'page' : undefined}
                  onClick={spaClick(nav, `/components/${c.slug}`)}>{c.name}{c.rich ? ' · live' : ''}</a></li>
              ))}
            </ul>
          </div>
        ))}
        <h2>Guides</h2>
        <ul>
          <li><A to="/docs/theming" nav={nav}>Theming</A></li>
          <li><A to="/docs/accessibility" nav={nav}>Accessibility</A></li>
        </ul>
      </nav>
    </div>
  );
}

/* ---------------- Themes ---------------- */

const PALETTES = [
  { id: 'level', name: 'Level', job: 'Default. Logo blue on navy-tinted paper; the brand colour.', light: ['#F2F7FC', '#FFFFFF', '#1668C4', '#16233A'], dark: ['#0E1626', '#16233A', '#2DB4F2', '#E8F1FA'], receipt: 'Light text 14.59:1, muted 6.99:1, accent 5.11:1 · Dark text 15.84:1, muted 9.47:1, accent 7.68:1' },
  { id: 'harbour', name: 'Harbour', job: 'Petrol blue for data-heavy, clinical and finance-adjacent products where green reads as success.', light: ['#F3F6F8', '#FFFFFF', '#0B5E7E', '#12202A'], dark: ['#0B141A', '#14212B', '#45B7DE', '#DFEAF1'], receipt: 'Light text 15.29:1, muted 7.19:1, accent 6.63:1 · Dark text 15.21:1, muted 9.22:1, accent 8.04:1' },
  { id: 'graphite', name: 'Graphite', job: 'Ink accent with a blue focus ring, for teams whose brand colour lives elsewhere. Proof focus is not accent.', light: ['#F5F6F7', '#FFFFFF', '#232A32', '#16191D'], dark: ['#101215', '#1A1D21', '#E6E9EC', '#E6E9EC'], receipt: 'Light text 16.30:1, muted 7.82:1, focus 5.38:1 · Dark text 15.39:1, muted 9.13:1, focus 8.43:1' },
  { id: 'kiln', name: 'Kiln', job: 'Fired clay for consumer and editorial products. Warm without yellow.', light: ['#F8F5F3', '#FFFFFF', '#A83A22', '#261814'], dark: ['#17100D', '#221814', '#F08A5D', '#F0E4DC'], receipt: 'Light text 15.82:1, muted 7.97:1, accent 5.87:1 · Dark text 15.08:1, muted 8.51:1, accent 7.61:1, border-strong 3.33:1 on raised' },
] as const;

export function Themes({ nav }: { nav: Nav }) {
  const { comfort, set } = useComfort();
  return (
    <section className="wrap page">
      <h1>Themes</h1>
      <p className="lede">Four curated palettes, or bring your own: start from one, change any token,
        keep the contrast receipts. Density, text size and motion ride along either way.</p>
      <div className="notice"><ComfortControls /></div>
      <h2>Bring your own palette</h2>
      <p>Edit semantic tokens for light and dark. The preview is real components under your colours,
        every receipt is measured live, and the export is CSS, DTCG JSON or a React Native
        <code> createPalette</code> call. Failures are named, not hidden.</p>
      <ThemeBuilder />
      <h2 style={{ marginTop: 32 }}>Curated palettes</h2>
      {PALETTES.map((p) => (
        <div className="palette-row" key={p.id}>
          <div>
            <h2>{p.name}</h2>
            <p className="muted">{p.job}</p>
            <p className="small mono">{p.receipt}</p>
            <button type="button" className="btn btn-secondary btn-sm" aria-pressed={comfort.palette === p.id}
              onClick={() => set({ palette: p.id })}>
              {comfort.palette === p.id ? 'In use' : `Use ${p.name}`}
            </button>
          </div>
          <div>
            <div className="swatches" aria-label={`${p.name} light swatches: surface, raised, accent, text`}>
              {p.light.map((c) => <span key={c} style={{ background: c }} title={c} />)}
            </div>
            <p className="small mono muted">{p.light.join('  ')}</p>
            <div className="swatches" aria-label={`${p.name} dark swatches`}>
              {p.dark.map((c) => <span key={c} style={{ background: c }} title={c} />)}
            </div>
            <p className="small mono muted">{p.dark.join('  ')}</p>
            {comfort.palette === p.id && (
              <div className="mini-scene">
                <div className="example-row">
                  <button className="btn btn-primary" type="button">Primary</button>
                  <button className="btn btn-secondary" type="button">Secondary</button>
                  <span className="muted">Helper text at {comfort.density} density</span>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
      <h2 style={{ marginTop: 32 }}>Token contract</h2>
      <p>Semantic tokens only: <code>surface</code>, <code>surface-raised</code>, <code>surface-sunken</code>,{' '}
        <code>text</code>, <code>muted</code>, <code>border</code> (decorative), <code>border-strong</code> (control
        boundary, clears 3:1), <code>accent</code>, <code>accent-hover</code>, <code>on-accent</code>,{' '}
        <code>focus</code>, plus status colours always paired with text or icon. Custom palettes export
        to CSS, W3C DTCG JSON and React Native from the builder above. Details in <A to="/docs/theming" nav={nav}>theming docs</A>.</p>
      <CodePanel title="Current setting" code={comfortCode(comfort)} />
    </section>
  );
}

/* ---------------- Docs ---------------- */


function GettingStarted({ nav }: { nav: Nav }) {
  const { framework } = useFramework();
  return (<>
      <p className="lede">Install, import one component, set comfort once. That is the whole first screen. Showing {framework.label} — switch in the header, it sticks.</p>
      <div className="notice"><strong>v0.2.0 is live on npm</strong> with provenance attestations.
        This site runs the published packages, pinned, so the examples match what you install.</div>
      <h2>1. Install ({framework.label})</h2>
      <CodePanel title="Terminal" code={installCommand(framework).replace('<component>', 'button')} />
      <h2 style={{ marginTop: 24 }}>2. Import tokens and a component</h2>
      <CodePanel title={`button.${framework.ext}`} code={usageCode(framework, 'Button', 'primary', 'button.css')} />
      <h2 style={{ marginTop: 24 }}>3. Set comfort on the root</h2>
      {framework.css
        ? <CodePanel title="index.html" code={'<html data-sb-palette="level" data-sb-mode="light"\n      data-sb-density="comfortable" data-sb-text-size="standard"\n      data-sb-motion="full">'} />
        : <CodePanel title="App.tsx" code={'<SteadyblocksProvider palette="level" mode="light"\n  comfort={{ density: "comfortable", textSize: "standard", motion: "full" }}>\n  {/* your app */}\n</SteadyblocksProvider>'} />}
      <p style={{ marginTop: 16 }}>Next: <A to="/docs/theming" nav={nav}>theming</A>,{' '}
        <A to="/components/button" nav={nav}>Button</A>, or the <A to="/playground" nav={nav}>playground</A>.</p>
    </>);
}
function AgentsDoc() {
  const { framework } = useFramework();
  return (<>
      <p className="lede">Machine-readable docs for agents. <a href="/llms.txt">llms.txt</a> is live here; <code>registry.json</code> is live here, and <code>@steadyblocks/cli</code> / <code>@steadyblocks/mcp</code> are published on npm at v0.2.0.</p>
      <ul className="plain">
        <li><a href="/registry.json">registry.json</a> lists all 67 components, their framework implementations, and their per-component token CSS files — generated from the same registry the packages ship.</li>
        <li><a href="/llms.txt">llms.txt</a> on this site gives agents the install shape, token contract and comfort axes.</li>
        <li><code>@steadyblocks/cli</code> provides <code>npx @steadyblocks/cli init|add|list</code> (pass <code>--framework {framework.id}</code> to match this page) and <code>@steadyblocks/mcp</code> exposes component lookup, tokens and accessibility checks over stdio JSON-RPC.</li>
        <li>Agent rule: set comfort attributes on the root, import token CSS once, and use tokens for heights, radii and durations.</li>
      </ul>
      <CodePanel title={`Agent instruction (${framework.label})`} code={`Use ${framework.pkg} components.\n${framework.css ? 'Import "@steadyblocks/tokens/tokens.css" once plus each component CSS file.\nSet data-sb-palette/density/text-size/motion on <html>.' : 'Wrap the app root in SteadyblocksProvider; tokens are JS values, never CSS.'}\nDo not hard-code control heights or motion durations.`} />
      <p style={{ marginTop: 16 }}>Agent-readiness is table stakes in 2026; the product claim is comfort you can measure.</p>
    </>);
}

const DOC_PAGES: Record<string, { title: string; body: (nav: Nav) => ReactNode }> = {
  'getting-started': { title: 'Getting started', body: (nav) => <GettingStarted nav={nav} /> },
  theming: {
    title: 'Theming',
    body: (nav) => (<>
      <p className="lede">A theme is a palette plus three comfort axes. No per-component overrides to chase.</p>
      <div className="table-scroll"><table>
        <thead><tr><th scope="col">Axis</th><th scope="col">Values</th><th scope="col">Drives</th></tr></thead>
        <tbody>
          <tr><th scope="row">Palette</th><td className="mono">level · harbour · graphite · kiln</td><td>Colour tokens, light and dark</td></tr>
          <tr><th scope="row">Density</th><td className="mono">compact · comfortable · spacious</td><td>Control height 36 / 44 / 52px, padding, gap</td></tr>
          <tr><th scope="row">Text size</th><td className="mono">standard · large · larger</td><td>Font scale 1 / 1.125 / 1.25 for token-driven components</td></tr>
          <tr><th scope="row">Motion</th><td className="mono">full · reduced · none</td><td>Durations 120/200/320ms, reduced, or zero</td></tr>
        </tbody></table></div>
      <p style={{ marginTop: 16 }}>Try every axis live on the <A to="/themes" nav={nav}>themes page</A>. Tokens
        in <code>@steadyblocks/tokens</code> use the <code>--sb-*</code> prefix (this site uses unprefixed aliases
        internally). Bring your own palette with <code>createPalette</code>, check it with
        <code> validateTheme</code>, export CSS / DTCG JSON / React Native — the builder on the
        <A to="/themes" nav={nav}> themes page</A> does all three. <code>prefers-reduced-motion</code> overrides the motion axis to none.</p>
      <CodePanel title="tokens.css (excerpt)" code={':root {\n  --sb-surface: #F2F7FC;\n  --sb-accent: #1668C4;\n  --sb-control-height: 44px;\n  --sb-font-scale: 1;\n  --sb-motion-base: 200ms;\n}'} />
    </>),
  },
  accessibility: {
    title: 'Accessibility',
    body: (nav) => (<>
      <p className="lede">Contrast receipts for every palette, keyboard behaviour per component, and target floors.</p>
      <ul className="plain">
        <li><strong>Contrast:</strong> measured against the surface across all eight palette/mode combinations:
          body text at least 14.59:1, muted helper text at least 6.99:1, accent/focus at least 5.11:1.
          Control boundaries (<code>border-strong</code>) measure at least 3.25:1; decorative
          hairlines are never the only boundary.</li>
        <li><strong>Focus:</strong> 2px ring in a dedicated focus token (blue in Graphite, where accent is ink),
          2px offset, forced-colors aware.</li>
        <li><strong>Keyboard:</strong> every component follows the WAI-ARIA pattern for its role and
          carries a live example you can drive by keyboard alone. Start with <A to="/components/dialog" nav={nav}>Dialog</A> and{' '}
          <A to="/components/tabs" nav={nav}>Tabs</A> and use only the keyboard.</li>
        <li><strong>Targets:</strong> 36px floor at compact density, 44px comfortable, 52px spacious; React
          Native keeps a 44px minimum.</li>
        <li><strong>Motion:</strong> transform and opacity only. Reduced and none settings, plus the OS
          preference, zero the durations.</li>
        <li><strong>Text scaling:</strong> controls grow with the text-size axis instead of clipping; layouts are
          tested at larger text, spacious density and 320px width.</li>
      </ul>
      <p>What is not claimed yet: a full screen-reader pass and axe run per component are release gates, not
        results. They will be published as receipts when they exist.</p>
    </>),
  },
  agents: { title: 'For AI coding agents', body: () => <AgentsDoc /> },
  versions: {
    title: 'Versions',
    body: (nav) => (<>
      <p className="lede">One shared version across every package. This site is pinned to the version it documents.</p>
      <div className="table-scroll"><table>
        <thead><tr><th scope="col">Version</th><th scope="col">Status</th><th scope="col">Notes</th></tr></thead>
        <tbody>
          <tr><th scope="row">0.2.0</th><td>Current on npm, with provenance</td><td>SkeletonRegion handoff, origin-aware menu motion, motion-axis fixes, collapsed Sidebar initials. This site runs these exact packages.</td></tr>
          <tr><th scope="row">0.1.0</th><td>Previous release, on npm with provenance</td><td>66 components for React, Vue and React Native; comfort axes; CLI and MCP.</td></tr>
        </tbody></table></div>
      <h2 style={{ marginTop: 32 }}>How versioning works</h2>
      <ul className="plain">
        <li><strong>Shared semver:</strong> core, tokens, react, vue, react-native, cli and mcp release together under one version, so a version number always names one coherent set.</li>
        <li><strong>0.x:</strong> minor bumps may break APIs; every break is listed in the changelog with its migration step. Patch bumps are fixes only.</li>
        <li><strong>1.0 and after:</strong> breaking changes only in major bumps, with a migration guide and codemod where the change is mechanical.</li>
        <li><strong>Docs pinning:</strong> the site depends on the published packages at an exact version. When a new version ships, the site upgrades first and the examples prove it before the docs claim it.</li>
        <li><strong>Agents:</strong> <a href="/registry.json">registry.json</a> carries the version it describes; MCP <code>migration_plan</code> and <code>upgrade_diff</code> are planned, not working yet — they return structured not-yet results today.</li>
      </ul>
      <p style={{ marginTop: 16 }}>Upgrading: see <A to="/docs/migration" nav={nav}>migration</A>.</p>
    </>),
  },
  migration: {
    title: 'Migration',
    body: (nav) => (<>
      <p className="lede">Moving between versions: read the changelog entry, apply the listed steps, let types catch the rest.</p>
      <h2>Upgrade checklist</h2>
      <ol className="plain">
        <li>Check the changelog section for the target version — breaking changes are grouped first, each with its replacement.</li>
        <li>Bump every <code>@steadyblocks/*</code> package together to the same version; mixed versions are not supported.</li>
        <li>Run your typecheck. Removed or renamed props fail at compile time, not at runtime.</li>
        <li>Re-check comfort attributes on your root element if the release notes mention token renames.</li>
        <li>Compare against this site: examples here run the current published version, so a component page is the reference behaviour.</li>
      </ol>
      <h2 style={{ marginTop: 32 }}>0.1.0 to 0.2.0</h2>
      <p>0.2.0 is published on npm with provenance.
        No API was removed or renamed, so the upgrade is a version bump of every
        <code>@steadyblocks/*</code> package together, then your typecheck.</p>
      <ul className="plain">
        <li><strong>New:</strong> <code>SkeletonRegion</code> (React, Vue, React Native) for async regions with <code>aria-busy</code>, one loading announcement and a minimum-display floor; <code>sidebarItemInitial</code> in core; <code>useReduceMotion</code> in React Native.</li>
        <li><strong>Behaviour:</strong> menus and popovers enter from their trigger edge; MessageScroller and the React Native Skeleton pulse now honour the motion axis and OS reduced-motion; a collapsed Sidebar rail shows label initials instead of empty boxes.</li>
        <li><strong>Check:</strong> if you styled the collapsed Sidebar rail yourself, remove workarounds for blank items; if you relied on always-smooth MessageScroller scrolling, it now jumps under reduced motion, as it should.</li>
      </ul>
      <p style={{ marginTop: 16 }}>Version policy: <A to="/docs/versions" nav={nav}>versions</A>.</p>
    </>),
  },
};

export const DOC_TITLES: Record<string, string> = Object.fromEntries(
  Object.entries(DOC_PAGES).map(([slug, p]) => [slug, p.title]),
);

export function DocsIndex({ nav }: { nav: Nav }) {
  return (
    <div className="docs wrap">
      <article>
        <h1>Documentation</h1>
        <p className="lede">Guides first, then the catalogue. Everything else is a component page.</p>
        <ul className="comp-list">
          {Object.entries(DOC_PAGES).map(([slug, p]) => (
            <li key={slug}><A to={`/docs/${slug}`} nav={nav}>
              <span className="cname">{p.title}</span><span className="cdesc">/docs/{slug}</span><span className="cmeta">guide</span>
            </A></li>
          ))}
        </ul>
      </article>
      <DocsNav nav={nav} current="" />
    </div>
  );
}

function DocsNav({ nav, current }: { nav: Nav; current: string }) {
  return (
    <nav aria-label="Documentation">
      <h2>Guides</h2>
      <ul>
        {Object.entries(DOC_PAGES).map(([slug, p]) => (
          <li key={slug}><a href={`/docs/${slug}`} aria-current={current === slug ? 'page' : undefined}
            onClick={spaClick(nav, `/docs/${slug}`)}>{p.title}</a></li>
        ))}
      </ul>
      <h2>Reference</h2>
      <ul>
        <li><A to="/components" nav={nav}>Components</A></li>
        <li><A to="/themes" nav={nav}>Themes</A></li>
        <li><A to="/playground" nav={nav}>Playground</A></li>
      </ul>
    </nav>
  );
}

export function DocsPage({ slug, nav }: { slug: string; nav: Nav }) {
  const page = DOC_PAGES[slug];
  if (!page) return <NotFound nav={nav} />;
  return (
    <div className="docs wrap">
      <article>
        <p className="breadcrumb"><A to="/docs" nav={nav}>Docs</A> / {page.title}</p>
        <h1>{page.title}</h1>
        {page.body(nav)}
      </article>
      <DocsNav nav={nav} current={slug} />
    </div>
  );
}

/* ---------------- Playground ---------------- */

export function Playground({ nav }: { nav: Nav }) {
  const { comfort } = useComfort();
  return (
    <section className="wrap page">
      <h1>Playground</h1>
      <p className="lede">The Button, Input, Dialog and Tabs examples below are the published package components and obey the comfort settings. Worst case worth trying:
        spacious density, larger text, dark mode, then tab through it.</p>
      <div className="notice"><ComfortControls /></div>
      <div className="spec-grid">
        <div>
          <h2>Button</h2><div className="preview-box"><ButtonExamples /></div>
          <h2 style={{ marginTop: 32 }}>Tabs</h2><div className="preview-box"><TabsExample /></div>
        </div>
        <div>
          <h2>Input</h2><div className="preview-box"><InputExamples /></div>
          <h2 style={{ marginTop: 32 }}>Dialog</h2><div className="preview-box"><DialogExample /></div>
        </div>
      </div>
      <h2 style={{ marginTop: 32 }}>Your setting, as code</h2>
      <CodePanel title="Root element" code={comfortCode(comfort)} />
      <p style={{ marginTop: 16 }}>Component pages: <A to="/components/button" nav={nav}>Button</A>,{' '}
        <A to="/components/input" nav={nav}>Input</A>, <A to="/components/dialog" nav={nav}>Dialog</A>,{' '}
        <A to="/components/tabs" nav={nav}>Tabs</A>.</p>
    </section>
  );
}

/* ---------------- Blocks / Pricing ---------------- */

const BLOCKS = [
  ['Booking flow', 'Slot picker, details form, confirmation. The homepage bench, finished.', 'Planned'],
  ['Settings with comfort controls', 'Density, text size and motion pickers wired to the token axes.', 'Planned'],
  ['Data table with receipts', 'Sortable table, empty and error states, density-aware rows.', 'Planned'],
  ['Agent chat', 'Message list, composer, trace view, built from the Agent components.', 'Planned'],
  ['Auth screens', 'Sign in, sign up, recovery, with validation states done.', 'Planned'],
  ['Dashboard shell', 'Sidebar, header, command palette, theme switcher.', 'Planned'],
];

export function Blocks({ nav }: { nav: Nav }) {
  return (
    <section className="wrap page">
      <h1>Blocks</h1>
      <p className="lede">Composed sections built from the free core are planned as a paid layer. None exist yet, none are
        for sale, and no prices are set.</p>
      <div className="table-scroll"><table>
        <thead><tr><th scope="col">Block</th><th scope="col">What it contains</th><th scope="col">Status</th></tr></thead>
        <tbody>{BLOCKS.map((b) => <tr key={b[0]}><th scope="row">{b[0]}</th><td>{b[1]}</td><td>{b[2]}</td></tr>)}</tbody>
      </table></div>
      <p style={{ marginTop: 20 }}>The core components stay free either way. See{' '}
        <A to="/pricing" nav={nav}>pricing</A> for the split.</p>
    </section>
  );
}

export function Pricing({ nav }: { nav: Nav }) {
  return (
    <section className="wrap page">
      <h1>Pricing</h1>
      <p className="lede">Free core. Paid blocks planned. No prices invented before blocks exist.</p>
      <div className="table-scroll"><table className="plan-table">
        <thead><tr><th scope="col"></th><th scope="col">Core library</th><th scope="col">Blocks</th></tr></thead>
        <tbody>
          <tr><td>Price</td><td>Free</td><td>Planned, not set</td></tr>
          <tr><td>Includes</td><td>Registry components, 4 palettes, comfort axes, docs, llms.txt</td><td>Composed sections (booking, settings, dashboard, agent chat)</td></tr>
          <tr><td>Licence</td><td>MIT (repository licence)</td><td>Commercial licence, unit (per developer or per team) to be decided with first users</td></tr>
          <tr><td>Status</td><td>v0.2.0 published on npm</td><td>Planned</td></tr>
        </tbody></table></div>
      <div className="notice">
        <p style={{ margin: 0 }}>Why this shape: the core catalogue, comfort axes and accessibility receipts stay free under MIT.
        Anything paid would be composed sections, decided with first users. <A to="/blocks" nav={nav}>See planned blocks</A>.</p>
      </div>
    </section>
  );
}

export function NotFound({ nav }: { nav: Nav }) {
  return (
    <section className="wrap page">
      <h1>Page not found</h1>
      <p className="lede">That route does not exist in this build.</p>
      <div className="example-row">
        <A to="/" nav={nav} className="btn btn-primary">Home</A>
        <A to="/components" nav={nav} className="btn btn-secondary">Components</A>
      </div>
    </section>
  );
}
