// ============================================================
// UNIT RENDERER — Detailed procedural 3D character models
// Each unit type gets a unique body: head, torso, limbs, weapon
// ============================================================

import * as THREE from 'three';

// Shared materials cache
const _matCache = {};
function mat(color, opts = {}) {
  const key = `${color}_${opts.metalness || 0}_${opts.roughness || 0.5}`;
  if (!_matCache[key]) {
    _matCache[key] = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.5,
      metalness: opts.metalness ?? 0.1,
      ...opts,
    });
  }
  return _matCache[key].clone(); // clone so emissive per-instance works
}

// Helper: add mesh to parent with shadow
function addMesh(parent, geo, material, pos, rot, scale) {
  const m = new THREE.Mesh(geo, material);
  if (pos) m.position.set(pos.x || 0, pos.y || 0, pos.z || 0);
  if (rot) m.rotation.set(rot.x || 0, rot.y || 0, rot.z || 0);
  if (scale) {
    if (typeof scale === 'number') m.scale.set(scale, scale, scale);
    else m.scale.set(scale.x || 1, scale.y || 1, scale.z || 1);
  }
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// ============================================================
// CHARACTER BUILDERS — one per unit type
// ============================================================

function buildKnight(team) {
  const g = new THREE.Group();
  const skinColor = 0xffdbac;
  const armorColor = team === 'player' ? 0x2980b9 : 0xc0392b;

  // Legs
  addMesh(g, new THREE.BoxGeometry(0.15, 0.3, 0.15), mat(0x444444, { metalness: 0.3 }), { x: -0.1, y: 0.15 });
  addMesh(g, new THREE.BoxGeometry(0.15, 0.3, 0.15), mat(0x444444, { metalness: 0.3 }), { x: 0.1, y: 0.15 });

  // Torso (armor)
  addMesh(g, new THREE.BoxGeometry(0.35, 0.35, 0.22), mat(armorColor, { metalness: 0.4, roughness: 0.3 }), { y: 0.48 });

  // Belt
  addMesh(g, new THREE.BoxGeometry(0.37, 0.06, 0.24), mat(0x8B4513), { y: 0.33 });

  // Arms
  addMesh(g, new THREE.BoxGeometry(0.12, 0.3, 0.12), mat(armorColor, { metalness: 0.4 }), { x: -0.25, y: 0.45 });
  addMesh(g, new THREE.BoxGeometry(0.12, 0.3, 0.12), mat(armorColor, { metalness: 0.4 }), { x: 0.25, y: 0.45 });

  // Hands
  addMesh(g, new THREE.SphereGeometry(0.06, 6, 6), mat(skinColor), { x: -0.25, y: 0.28 });
  addMesh(g, new THREE.SphereGeometry(0.06, 6, 6), mat(skinColor), { x: 0.25, y: 0.28 });

  // Head
  addMesh(g, new THREE.SphereGeometry(0.16, 8, 8), mat(skinColor), { y: 0.78 });

  // Helmet
  addMesh(g, new THREE.SphereGeometry(0.17, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), mat(0x888888, { metalness: 0.6 }), { y: 0.82 });

  // Eyes
  addMesh(g, new THREE.SphereGeometry(0.03, 4, 4), mat(0x000000), { x: -0.06, y: 0.78, z: 0.14 });
  addMesh(g, new THREE.SphereGeometry(0.03, 4, 4), mat(0x000000), { x: 0.06, y: 0.78, z: 0.14 });

  // Sword (right hand)
  addMesh(g, new THREE.BoxGeometry(0.04, 0.5, 0.04), mat(0xcccccc, { metalness: 0.8, roughness: 0.1 }), { x: 0.25, y: 0.55 });
  // Sword guard
  addMesh(g, new THREE.BoxGeometry(0.15, 0.03, 0.06), mat(0xffd700), { x: 0.25, y: 0.32 });

  // Shield (left arm)
  addMesh(g, new THREE.BoxGeometry(0.22, 0.28, 0.04), mat(armorColor, { metalness: 0.3 }), { x: -0.32, y: 0.45, z: 0.08 });

  return g;
}

function buildArcher(team) {
  const g = new THREE.Group();
  const skinColor = 0xffdbac;
  const clothColor = team === 'player' ? 0x27ae60 : 0x922b21;

  // Legs
  addMesh(g, new THREE.BoxGeometry(0.12, 0.28, 0.12), mat(0x5a3825), { x: -0.08, y: 0.14 });
  addMesh(g, new THREE.BoxGeometry(0.12, 0.28, 0.12), mat(0x5a3825), { x: 0.08, y: 0.14 });

  // Torso (tunic)
  addMesh(g, new THREE.BoxGeometry(0.28, 0.3, 0.18), mat(clothColor), { y: 0.43 });

  // Arms
  addMesh(g, new THREE.BoxGeometry(0.1, 0.25, 0.1), mat(clothColor), { x: -0.2, y: 0.42 });
  addMesh(g, new THREE.BoxGeometry(0.1, 0.25, 0.1), mat(clothColor), { x: 0.2, y: 0.42 });

  // Hands
  addMesh(g, new THREE.SphereGeometry(0.05, 6, 6), mat(skinColor), { x: -0.2, y: 0.28 });
  addMesh(g, new THREE.SphereGeometry(0.05, 6, 6), mat(skinColor), { x: 0.2, y: 0.28 });

  // Head
  addMesh(g, new THREE.SphereGeometry(0.14, 8, 8), mat(skinColor), { y: 0.7 });

  // Hair (long, flowing back)
  addMesh(g, new THREE.BoxGeometry(0.28, 0.12, 0.22), mat(0xff6b35), { y: 0.78 });
  addMesh(g, new THREE.BoxGeometry(0.18, 0.2, 0.08), mat(0xff6b35), { y: 0.65, z: -0.12 });

  // Eyes
  addMesh(g, new THREE.SphereGeometry(0.025, 4, 4), mat(0x000000), { x: -0.05, y: 0.71, z: 0.12 });
  addMesh(g, new THREE.SphereGeometry(0.025, 4, 4), mat(0x000000), { x: 0.05, y: 0.71, z: 0.12 });

  // Bow (left hand)
  const bowCurve = new THREE.TorusGeometry(0.2, 0.015, 6, 12, Math.PI);
  const bow = addMesh(g, bowCurve, mat(0x8B4513), { x: -0.28, y: 0.45, z: 0.05 });
  bow.rotation.z = Math.PI / 2;

  // Bowstring
  addMesh(g, new THREE.CylinderGeometry(0.005, 0.005, 0.4, 4), mat(0xdddddd), { x: -0.28, y: 0.45, z: 0.05 });

  // Quiver on back
  addMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 0.3, 6), mat(0x8B4513), { x: 0.05, y: 0.5, z: -0.15 }, { x: 0.2 });

  // Arrow tips poking out
  for (let i = -1; i <= 1; i++) {
    addMesh(g, new THREE.ConeGeometry(0.015, 0.06, 4), mat(0xaaaaaa, { metalness: 0.6 }),
      { x: 0.05 + i * 0.03, y: 0.7, z: -0.15 });
  }

  return g;
}

