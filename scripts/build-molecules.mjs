import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const MODELS_DIR = path.join(ROOT_DIR, "public", "models");
const THUMBNAILS_DIR = path.join(ROOT_DIR, "public", "thumbnails");
const ELEMENTS_FILE = path.join(ROOT_DIR, "data", "elements.ts");
const ATOMS_DATA_FILE = path.join(ROOT_DIR, "data", "molecule-atoms.ts");

/**
 * Provisional normalization scale (maximum bounding-box dimension in glTF units / meters).
 * Configurable via `--scale=<number>` or `MOLECULE_SCALE` env var so assets can be
 * re-exported cleanly once Issue #3 / #6 viewer & AR scale is finalized.
 */
const DEFAULT_TARGET_MAX_EXTENT = 1.0;

/**
 * Covalent radii (Angstroms, Cordero et al.) scaled by BALL_RADIUS_SCALE for legible
 * ball-and-stick proportions, plus Shannon ionic radii for Na+ (6-coord) / Cl- in NaCl.
 */
const ELEMENT_RADII_ANGSTROM = {
  H: 0.31,
  C: 0.76,
  N: 0.71,
  O: 0.66,
  P: 1.07,
  S: 1.05,
  Na: 1.02,
  Cl: 1.81,
  Ca: 1.76,
};

const BALL_RADIUS_SCALE = 0.46;
const IONIC_RADIUS_SCALE = 0.36;
const DNA_RADIUS_SCALE = 0.42;
const BOND_RADIUS_ANGSTROM = 0.085;
const DOUBLE_BOND_OFFSET_ANGSTROM = 0.095;
const DOUBLE_BOND_RADIUS_ANGSTROM = 0.055;
const IONIC_STRUT_RADIUS_ANGSTROM = 0.05;

// Minimal FileReader polyfill for Three.js GLTFExporter binary mode in Node.js.
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class NodeFileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then(
        (buf) => {
          this.result = buf;
          if (this.onloadend) this.onloadend();
        },
        (err) => {
          this.error = err;
          if (this.onerror) this.onerror(err);
        },
      );
    }
  };
}

/**
 * Read CPK colors directly from data/elements.ts so asset colors stay synced with the app.
 */
function loadCpkColorsFromElementsFile() {
  const src = fs.readFileSync(ELEMENTS_FILE, "utf8");
  const colors = {};
  const entryRegex =
    /^\s*([A-Z][a-z]?):\s*\{[\s\S]*?cpkColor:\s*"(#[0-9A-Fa-f]{6})"/gm;
  for (const match of src.matchAll(entryRegex)) {
    colors[match[1]] = match[2];
  }
  return colors;
}

async function fetchTextWithRetry(url, useIpv4Fallback = false) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.text();
    } catch (err) {
      lastError = err;
    }
  }
  if (useIpv4Fallback) {
    return execFileSync(
      "curl.exe",
      ["-4", "-sS", "--retry", "3", "--max-time", "20", url],
      {
        encoding: "utf8",
      },
    );
  }
  throw lastError;
}

/**
 * Parse V2000 SDF structure text into atoms and bonds.
 */
function parseSdf(sdfText) {
  const lines = sdfText.split(/\r?\n/);
  const countsLine = lines[3];
  if (!countsLine) {
    throw new Error("Invalid SDF: missing counts line");
  }
  const atomCount = Number.parseInt(countsLine.slice(0, 3).trim(), 10);
  const bondCount = Number.parseInt(countsLine.slice(3, 6).trim(), 10);

  const atoms = [];
  for (let i = 0; i < atomCount; i += 1) {
    const line = lines[4 + i];
    const x = Number.parseFloat(line.slice(0, 10).trim());
    const y = Number.parseFloat(line.slice(10, 20).trim());
    const z = Number.parseFloat(line.slice(20, 30).trim());
    const element = line.slice(31, 34).trim();
    atoms.push({ index: i + 1, element, position: [x, y, z] });
  }

  const bonds = [];
  for (let i = 0; i < bondCount; i += 1) {
    const line = lines[4 + atomCount + i];
    const a1 = Number.parseInt(line.slice(0, 3).trim(), 10);
    const a2 = Number.parseInt(line.slice(3, 6).trim(), 10);
    const order = Number.parseInt(line.slice(6, 9).trim(), 10);
    bonds.push({ from: a1, to: a2, order });
  }

  return { atoms, bonds };
}

