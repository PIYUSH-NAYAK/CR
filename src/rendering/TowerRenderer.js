// ============================================================
// TOWER RENDERER — Detailed procedural castle / tower models
// King tower: multi-tier castle with battlements, crown, flag
// Princess tower: cylindrical turret with crenellations, archery slit
// ============================================================

import * as THREE from 'three';

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.6,
    metalness: opts.metalness ?? 0.1,
    ...opts,
  });
}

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
// BUILD KING TOWER — big multi-tier castle
// ============================================================
function buildKingTower(team) {
  const g = new THREE.Group();
  const stoneColor = team === 'player' ? 0x5b7db1 : 0xa04040;
  const stoneDark = team === 'player' ? 0x3d5a80 : 0x7a2020;
  const accent = team === 'player' ? 0x2196f3 : 0xf44336;
  const roofColor = team === 'player' ? 0x1565c0 : 0xb71c1c;

  // Base platform
  addMesh(g, new THREE.BoxGeometry(2.2, 0.3, 2.2), mat(stoneDark, { roughness: 0.8 }), { y: 0.15 });

  // Main body (1st tier)
  addMesh(g, new THREE.BoxGeometry(1.8, 1.8, 1.8), mat(stoneColor, { roughness: 0.7 }), { y: 1.05 });

  // Stone brick lines (decoration)
  for (let y = 0.5; y < 1.8; y += 0.4) {
    addMesh(g, new THREE.BoxGeometry(1.82, 0.04, 1.82), mat(stoneDark), { y: y });
  }

  // Gate / entrance (front)
  addMesh(g, new THREE.BoxGeometry(0.5, 0.7, 0.1), mat(0x4a3728), { y: 0.55, z: 0.91 });
  // Arch over gate
  addMesh(g, new THREE.TorusGeometry(0.25, 0.05, 6, 12, Math.PI), mat(stoneDark), { y: 0.9, z: 0.92 });

  // Windows (4 sides)
  const windowPositions = [
    { x: -0.4, z: 0.91 }, { x: 0.4, z: 0.91 },
    { x: -0.4, z: -0.91 }, { x: 0.4, z: -0.91 },
    { x: 0.91, z: -0.4 }, { x: 0.91, z: 0.4 },
    { x: -0.91, z: -0.4 }, { x: -0.91, z: 0.4 },
  ];
  for (const wp of windowPositions) {
    addMesh(g, new THREE.BoxGeometry(0.15, 0.2, 0.05), mat(0x222222), { x: wp.x, y: 1.4, z: wp.z });
  }

  // 2nd tier (narrower)
  addMesh(g, new THREE.BoxGeometry(1.3, 1.0, 1.3), mat(stoneColor, { roughness: 0.6 }), { y: 2.5 });

  // Battlements on 1st tier top
  const bSize = 0.18;
  for (let i = -3; i <= 3; i++) {
    addMesh(g, new THREE.BoxGeometry(bSize, 0.25, bSize), mat(stoneDark), { x: i * 0.28, y: 2.1, z: 0.85 });
    addMesh(g, new THREE.BoxGeometry(bSize, 0.25, bSize), mat(stoneDark), { x: i * 0.28, y: 2.1, z: -0.85 });
    addMesh(g, new THREE.BoxGeometry(bSize, 0.25, bSize), mat(stoneDark), { x: 0.85, y: 2.1, z: i * 0.28 });
    addMesh(g, new THREE.BoxGeometry(bSize, 0.25, bSize), mat(stoneDark), { x: -0.85, y: 2.1, z: i * 0.28 });
  }

  // 4 corner turrets
  const turretPositions = [
    { x: -0.8, z: -0.8 }, { x: 0.8, z: -0.8 },
    { x: -0.8, z: 0.8 }, { x: 0.8, z: 0.8 },
  ];
  for (const tp of turretPositions) {
    addMesh(g, new THREE.CylinderGeometry(0.22, 0.25, 2.6, 8), mat(stoneDark), { x: tp.x, y: 1.3, z: tp.z });
    // Turret top cone
    addMesh(g, new THREE.ConeGeometry(0.28, 0.5, 8), mat(roofColor), { x: tp.x, y: 2.85, z: tp.z });
  }

  // Pointed roof on 2nd tier
  addMesh(g, new THREE.ConeGeometry(0.9, 1.2, 4), mat(roofColor), { y: 3.6 }, { y: Math.PI / 4 });

  // Crown / gold top
  addMesh(g, new THREE.SphereGeometry(0.15, 8, 8), mat(0xffd700, { metalness: 0.6 }), { y: 4.25 });

  // Flag pole
  addMesh(g, new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), mat(0x888888, { metalness: 0.5 }), { x: 0.5, y: 3.4, z: 0.5 });
  // Flag
  addMesh(g, new THREE.PlaneGeometry(0.4, 0.25), mat(accent, { side: THREE.DoubleSide }), { x: 0.72, y: 3.85, z: 0.5 });

  // Glow ring at base
  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.2, 0.06, 8, 32),
    new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.6, transparent: true, opacity: 0.5 })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.05;
  g.add(glowRing);

  return g;
}

