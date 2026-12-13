# MoleculeXR

An interactive XR web app that lets students explore molecular structures in 3D and place them in their real environment using AR.

Browse a library of molecules — water, caffeine, DNA, benzene, and more — rotate and zoom them in a 3D viewer, click individual atoms to see their element properties, then tap **View in AR** to place the molecule on your desk using your phone's camera.

---

## Features

- **Molecule library** — 10+ molecules with thumbnails, chemical formulas, and category filters
- **3D viewer** — rotate, zoom, and pan any molecule with touch and mouse support
- **Atom inspector** — click an atom to see its element name, atomic number, mass, electron configuration, and a brief description
- **AR mode** — place molecules in your physical environment via WebXR (Android) and Quick Look (iOS)

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 + React 19 |
| 3D rendering | React Three Fiber + Drei + Three.js |
| AR | Google Model Viewer (`@google/model-viewer`) |
| Styling | Tailwind CSS v4 |
| Language | TypeScript |
| Linting/formatting | Biome |

## Project Structure

```
moleculexr/
├── app/
│   ├── page.tsx               # Molecule library (entry point)
│   └── viewer/[id]/page.tsx   # 3D viewer for a specific molecule
├── components/
│   ├── viewer/                # 3D canvas and scene
│   ├── ui/                    # Shared UI primitives
│   ├── ar/                    # AR launcher and model-viewer wrapper
│   └── library/               # Molecule cards, search, filters
├── data/
│   ├── molecules.ts           # Molecule registry
│   └── elements.ts            # Element property data
├── public/
│   ├── models/                # GLB molecule assets
│   └── thumbnails/            # Molecule preview images
└── types/
    └── molecule.ts            # Shared TypeScript types
```

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

AR requires a real device on HTTPS. Use a deployment preview URL (see below) to test AR on a phone.

## AR Support

| Platform | Method |
|---|---|
| Android Chrome | WebXR / Scene Viewer |
| iOS Safari 16+ | Quick Look |
| Desktop | Not supported (informational message shown) |

## Development

```bash
npm run dev       # Start dev server
npm run build     # Production build
npm run lint      # Biome lint check
npm run format    # Biome format (auto-fix)
```

## Contributing

Branch naming follows the issue structure:

| Branch | Purpose |
|---|---|
| `feat/project-setup` | Foundation and shared types |
| `feat/molecule-data` | GLB assets and data registry |
| `feat/3d-viewer` | Core Three.js scene |
| `feat/molecule-library` | Library page and card UI |
| `feat/atom-inspector` | Atom click panel |
| `feat/ar-integration` | Model Viewer AR experience |
| `feat/viewer-layout` | Viewer page routing and layout |
| `feat/design-system` | Tailwind design tokens and UI primitives |
| `feat/performance` | Asset compression and lazy loading |
| `feat/testing-deployment` | Tests, CI, and Vercel deployment |

One branch per issue. Open a PR against `main` when the acceptance criteria in the issue are met. PRs require a passing lint and build check.

## Asset Sources

All 3D models are sourced from openly licensed repositories. See [`data/ASSET_SOURCES.md`](data/ASSET_SOURCES.md) for the full list of sources and licenses.

## License

MIT
