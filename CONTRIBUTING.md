# Contributing to MoleculeXR

## Folder Conventions

| Folder | What goes here |
|---|---|
| `components/viewer/` | 3D canvas, scene, lighting, orbit controls |
| `components/ui/` | Shared UI: Button, Badge, Modal, Spinner, BottomSheet, AtomInspector, MoleculeInfoDrawer, HelpOverlay |
| `components/ar/` | ARViewer and anything that wraps `<model-viewer>` |
| `components/library/` | MoleculeCard, CategoryFilter, SearchBar |
| `data/` | Static data files — molecules, elements, asset sources |
| `types/` | Shared TypeScript types only — no logic |
| `public/models/` | GLB molecule assets |
| `public/thumbnails/` | Molecule preview images |
| `app/` | Next.js routes only — no components defined here |

## Branch Naming

One branch per issue, branched off an up-to-date `main`:

```bash
git checkout main
git pull origin main
git checkout -b feat/your-branch-name
```

| Branch | Issue |
|---|---|
| `feat/project-setup` | #1 |
| `feat/molecule-data` | #2 |
| `feat/3d-viewer` | #3 |
| `feat/molecule-library` | #4 |
| `feat/atom-inspector` | #5 |
| `feat/ar-integration` | #6 |
| `feat/viewer-layout` | #7 |
| `feat/design-system` | #8 |
| `feat/performance` | #9 |
| `feat/testing-deployment` | #10 |
| `feat/molecule-info` | #11 |
| `feat/onboarding` | #12 |

## Commit Messages

```
feat: add MoleculeCard component
fix: correct raycasting offset on mobile
chore: compress benzene GLB to under 2MB
docs: update ASSET_SOURCES with caffeine URL
```

## Before Every PR

```bash
npm run lint    # must pass
npm run build   # must pass
```

## Shared Files — Ask First

These files have a single owner. Message the owner before editing:

| File | Owner |
|---|---|
| `data/molecules.ts` | Hayat |
| `data/elements.ts` | Ruhama (structure) · Eden (content) |
| `types/molecule.ts` | Ruhama |
| `app/globals.css` | Gelila (Tailwind v4 tokens live here) |
| `app/layout.tsx` | Ruhama |
| `app/layout.tsx` | Ruhama |

## localStorage Keys

Prefix every key with `mxr_` to avoid collisions between modules.  
Example: `mxr_hint_rotate`, `mxr_onboarding_seen`.