/**
 * Parse a contiguous 6-base-pair B-DNA segment (Chain A 4..9, Chain B 16..21) from 1BNA PDB.
 * Bonds are perceived from standard covalent radii with a strict distance threshold
 * (verified 1.2–1.603 A covalent vs >= 2.111 A non-bonded).
 */
function parseDna6bpFromPdb(pdbText) {
  const rawAtoms = [];
  for (const line of pdbText.split(/\r?\n/)) {
    if (!line.startsWith("ATOM  ")) continue;
    const chain = line.slice(21, 22).trim();
    const resSeq = Number.parseInt(line.slice(22, 26).trim(), 10);
    const inSegment =
      (chain === "A" && resSeq >= 4 && resSeq <= 9) ||
      (chain === "B" && resSeq >= 16 && resSeq <= 21);
    if (!inSegment) continue;

    const x = Number.parseFloat(line.slice(30, 38).trim());
    const y = Number.parseFloat(line.slice(38, 46).trim());
    const z = Number.parseFloat(line.slice(46, 54).trim());
    const element = line.slice(76, 78).trim();
    rawAtoms.push({
      index: rawAtoms.length + 1,
      chain,
      element,
      position: [x, y, z],
    });
  }

  const bonds = [];
  for (let i = 0; i < rawAtoms.length; i += 1) {
    for (let j = i + 1; j < rawAtoms.length; j += 1) {
      const a = rawAtoms[i];
      const b = rawAtoms[j];
      if (a.chain !== b.chain) continue;
      const dx = a.position[0] - b.position[0];
      const dy = a.position[1] - b.position[1];
      const dz = a.position[2] - b.position[2];
      const d = Math.hypot(dx, dy, dz);
      const maxCov =
        (ELEMENT_RADII_ANGSTROM[a.element] +
          ELEMENT_RADII_ANGSTROM[b.element]) *
        1.18;
      if (d > 0.4 && d <= maxCov) {
        bonds.push({ from: a.index, to: b.index, order: 1 });
      }
    }
  }

  return {
    atoms: rawAtoms.map(({ index, element, position }) => ({
      index,
      element,
      position,
    })),
    bonds,
  };
}

/**
 * Parse Halite (NaCl, Fm-3m) unit-cell parameters from COD CIF 1000041 and generate a
 * stoichiometrically balanced 4x4x4 rock-salt lattice (32 Na+ and 32 Cl- ions) with
 * nearest-neighbor ionic coordination struts.
 */
function parseNaclFromCif(cifText) {
  const matchA = cifText.match(/_cell_length_a\s+([0-9.]+)/);
  if (!matchA) {
    throw new Error("Invalid CIF: missing _cell_length_a");
  }
  const a = Number.parseFloat(matchA[1]);
  const gridIndices = [0, 1, 2, 3]; // fractional steps of 0.5 -> 0, 0.5, 1.0, 1.5
  const atoms = [];

  for (const ix of gridIndices) {
    for (const iy of gridIndices) {
      for (const iz of gridIndices) {
        const element = (ix + iy + iz) % 2 === 0 ? "Na" : "Cl";
        atoms.push({
          index: atoms.length + 1,
          element,
          position: [ix * (a / 2), iy * (a / 2), iz * (a / 2)],
        });
      }
    }
  }

  const bonds = [];
  const nnDist = a / 2;
  for (let i = 0; i < atoms.length; i += 1) {
    for (let j = i + 1; j < atoms.length; j += 1) {
      const p1 = atoms[i].position;
      const p2 = atoms[j].position;
      const d = Math.hypot(p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]);
      if (Math.abs(d - nnDist) < 0.05) {
        bonds.push({ from: atoms[i].index, to: atoms[j].index, order: 1 });
      }
    }
  }

  return { atoms, bonds };
}

/**
 * Compute principal axes (Jacobi eigendecomposition of 3x3 symmetric covariance matrix)
 * so flat or elongated molecules orient deterministically without distorting geometry.
 */
