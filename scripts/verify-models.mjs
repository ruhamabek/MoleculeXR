import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const MODELS_DIR = path.join(ROOT_DIR, "public", "models");
const THUMBNAILS_DIR = path.join(ROOT_DIR, "public", "thumbnails");
const ELEMENTS_FILE = path.join(ROOT_DIR, "data", "elements.ts");

const MAX_BYTES = 2 * 1024 * 1024;
const ATOM_SYMBOL_REGEX = /^([A-Z][a-z]?)/;

function loadValidElementSymbols() {
  const src = fs.readFileSync(ELEMENTS_FILE, "utf8");
  const symbols = new Set();
  const entryRegex = /^\s*([A-Z][a-z]?):\s*\{/gm;
  for (const match of src.matchAll(entryRegex)) {
    symbols.add(match[1]);
  }
  return symbols;
}

function inspectGlbHeader(buffer) {
  if (buffer.byteLength < 20) {
    throw new Error("GLB too small");
  }
  const magic = buffer.toString("ascii", 0, 4);
  const version = buffer.readUInt32LE(4);
  if (magic !== "glTF" || version !== 2) {
    throw new Error(`Invalid GLB header: magic=${magic}, version=${version}`);
  }
  const jsonLength = buffer.readUInt32LE(12);
  const jsonType = buffer.readUInt32LE(16);
  if (jsonType !== 0x4e4f534a) {
    throw new Error("First GLB chunk is not JSON");
  }
  const jsonText = buffer.toString("utf8", 20, 20 + jsonLength).trim();
  const json = JSON.parse(jsonText);
  const extensionsUsed = json.extensionsUsed ?? [];
  const extensionsRequired = json.extensionsRequired ?? [];
  if (
    extensionsUsed.includes("KHR_draco_mesh_compression") ||
    extensionsRequired.includes("KHR_draco_mesh_compression")
  ) {
    throw new Error(
      "Draco compression is disallowed until confirmed with viewer",
    );
  }
  return json;
}

async function verifyModel(id, validSymbols, loader) {
  const glbPath = path.join(MODELS_DIR, `${id}.glb`);
  const thumbPath = path.join(THUMBNAILS_DIR, `${id}.png`);

  if (!fs.existsSync(glbPath)) {
    throw new Error(`Missing GLB: ${glbPath}`);
  }
  if (!fs.existsSync(thumbPath)) {
    throw new Error(`Missing thumbnail: ${thumbPath}`);
  }

  const stat = fs.statSync(glbPath);
  if (stat.size <= 0 || stat.size >= MAX_BYTES) {
    throw new Error(`${id}.glb size out of range: ${stat.size} bytes`);
  }

  const thumbBuf = fs.readFileSync(thumbPath);
  const pngSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!thumbBuf.subarray(0, 8).equals(pngSig)) {
    throw new Error(`${id}.png is not a valid PNG`);
  }

  const glbBuf = fs.readFileSync(glbPath);
  inspectGlbHeader(glbBuf);

  const arrayBuffer = glbBuf.buffer.slice(
    glbBuf.byteOffset,
    glbBuf.byteOffset + glbBuf.byteLength,
  );

  const gltf = await new Promise((resolve, reject) => {
    loader.parse(arrayBuffer, "", resolve, reject);
  });

  const atomMeshes = [];
  const bondMeshes = [];
  const unknownMeshes = [];

  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const match = obj.name.match(ATOM_SYMBOL_REGEX);
    if (match) {
      const symbol = match[1];
      if (validSymbols.has(symbol)) {
        atomMeshes.push({ name: obj.name, symbol });
      } else {
        unknownMeshes.push(obj.name);
      }
    } else if (obj.name.startsWith("bond_")) {
      bondMeshes.push(obj.name);
    } else {
      unknownMeshes.push(obj.name);
    }
  });

  if (atomMeshes.length === 0) {
    throw new Error(`${id}.glb has 0 valid atom meshes`);
  }
  if (unknownMeshes.length > 0) {
    throw new Error(
      `${id}.glb has unrecognized mesh names: ${unknownMeshes.join(", ")}`,
    );
  }

  const box = new THREE.Box3().setFromObject(gltf.scene);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxExtent = Math.max(size.x, size.y, size.z);

  console.log(
    `[verify] ${id}.glb OK: ${(stat.size / 1024).toFixed(1)} KB, atoms=${atomMeshes.length} (${[...new Set(atomMeshes.map((a) => a.symbol))].join(",")}), bonds=${bondMeshes.length}, center=(${center.x.toFixed(3)},${center.y.toFixed(3)},${center.z.toFixed(3)}), maxExtent=${maxExtent.toFixed(3)}`,
  );
}

async function main() {
  const args = process.argv.slice(2);
  const onlyArg = args.find((a) => a.startsWith("--only="));
  const ids = onlyArg
    ? onlyArg.slice("--only=".length).split(",")
    : [
        "water",
        "caffeine",
        "aspirin",
        "glucose",
        "dna",
        "ethanol",
        "co2",
        "nacl",
        "benzene",
        "atp",
      ];

  const validSymbols = loadValidElementSymbols();
  const loader = new GLTFLoader();

  for (const id of ids) {
    await verifyModel(id, validSymbols, loader);
  }
}

main().catch((err) => {
  console.error("[verify] FAILED:", err);
  process.exit(1);
});