function buildGiant(team) {
  const g = new THREE.Group();
  const skinColor = 0xd4a574;
  const clothColor = team === 'player' ? 0x6c5b3a : 0x7a3030;

  // Big legs
  addMesh(g, new THREE.BoxGeometry(0.25, 0.45, 0.25), mat(0x5a3825), { x: -0.18, y: 0.22 });
  addMesh(g, new THREE.BoxGeometry(0.25, 0.45, 0.25), mat(0x5a3825), { x: 0.18, y: 0.22 });

  // Big torso
  addMesh(g, new THREE.BoxGeometry(0.55, 0.5, 0.35), mat(clothColor), { y: 0.7 });

  // Belly
  addMesh(g, new THREE.SphereGeometry(0.22, 8, 8), mat(skinColor), { y: 0.6, z: 0.1 });

  // Massive arms
  addMesh(g, new THREE.BoxGeometry(0.2, 0.45, 0.2), mat(skinColor), { x: -0.38, y: 0.6 });
  addMesh(g, new THREE.BoxGeometry(0.2, 0.45, 0.2), mat(skinColor), { x: 0.38, y: 0.6 });

  // Big fists
  addMesh(g, new THREE.SphereGeometry(0.12, 6, 6), mat(skinColor), { x: -0.38, y: 0.35 });
  addMesh(g, new THREE.SphereGeometry(0.12, 6, 6), mat(skinColor), { x: 0.38, y: 0.35 });

  // Head (smaller relative to body)
  addMesh(g, new THREE.SphereGeometry(0.2, 8, 8), mat(skinColor), { y: 1.1 });

  // Jaw
  addMesh(g, new THREE.BoxGeometry(0.22, 0.08, 0.15), mat(skinColor), { y: 1.0, z: 0.06 });

  // Eyes (tiny)
  addMesh(g, new THREE.SphereGeometry(0.03, 4, 4), mat(0x000000), { x: -0.07, y: 1.12, z: 0.17 });
  addMesh(g, new THREE.SphereGeometry(0.03, 4, 4), mat(0x000000), { x: 0.07, y: 1.12, z: 0.17 });

  // Eyebrows (angry)
  addMesh(g, new THREE.BoxGeometry(0.08, 0.02, 0.04), mat(0x5a3825), { x: -0.07, y: 1.17, z: 0.17 }, { z: 0.15 });
  addMesh(g, new THREE.BoxGeometry(0.08, 0.02, 0.04), mat(0x5a3825), { x: 0.07, y: 1.17, z: 0.17 }, { z: -0.15 });

  // Rope strap across chest
  addMesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4), mat(0x8B7355), { x: -0.1, y: 0.75, z: 0.1 }, { z: 0.5 });

  return g;
}

