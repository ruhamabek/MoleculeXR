# Asset Sources

All 3D models used in MoleculeXR are sourced from openly licensed repositories. Before shipping any asset, verify the license still applies at the source URL.

---

## 3D Models (GLB/GLTF)

| Molecule | File | Source | License | URL |
|---|---|---|---|---|
| Water (H₂O) | `public/models/water.glb` | NIH 3D Print Exchange | CC0 | https://3dprint.nih.gov |
| Caffeine | `public/models/caffeine.glb` | Sketchfab | CC BY 4.0 | https://sketchfab.com |
| Aspirin | `public/models/aspirin.glb` | Sketchfab | CC BY 4.0 | https://sketchfab.com |
| Glucose | `public/models/glucose.glb` | Sketchfab | CC BY 4.0 | https://sketchfab.com |
| DNA Segment | `public/models/dna.glb` | Sketchfab | CC BY 4.0 | https://sketchfab.com |
| Ethanol | `public/models/ethanol.glb` | NIH 3D Print Exchange | CC0 | https://3dprint.nih.gov |
| Carbon Dioxide (CO₂) | `public/models/co2.glb` | NIH 3D Print Exchange | CC0 | https://3dprint.nih.gov |
| Sodium Chloride (NaCl) | `public/models/nacl.glb` | Sketchfab | CC BY 4.0 | https://sketchfab.com |
| Benzene | `public/models/benzene.glb` | Sketchfab | CC BY 4.0 | https://sketchfab.com |
| ATP | `public/models/atp.glb` | RCSB Protein Data Bank | CC0 | https://www.rcsb.org |

> **Note:** Source URLs above point to the root of each platform. When you download or convert a specific model, replace the URL with the direct link to that asset's page so the license attribution is traceable.

---

## Molecule Data

Element property data (atomic number, mass, electron configuration, descriptions) is derived from public domain sources:

- [NIST Atomic Weights and Isotopic Compositions](https://www.nist.gov/pml/atomic-weights-and-isotopic-compositions-relative-atomic-masses) — public domain
- [WebElements Periodic Table](https://www.webelements.com) — reference only, not copied

---

## Model Conversion

PDB files sourced from RCSB can be converted to GLB using:

- [Mol*](https://molstar.org) — export as GLB from the viewer
- [3Dmol.js](https://3dmol.csb.pitt.edu) — programmatic conversion
- [`gltf-transform`](https://gltf-transform.donmccurdy.com) — compression and optimization after conversion

---

## License Summary

| License | What it allows |
|---|---|
| CC0 | Use freely, no attribution required |
| CC BY 4.0 | Use freely, must credit the original author |

When using a CC BY 4.0 asset, add the author's name and the source URL to the table above.
