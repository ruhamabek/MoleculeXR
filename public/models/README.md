# Molecule GLB Assets

Place optimized `.glb` molecule model files in this directory.

## Naming Convention

Files must be named to match the `id` field in `data/molecules.ts`:

```
water.glb
caffeine.glb
aspirin.glb
glucose.glb
dna.glb
ethanol.glb
co2.glb
nacl.glb
benzene.glb
atp.glb
```

## Requirements

- Each file must be under 2MB — compress with `gltf-transform` or Draco if needed
- Test each model loads in the viewer before committing

## Mesh Naming for Atom Selection

Mesh/node names must **start with the element symbol**. Exporters commonly suffix
duplicate names (`H`, `H.001`, `H_1`, `H_0`), which is fine — the viewer parses
the leading symbol and ignores any suffix.

The mapping rule used across the app:

1. The 3D viewer (Issue #3) emits `onAtomSelect(meshName: string)` with the raw mesh name.
2. The element symbol is parsed from the mesh name as `/^([A-Z][a-z]?)/` — one uppercase
   letter optionally followed by a lowercase letter (`H`, `He`, `Na`, `Cl`).
3. The parsed symbol is looked up in `data/elements.ts` via `getElement(symbol)`.
4. The Atom Inspector (Issue #5) renders the resulting `ElementInfo`.

If a mesh name does not start with a valid element symbol, the click is ignored.