function buildWizard(team) {
  const g = new THREE.Group();
  const skinColor = 0xffdbac;
  const robeColor = team === 'player' ? 0x6c3483 : 0x943126;

  // Robe skirt (cone)
  addMesh(g, new THREE.ConeGeometry(0.22, 0.4, 8), mat(robeColor), { y: 0.2 }, { x: Math.PI });

  // Torso
  addMesh(g, new THREE.BoxGeometry(0.26, 0.28, 0.18), mat(robeColor), { y: 0.48 });

  // Arms in sleeves
  addMesh(g, new THREE.ConeGeometry(0.06, 0.22, 6), mat(robeColor), { x: -0.2, y: 0.38 }, { z: -0.3 });
  addMesh(g, new THREE.ConeGeometry(0.06, 0.22, 6), mat(robeColor), { x: 0.2, y: 0.38 }, { z: 0.3 });

  // Hands
  addMesh(g, new THREE.SphereGeometry(0.05, 6, 6), mat(skinColor), { x: -0.2, y: 0.28 });
  addMesh(g, new THREE.SphereGeometry(0.05, 6, 6), mat(skinColor), { x: 0.2, y: 0.28 });

  // Head
  addMesh(g, new THREE.SphereGeometry(0.14, 8, 8), mat(skinColor), { y: 0.72 });

  // Beard
  addMesh(g, new THREE.ConeGeometry(0.08, 0.2, 6), mat(0xffffff), { y: 0.58, z: 0.1 }, { x: Math.PI });

  // Eyes
  addMesh(g, new THREE.SphereGeometry(0.025, 4, 4), mat(0x000000), { x: -0.05, y: 0.73, z: 0.12 });
  addMesh(g, new THREE.SphereGeometry(0.025, 4, 4), mat(0x000000), { x: 0.05, y: 0.73, z: 0.12 });

  // Wizard hat (cone)
  addMesh(g, new THREE.ConeGeometry(0.16, 0.35, 8), mat(robeColor), { y: 1.02 });
  // Hat brim
  addMesh(g, new THREE.CylinderGeometry(0.2, 0.2, 0.03, 12), mat(robeColor), { y: 0.85 });

  // Magic staff (right hand)
  addMesh(g, new THREE.CylinderGeometry(0.02, 0.025, 0.8, 6), mat(0x5a3825), { x: 0.2, y: 0.5 });
  // Glowing orb on top of staff
  const orbMat = mat(0xff6600, { emissive: 0xff6600, emissiveIntensity: 0.8 });
  addMesh(g, new THREE.SphereGeometry(0.07, 8, 8), orbMat, { x: 0.2, y: 0.92 });
  // Orb glow
  addMesh(g, new THREE.SphereGeometry(0.1, 8, 8), mat(0xff6600, { transparent: true, opacity: 0.3 }), { x: 0.2, y: 0.92 });

  return g;
}

