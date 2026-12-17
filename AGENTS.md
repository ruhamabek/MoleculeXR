<!-- BEGIN:moleculexr-project -->

## Project: MoleculeXR

MoleculeXR is an interactive XR web app that lets students explore molecular structures in 3D and place them in their real environment using AR. Users browse a library of molecules, rotate and zoom them in a 3D viewer, click atoms to inspect element properties, and tap "View in AR" to place molecules on a desk surface via their phone camera.

### Stack
- **Framework:** Next.js 16 + React 19 (App Router)
- **3D rendering:** React Three Fiber (`@react-three/fiber`) + Drei (`@react-three/drei`) + Three.js
- **AR:** Google Model Viewer (`@google/model-viewer`) — loaded client-side only with `ssr: false`
- **Styling:** Tailwind CSS v4
- **Language:** TypeScript — no `any`, all types defined in `types/molecule.ts`
- **Linting/formatting:** Biome (`npm run lint`, `npm run format`)

### Folder Structure
```
app/
  page.tsx                   # Molecule library (entry point)
  viewer/[id]/page.tsx       # 3D viewer for a specific molecule
components/
  viewer/                    # MoleculeCanvas and scene components
  ui/                        # Shared primitives: Button, Badge, Modal, Spinner, BottomSheet, AtomInspector, MoleculeInfoDrawer, HelpOverlay
  ar/                        # ARViewer wrapping <model-viewer>
  library/                   # MoleculeCard, CategoryFilter, SearchBar
data/
  molecules.ts               # Typed molecule registry — source of truth for all molecule data
  elements.ts                # Element property data (atomic number, mass, config, blurb)
  ASSET_SOURCES.md           # License and source URL for every GLB asset
public/
  models/                    # GLB molecule files (target < 2MB each)
  thumbnails/                # Molecule preview images
types/
  molecule.ts                # Shared types: Molecule, Atom
```

### Key Types
```ts
// types/molecule.ts — single source of truth. types/molecule.ts wins over any doc snippet.
export type ElementInfo = {
	symbol: string
	name: string
	atomicNumber: number
	atomicMass: number
	electronConfiguration: string
	cpkColor: string
	description: string
}

export type Atom = {
	// Element symbol, e.g. "H", "C", "O" — used to look up ElementInfo in data/elements.ts
	element: string
	label?: string
	position?: [number, number, number]
	color?: string
	radius?: number
}

export type MoleculeCategory = 'organic' | 'inorganic' | 'biological'

export type Molecule = {
	id: string
	name: string
	formula: string
	category: MoleculeCategory
	description?: string  // optional — filled in by Issue #11 (Eden)
	funFact?: string      // optional — filled in by Issue #11 (Eden)
	modelUrl: string
	thumbnailUrl: string
	atoms?: Atom[]        // optional — populated when atom-level data is available
}
```

Element property data lives in `data/elements.ts` (typed `Record<string, ElementInfo>`,
keyed by element symbol, with a `getElement(symbol)` helper). Do not embed element
properties inside `Molecule.atoms` — always look them up by symbol.

### Path Aliases
Use `@/components`, `@/types`, `@/data` — configured in `tsconfig.json`.

### Shared Data Files — Ownership
These files have a single owner. Do not edit them without coordinating with the owner first:
- `data/molecules.ts` — owned by Hayat (Issue #11 content edits by Eden require Hayat's review on the PR)
- `data/elements.ts` — structure owned by Ruhama, content owned by Eden (Issue #11)
- `types/molecule.ts` — owned by Ruhama
- `app/globals.css` — owned by Gelila (Tailwind v4 tokens live here, not in a config file)
- `app/layout.tsx` — owned by Ruhama

### AR Notes
- `@google/model-viewer` must never be imported at the top level — always use `dynamic(() => import(...), { ssr: false })`
- AR requires HTTPS — it will not work on `http://localhost`. Use the Vercel preview URL for real-device AR testing
- Supported: Android Chrome (WebXR / Scene Viewer), iOS Safari 16+ (Quick Look)
- Desktop: show an informational message, never the AR button

### localStorage Key Prefix
All localStorage keys must be prefixed with `mxr_` to avoid collisions between modules. Example: `mxr_hint_rotate`, `mxr_onboarding_seen`.

---

## Team

| Person | Issues | Branches |
|---|---|---|
| Ruhama | #1 Project Setup · #7 Viewer Layout | `feat/project-setup` · `feat/viewer-layout` |
| Hayat | #2 Molecule Data · #9 Performance | `feat/molecule-data` · `feat/performance` |
| Gelila | #4 Library UI · #5 Atom Inspector · #8 Design System | `feat/molecule-library` · `feat/atom-inspector` · `feat/design-system` |
| Jaffer | #3 3D Viewer · #6 AR Integration | `feat/3d-viewer` · `feat/ar-integration` |
| Eden | #11 Educational Content · #12 Onboarding · #10 QA/Deploy | `feat/molecule-info` · `feat/onboarding` · `feat/testing-deployment` |

### Key Dependencies
- Issue #1 (Ruhama) must merge before anyone else starts writing components
- Issue #2 (Hayat) must have at least a few working GLB files and the `data/molecules.ts` structure before Jaffer and Eden can proceed
- Issue #3's `onAtomSelect(atomName: string)` callback (Jaffer) must be agreed on before Gelila wires Issue #5
- Issue #8 design tokens (Gelila) should be in place before anyone applies Tailwind classes beyond layout

---

## Agent Rules for This Project

When writing code for MoleculeXR, follow these rules without exception.

### General
- Read `types/molecule.ts` before creating or modifying any data structure
- Read `data/molecules.ts` before adding or changing molecule entries
- Never use `any` — use the types in `types/molecule.ts` or extend them properly
- Run `npm run lint` mentally before suggesting code — no unused imports, no missing keys
- Always use path aliases (`@/components/...`) not relative paths that go up more than one level

### Components
- Every new component goes in the correct subfolder under `components/` — do not create components in `app/`
- Client components that use browser APIs (`window`, `localStorage`, WebGL, `model-viewer`) must have `'use client'` at the top
- `@google/model-viewer` must be loaded with `dynamic(..., { ssr: false })` — never statically imported
- Do not add new dependencies without checking `package.json` first — the team may already have an equivalent

### Styling
- Use Tailwind classes only — no inline `style` props unless a value is dynamic and cannot be expressed as a class
- Dark mode is the default — do not add a light mode toggle unless explicitly asked
- All interactive elements need a visible focus ring — use `focus-visible:ring-2` or equivalent
- Follow the color tokens defined in `app/globals.css` (`@theme` block) — do not introduce raw hex values

### Git & Branching
- Never suggest committing directly to `main`
- Always suggest branching from an up-to-date `main`: `git checkout main && git pull origin main && git checkout -b feat/...`
- Commit messages follow the format: `feat:`, `fix:`, `chore:`, `docs:` followed by a short description
- Before opening a PR, suggest running `npm run lint` and `npm run build` locally

### Shared File Edits
If a task requires editing a file owned by another team member (`data/molecules.ts`, `data/elements.ts`, `types/molecule.ts`, `app/globals.css`, `app/layout.tsx`), flag it explicitly and suggest the person coordinate with the owner rather than editing it directly.

### Testing
- Component tests use Vitest + React Testing Library
- `useGLTF` must be mocked in any test that imports `MoleculeCanvas`
- Test files live next to the component: `components/viewer/MoleculeCanvas.test.tsx`

<!-- END:moleculexr-project -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
