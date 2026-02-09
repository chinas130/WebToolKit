[x] - Confirm target structure inside `beta/` (pages/routes, layout, assets) and remove sample content.
[x] - Map current tools/tabs from `webtoolkit/src/App.tsx` into Astro routes or a single page + tabbed Svelte component.
[x] - Port global styles from `webtoolkit/src/index.css` into `beta/src/styles/` and wire in `src/layouts` or `src/pages`.
[x] - Decide component split: one Svelte component per tool vs grouped tools; set shared `ToolContainer` styles.
[x] - Recreate tab navigation and transitions (Svelte + CSS fade) to replace `framer-motion` usage.
[x] - Migrate each tool component logic (JSON/YAML, Base64, Hash, URL, JWT, Regex, Color, Layout, CSS, HTML, Web Utils) into Svelte.
[x] - Replace React-specific patterns (hooks, state) with Svelte locals; ensure clipboard APIs work.
[x] - Update dependencies in `beta/package.json` (js-yaml, crypto-js, uuid, prettier plugins) and remove React ones.
[x] - Verify CSS files for tools; consolidate into `beta/src/styles` or component-scoped styles.
[ ] - Install new dependencies in `beta/` (npm install) to update `package-lock.json`.
[ ] - Smoke test in dev (`npm run dev`) and fix runtime errors.
[ ] - Adjust build for Astro (`npm run build`) and resolve any SSR/client issues (e.g., `window`/`document` usage).
[ ] - Optional: Add Astro islands for heavy tools, lazy-load tab contents.