function buildMiniPekka(team) {
  const g = new THREE.Group();
  const armorColor = team === 'player' ? 0x2c3e50 : 0x641e16;
  const accentColor = 0x5dade2;

  // Legs (armored)
  addMesh(g, new THREE.BoxGeometry(0.16, 0.35, 0.16), mat(armorColor, { metalness: 0.6, roughness: 0.2 }), { x: -0.1, y: 0.18 });
  addMesh(g, new THREE.BoxGeometry(0.16, 0.35, 0.16), mat(armorColor, { metalness: 0.6, roughness: 0.2 }), { x: 0.1, y: 0.18 });

  // Torso (heavy armor)
  addMesh(g, new THREE.BoxGeometry(0.38, 0.35, 0.24), mat(armorColor, { metalness: 0.6, roughness: 0.2 }), { y: 0.53 });

  // Armor accent stripe
  addMesh(g, new THREE.BoxGeometry(0.06, 0.32, 0.25), mat(accentColor, { emissive: accentColor, emissiveIntensity: 0.3 }), { y: 0.53 });

  // Arms (armored)
  addMesh(g, new THREE.BoxGeometry(0.14, 0.32, 0.14), mat(armorColor, { metalness: 0.6 }), { x: -0.28, y: 0.48 });
  addMesh(g, new THREE.BoxGeometry(0.14, 0.32, 0.14), mat(armorColor, { metalness: 0.6 }), { x: 0.28, y: 0.48 });

  // Head (helmet — no visible face, just visor slit)
  addMesh(g, new THREE.BoxGeometry(0.3, 0.3, 0.25), mat(armorColor, { metalness: 0.6, roughness: 0.2 }), { y: 0.86 });

  // Visor slit (glowing)
  addMesh(g, new THREE.BoxGeometry(0.22, 0.04, 0.01), mat(accentColor, { emissive: accentColor, emissiveIntensity: 1 }), { y: 0.86, z: 0.13 });

  // Horn on helmet
  addMesh(g, new THREE.ConeGeometry(0.04, 0.2, 4), mat(armorColor, { metalness: 0.7 }), { y: 1.1 });

  // BIG sword (right side)
  addMesh(g, new THREE.BoxGeometry(0.06, 0.7, 0.04), mat(0xdddddd, { metalness: 0.9, roughness: 0.05 }), { x: 0.35, y: 0.6 });
  // Sword edge glow
  addMesh(g, new THREE.BoxGeometry(0.02, 0.65, 0.01), mat(accentColor, { emissive: accentColor, emissiveIntensity: 0.5 }), { x: 0.35, y: 0.6, z: 0.025 });
  // Handle
  addMesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.15, 6), mat(0x5a3825), { x: 0.35, y: 0.22 });
  // Guard
  addMesh(g, new THREE.BoxGeometry(0.2, 0.04, 0.08), mat(0xffd700, { metalness: 0.5 }), { x: 0.35, y: 0.28 });

  return g;
}

function buildSkeleton(team) {
  const g = new THREE.Group();
  const boneColor = 0xe8dcc8;

  // Thin legs (bones)
  addMesh(g, new THREE.CylinderGeometry(0.025, 0.03, 0.22, 4), mat(boneColor), { x: -0.05, y: 0.11 });
  addMesh(g, new THREE.CylinderGeometry(0.025, 0.03, 0.22, 4), mat(boneColor), { x: 0.05, y: 0.11 });

  // Ribcage
  for (let i = 0; i < 3; i++) {
    addMesh(g, new THREE.TorusGeometry(0.08, 0.012, 4, 8, Math.PI),
      mat(boneColor), { y: 0.3 + i * 0.05, z: 0.01 });
  }
  // Spine
  addMesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.2, 4), mat(boneColor), { y: 0.33, z: -0.02 });

  // Arms (thin bones)
  addMesh(g, new THREE.CylinderGeometry(0.015, 0.02, 0.2, 4), mat(boneColor), { x: -0.12, y: 0.32 }, { z: 0.2 });
  addMesh(g, new THREE.CylinderGeometry(0.015, 0.02, 0.2, 4), mat(boneColor), { x: 0.12, y: 0.32 }, { z: -0.2 });

  // Skull
  addMesh(g, new THREE.SphereGeometry(0.1, 8, 8), mat(boneColor), { y: 0.52 });
  // Jaw
  addMesh(g, new THREE.BoxGeometry(0.1, 0.04, 0.08), mat(boneColor), { y: 0.43, z: 0.04 });

  // Eye sockets (dark)
  addMesh(g, new THREE.SphereGeometry(0.03, 4, 4), mat(0x222222), { x: -0.04, y: 0.53, z: 0.08 });
  addMesh(g, new THREE.SphereGeometry(0.03, 4, 4), mat(0x222222), { x: 0.04, y: 0.53, z: 0.08 });

  // Eye glow
  const eyeGlow = team === 'player' ? 0x44aaff : 0xff4444;
  addMesh(g, new THREE.SphereGeometry(0.015, 4, 4), mat(eyeGlow, { emissive: eyeGlow, emissiveIntensity: 1 }), { x: -0.04, y: 0.53, z: 0.09 });
  addMesh(g, new THREE.SphereGeometry(0.015, 4, 4), mat(eyeGlow, { emissive: eyeGlow, emissiveIntensity: 1 }), { x: 0.04, y: 0.53, z: 0.09 });

  // Small sword
  addMesh(g, new THREE.BoxGeometry(0.025, 0.25, 0.02), mat(0xaaaaaa, { metalness: 0.7 }), { x: 0.15, y: 0.35 });

  return g;
}

