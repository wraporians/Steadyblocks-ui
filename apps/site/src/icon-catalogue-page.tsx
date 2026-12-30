import { useState } from 'react';
import { ICON_CATALOGUE } from './icon-catalogue';

/* Icon ships in the next release, so this previews the searchable
   catalogue geometry — it does not pretend published 0.2.0 contains Icon.
   Lazy-loaded so the 200-icon data stays out of the entry bundle. */
export default function IconCatalogue() {
  const [query, setQuery] = useState('');
  const matches = ICON_CATALOGUE.filter((icon) =>
    icon.name.includes(query.trim().toLowerCase()));
  return (
    <div>
      <div className="field search" style={{ margin: 0 }}>
        <label htmlFor="icon-search">Search 200 icons</label>
        <input id="icon-search" className="input" type="search" value={query}
          placeholder="Try arrow, chart, user…"
          onChange={(e) => setQuery(e.target.value)} />
      </div>
      <p className="muted" aria-live="polite">
        {matches.length} of 200 icons. Import one as its own component
        (HomeIcon) so the rest tree-shake away.
      </p>
      {matches.length === 0
        ? <div className="pending"><p style={{ margin: 0 }}>No icon matches “{query}”.</p></div>
        : (
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))' }}>
            {matches.map((icon) => (
              <figure key={icon.name} style={{ margin: 0, display: 'grid', gap: 6, justifyItems: 'center', padding: 12 }}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                  {icon.segments.map(([x1, y1, x2, y2], i) => (
                    <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
                  ))}
                </svg>
                <figcaption className="small">{icon.name}</figcaption>
              </figure>
            ))}
          </div>
        )}
    </div>
  );
}