function computePrincipalAxes(coords) {
  let cxx = 0;
  let cxy = 0;
  let cxz = 0;
  let cyy = 0;
  let cyz = 0;
  let czz = 0;

  for (const p of coords) {
    cxx += p.x * p.x;
    cxy += p.x * p.y;
    cxz += p.x * p.z;
    cyy += p.y * p.y;
    cyz += p.y * p.z;
    czz += p.z * p.z;
  }

  const m = [
    [cxx, cxy, cxz],
    [cxy, cyy, cyz],
    [cxz, cyz, czz],
  ];
  const v = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];

  for (let iter = 0; iter < 30; iter += 1) {
    let p = 0;
    let q = 1;
    let maxVal = Math.abs(m[0][1]);
    if (Math.abs(m[0][2]) > maxVal) {
      maxVal = Math.abs(m[0][2]);
      p = 0;
      q = 2;
    }
    if (Math.abs(m[1][2]) > maxVal) {
      maxVal = Math.abs(m[1][2]);
      p = 1;
      q = 2;
    }
    if (maxVal < 1e-10) break;

    const app = m[p][p];
    const aqq = m[q][q];
    const apq = m[p][q];
    const tau = (aqq - app) / (2 * apq);
    const t =
      tau >= 0
        ? 1 / (tau + Math.sqrt(1 + tau * tau))
        : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    m[p][p] = app - t * apq;
    m[q][q] = aqq + t * apq;
    m[p][q] = 0;
    m[q][p] = 0;

    for (let r = 0; r < 3; r += 1) {
      if (r !== p && r !== q) {
        const mrp = m[r][p];
        const mrq = m[r][q];
        m[r][p] = c * mrp - s * mrq;
        m[p][r] = m[r][p];
        m[r][q] = s * mrp + c * mrq;
        m[q][r] = m[r][q];
      }
      const vrp = v[r][p];
      const vrq = v[r][q];
      v[r][p] = c * vrp - s * vrq;
      v[r][q] = s * vrp + c * vrq;
    }
  }

  const pairs = [0, 1, 2].map((col) => ({
    val: m[col][col],
    vec: new THREE.Vector3(v[0][col], v[1][col], v[2][col]).normalize(),
  }));
  pairs.sort((a, b) => b.val - a.val);

  // Enforce right-handed basis (det = +1) so chirality is never mirrored!
  const axis0 = pairs[0].vec;
  const axis1 = pairs[1].vec;
  const axis2 = new THREE.Vector3().crossVectors(axis0, axis1).normalize();
  return [axis0, axis1, axis2];
}

/**
 * Rotate coordinates rigidly (proper rotation, determinant +1, chirality preserved)
 * so each molecule presents clearly on initial load and thumbnail render.
 */
function orientMolecule(atoms, orientMode = "pca-xy") {
  const coords = atoms.map((a) => new THREE.Vector3(...a.position));
  const centroid = new THREE.Vector3();
  for (const c of coords) centroid.add(c);
  centroid.divideScalar(coords.length);
  for (const c of coords) c.sub(centroid);

  if (orientMode === "water" && coords.length === 3) {
    const oPos = coords[0];
    const h1 = coords[1].clone().sub(oPos);
    const h2 = coords[2].clone().sub(oPos);
    const bisector = h1
      .clone()
      .normalize()
      .add(h2.clone().normalize())
      .normalize();
    const planeNormal = new THREE.Vector3().crossVectors(h1, h2).normalize();
    const xAxis = new THREE.Vector3()
      .crossVectors(bisector, planeNormal)
      .normalize();
    const basis = new THREE.Matrix4().makeBasis(
      xAxis,
      bisector.clone().negate(),
      planeNormal,
    );
    const inv = basis.clone().invert();
    for (const c of coords) c.applyMatrix4(inv);
  } else if (orientMode === "pca-xy" || orientMode === "pca-helix-y") {
    const [major, mid, minor] = computePrincipalAxes(coords);
    // For "pca-xy", longest axis -> +X, middle -> +Y, thinnest -> +Z (broadside view).
    // For "pca-helix-y", longest helix axis -> +Y, middle -> +X, minor -> -Z (right-handed).
    const basis =
      orientMode === "pca-helix-y"
        ? new THREE.Matrix4().makeBasis(
            mid,
            major,
            new THREE.Vector3().crossVectors(mid, major).normalize(),
          )
        : new THREE.Matrix4().makeBasis(major, mid, minor);
    const inv = basis.clone().invert();
    for (const c of coords) c.applyMatrix4(inv);

    // Slight tilt on planar molecules so 3D depth and double bonds are legible.
    if (orientMode === "pca-xy") {
      const tilt = new THREE.Euler(
        THREE.MathUtils.degToRad(16),
        THREE.MathUtils.degToRad(-12),
        0,
      );
      for (const c of coords) c.applyEuler(tilt);
    }
  } else if (orientMode === "crystal") {
    const tilt = new THREE.Euler(
      THREE.MathUtils.degToRad(14),
      THREE.MathUtils.degToRad(-18),
      0,
    );
    for (const c of coords) c.applyEuler(tilt);
  }

  return atoms.map((atom, i) => ({
    ...atom,
    position: [coords[i].x, coords[i].y, coords[i].z],
  }));
}