function buildMusketeer(team) {
  const g = new THREE.Group();
  const skinColor = 0xffdbac;
  const clothColor = team === 'player' ? 0x1a5276 : 0x78281f;

  // Legs (with boots)
  addMesh(g, new THREE.BoxGeometry(0.12, 0.3, 0.12), mat(0x5a3825), { x: -0.08, y: 0.15 });
  addMesh(g, new THREE.BoxGeometry(0.12, 0.3, 0.12), mat(0x5a3825), { x: 0.08, y: 0.15 });

  // Skirt/tunic bottom
  addMesh(g, new THREE.BoxGeometry(0.3, 0.12, 0.2), mat(clothColor), { y: 0.32 });

  // Torso
  addMesh(g, new THREE.BoxGeometry(0.28, 0.28, 0.18), mat(clothColor), { y: 0.48 });

  // Cross-belt
  addMesh(g, new THREE.BoxGeometry(0.04, 0.35, 0.02), mat(0x8B4513), { x: -0.06, y: 0.5, z: 0.1 }, { z: 0.3 });
  addMesh(g, new THREE.BoxGeometry(0.04, 0.35, 0.02), mat(0x8B4513), { x: 0.06, y: 0.5, z: 0.1 }, { z: -0.3 });

  // Arms
  addMesh(g, new THREE.BoxGeometry(0.1, 0.24, 0.1), mat(clothColor), { x: -0.2, y: 0.44 });
  addMesh(g, new THREE.BoxGeometry(0.1, 0.24, 0.1), mat(clothColor), { x: 0.2, y: 0.44 });

  // Hands
  addMesh(g, new THREE.SphereGeometry(0.045, 6, 6), mat(skinColor), { x: -0.2, y: 0.3 });
  addMesh(g, new THREE.SphereGeometry(0.045, 6, 6), mat(skinColor), { x: 0.2, y: 0.3 });

  // Head
  addMesh(g, new THREE.SphereGeometry(0.13, 8, 8), mat(skinColor), { y: 0.72 });

  // Hat (wide-brimmed with feather)
  addMesh(g, new THREE.CylinderGeometry(0.18, 0.2, 0.04, 12), mat(clothColor), { y: 0.84 });
  addMesh(g, new THREE.CylinderGeometry(0.1, 0.1, 0.12, 8), mat(clothColor), { y: 0.92 });
  // Feather
  addMesh(g, new THREE.BoxGeometry(0.02, 0.15, 0.08), mat(0xff4444), { x: 0.12, y: 0.98 }, { z: 0.2 });

  // Eyes
  addMesh(g, new THREE.SphereGeometry(0.02, 4, 4), mat(0x000000), { x: -0.05, y: 0.73, z: 0.11 });
  addMesh(g, new THREE.SphereGeometry(0.02, 4, 4), mat(0x000000), { x: 0.05, y: 0.73, z: 0.11 });

  // Musket (held diagonally in front)
  addMesh(g, new THREE.CylinderGeometry(0.02, 0.02, 0.7, 6), mat(0x444444, { metalness: 0.7 }), { x: 0.12, y: 0.5, z: 0.15 }, { x: -0.3 });
  // Musket stock
  addMesh(g, new THREE.BoxGeometry(0.06, 0.2, 0.06), mat(0x5a3825), { x: 0.12, y: 0.2, z: 0.1 });

  return g;
}

