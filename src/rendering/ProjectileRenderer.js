// ============================================================
// PROJECTILE RENDERER — 3D sphere with trail for projectiles
// ============================================================

import * as THREE from 'three';

export class ProjectileRenderer {
  constructor(scene3d) {
    this.scene3d = scene3d;
    this.meshMap = new Map();
    // Shared geometry
    this._sphereGeo = new THREE.SphereGeometry(0.12, 6, 6);
  }

  add(proj) {
    const group = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({
      color: proj.color,
      emissive: proj.color,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    });
    const sphere = new THREE.Mesh(this._sphereGeo, mat);
    sphere.castShadow = false;
    group.add(sphere);

    // Glow (larger, transparent)
    const glowMat = new THREE.MeshBasicMaterial({
      color: proj.color,
      transparent: true,
      opacity: 0.3,
    });
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 6, 6),
      glowMat
    );
    group.add(glow);

    // Point light for glow effect
    const light = new THREE.PointLight(proj.color, 0.4, 3);
    group.add(light);

    group.position.set(proj.x, proj.y, proj.z);
    this.scene3d.add(group);
    this.meshMap.set(proj, { group, mat, glowMat });
  }

  update(proj) {
    const data = this.meshMap.get(proj);
    if (!data) return;
    data.group.position.set(proj.x, proj.y, proj.z);
  }

  remove(proj) {
    const data = this.meshMap.get(proj);
    if (!data) return;
    this.scene3d.remove(data.group);
    data.group.traverse(c => {
      if (c.geometry) c.geometry.dispose();
      if (c.material) c.material.dispose();
    });
    this.meshMap.delete(proj);
  }

  removeAll() {
    for (const [p] of this.meshMap) this.remove(p);
  }
}