function getAtomRadius(element, radiusScale) {
  const base = ELEMENT_RADII_ANGSTROM[element];
  if (!base) {
    throw new Error(`Missing radius for element: ${element}`);
  }
  return base * radiusScale;
}

function getPerpendicularOffset(unitDir, magnitude) {
  const ref =
    Math.abs(unitDir.z) < 0.9
      ? new THREE.Vector3(0, 0, 1)
      : new THREE.Vector3(1, 0, 0);
  return new THREE.Vector3()
    .crossVectors(unitDir, ref)
    .normalize()
    .multiplyScalar(magnitude);
}

/**
 * Build a Three.js scene with individual element-prefixed atom meshes and
 * non-element-prefixed bond meshes, centered at (0,0,0) and uniformly scaled
 * so max bounding extent equals targetMaxExtent.
 */
function buildMoleculeScene(spec, structure, cpkColors, targetMaxExtent) {
  const root = new THREE.Group();
  root.name = spec.id;

  const orientedAtoms = orientMolecule(structure.atoms, spec.orientMode);
  const sphereCache = new Map();
  const materialCache = new Map();

  const [sphereW, sphereH] = spec.sphereSegments ?? [22, 14];
  const radialSegs = spec.bondSegments ?? 12;
  const radiusScale = spec.radiusScale ?? BALL_RADIUS_SCALE;
  const bondRadiusBase = spec.bondRadius ?? BOND_RADIUS_ANGSTROM;

  function getSphereGeometry(radius) {
    const key = radius.toFixed(5);
    if (!sphereCache.has(key)) {
      sphereCache.set(key, new THREE.SphereGeometry(radius, sphereW, sphereH));
    }
    return sphereCache.get(key);
  }

  function getElementMaterial(element) {
    if (!materialCache.has(element)) {
      const hex = cpkColors[element];
      if (!hex) {
        throw new Error(`Missing CPK color in data/elements.ts for ${element}`);
      }
      materialCache.set(
        element,
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.38,
          metalness: 0.06,
        }),
      );
    }
    return materialCache.get(element);
  }

  const bondMaterial = new THREE.MeshStandardMaterial({
    color: "#7a828e",
    roughness: 0.45,
    metalness: 0.1,
  });

  const rawSpheres = [];
  const rawCylinders = [];

  for (const atom of orientedAtoms) {
    const radius = getAtomRadius(atom.element, radiusScale);
    const mesh = new THREE.Mesh(
      getSphereGeometry(radius),
      getElementMaterial(atom.element),
    );
    mesh.name = `${atom.element}_${atom.index}`;
    mesh.position.set(...atom.position);
    root.add(mesh);

    rawSpheres.push({
      name: mesh.name,
      element: atom.element,
      center: new THREE.Vector3(...atom.position),
      radius,
      color: cpkColors[atom.element],
    });
  }

  const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, radialSegs);
  const upVec = new THREE.Vector3(0, 1, 0);
  let bondCounter = 0;

  for (const bond of structure.bonds) {
    const a1 = orientedAtoms[bond.from - 1];
    const a2 = orientedAtoms[bond.to - 1];
    const p1 = new THREE.Vector3(...a1.position);
    const p2 = new THREE.Vector3(...a2.position);
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 1e-5) continue;

    const unitDir = dir.clone().divideScalar(len);
    const quat = new THREE.Quaternion().setFromUnitVectors(upVec, unitDir);
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

    const isDouble = bond.order === 2;
    const offsets = isDouble
      ? [
          getPerpendicularOffset(unitDir, DOUBLE_BOND_OFFSET_ANGSTROM),
          getPerpendicularOffset(unitDir, -DOUBLE_BOND_OFFSET_ANGSTROM),
        ]
      : [new THREE.Vector3(0, 0, 0)];

    const rBond = isDouble ? DOUBLE_BOND_RADIUS_ANGSTROM : bondRadiusBase;

    for (const offset of offsets) {
      bondCounter += 1;
      const mesh = new THREE.Mesh(unitCylinder, bondMaterial);
      mesh.name = `bond_${bondCounter}`;
      const center = mid.clone().add(offset);
      mesh.position.copy(center);
      mesh.quaternion.copy(quat);
      mesh.scale.set(rBond, len, rBond);
      root.add(mesh);

      rawCylinders.push({
        a: p1.clone().add(offset),
        b: p2.clone().add(offset),
        radius: rBond,
        color: "#7a828e",
      });
    }
  }

  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const boxCenter = box.getCenter(new THREE.Vector3());
  const boxSize = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(boxSize.x, boxSize.y, boxSize.z);
  const scaleFactor = targetMaxExtent / maxDim;

  for (const child of root.children) {
    child.position.sub(boxCenter).multiplyScalar(scaleFactor);
    if (child.name.startsWith("bond_")) {
      child.scale.multiplyScalar(scaleFactor);
    } else {
      const atom = orientedAtoms.find(
        (a) => `${a.element}_${a.index}` === child.name,
      );
      if (atom) {
        const scaledR = getAtomRadius(atom.element, radiusScale) * scaleFactor;
        child.geometry = getSphereGeometry(scaledR);
      }
    }
  }

  const normalizedSpheres = rawSpheres.map((s) => ({
    ...s,
    center: s.center.clone().sub(boxCenter).multiplyScalar(scaleFactor),
    radius: s.radius * scaleFactor,
  }));
  const normalizedCylinders = rawCylinders.map((c) => ({
    ...c,
    a: c.a.clone().sub(boxCenter).multiplyScalar(scaleFactor),
    b: c.b.clone().sub(boxCenter).multiplyScalar(scaleFactor),
    radius: c.radius * scaleFactor,
  }));

  const scene = new THREE.Scene();
  scene.add(root);

  return {
    scene,
    scaleFactor,
    spheres: normalizedSpheres,
    cylinders: normalizedCylinders,
  };
}

