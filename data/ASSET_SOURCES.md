# Asset Sources

All 3D models used in MoleculeXR are deterministically generated from openly licensed, experimentally or quantum-chemically verified scientific structure records. Before shipping any asset, verify the license still applies at the source URL.

---

## 3D Models (GLB)

| Molecule | File | Source & Record ID | Format | License | Verified Source URL |
|---|---|---|---|---|---|
| Water (H₂O) | `public/models/water.glb` | PubChem (NIH/NLM) — CID 962 | 3D SDF | Public Domain (US Gov; NLM acknowledgment requested) | https://pubchem.ncbi.nlm.nih.gov/compound/962 |
| Caffeine | `public/models/caffeine.glb` | PubChem (NIH/NLM) — CID 2519 | 3D SDF | Public Domain (US Gov; NLM acknowledgment requested) | https://pubchem.ncbi.nlm.nih.gov/compound/2519 |
| Aspirin | `public/models/aspirin.glb` | PubChem (NIH/NLM) — CID 2244 | 3D SDF | Public Domain (US Gov; NLM acknowledgment requested) | https://pubchem.ncbi.nlm.nih.gov/compound/2244 |
| Glucose (β-D-Glucopyranose) | `public/models/glucose.glb` | PubChem (NIH/NLM) — CID 64689 | 3D SDF | Public Domain (US Gov; NLM acknowledgment requested) | https://pubchem.ncbi.nlm.nih.gov/compound/64689 |
| DNA Segment (6-bp B-DNA) | `public/models/dna.glb` | RCSB Protein Data Bank — PDB `1BNA` (Chains A 4–9, B 16–21) | PDB | CC0 1.0 Universal | https://www.rcsb.org/structure/1BNA |
| Ethanol | `public/models/ethanol.glb` | PubChem (NIH/NLM) — CID 702 | 3D SDF | Public Domain (US Gov; NLM acknowledgment requested) | https://pubchem.ncbi.nlm.nih.gov/compound/702 |
| Carbon Dioxide (CO₂) | `public/models/co2.glb` | PubChem (NIH/NLM) — CID 280 | 3D SDF | Public Domain (US Gov; NLM acknowledgment requested) | https://pubchem.ncbi.nlm.nih.gov/compound/280 |
| Sodium Chloride (NaCl) | `public/models/nacl.glb` | Crystallography Open Database — COD `1000041` (Abrahams & Bernstein, 1965) | CIF | CC0 1.0 Universal | https://www.crystallography.net/cod/1000041.html |
| Benzene | `public/models/benzene.glb` | PubChem (NIH/NLM) — CID 241 | 3D SDF | Public Domain (US Gov; NLM acknowledgment requested) | https://pubchem.ncbi.nlm.nih.gov/compound/241 |
| ATP | `public/models/atp.glb` | RCSB Protein Data Bank — Chemical Component `ATP` | Ideal 3D SDF | CC0 1.0 Universal | https://www.rcsb.org/ligand/ATP |

### Thumbnails (`public/thumbnails/`)

All 10 preview images (`public/thumbnails/<id>.png`, `512×512` PNG) are rendered directly from the normalized 3D geometries above using `scripts/build-molecules.mjs`, with no external stock imagery.

---

## Asset Preparation Standard (Provisional)

1. **Scale & Centering (Adjustable):** Every `.glb` is centered at `(0, 0, 0)` and uniformly scaled to a provisional maximum bounding-box dimension of `1.0` unit (`DEFAULT_TARGET_MAX_EXTENT = 1.0` in `scripts/build-molecules.mjs`). Re-run `node scripts/build-molecules.mjs --scale=<value> --write-atoms` to re-scale all assets together after coordinating with Issue #3 / #6.
2. **Compression:** Binary `.glb` using shared vertex/index geometry buffers without Draco compression (`KHR_draco_mesh_compression` omitted until decoder compatibility is confirmed in the 3D and AR viewers). All models are `< 150 KB` (well under the 2 MB cap).
3. **Mesh Naming & Known Limitation:**
   - Atom meshes are named `<ElementSymbol>_<1BasedIndex>` (e.g., `O_1`, `H_2`, `Na_1`, `Cl_2`), matching `/^([A-Z][a-z]?)/` in `public/models/README.md`.
   - Bond and ionic-lattice connector meshes are named lowercase `bond_<Index>` so `/^([A-Z][a-z]?)/` ignores clicks on bonds.
   - **Limitation:** Stripping the numeric suffix maps a clicked atom to element-level `ElementInfo` in `data/elements.ts` (e.g., `Carbon`), not site-specific chemical labels; `1BNA` crystallographic coordinates represent heavy atoms (`C`, `N`, `O`, `P`) without implicit hydrogens.

---

## Molecule Data

Element property data (atomic number, mass, electron configuration, descriptions) is derived from public domain sources:

- [NIST Atomic Weights and Isotopic Compositions](https://www.nist.gov/pml/atomic-weights-and-isotopic-compositions-relative-atomic-masses) — public domain
- [WebElements Periodic Table](https://www.webelements.com) — reference only, not copied

---

## License Verification Summary

| Repository / Policy | License | Verification Notes |
|---|---|---|
| PubChem (NIH / NCBI / NLM) | Public Domain (US Government) | Verified at https://www.ncbi.nlm.nih.gov/home/about/policies/ — NLM requests acknowledgment |
| RCSB Protein Data Bank (wwPDB) | CC0 1.0 Universal | Verified at https://www.rcsb.org/pages/policies |
| Crystallography Open Database (COD) | CC0 1.0 Universal | Verified at https://www.crystallography.net/cod/ (original paper cited: DOI `10.1107/S0365110X65002244`) |
