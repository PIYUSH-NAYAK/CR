// ============================================================
// PARTICLE SYSTEM 3D — Explosion / hit / death / debris
// ============================================================

import * as THREE from 'three';

const _sphereGeo = new THREE.SphereGeometry(0.06, 4, 4);
const _boxGeo = new THREE.BoxGeometry(1, 1, 1);      // scaled per-instance for debris
const _dustGeo = new THREE.PlaneGeometry(1, 1);       // billboard dust puffs

export class ParticleSystem3D {
  constructor(scene3d) {
    this.scene3d = scene3d;
    this.particles = [];
    this.debris = [];         // heavier chunks that tumble
    this.dustClouds = [];     // billboard dust puffs
    this.rubblePiles = [];    // permanent rubble left behind
  }

  // ---- Standard small particles (hits, splashes) ----
  spawn(x, y, z, count, color, speed) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(_sphereGeo, mat);
      mesh.position.set(x, y, z);
      this.scene3d.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.3) * Math.PI;
      const spd = speed * (0.4 + Math.random() * 0.6);

      this.particles.push({
        mesh, mat,
        vx: Math.cos(angle) * Math.cos(elev) * spd,
        vy: Math.sin(elev) * spd + 2,
        vz: Math.sin(angle) * Math.cos(elev) * spd,
        life: 0.3 + Math.random() * 0.4,
        maxLife: 0.3 + Math.random() * 0.4,
        size: 0.5 + Math.random() * 1.0,
      });
    }
  }

  // ---- Big tower explosion — debris chunks + sparks + dust ----
  spawnTowerExplosion(x, z, teamColor, isKing) {
    const count = isKing ? 50 : 35;
    const height = isKing ? 3.0 : 2.2;
    const radius = isKing ? 1.2 : 0.8;

    // Stone debris chunks (heavy, tumble)
    const stoneColors = [0x888888, 0x777777, 0x666666, 0x999999, 0x555555];
    for (let i = 0; i < count; i++) {
      const color = stoneColors[Math.floor(Math.random() * stoneColors.length)];
      const mat = new THREE.MeshStandardMaterial({
        color, roughness: 0.8, metalness: 0.1,
        transparent: true, opacity: 1,
      });
      const mesh = new THREE.Mesh(_boxGeo, mat);
      const sx = 0.06 + Math.random() * 0.15;
      const sy = 0.04 + Math.random() * 0.12;
      const sz = 0.06 + Math.random() * 0.15;
      mesh.scale.set(sx, sy, sz);
      mesh.position.set(
        x + (Math.random() - 0.5) * radius,
        Math.random() * height,
        z + (Math.random() - 0.5) * radius
      );
      mesh.castShadow = true;
      this.scene3d.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const spd = 3 + Math.random() * 6;
      this.debris.push({
        mesh, mat,
        vx: Math.cos(angle) * spd,
        vy: 4 + Math.random() * 8,
        vz: Math.sin(angle) * spd,
        rotVx: (Math.random() - 0.5) * 10,
        rotVy: (Math.random() - 0.5) * 10,
        rotVz: (Math.random() - 0.5) * 10,
        life: 1.2 + Math.random() * 1.0,
        maxLife: 1.2 + Math.random() * 1.0,
        grounded: false,
      });
    }

    // Fire / spark particles
    const sparkColors = [0xff4400, 0xff8800, 0xffcc00, 0xff2200];
    for (let i = 0; i < 30; i++) {
      const color = sparkColors[Math.floor(Math.random() * sparkColors.length)];
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(_sphereGeo, mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * radius * 0.5,
        0.5 + Math.random() * height,
        z + (Math.random() - 0.5) * radius * 0.5
      );
      this.scene3d.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5;
      this.particles.push({
        mesh, mat,
        vx: Math.cos(angle) * spd,
        vy: 3 + Math.random() * 6,
        vz: Math.sin(angle) * spd,
        life: 0.4 + Math.random() * 0.5,
        maxLife: 0.4 + Math.random() * 0.5,
        size: 0.6 + Math.random() * 1.5,
      });
    }

    // Team-colored energy burst
    for (let i = 0; i < 15; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: teamColor, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(_sphereGeo, mat);
      mesh.position.set(x, height * 0.5, z);
      this.scene3d.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.2) * Math.PI;
      const spd = 5 + Math.random() * 4;
      this.particles.push({
        mesh, mat,
        vx: Math.cos(angle) * Math.cos(elev) * spd,
        vy: Math.sin(elev) * spd + 3,
        vz: Math.sin(angle) * Math.cos(elev) * spd,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.5 + Math.random() * 0.4,
        size: 1.0 + Math.random() * 2.0,
      });
    }

    // Dust clouds (billboard planes that expand)
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xccbbaa, transparent: true, opacity: 0.6,
        side: THREE.DoubleSide, depthWrite: false,
      });
      const mesh = new THREE.Mesh(_dustGeo, mat);
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius * 0.5;
      mesh.position.set(
        x + Math.cos(angle) * dist,
        0.3 + Math.random() * 0.5,
        z + Math.sin(angle) * dist
      );
      mesh.scale.set(0.3, 0.3, 0.3);
      this.scene3d.add(mesh);
      this.dustClouds.push({
        mesh, mat,
        expandRate: 2.5 + Math.random() * 2.0,
        riseRate: 0.5 + Math.random() * 1.0,
        vx: Math.cos(angle) * (0.5 + Math.random()),
        vz: Math.sin(angle) * (0.5 + Math.random()),
        life: 1.5 + Math.random() * 1.0,
        maxLife: 1.5 + Math.random() * 1.0,
      });
    }

    // Leave rubble pile on ground
    this._spawnRubble(x, z, radius, isKing);
  }

  // ---- Permanent rubble remains ----
  _spawnRubble(x, z, radius, isKing) {
    const rubbleGroup = new THREE.Group();
    const count = isKing ? 18 : 12;
    const stoneColors = [0x777777, 0x666666, 0x888888, 0x555555, 0x5a5a5a];

    // Rubble base (flattened dark disc)
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.9 });
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.9, radius * 1.1, 0.08, 12),
      baseMat
    );
    base.position.y = 0.04;
    base.receiveShadow = true;
    rubbleGroup.add(base);

    // Scattered stone chunks
    for (let i = 0; i < count; i++) {
      const color = stoneColors[Math.floor(Math.random() * stoneColors.length)];
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
      const sx = 0.08 + Math.random() * 0.25;
      const sy = 0.05 + Math.random() * 0.15;
      const sz = 0.08 + Math.random() * 0.25;
      const mesh = new THREE.Mesh(_boxGeo, mat);
      mesh.scale.set(sx, sy, sz);
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * radius * 0.8;
      mesh.position.set(
        Math.cos(angle) * dist,
        sy * 0.5 + 0.04,
        Math.sin(angle) * dist
      );
      mesh.rotation.set(
        Math.random() * 0.5,
        Math.random() * Math.PI * 2,
        Math.random() * 0.5
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      rubbleGroup.add(mesh);
    }

    rubbleGroup.position.set(x, 0, z);
    this.scene3d.add(rubbleGroup);
    this.rubblePiles.push(rubbleGroup);
  }

  // ---- Update all particle types ----
  update(dt) {
    // Standard particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene3d.remove(p.mesh);
        p.mat.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= 9.8 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.mesh.position.y < 0.05) {
        p.mesh.position.y = 0.05;
        p.vy = Math.abs(p.vy) * 0.3;
      }
      const alpha = p.life / p.maxLife;
      p.mat.opacity = alpha;
      const scale = p.size * alpha;
      p.mesh.scale.set(scale, scale, scale);
    }

    // Debris chunks (heavier, tumble, come to rest)
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.scene3d.remove(d.mesh);
        d.mat.dispose();
        this.debris.splice(i, 1);
        continue;
      }
      if (!d.grounded) {
        d.vy -= 12 * dt; // heavier gravity
        d.mesh.position.x += d.vx * dt;
        d.mesh.position.y += d.vy * dt;
        d.mesh.position.z += d.vz * dt;
        d.mesh.rotation.x += d.rotVx * dt;
        d.mesh.rotation.y += d.rotVy * dt;
        d.mesh.rotation.z += d.rotVz * dt;
        if (d.mesh.position.y < 0.06) {
          d.mesh.position.y = 0.06;
          d.vy = Math.abs(d.vy) * 0.2;
          d.vx *= 0.5;
          d.vz *= 0.5;
          d.rotVx *= 0.3;
          d.rotVy *= 0.3;
          d.rotVz *= 0.3;
          if (Math.abs(d.vy) < 0.3) d.grounded = true;
        }
      }
      // Fade out last 30%
      const ratio = d.life / d.maxLife;
      if (ratio < 0.3) d.mat.opacity = ratio / 0.3;
    }

    // Dust clouds (expand + rise + fade)
    for (let i = this.dustClouds.length - 1; i >= 0; i--) {
      const dc = this.dustClouds[i];
      dc.life -= dt;
      if (dc.life <= 0) {
        this.scene3d.remove(dc.mesh);
        dc.mat.dispose();
        this.dustClouds.splice(i, 1);
        continue;
      }
      dc.mesh.position.x += dc.vx * dt;
      dc.mesh.position.y += dc.riseRate * dt;
      dc.mesh.position.z += dc.vz * dt;
      const s = dc.mesh.scale.x + dc.expandRate * dt;
      dc.mesh.scale.set(s, s, s);
      const alpha = (dc.life / dc.maxLife) * 0.5;
      dc.mat.opacity = alpha;
    }
  }

  destroy() {
    for (const p of this.particles) { this.scene3d.remove(p.mesh); p.mat.dispose(); }
    for (const d of this.debris) { this.scene3d.remove(d.mesh); d.mat.dispose(); }
    for (const dc of this.dustClouds) { this.scene3d.remove(dc.mesh); dc.mat.dispose(); }
    for (const rg of this.rubblePiles) {
      rg.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); });
      this.scene3d.remove(rg);
    }
    this.particles = [];
    this.debris = [];
    this.dustClouds = [];
    this.rubblePiles = [];
  }
}
