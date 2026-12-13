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
- Mesh names should match element symbols (e.g. `H`, `C`, `O`) so atom click detection works
- Test each model loads in the viewer before committing

## Sources

See `data/ASSET_SOURCES.md` for the source URL and license of each file.
