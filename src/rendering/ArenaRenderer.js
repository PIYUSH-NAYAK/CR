// ============================================================
// ARENA RENDERER — 3D ground, river, bridges, platforms
// Phase 1 & 3: Scene, camera, lights, shadows
// ============================================================

import * as THREE from 'three';
import {
  ARENA_WIDTH, ARENA_DEPTH, RIVER_Z, RIVER_HALF_WIDTH,
  BRIDGE_X, TOWERS, COLORS
} from '../constants.js';

export function createArena(scene) {
  const group = new THREE.Group();

  // ---- Ground plane ----
  const groundGeo = new THREE.PlaneGeometry(ARENA_WIDTH + 4, ARENA_DEPTH + 4);
  const groundMat = new THREE.MeshStandardMaterial({
    color: COLORS.GROUND,
    roughness: 0.9,
    metalness: 0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  ground.receiveShadow = true;
  group.add(ground);

  // Grass stripe pattern
  for (let z = -ARENA_DEPTH / 2; z < ARENA_DEPTH / 2; z += 2) {
    const stripe = new THREE.Mesh(
      new THREE.PlaneGeometry(ARENA_WIDTH + 4, 1),
      new THREE.MeshStandardMaterial({
        color: z % 4 === 0 ? 0x3d6b4e : 0x4a7c59,
        roughness: 0.95,
      })
    );
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(0, 0.001, z);
    stripe.receiveShadow = true;
    group.add(stripe);
  }

  // ---- Side walls ----
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.8 });
  [-1, 1].forEach(side => {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 1.5, ARENA_DEPTH + 4),
      wallMat
    );
    wall.position.set(side * (ARENA_WIDTH / 2 + 0.3), 0.5, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
  });

  // ---- River ----
  const riverGeo = new THREE.PlaneGeometry(ARENA_WIDTH, RIVER_HALF_WIDTH * 2.5);
  const riverMat = new THREE.MeshStandardMaterial({
    color: COLORS.RIVER,
    roughness: 0.3,
    metalness: 0.1,
    transparent: true,
    opacity: 0.75,
  });
  const river = new THREE.Mesh(riverGeo, riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.02, RIVER_Z);
  group.add(river);

  // ---- Bridges ----
  const bridgeMat = new THREE.MeshStandardMaterial({ color: COLORS.BRIDGE, roughness: 0.7 });
  BRIDGE_X.forEach(bx => {
    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.25, RIVER_HALF_WIDTH * 3.5),
      bridgeMat
    );
    bridge.position.set(bx, 0.12, RIVER_Z);
    bridge.castShadow = true;
    bridge.receiveShadow = true;
    group.add(bridge);

    // Railings
    [-1, 1].forEach(s => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.4, RIVER_HALF_WIDTH * 3.5),
        new THREE.MeshStandardMaterial({ color: 0x6B5B4C })
      );
      rail.position.set(bx + s * 1.2, 0.35, RIVER_Z);
      rail.castShadow = true;
      group.add(rail);
    });
  });

  // ---- Tower platforms ----
  const platMat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.8 });
  const allTowerPos = Object.values(TOWERS);
  allTowerPos.forEach(t => {
    const plat = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.3, 0.15, 16),
      platMat
    );
    plat.position.set(t.x, 0.07, t.z);
    plat.receiveShadow = true;
    group.add(plat);
  });

  // ---- Lane path (subtle) ----
  const pathMat = new THREE.MeshStandardMaterial({
    color: 0x8B7355,
    roughness: 0.85,
    transparent: true,
    opacity: 0.2,
  });
  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(4, ARENA_DEPTH),
    pathMat
  );
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.005, 0);
  group.add(path);

  scene.add(group);
  return group;
}