/**
 * Pure-Node analytical raytracer for spheres + capped cylinders, producing an
 * anti-aliased 512x512 PNG thumbnail matching the exact normalized GLB geometry.
 */
function renderThumbnailPng(spheres, cylinders, outputPath, size = 512) {
  const supersample = 2;
  const w = size * supersample;
  const h = size * supersample;
  const ssBuffer = new Float32Array(w * h * 4);

  const camPos = new THREE.Vector3(0.18, 0.14, 1.85);
  const lookAt = new THREE.Vector3(0, 0, 0);
  const forward = lookAt.clone().sub(camPos).normalize();
  const right = new THREE.Vector3()
    .crossVectors(forward, new THREE.Vector3(0, 1, 0))
    .normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();
  const fovRad = THREE.MathUtils.degToRad(36);
  const tanHalfFov = Math.tan(fovRad / 2);

  const keyLight = new THREE.Vector3(0.55, 0.72, 0.65).normalize();
  const fillLight = new THREE.Vector3(-0.6, -0.25, 0.5).normalize();
  const rimLight = new THREE.Vector3(-0.35, 0.6, -0.7).normalize();

  const parsedSpheres = spheres.map((s) => ({
    cx: s.center.x,
    cy: s.center.y,
    cz: s.center.z,
    r: s.radius,
    r2: s.radius * s.radius,
    rgb: hexToRgb(s.color),
  }));

  const parsedCylinders = cylinders.map((c) => {
    const ab = c.b.clone().sub(c.a);
    const len2 = ab.lengthSq();
    const mid = c.a.clone().add(c.b).multiplyScalar(0.5);
    const boundR = Math.sqrt(len2) * 0.5 + c.radius;
    return {
      ax: c.a.x,
      ay: c.a.y,
      az: c.a.z,
      abx: ab.x,
      aby: ab.y,
      abz: ab.z,
      mx: mid.x,
      my: mid.y,
      mz: mid.z,
      boundR2: boundR * boundR,
      len2,
      r: c.radius,
      r2: c.radius * c.radius,
      rgb: hexToRgb(c.color),
    };
  });

  // Compute global bounding sphere around origin for fast ray early-out.
  let maxBound = 0.1;
  for (const s of parsedSpheres) {
    maxBound = Math.max(maxBound, Math.hypot(s.cx, s.cy, s.cz) + s.r);
  }
  const globalBoundR2 = maxBound * maxBound;

  for (let py = 0; py < h; py += 1) {
    const ndcY = 1 - ((py + 0.5) / h) * 2;
    for (let px = 0; px < w; px += 1) {
      const ndcX = ((px + 0.5) / w) * 2 - 1;
      const dx =
        forward.x + ndcX * tanHalfFov * right.x + ndcY * tanHalfFov * up.x;
      const dy =
        forward.y + ndcX * tanHalfFov * right.y + ndcY * tanHalfFov * up.y;
      const dz =
        forward.z + ndcX * tanHalfFov * right.z + ndcY * tanHalfFov * up.z;
      const invLen = 1 / Math.hypot(dx, dy, dz);
      const rdx = dx * invLen;
      const rdy = dy * invLen;
      const rdz = dz * invLen;

      let hitRgb = null;
      let hitNx = 0;
      let hitNy = 0;
      let hitNz = 0;

      // Global bounding sphere check around (0,0,0)
      const gb = camPos.x * rdx + camPos.y * rdy + camPos.z * rdz;
      const gc = camPos.lengthSq() - globalBoundR2;
      if (gb * gb - gc > 0) {
        let bestT = Number.POSITIVE_INFINITY;

        for (const s of parsedSpheres) {
          const ocx = camPos.x - s.cx;
          const ocy = camPos.y - s.cy;
          const ocz = camPos.z - s.cz;
          const b = ocx * rdx + ocy * rdy + ocz * rdz;
          const c = ocx * ocx + ocy * ocy + ocz * ocz - s.r2;
          const disc = b * b - c;
          if (disc <= 0) continue;
          const t = -b - Math.sqrt(disc);
          if (t > 0.001 && t < bestT) {
            bestT = t;
            const hx = camPos.x + rdx * t - s.cx;
            const hy = camPos.y + rdy * t - s.cy;
            const hz = camPos.z + rdz * t - s.cz;
            const invR = 1 / s.r;
            hitNx = hx * invR;
            hitNy = hy * invR;
            hitNz = hz * invR;
            hitRgb = s.rgb;
          }
        }

        for (const cyl of parsedCylinders) {
          const mcx = camPos.x - cyl.mx;
          const mcy = camPos.y - cyl.my;
          const mcz = camPos.z - cyl.mz;
          const mb = mcx * rdx + mcy * rdy + mcz * rdz;
          const mc = mcx * mcx + mcy * mcy + mcz * mcz - cyl.boundR2;
          if (mb * mb - mc <= 0) continue;

          const hit = intersectFiniteCylinder(
            camPos.x,
            camPos.y,
            camPos.z,
            rdx,
            rdy,
            rdz,
            cyl,
          );
          if (hit && hit.t < bestT) {
            bestT = hit.t;
            hitNx = hit.nx;
            hitNy = hit.ny;
            hitNz = hit.nz;
            hitRgb = cyl.rgb;
          }
        }
      }

      const idx = (py * w + px) * 4;
      if (hitRgb) {
        const diffKey = Math.max(
          0,
          hitNx * keyLight.x + hitNy * keyLight.y + hitNz * keyLight.z,
        );
        const diffFill = Math.max(
          0,
          hitNx * fillLight.x + hitNy * fillLight.y + hitNz * fillLight.z,
        );
        const diffRim = Math.max(
          0,
          hitNx * rimLight.x + hitNy * rimLight.y + hitNz * rimLight.z,
        );

        const vx = -rdx;
        const vy = -rdy;
        const vz = -rdz;
        let hx = keyLight.x + vx;
        let hy = keyLight.y + vy;
        let hz = keyLight.z + vz;
        const hInv = 1 / Math.hypot(hx, hy, hz);
        hx *= hInv;
        hy *= hInv;
        hz *= hInv;
        const spec =
          Math.max(0, hitNx * hx + hitNy * hy + hitNz * hz) ** 42 * 0.42;

        const shade = 0.22 + diffKey * 0.72 + diffFill * 0.22 + diffRim * 0.16;
        ssBuffer[idx] = Math.min(1, hitRgb[0] * shade + spec);
        ssBuffer[idx + 1] = Math.min(1, hitRgb[1] * shade + spec);
        ssBuffer[idx + 2] = Math.min(1, hitRgb[2] * shade + spec);
        ssBuffer[idx + 3] = 1;
      } else {
        const dist2 = ndcX * ndcX + ndcY * ndcY;
        const glow = Math.max(0, 1 - dist2 * 0.65);
        ssBuffer[idx] = 0.015 + glow * 0.025;
        ssBuffer[idx + 1] = 0.024 + glow * 0.036;
        ssBuffer[idx + 2] = 0.052 + glow * 0.068;
        ssBuffer[idx + 3] = 1;
      }
    }
  }

  const rowStride = 1 + size * 4;
  const raw = Buffer.alloc(rowStride * size);
  for (let y = 0; y < size; y += 1) {
    const rowStart = y * rowStride;
    raw[rowStart] = 0;
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < supersample; sy += 1) {
        for (let sx = 0; sx < supersample; sx += 1) {
          const i = ((y * supersample + sy) * w + (x * supersample + sx)) * 4;
          r += ssBuffer[i];
          g += ssBuffer[i + 1];
          b += ssBuffer[i + 2];
          a += ssBuffer[i + 3];
        }
      }
      const inv = 1 / (supersample * supersample);
      const out = rowStart + 1 + x * 4;
      raw[out] = Math.round((r * inv) ** (1 / 2.2) * 255);
      raw[out + 1] = Math.round((g * inv) ** (1 / 2.2) * 255);
      raw[out + 2] = Math.round((b * inv) ** (1 / 2.2) * 255);
      raw[out + 3] = Math.round(a * inv * 255);
    }
  }

  fs.writeFileSync(outputPath, encodePng(size, size, raw));
}