function buildValkyrie(team) {
  const g = new THREE.Group();
  const skinColor = 0xffdbac;
  const armorColor = team === 'player' ? 0xd4a017 : 0x943126;

  // Legs
  addMesh(g, new THREE.BoxGeometry(0.14, 0.3, 0.14), mat(0x5a3825), { x: -0.09, y: 0.15 });
  addMesh(g, new THREE.BoxGeometry(0.14, 0.3, 0.14), mat(0x5a3825), { x: 0.09, y: 0.15 });

  // Armored skirt
  addMesh(g, new THREE.ConeGeometry(0.22, 0.25, 8), mat(armorColor, { metalness: 0.3 }), { y: 0.3 }, { x: Math.PI });

  // Torso (breastplate)
  addMesh(g, new THREE.BoxGeometry(0.32, 0.3, 0.2), mat(armorColor, { metalness: 0.4, roughness: 0.3 }), { y: 0.52 });

  // Arms
  addMesh(g, new THREE.BoxGeometry(0.12, 0.28, 0.12), mat(armorColor, { metalness: 0.3 }), { x: -0.24, y: 0.48 });
  addMesh(g, new THREE.BoxGeometry(0.12, 0.28, 0.12), mat(armorColor, { metalness: 0.3 }), { x: 0.24, y: 0.48 });

  // Hands
  addMesh(g, new THREE.SphereGeometry(0.06, 6, 6), mat(skinColor), { x: -0.24, y: 0.3 });
  addMesh(g, new THREE.SphereGeometry(0.06, 6, 6), mat(skinColor), { x: 0.24, y: 0.3 });

  // Head
  addMesh(g, new THREE.SphereGeometry(0.14, 8, 8), mat(skinColor), { y: 0.78 });

  // Vikings braids (orange)
  addMesh(g, new THREE.CylinderGeometry(0.03, 0.02, 0.25, 4), mat(0xff6b35), { x: -0.14, y: 0.65 });
  addMesh(g, new THREE.CylinderGeometry(0.03, 0.02, 0.25, 4), mat(0xff6b35), { x: 0.14, y: 0.65 });
  // Top hair
  addMesh(g, new THREE.SphereGeometry(0.15, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(0xff6b35), { y: 0.84 });

  // Viking helm
  addMesh(g, new THREE.SphereGeometry(0.15, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.45), mat(0x888888, { metalness: 0.5 }), { y: 0.85 });
  // Horns
  addMesh(g, new THREE.ConeGeometry(0.03, 0.15, 4), mat(0xddd5c0), { x: -0.15, y: 0.92 }, { z: -0.4 });
  addMesh(g, new THREE.ConeGeometry(0.03, 0.15, 4), mat(0xddd5c0), { x: 0.15, y: 0.92 }, { z: 0.4 });

  // Eyes
  addMesh(g, new THREE.SphereGeometry(0.025, 4, 4), mat(0x000000), { x: -0.05, y: 0.79, z: 0.12 });
  addMesh(g, new THREE.SphereGeometry(0.025, 4, 4), mat(0x000000), { x: 0.05, y: 0.79, z: 0.12 });

  // WAR AXE (double-headed)
  addMesh(g, new THREE.CylinderGeometry(0.025, 0.025, 0.6, 6), mat(0x5a3825), { x: 0.32, y: 0.55 });
  // Axe heads
  addMesh(g, new THREE.BoxGeometry(0.2, 0.12, 0.03), mat(0xaaaaaa, { metalness: 0.7 }), { x: 0.32, y: 0.82, z: 0.04 });
  addMesh(g, new THREE.BoxGeometry(0.2, 0.12, 0.03), mat(0xaaaaaa, { metalness: 0.7 }), { x: 0.32, y: 0.82, z: -0.04 });

  return g;
}

// Builder map
const BUILDERS = {
  knight: buildKnight,
  archer: buildArcher,
  giant: buildGiant,
  wizard: buildWizard,
  minipekka: buildMiniPekka,
  skeleton: buildSkeleton,
  musketeer: buildMusketeer,
  valkyrie: buildValkyrie,
};

// ============================================================
// UNIT RENDERER CLASS
// ============================================================

export class UnitRenderer {
  constructor(scene3d) {
    this.scene3d = scene3d;
    this.meshMap = new Map();
  }

  add(unit) {
    const wrapper = new THREE.Group();

    // Build character model
    const builderFn = BUILDERS[unit.name.toLowerCase().replace(/[\s.]/g, '')] || BUILDERS.knight;
    const charGroup = builderFn(unit.team);
    wrapper.add(charGroup);

    // Team ring on ground
    const teamColor = unit.team === 'player' ? 0x2196f3 : 0xf44336;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(unit.radius + 0.1, 0.04, 8, 24),
      new THREE.MeshStandardMaterial({ color: teamColor, emissive: teamColor, emissiveIntensity: 0.5 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    wrapper.add(ring);

    // HP bar (billboard)
    const hpW = unit.radius * 3.5;
    const hpH = 0.08;
    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(hpW, hpH),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
    );
    hpBg.position.y = unit.height + 0.35;
    wrapper.add(hpBg);

    const hpFill = new THREE.Mesh(
      new THREE.PlaneGeometry(hpW, hpH),
      new THREE.MeshBasicMaterial({ color: 0x2ecc71, side: THREE.DoubleSide })
    );
    hpFill.position.y = unit.height + 0.35;
    wrapper.add(hpFill);

    wrapper.position.set(unit.x, 0, unit.z);
    this.scene3d.add(wrapper);

    // Collect all body meshes for flash effect
    const bodyMeshes = [];
    charGroup.traverse(c => { if (c.isMesh) bodyMeshes.push(c); });

    this.meshMap.set(unit, { wrapper, charGroup, bodyMeshes, hpBg, hpFill, hpW });
  }

  update(unit, camera) {
    const data = this.meshMap.get(unit);
    if (!data) return;
    const { wrapper, charGroup, bodyMeshes, hpBg, hpFill, hpW } = data;

    // Sync position
    wrapper.position.x = unit.x;
    wrapper.position.z = unit.z;

    // Face toward target
    if (unit.target && unit.target.active) {
      const dx = unit.target.x - unit.x;
      const dz = unit.target.z - unit.z;
      charGroup.rotation.y = Math.atan2(dx, dz);
    } else {
      // Face forward (toward enemy base)
      charGroup.rotation.y = unit.team === 'player' ? Math.PI : 0;
    }

    // Bobbing animation while moving
    if (unit.state === 0) { // MOVING
      charGroup.position.y = Math.abs(Math.sin(Date.now() * 0.008)) * 0.06;
    } else {
      charGroup.position.y = 0;
    }

    // Attack animation — quick lean forward
    if (unit.state === 1 && unit.attackCooldown > unit.attackSpeed * 0.8) {
      charGroup.rotation.x = -0.2;
    } else {
      charGroup.rotation.x = 0;
    }

    // Flash on attack/damage
    if (unit.flashTimer > 0) {
      for (const m of bodyMeshes) {
        m.material.emissive.setHex(0xffffff);
        m.material.emissiveIntensity = 0.6;
      }
    } else {
      for (const m of bodyMeshes) {
        m.material.emissive.setHex(0x000000);
        m.material.emissiveIntensity = 0;
      }
    }

    // HP bar
    const ratio = Math.max(0, unit.hp / unit.maxHp);
    hpFill.scale.x = ratio || 0.001;
    if (ratio > 0.5) hpFill.material.color.setHex(0x2ecc71);
    else if (ratio > 0.25) hpFill.material.color.setHex(0xf39c12);
    else hpFill.material.color.setHex(0xe74c3c);

    if (camera) {
      hpBg.lookAt(camera.position);
      hpFill.lookAt(camera.position);
    }
  }

  remove(unit) {
    const data = this.meshMap.get(unit);
    if (!data) return;
    this.scene3d.remove(data.wrapper);
    data.wrapper.traverse(c => {
      if (c.geometry) c.geometry.dispose();
      if (c.material) c.material.dispose();
    });
    this.meshMap.delete(unit);
  }

  removeAll() {
    for (const [u] of this.meshMap) this.remove(u);
  }
}
