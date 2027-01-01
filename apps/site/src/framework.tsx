import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

/* Site-wide framework selection. Add a future adapter by adding one entry
   here (status: 'available') — header selector, install/import/code tabs,
   getting-started and agent snippets all read from this registry. */
export type FrameworkId = 'react' | 'vue' | 'react-native' | 'svelte' | 'angular' | 'solid';
export interface FrameworkDef {
  id: FrameworkId; label: string; status: 'available' | 'planned';
  pkg: string; ext: string; css: boolean; provider?: string;
}
export const FRAMEWORKS: FrameworkDef[] = [
  { id: 'react', label: 'React', status: 'available', pkg: '@steadyblocks/react', ext: 'tsx', css: true },
  { id: 'vue', label: 'Vue', status: 'available', pkg: '@steadyblocks/vue', ext: 'vue', css: true },
  { id: 'react-native', label: 'React Native', status: 'available', pkg: '@steadyblocks/react-native', ext: 'tsx', css: false, provider: 'SteadyblocksProvider' },
  { id: 'svelte', label: 'Svelte (planned)', status: 'planned', pkg: '@steadyblocks/svelte', ext: 'svelte', css: true },
  { id: 'angular', label: 'Angular (planned)', status: 'planned', pkg: '@steadyblocks/angular', ext: 'ts', css: true },
  { id: 'solid', label: 'Solid (planned)', status: 'planned', pkg: '@steadyblocks/solid', ext: 'tsx', css: true },
];
export const availableFrameworks = FRAMEWORKS.filter((f) => f.status === 'available');
const KEY = 'sb-framework';

function initial(): FrameworkDef {
  try {
    const q = new URLSearchParams(window.location.search).get('framework');
    const saved = q || localStorage.getItem(KEY);
    return availableFrameworks.find((f) => f.id === saved) ?? availableFrameworks[0];
  } catch { return availableFrameworks[0]; }
}

const Ctx = createContext<{ framework: FrameworkDef; setFramework: (id: FrameworkId) => void }>({
  framework: availableFrameworks[0], setFramework: () => undefined,
});
export function FrameworkProvider({ children }: { children: ReactNode }) {
  const [framework, setFw] = useState<FrameworkDef>(initial);
  useEffect(() => {
    try { localStorage.setItem(KEY, framework.id); } catch { /* private mode */ }
    document.documentElement.dataset.sbFramework = framework.id;
  }, [framework]);
  return (
    <Ctx.Provider value={{
      framework,
      setFramework: (id) => {
        const next = availableFrameworks.find((f) => f.id === id);
        if (next) setFw(next);
      },
    }}>{children}</Ctx.Provider>
  );
}
export const useFramework = () => useContext(Ctx);

export function FrameworkSelector() {
  const { framework, setFramework } = useFramework();
  return (
    <label className="framework-select">
      <span className="visually-hidden">Framework</span>
      <select aria-label="Framework" value={framework.id}
        onChange={(e) => setFramework(e.target.value as FrameworkId)}>
        {FRAMEWORKS.map((f) => (
          <option key={f.id} value={f.id} disabled={f.status !== 'available'}>{f.label}</option>
        ))}
      </select>
    </label>
  );
}

export const installCommand = (f: FrameworkDef) =>
  `npm install ${f.pkg}@0.2.0${f.css ? ' @steadyblocks/tokens@0.2.0' : ''}\n# or let the CLI detect + record it:\nnpx @steadyblocks/cli add <component> --framework ${f.id}`;

export function importCode(f: FrameworkDef, importName: string, css?: string): string {
  if (!f.css) return `import { ${importName}, SteadyblocksProvider } from "${f.pkg}";\n\n// Wrap your app root once:\n// <SteadyblocksProvider>…</SteadyblocksProvider>`;
  return `import { ${importName} } from "${f.pkg}";\nimport "@steadyblocks/tokens/tokens.css";${css ? `\nimport "@steadyblocks/tokens/${css}";` : ''}`;
}

export function usageCode(f: FrameworkDef, importName: string, variant?: string, css?: string): string {
  const prop = variant ? ` variant="${variant}"` : '';
  if (f.id === 'vue') {
    return `<script setup lang="ts">\nimport { ${importName} } from "${f.pkg}";\nimport "@steadyblocks/tokens/tokens.css";${css ? `\nimport "@steadyblocks/tokens/${css}";` : ''}\n</script>\n\n<template>\n  <${importName}${prop}>${importName}</${importName}>\n</template>`;
  }
  if (f.id === 'react-native') {
    return `import { ${importName}, SteadyblocksProvider } from "${f.pkg}";\n\nexport function Screen() {\n  return (\n    <SteadyblocksProvider>\n      <${importName}${prop} />\n    </SteadyblocksProvider>\n  );\n}`;
  }
  return `import { ${importName} } from "${f.pkg}";\n\nexport function Example() {\n  return <${importName}${prop}>${importName}</${importName}>;\n}`;
}
