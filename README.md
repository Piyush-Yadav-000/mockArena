# MockArena — Frontend

Minimal README for the MockArena frontend (Vite + React + TypeScript + Tailwind).

## Requirements
- Node.js >= 16
- npm
- Git (optional)

## Quick setup
1. Open terminal in project root (same folder as package.json):
   - Windows (PowerShell/CMD):
     cd "C:\Users\py197\OneDrive\Desktop\mockarenaweb\mockarena-frontend"

2. Install dependencies:
   npm install

3. Start dev server:
   npm run dev
   - Vite default: http://localhost:5173

## Environment files
Place .env files in project root (next to package.json). Vite requires variables to start with `VITE_`, e.g.:
```
VITE_API_URL=http://localhost:8080/api
VITE_ENABLE_REACT_QUERY_DEVTOOLS=true
```

## Important config (PostCSS + Tailwind)
If you see the Tailwind/PostCSS error ("trying to use `tailwindcss` directly as a PostCSS plugin"), ensure `postcss.config.cjs` contains:
```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```
Install required dev deps:
```
npm install tailwindcss autoprefixer --save-dev
```

## Common fixes
- QueryClient not defined: import from react-query:
  `import { QueryClient, QueryClientProvider } from 'react-query'`
- Tailwind `border-border` error: replace with valid Tailwind class (e.g. `border border-gray-300`) or define custom utility inside `@layer utilities` in your CSS.
- Vite trying to load .ts directly: use relative imports without `.ts` extension (e.g. `import submissionService from '../services/submissionService'`).
- Scroll to top on route change: add `ScrollToTop` component using `useLocation()` and include it inside `<BrowserRouter>`.

## Scripts
- dev: `npm run dev` — start dev server
- build: `npm run build` — production build
- preview: `npm run preview` — preview production build

## Project structure (key files)
```
src/
├─ components/       # UI components (editor, layout, common)
├─ pages/            # Route pages (HomePage, ProblemDetailPage, ...)
├─ services/         # API services (axiosService, submissionService, templates)
├─ contexts/         # React contexts (AuthContext)
├─ hooks/            # Custom hooks
├─ styles/           # Tailwind/global css
├─ App.tsx
└─ main.tsx
```

## Troubleshooting tips
- If Vite fails to load config, delete any stale caches (remove `.vite-temp` if present) and restart.
- If module alias `@/...` fails, ensure `tsconfig.json` has:
```json
{
  "compilerOptions": {
    "baseUrl": "./src",
    "paths": { "@/*": ["*"] }
  }
}
```
- For missing components (e.g., ErrorBoundary, MainLayout), create the file under `src/components/...` and export default the component.

## Notes
- Keep environment-specific secrets out of repo.
- Use `VITE_` prefix for environment variables you want available in client code.
- Restart dev server after changing PostCSS/Tailwind config.

If you want, I can create or update any missing config/file (postcss.config.cjs, tailwind.config.js, ErrorBoundary, ScrollToTop, etc.).