function intersectFiniteCylinder(ox, oy, oz, dx, dy, dz, cyl) {
  const aox = ox - cyl.ax;
  const aoy = oy - cyl.ay;
  const aoz = oz - cyl.az;
  const abDotD = cyl.abx * dx + cyl.aby * dy + cyl.abz * dz;
  const abDotAo = cyl.abx * aox + cyl.aby * aoy + cyl.abz * aoz;

  const k2 = cyl.len2 - abDotD * abDotD;
  if (Math.abs(k2) < 1e-8) return null;
  const k1 = cyl.len2 * (aox * dx + aoy * dy + aoz * dz) - abDotAo * abDotD;
  const k0 =
    cyl.len2 * (aox * aox + aoy * aoy + aoz * aoz - cyl.r2) - abDotAo * abDotAo;

  const disc = k1 * k1 - k2 * k0;
  if (disc < 0) return null;

  const t = (-k1 - Math.sqrt(disc)) / k2;
  if (t <= 0.001) return null;

  const y = abDotAo + t * abDotD;
  if (y < 0 || y > cyl.len2) return null;

  const proj = y / cyl.len2;
  const nx = (aox + t * dx - cyl.abx * proj) / cyl.r;
  const ny = (aoy + t * dy - cyl.aby * proj) / cyl.r;
  const nz = (aoz + t * dz - cyl.abz * proj) / cyl.r;
  return { t, nx, ny, nz };
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  return [r ** 2.2, g ** 2.2, b ** 2.2];
}