// ============================================================
// BUILD PRINCESS TOWER — cylindrical turret
// ============================================================
function buildPrincessTower(team) {
  const g = new THREE.Group();
  const stoneColor = team === 'player' ? 0x5b7db1 : 0xa04040;
  const stoneDark = team === 'player' ? 0x3d5a80 : 0x7a2020;
  const accent = team === 'player' ? 0x2196f3 : 0xf44336;
  const roofColor = team === 'player' ? 0x1565c0 : 0xb71c1c;

  // Base
  addMesh(g, new THREE.CylinderGeometry(0.9, 1.0, 0.25, 12), mat(stoneDark, { roughness: 0.8 }), { y: 0.12 });

  // Main cylinder body
  addMesh(g, new THREE.CylinderGeometry(0.7, 0.8, 2.0, 12), mat(stoneColor, { roughness: 0.7 }), { y: 1.25 });

  // Stone band rings
  for (let y = 0.6; y < 2.2; y += 0.5) {
    addMesh(g, new THREE.TorusGeometry(0.72 + (2.2 - y) * 0.03, 0.03, 6, 24), mat(stoneDark), { y }, { x: Math.PI / 2 });
  }

  // Windows
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 2) {
    const wx = Math.sin(a) * 0.72;
    const wz = Math.cos(a) * 0.72;
    addMesh(g, new THREE.BoxGeometry(0.12, 0.2, 0.06), mat(0x222222), { x: wx, y: 1.5, z: wz }, { y: a });
  }

  // Archery slits
  for (let a = Math.PI / 4; a < Math.PI * 2; a += Math.PI / 2) {
    const sx = Math.sin(a) * 0.73;
    const sz = Math.cos(a) * 0.73;
    addMesh(g, new THREE.BoxGeometry(0.04, 0.3, 0.04), mat(0x222222), { x: sx, y: 1.0, z: sz }, { y: a });
  }

  // Battlement ring at top
  const battlements = 10;
  for (let i = 0; i < battlements; i++) {
    const a = (i / battlements) * Math.PI * 2;
    const bx = Math.sin(a) * 0.65;
    const bz = Math.cos(a) * 0.65;
    addMesh(g, new THREE.BoxGeometry(0.18, 0.22, 0.15), mat(stoneDark), { x: bx, y: 2.35, z: bz }, { y: a });
  }

  // Conical roof
  addMesh(g, new THREE.ConeGeometry(0.75, 0.9, 12), mat(roofColor), { y: 2.9 });

  // Roof tip ornament
  addMesh(g, new THREE.SphereGeometry(0.08, 8, 8), mat(0xffd700, { metalness: 0.6 }), { y: 3.4 });

  // Flag
  addMesh(g, new THREE.CylinderGeometry(0.015, 0.015, 0.7, 4), mat(0x888888, { metalness: 0.5 }), { x: 0.3, y: 2.9, z: 0.3 });
  addMesh(g, new THREE.PlaneGeometry(0.3, 0.18), mat(accent, { side: THREE.DoubleSide }), { x: 0.47, y: 3.15, z: 0.3 });

  // Glow ring
  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.05, 8, 32),
    new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.5, transparent: true, opacity: 0.4 })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.05;
  g.add(glowRing);

  return g;
}

// ============================================================
// TOWER RENDERER CLASS
// ============================================================

export class TowerRenderer {
  constructor(scene3d) {
    this.scene3d = scene3d;
    this.meshMap = new Map();
  }

  add(tower) {
    const wrapper = new THREE.Group();

    // Build proper model
    const isKing = tower.isKing;
    const model = isKing ? buildKingTower(tower.team) : buildPrincessTower(tower.team);
    wrapper.add(model);

    // Scale to fit game world
    const targetH = isKing ? 3.0 : 2.2;
    const modelH = isKing ? 4.3 : 3.4;
    const s = targetH / modelH;
    model.scale.set(s, s, s);

    // HP bar (billboard above tower)
    const hpW = isKing ? 2.0 : 1.5;
    const hpH = 0.12;
    const barY = targetH + 0.4;

    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(hpW, hpH),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
    );
    hpBg.position.y = barY;
    wrapper.add(hpBg);

    const hpFill = new THREE.Mesh(
      new THREE.PlaneGeometry(hpW, hpH),
      new THREE.MeshBasicMaterial({ color: 0x2ecc71, side: THREE.DoubleSide })
    );
    hpFill.position.y = barY;
    wrapper.add(hpFill);

    // Position in world
    wrapper.position.set(tower.x, 0, tower.z);

    // Make enemy towers face toward player side
    if (tower.team === 'enemy') model.rotation.y = Math.PI;

    this.scene3d.add(wrapper);

    // Collect body meshes for flash
    const bodyMeshes = [];
    model.traverse(c => { if (c.isMesh) bodyMeshes.push(c); });

    this.meshMap.set(tower, { wrapper, model, bodyMeshes, hpBg, hpFill, hpW });
  }

  update(tower, camera) {
    const data = this.meshMap.get(tower);
    if (!data) return;
    const { bodyMeshes, hpBg, hpFill } = data;

    // HP bar
    const ratio = Math.max(0, tower.hp / tower.maxHp);
    hpFill.scale.x = ratio || 0.001;
    if (ratio > 0.5) hpFill.material.color.setHex(0x2ecc71);
    else if (ratio > 0.25) hpFill.material.color.setHex(0xf39c12);
    else hpFill.material.color.setHex(0xe74c3c);

    if (camera) {
      hpBg.lookAt(camera.position);
      hpFill.lookAt(camera.position);
    }

    // Flash on damage
    if (tower.flashTimer > 0) {
      for (const m of bodyMeshes) {
        m.material.emissive.setHex(0xffffff);
        m.material.emissiveIntensity = 0.4;
      }
    } else {
      for (const m of bodyMeshes) {
        m.material.emissive.setHex(0x000000);
        m.material.emissiveIntensity = 0;
      }
    }
  }

  remove(tower) {
    const data = this.meshMap.get(tower);
    if (!data) return;
    this.scene3d.remove(data.wrapper);
    data.wrapper.traverse(c => {
      if (c.geometry) c.geometry.dispose();
      if (c.material) c.material.dispose();
    });
    this.meshMap.delete(tower);
  }

  removeAll() {
    for (const [t] of this.meshMap) this.remove(t);
  }
}
