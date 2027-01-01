
import { useMemo, useState, type CSSProperties } from 'react';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from '@steadyblocks/react';

/* Bring-your-own palette builder. The site pins published @steadyblocks/tokens@0.2.0,
   which predates createPalette/validateTheme, so contrast + export run locally here
   with the same pairs and thresholds; the next pin bump swaps in the imported validator. */
type Mode = 'light' | 'dark';
type Tokens = Record<string, string>;
const BASES: Record<string, Record<Mode, Tokens>> = {"level":{"light":{"surface":"#f2f7fc","surfaceRaised":"#ffffff","surfaceSunken":"#e3eef8","text":"#16233a","muted":"#42566e","border":"#c7d8e8","borderStrong":"#6b87a3","accent":"#1668c4","accentHover":"#0f56a6","onAccent":"#ffffff","focus":"#1668c4","danger":"#b3261e","onDanger":"#ffffff","success":"#14663a","onSuccess":"#ffffff","warning":"#7a4d00","onWarning":"#ffffff","info":"#0b5e7e","onInfo":"#ffffff"},"dark":{"surface":"#0e1626","surfaceRaised":"#16233a","surfaceSunken":"#0a111f","text":"#e8f1fa","muted":"#a9bed4","border":"#2a3d59","borderStrong":"#5b7699","accent":"#2db4f2","accentHover":"#5cc6f5","onAccent":"#0a1a2e","focus":"#2db4f2","danger":"#f2b8b5","onDanger":"#3a0d0b","success":"#8fd6a8","onSuccess":"#0d2b18","warning":"#f2cf8f","onWarning":"#33240a","info":"#9bd3ec","onInfo":"#062a3a"}},"harbour":{"light":{"surface":"#f3f6f8","surfaceRaised":"#ffffff","surfaceSunken":"#e4ecf0","text":"#12202a","muted":"#3f5563","border":"#c3d3dc","borderStrong":"#64808f","accent":"#0b5e7e","accentHover":"#084c67","onAccent":"#ffffff","focus":"#0b5e7e","danger":"#b3261e","onDanger":"#ffffff","success":"#14663a","onSuccess":"#ffffff","warning":"#7a4d00","onWarning":"#ffffff","info":"#0b5e7e","onInfo":"#ffffff"},"dark":{"surface":"#0b141a","surfaceRaised":"#14212b","surfaceSunken":"#070e13","text":"#dfeaf1","muted":"#a3bac8","border":"#273c49","borderStrong":"#567487","accent":"#45b7de","accentHover":"#6ac7e6","onAccent":"#04222e","focus":"#45b7de","danger":"#f2b8b5","onDanger":"#3a0d0b","success":"#8fd6a8","onSuccess":"#0d2b18","warning":"#f2cf8f","onWarning":"#33240a","info":"#9bd3ec","onInfo":"#062a3a"}},"graphite":{"light":{"surface":"#f5f6f7","surfaceRaised":"#ffffff","surfaceSunken":"#e8eaec","text":"#16191d","muted":"#454e57","border":"#ced3d8","borderStrong":"#707b86","accent":"#232a32","accentHover":"#11161b","onAccent":"#ffffff","focus":"#1d5fd1","danger":"#b3261e","onDanger":"#ffffff","success":"#14663a","onSuccess":"#ffffff","warning":"#7a4d00","onWarning":"#ffffff","info":"#0b5e7e","onInfo":"#ffffff"},"dark":{"surface":"#101215","surfaceRaised":"#1a1d21","surfaceSunken":"#0a0b0d","text":"#e6e9ec","muted":"#adb6bf","border":"#2e333a","borderStrong":"#646f7a","accent":"#e6e9ec","accentHover":"#ffffff","onAccent":"#14171b","focus":"#7fb0f5","danger":"#f2b8b5","onDanger":"#3a0d0b","success":"#8fd6a8","onSuccess":"#0d2b18","warning":"#f2cf8f","onWarning":"#33240a","info":"#9bd3ec","onInfo":"#062a3a"}},"kiln":{"light":{"surface":"#f8f5f3","surfaceRaised":"#ffffff","surfaceSunken":"#efe8e3","text":"#261814","muted":"#5f463c","border":"#ddcfc6","borderStrong":"#93776a","accent":"#a83a22","accentHover":"#8c2f1b","onAccent":"#ffffff","focus":"#a83a22","danger":"#b3261e","onDanger":"#ffffff","success":"#14663a","onSuccess":"#ffffff","warning":"#7a4d00","onWarning":"#ffffff","info":"#0b5e7e","onInfo":"#ffffff"},"dark":{"surface":"#17100d","surfaceRaised":"#221814","surfaceSunken":"#100a08","text":"#f0e4dc","muted":"#c4a99b","border":"#3d2b23","borderStrong":"#7d5f52","accent":"#f08a5d","accentHover":"#f5a37e","onAccent":"#2e1206","focus":"#f08a5d","danger":"#f2b8b5","onDanger":"#3a0d0b","success":"#8fd6a8","onSuccess":"#0d2b18","warning":"#f2cf8f","onWarning":"#33240a","info":"#9bd3ec","onInfo":"#062a3a"}}};
const TOKEN_ORDER = ['surface','surfaceRaised','surfaceSunken','text','muted','border','borderStrong','accent','accentHover','onAccent','focus','danger','onDanger','success','onSuccess','warning','onWarning','info','onInfo'];
const CSS_VAR: Record<string, string> = { surface:'--sb-surface', surfaceRaised:'--sb-surface-raised', surfaceSunken:'--sb-surface-sunken', text:'--sb-text', muted:'--sb-muted', border:'--sb-border', borderStrong:'--sb-border-strong', accent:'--sb-accent', accentHover:'--sb-accent-hover', onAccent:'--sb-on-accent', focus:'--sb-focus', danger:'--sb-danger', onDanger:'--sb-on-danger', success:'--sb-success', onSuccess:'--sb-on-success', warning:'--sb-warning', onWarning:'--sb-on-warning', info:'--sb-info', onInfo:'--sb-on-info' };
const PAIRS: [string, string, string, number][] = [
  ['text/surface','text','surface',4.5],['text/raised','text','surfaceRaised',4.5],['text/sunken','text','surfaceSunken',4.5],
  ['muted/surface','muted','surface',4.5],['muted/raised','muted','surfaceRaised',4.5],['accent/surface','accent','surface',4.5],
  ['on-accent/accent','onAccent','accent',4.5],['on-accent/accent-hover','onAccent','accentHover',4.5],
  ['focus/surface','focus','surface',3],['border-strong/surface','borderStrong','surface',3],['border-strong/raised','borderStrong','surfaceRaised',3],
  ['on-danger/danger','onDanger','danger',4.5],['on-success/success','onSuccess','success',4.5],
  ['on-warning/warning','onWarning','warning',4.5],['on-info/info','onInfo','info',4.5],
];
const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
function norm(v: string): string | null {
  if (!HEX.test(v.trim())) return null;
  const h = v.trim().slice(1).toLowerCase();
  return `#${h.length === 3 ? [...h].map((c) => c + c).join('') : h}`;
}
function lum(hex: string): number {
  const n = hex.slice(1);
  const ch = (i: number) => { const c = parseInt(n.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * ch(0) + 0.7152 * ch(2) + 0.0722 * ch(4);
}
function ratio(a: string, b: string): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}
function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

/* Tailwind import (local mirror of @steadyblocks/tokens importTailwindTheme;
   site pins 0.2.0 which predates it). Textual parse only, never evaluated. */
function parseTailwind(source: string, current: Record<Mode, Tokens>) {
  const colors = new Map<string, string>();
  for (const m of source.matchAll(/--color-([a-zA-Z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\b/g)) colors.set(m[1].toLowerCase(), m[2]);
  for (const block of source.matchAll(/([a-zA-Z][\w-]*)\s*:\s*\{([^{}]*)\}/g))
    for (const step of block[2].matchAll(/['"]?(\d{2,3}|DEFAULT)['"]?\s*:\s*['"](#[0-9a-fA-F]{3,6})['"]/g))
      colors.set(step[1] === 'DEFAULT' ? block[1].toLowerCase() : `${block[1].toLowerCase()}-${step[1]}`, step[2]);
  for (const flat of source.matchAll(/([a-zA-Z][\w-]*)\s*:\s*['"](#[0-9a-fA-F]{3,6})['"]/g))
    if (!colors.has(flat[1].toLowerCase())) colors.set(flat[1].toLowerCase(), flat[2]);
  if (!colors.size) throw new Error('No hex colours found. Paste theme.extend.colors (v3) or @theme --color-* CSS (v4).');
  const next = structuredClone(current);
  const mapped: string[] = []; const used = new Set<string>();
  const set = (from: string, mode: Mode, token: string, value: string) => {
    const n = norm(value); if (!n) return;
    next[mode][token] = n; mapped.push(`${from} → ${mode}.${token}`); used.add(from);
  };
  const semantic: [RegExp, Mode, string][] = [
    [/^(background|surface|bg)$/, 'light', 'surface'], [/^(card|popover|raised)$/, 'light', 'surfaceRaised'],
    [/^(muted|sunken)$/, 'light', 'surfaceSunken'], [/^(foreground|text|ink)$/, 'light', 'text'],
    [/^(muted-foreground|muted-text)$/, 'light', 'muted'], [/^border$/, 'light', 'border'],
    [/^(input|border-strong)$/, 'light', 'borderStrong'], [/^(primary|brand|accent)$/, 'light', 'accent'],
    [/^(primary-foreground|on-accent)$/, 'light', 'onAccent'], [/^(ring|focus)$/, 'light', 'focus'],
    [/^(background-dark|surface-dark)$/, 'dark', 'surface'], [/^(foreground-dark|text-dark)$/, 'dark', 'text'],
    [/^(primary-dark|accent-dark)$/, 'dark', 'accent'],
  ];
  for (const [name, value] of colors) {
    for (const [re, mode, token] of semantic) if (re.test(name)) set(name, mode, token, value);
    const s = name.match(/^(destructive|danger|error|success|warning|info)(-foreground)?$/);
    if (s) {
      const key = s[1] === 'destructive' || s[1] === 'error' ? 'danger' : s[1];
      const token = s[2] ? `on${key[0].toUpperCase()}${key.slice(1)}` : key;
      set(name, 'light', token, value); set(name, 'dark', token, value);
    }
    const brand = name.match(/^(brand|primary|accent)-(500|600|700)$/);
    if (brand) set(name, brand[2] === '500' ? 'dark' : 'light', brand[2] === '700' ? 'accentHover' : 'accent', value);
    const neutral = name.match(/^(neutral|gray|grey|slate|zinc|stone)-(50|100|200|400|900|950)$/);
    if (neutral) {
      const map: Record<string, [Mode, string]> = { '50': ['light', 'surface'], '100': ['light', 'surfaceSunken'], '200': ['light', 'border'], '400': ['light', 'borderStrong'], '900': ['light', 'text'], '950': ['dark', 'surface'] };
      const [mode, token] = map[neutral[2]]; set(name, mode, token, value);
    }
  }
  if (next.light.accent) next.light.focus = next.light.accent;
  if (next.dark.accent) next.dark.focus = next.dark.accent;
  const notes: string[] = [];
  if (/fontFamily|--font-/.test(source)) notes.push('fontFamily reported only — type scale is a fixed preset.');
  if (/borderRadius|--radius-/.test(source)) notes.push('borderRadius reported only — radius tokens are fixed.');
  return { next, mapped, unmapped: [...colors.keys()].filter((n) => !used.has(n)), notes };
}

export function ThemeBuilder() {
  const [base, setBase] = useState('level');
  const [name, setName] = useState('Custom');
  const [mode, setMode] = useState<Mode>('light');
  const [tokens, setTokens] = useState<Record<Mode, Tokens>>(() => structuredClone(BASES.level));
  const [copied, setCopied] = useState('');
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [twText, setTwText] = useState('');
  const [twReport, setTwReport] = useState<string[]>([]);
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'custom';
  const receipts = useMemo(() => (['light', 'dark'] as Mode[]).flatMap((m) =>
    PAIRS.map(([pair, fg, bg, required]) => ({ mode: m, pair, ratio: ratio(tokens[m][fg], tokens[m][bg]), required }))), [tokens]);
  const failures = receipts.filter((r) => r.ratio < r.required);
  const previewStyle = Object.fromEntries(TOKEN_ORDER.map((k) => [CSS_VAR[k], tokens[mode][k]])) as CSSProperties;
  const css = (['light', 'dark'] as Mode[]).map((m) =>
    `[data-sb-palette="${id}"][data-sb-mode="${m}"] {\n${TOKEN_ORDER.map((k) => `  ${CSS_VAR[k]}: ${tokens[m][k]};`).join('\n')}\n}`).join('\n');
  const json = JSON.stringify({ [id]: { $description: `${name} (base: ${base})`,
    ...Object.fromEntries((['light', 'dark'] as Mode[]).map((m) => [m,
      Object.fromEntries(TOKEN_ORDER.map((k) => [k, { $type: 'color', $value: tokens[m][k] }]))])) } }, null, 2);
  const rn = `import { createPalette } from "@steadyblocks/tokens";\n// <SteadyblocksProvider palette={${id.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())}}>\nexport const ${id.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())} = createPalette(${JSON.stringify({ name, base, light: tokens.light, dark: tokens.dark }, null, 2)});`;
  const exportsMap: Record<string, [string, string]> = { CSS: [`${id}.css`, css], JSON: [`${id}.tokens.json`, json], 'React Native': [`${id}.ts`, rn] };

  function pickBase(next: string) { setBase(next); setTokens(structuredClone(BASES[next])); }
  function setToken(key: string, value: string) {
    const n = norm(value); if (!n) return;
    setTokens((t) => ({ ...t, [mode]: { ...t[mode], [key]: n } }));
  }
  function importJson() {
    try {
      const parsed = JSON.parse(importText) as Record<string, unknown>;
      const root = (Object.values(parsed)[0] ?? {}) as Record<string, Record<string, { $value?: string } | string>>;
      const next = structuredClone(tokens);
      for (const m of ['light', 'dark'] as Mode[]) for (const k of TOKEN_ORDER) {
        const raw = root[m]?.[k]; const v = typeof raw === 'string' ? raw : raw?.$value;
        if (v) { const n = norm(v); if (!n) throw new Error(`${m}.${k}: "${v}" is not #rgb/#rrggbb`); next[m][k] = n; }
      }
      setTokens(next); setImportError('');
    } catch (e) { setImportError(e instanceof Error ? e.message : 'Could not parse that JSON.'); }
  }

  function importTailwind() {
    try {
      const r = parseTailwind(twText, tokens);
      setTokens(r.next);
      setTwReport([
        ...r.mapped.map((m) => `Mapped ${m}`),
        ...r.unmapped.map((u) => `Unmapped ${u} — no semantic role, base value kept`),
        ...r.notes,
        'Check the AA receipts below; failures are named with exact pairs.',
      ]);
      setImportError('');
    } catch (e) { setImportError(e instanceof Error ? e.message : 'Could not parse that Tailwind theme.'); }
  }

  return (
    <div className="theme-builder">

      <label style={{ display: 'block', marginBottom: 16 }}>Import your Tailwind theme
        <span className="small muted" style={{ display: 'block' }}>Paste tailwind.config theme.extend.colors (v3) or @theme --color-* CSS (v4). Colours map to semantic tokens; AA receipts below name any failure. CLI: <code>npx @steadyblocks/cli theme import tailwind.config.ts</code></span>
        <textarea className="mono" rows={5} style={{ width: '100%' }} value={twText}
          onChange={(e) => setTwText(e.target.value)}
          placeholder={"theme: { extend: { colors: { brand: { 600: '#1668c4' }, background: '#ffffff', foreground: '#16233a' } } }"} />
      </label>
      <button type="button" className="btn btn-secondary btn-sm" onClick={importTailwind}>Import Tailwind theme</button>
      {twReport.length > 0 && <ul className="plain small" aria-live="polite" style={{ marginTop: 12 }}>{twReport.map((r) => <li key={r}>{r}</li>)}</ul>}
      <div className="builder-controls">
        <label>Start from
          <select value={base} onChange={(e) => pickBase(e.target.value)}>
            {Object.keys(BASES).map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        <label>Palette name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <div role="group" aria-label="Editing mode">
          {(['light', 'dark'] as Mode[]).map((m) => (
            <button key={m} type="button" className="btn btn-secondary btn-sm" aria-pressed={mode === m} onClick={() => setMode(m)}>{m}</button>
          ))}
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => pickBase(base)}>Reset to {base}</button>
      </div>
      <div className="builder-grid">
        <table className="token-table">
          <caption className="small muted">{mode} tokens — colour picker or hex</caption>
          <tbody>
            {TOKEN_ORDER.map((k) => (
              <tr key={k}>
                <th scope="row"><code>{k}</code></th>
                <td><input type="color" aria-label={`${k} colour`} value={tokens[mode][k]} onChange={(e) => setToken(k, e.target.value)} /></td>
                <td><input className="mono" aria-label={`${k} hex`} defaultValue={tokens[mode][k]} key={`${mode}-${k}-${tokens[mode][k]}`}
                  onBlur={(e) => { if (!norm(e.target.value)) e.target.value = tokens[mode][k]; else setToken(k, e.target.value); }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div>
          <div className="builder-preview" style={previewStyle} data-sb-mode={mode}>
            <Card>
              <CardHeader><CardTitle>Your palette, live</CardTitle>
                <CardDescription>Real Button, Input and Card under your tokens, {mode} mode.</CardDescription></CardHeader>
              <CardContent>
                <Input label="Email" placeholder="you@company.com" />
                <div className="example-row" style={{ marginTop: 12 }}>
                  <Button variant="primary">Save changes</Button>
                  <Button variant="secondary">Cancel</Button>
                </div>
              </CardContent>
            </Card>
          </div>
          <p aria-live="polite"><strong>{failures.length === 0
            ? 'All 30 contrast receipts pass AA.'
            : `${failures.length} receipt${failures.length === 1 ? '' : 's'} below AA — named below, fix before shipping.`}</strong></p>
          <div className="table-scroll"><table>
            <thead><tr><th scope="col">Mode</th><th scope="col">Pair</th><th scope="col">Ratio</th><th scope="col">Needs</th><th scope="col">Verdict</th></tr></thead>
            <tbody>
              {receipts.map((r) => (
                <tr key={`${r.mode}-${r.pair}`} className={r.ratio < r.required ? 'receipt-fail' : undefined}>
                  <td>{r.mode}</td><td className="mono">{r.pair}</td><td>{r.ratio.toFixed(2)}:1</td>
                  <td>{r.required}:1</td><td>{r.ratio < r.required ? 'Fail' : 'Pass'}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <div className="example-row" style={{ marginTop: 16 }}>
            {Object.entries(exportsMap).map(([label, [file, text]]) => (
              <span key={label} className="example-row">
                <button type="button" className="btn btn-secondary btn-sm"
                  onClick={() => { void navigator.clipboard.writeText(text); setCopied(label); }}>Copy {label}</button>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => download(file, text)}>Download {label}</button>
              </span>
            ))}
          </div>
          {copied && <p className="small muted" aria-live="polite">{copied} copied. Set <code>data-sb-palette="{id}"</code> on your root.</p>}
          <label style={{ display: 'block', marginTop: 20 }}>Import DTCG JSON
            <textarea className="mono" rows={4} style={{ width: '100%' }} value={importText}
              onChange={(e) => setImportText(e.target.value)} placeholder='{"acme":{"light":{"accent":{"$type":"color","$value":"#0b5e7e"}}}}' />
          </label>
          <button type="button" className="btn btn-secondary btn-sm" onClick={importJson}>Import</button>
          {importError && <p role="alert">{importError}</p>}
        </div>
      </div>
    </div>
  );
}