function encodePng(width, height, rawScanlines) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(rawScanlines, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

const MOLECULE_SPECS = [
  {
    id: "water",
    sourceType: "pubchem-sdf",
    cid: 962,
    orientMode: "water",
    sphereSegments: [24, 16],
    bondSegments: 12,
  },
  {
    id: "caffeine",
    sourceType: "pubchem-sdf",
    cid: 2519,
    orientMode: "pca-xy",
    sphereSegments: [20, 14],
    bondSegments: 10,
  },
  {
    id: "aspirin",
    sourceType: "pubchem-sdf",
    cid: 2244,
    orientMode: "pca-xy",
    sphereSegments: [20, 14],
    bondSegments: 10,
  },
  {
    id: "glucose",
    sourceType: "pubchem-sdf",
    cid: 64689,
    orientMode: "pca-xy",
    sphereSegments: [20, 14],
    bondSegments: 10,
  },
  {
    id: "dna",
    sourceType: "rcsb-pdb-dna",
    pdbId: "1BNA",
    orientMode: "pca-helix-y",
    radiusScale: DNA_RADIUS_SCALE,
    bondRadius: 0.14,
    sphereSegments: [12, 8],
    bondSegments: 8,
  },
  {
    id: "ethanol",
    sourceType: "pubchem-sdf",
    cid: 702,
    orientMode: "pca-xy",
    sphereSegments: [22, 14],
    bondSegments: 12,
  },
  {
    id: "co2",
    sourceType: "pubchem-sdf",
    cid: 280,
    orientMode: "pca-xy",
    sphereSegments: [24, 16],
    bondSegments: 12,
  },
  {
    id: "nacl",
    sourceType: "cod-cif-nacl",
    codId: "1000041",
    orientMode: "crystal",
    radiusScale: IONIC_RADIUS_SCALE,
    bondRadius: IONIC_STRUT_RADIUS_ANGSTROM,
    sphereSegments: [18, 12],
    bondSegments: 8,
  },
  {
    id: "benzene",
    sourceType: "pubchem-sdf",
    cid: 241,
    orientMode: "pca-xy",
    sphereSegments: [22, 14],
    bondSegments: 12,
  },
  {
    id: "atp",
    sourceType: "rcsb-sdf",
    ligandId: "ATP",
    orientMode: "pca-xy",
    sphereSegments: [18, 12],
    bondSegments: 10,
  },
];

async function fetchStructure(spec) {
  if (spec.sourceType === "pubchem-sdf") {
    const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${spec.cid}/SDF?record_type=3d`;
    const text = await fetchTextWithRetry(url);
    return { url, structure: parseSdf(text) };
  }
  if (spec.sourceType === "rcsb-sdf") {
    const url = `https://files.rcsb.org/ligands/view/${spec.ligandId}_ideal.sdf`;
    const text = await fetchTextWithRetry(url);
    return { url, structure: parseSdf(text) };
  }
  if (spec.sourceType === "rcsb-pdb-dna") {
    const url = `https://files.rcsb.org/download/${spec.pdbId}.pdb`;
    const text = await fetchTextWithRetry(url);
    return { url, structure: parseDna6bpFromPdb(text) };
  }
  if (spec.sourceType === "cod-cif-nacl") {
    const url = `https://www.crystallography.net/cod/${spec.codId}.cif`;
    const text = await fetchTextWithRetry(url, true);
    return { url, structure: parseNaclFromCif(text) };
  }
  throw new Error(`Unsupported sourceType: ${spec.sourceType}`);
}

function formatAtomsModule(atomsById) {
  const lines = [
    'import type { Atom } from "@/types/molecule";',
    "",
    "/**",
    " * Normalized atom positions and CPK radii/colors matching the exported GLB models",
    " * in public/models/. Generated by scripts/build-molecules.mjs.",
    " */",
    "export const MOLECULE_ATOMS: Record<string, Atom[]> = {",
  ];

  for (const [id, atoms] of Object.entries(atomsById)) {
    lines.push(`  ${id}: [`);
    for (const a of atoms) {
      const pos = a.position.map((n) => Number(n.toFixed(4))).join(", ");
      const rad = Number(a.radius.toFixed(4));
      lines.push(
        `    { element: "${a.element}", label: "${a.label}", position: [${pos}], color: "${a.color}", radius: ${rad} },`,
      );
    }
    lines.push("  ],");
  }

  lines.push("};", "");
  return lines.join("\n");
}

async function main() {
  const args = process.argv.slice(2);
  const onlyArg = args.find((a) => a.startsWith("--only="));
  const scaleArg = args.find((a) => a.startsWith("--scale="));
  const writeAtomsFlag = args.includes("--write-atoms");
  const onlyIds = onlyArg
    ? new Set(onlyArg.slice("--only=".length).split(","))
    : null;
  const targetMaxExtent = scaleArg
    ? Number.parseFloat(scaleArg.slice("--scale=".length))
    : Number.parseFloat(
        process.env.MOLECULE_SCALE ?? `${DEFAULT_TARGET_MAX_EXTENT}`,
      );

  if (!Number.isFinite(targetMaxExtent) || targetMaxExtent <= 0) {
    throw new Error(`Invalid targetMaxExtent: ${targetMaxExtent}`);
  }

  fs.mkdirSync(MODELS_DIR, { recursive: true });
  fs.mkdirSync(THUMBNAILS_DIR, { recursive: true });

  const cpkColors = loadCpkColorsFromElementsFile();
  const exporter = new GLTFExporter();
  const targets = onlyIds
    ? MOLECULE_SPECS.filter((s) => onlyIds.has(s.id))
    : MOLECULE_SPECS;

  if (targets.length === 0) {
    throw new Error("No matching molecule specs selected");
  }

  const atomsById = {};

  for (const spec of targets) {
    const { url, structure } = await fetchStructure(spec);
    const built = buildMoleculeScene(
      spec,
      structure,
      cpkColors,
      targetMaxExtent,
    );
    const glbArrayBuffer = await exporter.parseAsync(built.scene, {
      binary: true,
    });
    const glbPath = path.join(MODELS_DIR, `${spec.id}.glb`);
    const thumbPath = path.join(THUMBNAILS_DIR, `${spec.id}.png`);

    fs.writeFileSync(glbPath, Buffer.from(glbArrayBuffer));
    renderThumbnailPng(built.spheres, built.cylinders, thumbPath);

    atomsById[spec.id] = built.spheres.map((s) => ({
      element: s.element,
      label: s.name,
      position: [s.center.x, s.center.y, s.center.z],
      color: s.color,
      radius: s.radius,
    }));

    console.log(
      `[build] ${spec.id}: ${structure.atoms.length} atoms, ${structure.bonds.length} bonds, scaleFactor=${built.scaleFactor.toFixed(4)}, glb=${glbArrayBuffer.byteLength} B, source=${url}`,
    );
  }

  if (writeAtomsFlag) {
    fs.writeFileSync(ATOMS_DATA_FILE, formatAtomsModule(atomsById));
    console.log(`[build] Wrote ${ATOMS_DATA_FILE}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
