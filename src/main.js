// ============================================================
// MAIN — Three.js 2.5D Clash Royale
// Entry point: sets up renderer, scene, camera, game loop
// Clean separation: Logic ↔ Rendering
// ============================================================

import * as THREE from 'three';
import { CAMERA, COLORS, ARENA_WIDTH, ARENA_DEPTH, TOWERS, TOWER_STATS, SPAWN, UNIT_STATS } from './constants.js';

// Logic (pure JS — no rendering)
import { GameManager, MatchState } from './logic/GameManager.js';
import { Unit, UnitState } from './logic/Unit.js';
import { Tower } from './logic/Tower.js';
import { Projectile } from './logic/Projectile.js';
import { SoundManager } from './logic/SoundManager.js';

// Rendering (Three.js only)
import { createArena } from './rendering/ArenaRenderer.js';
import { UnitRenderer } from './rendering/UnitRenderer.js';
import { TowerRenderer } from './rendering/TowerRenderer.js';
import { ProjectileRenderer } from './rendering/ProjectileRenderer.js';
import { ParticleSystem3D } from './rendering/ParticleSystem3D.js';
import { HUDManager } from './rendering/HUDManager.js';

// ============================================================
// THREE.JS SETUP — Scene, Camera, Renderer, Lights
// ============================================================

const scene3d = new THREE.Scene();
scene3d.background = new THREE.Color(COLORS.SKY);
scene3d.fog = new THREE.Fog(COLORS.SKY, 40, 65);

// Camera (2.5D angled view — Clash Royale style)
const camera = new THREE.PerspectiveCamera(
  CAMERA.FOV,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(CAMERA.POS.x, CAMERA.POS.y, CAMERA.POS.z);
camera.lookAt(CAMERA.LOOK_AT.x, CAMERA.LOOK_AT.y, CAMERA.LOOK_AT.z);

// Renderer with shadows
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.prepend(renderer.domElement);

// ---- Lights ----
// Ambient
const ambient = new THREE.AmbientLight(0xffffff, 0.5);
scene3d.add(ambient);

// Directional (sun) with shadows
const sun = new THREE.DirectionalLight(0xfff5e1, 1.2);
sun.position.set(8, 20, 10);
sun.castShadow = true;
sun.shadow.mapSize.width = 2048;
sun.shadow.mapSize.height = 2048;
sun.shadow.camera.near = 0.5;
sun.shadow.camera.far = 60;
sun.shadow.camera.left = -20;
sun.shadow.camera.right = 20;
sun.shadow.camera.top = 20;
sun.shadow.camera.bottom = -20;
sun.shadow.bias = -0.0005;
scene3d.add(sun);

// Hemisphere (sky/ground color blend)
const hemi = new THREE.HemisphereLight(0x87CEEB, 0x4a7c59, 0.3);
scene3d.add(hemi);

// Handle resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ============================================================
// GAME STATE
// ============================================================

const gm = new GameManager();
const sound = new SoundManager();

let playerUnits = [];
let enemyUnits = [];
let playerTowers = [];
let enemyTowers = [];
let projectiles = [];

// Renderers
const arenaGroup = createArena(scene3d);
const unitRenderer = new UnitRenderer(scene3d);
const towerRenderer = new TowerRenderer(scene3d);
const projRenderer = new ProjectileRenderer(scene3d);
const particles = new ParticleSystem3D(scene3d);
const hud = new HUDManager(gm);

// Camera shake state
let shakeIntensity = 0;
let shakeDuration = 0;
const cameraBasePos = camera.position.clone();

// ============================================================
// INIT TOWERS
// ============================================================

function createTowers() {
  const specs = [
    { pos: TOWERS.PLAYER_KING,  stats: TOWER_STATS.king,     team: 'player', type: 'king' },
    { pos: TOWERS.PLAYER_LEFT,  stats: TOWER_STATS.princess,  team: 'player', type: 'princess' },
    { pos: TOWERS.PLAYER_RIGHT, stats: TOWER_STATS.princess,  team: 'player', type: 'princess' },
    { pos: TOWERS.ENEMY_KING,   stats: TOWER_STATS.king,     team: 'enemy',  type: 'king' },
    { pos: TOWERS.ENEMY_LEFT,   stats: TOWER_STATS.princess,  team: 'enemy',  type: 'princess' },
    { pos: TOWERS.ENEMY_RIGHT,  stats: TOWER_STATS.princess,  team: 'enemy',  type: 'princess' },
  ];

  specs.forEach(s => {
    const t = new Tower(s.pos.x, s.pos.z, s.stats, s.team, s.type);
    towerRenderer.add(t);
    if (s.team === 'player') playerTowers.push(t);
    else enemyTowers.push(t);
  });
}
createTowers();

// ============================================================
// SPAWN HELPERS
// ============================================================

function spawnUnit(stats, team, x, z) {
  const u = new Unit(x, z, stats, team);
  unitRenderer.add(u);
  if (team === 'player') playerUnits.push(u);
  else enemyUnits.push(u);
  sound.play('spawn');
}

function spawnProjectile(x, z, target, damage, speed, color, splashRadius, team) {
  const p = new Projectile(x, z, target, damage, speed, color, splashRadius, team);
  projRenderer.add(p);
  projectiles.push(p);
}

function applySplashDamage(x, z, radius, damage, attackerTeam) {
  const targets = attackerTeam === 'player'
    ? [...enemyUnits, ...enemyTowers]
    : [...playerUnits, ...playerTowers];
  for (const t of targets) {
    if (!t.active) continue;
    const dx = t.x - x, dz = t.z - z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist <= radius) {
      const falloff = 1 - (dist / radius) * 0.5;
      t.takeDamage(Math.floor(damage * falloff));
    }
  }
  particles.spawn(x, 0.5, z, 12, 0xff6600, 4);
}

function triggerShake(intensity, duration) {
  shakeIntensity = intensity;
  shakeDuration = duration;
}

// ============================================================
// CARD / UI INPUT
// ============================================================

hud.onCardClick = (i) => {
  if (gm.matchState !== MatchState.PLAYING && gm.matchState !== MatchState.OVERTIME) return;
  if (!gm.canPlayCard(i)) {
    sound.play('noElixir');
    triggerShake(0.05, 0.1);
    return;
  }
  const result = gm.playCard(i);
  if (!result) return;

  const count = result.stats.spawnCount || 1;
  for (let j = 0; j < count; j++) {
    const ox = (Math.random() - 0.5) * 3;
    const oz = (Math.random() - 0.5) * 1;
    spawnUnit(result.stats, 'player', ox, SPAWN.PLAYER_Z + oz);
  }
  sound.play('cardPlay');
};

hud.setOverlayAction(() => {
  const s = gm.matchState;
  if (s === MatchState.WAITING) { gm.startMatch(); sound.play('matchStart'); }
  else if (s === MatchState.PAUSED) { gm.togglePause(); }
  else if (s === MatchState.ENDED) { restartMatch(); }
});

document.getElementById('btn-pause').addEventListener('click', () => gm.togglePause());
document.getElementById('btn-sound').addEventListener('click', () => {
  const on = sound.toggle();
  document.getElementById('btn-sound').textContent = on ? '🔊' : '🔇';
});

// Keyboard
document.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '4') hud.onCardClick(parseInt(e.key) - 1);
  if (e.key === 'Escape') gm.togglePause();
  if (e.key === 'r' || e.key === 'R') {
    if (gm.matchState === MatchState.ENDED) restartMatch();
  }
});

// ============================================================
// RESTART
// ============================================================

function restartMatch() {
  // Remove all entities
  unitRenderer.removeAll();
  towerRenderer.removeAll();
  projRenderer.removeAll();
  particles.destroy();

  playerUnits = [];
  enemyUnits = [];
  playerTowers = [];
  enemyTowers = [];
  projectiles = [];

  gm.reset();
  createTowers();
}

// ============================================================
// GAME LOOP
// ============================================================

const clock = new THREE.Clock();

function gameLoop() {
  requestAnimationFrame(gameLoop);

  const delta = clock.getDelta();
  const dt = Math.min(delta, 0.05); // Clamp to prevent spiral of death

  const state = gm.matchState;

  // Always update HUD
  hud.update();

  // Update game logic when playing
  if (state === MatchState.PLAYING || state === MatchState.OVERTIME) {
    gm.update(dt);

    // ---- AI ----
    const aiAction = gm.getAIAction();
    if (aiAction) {
      const count = aiAction.stats.spawnCount || 1;
      for (let j = 0; j < count; j++) {
        const ox = (Math.random() - 0.5) * 3;
        const oz = (Math.random() - 0.5) * 1;
        spawnUnit(aiAction.stats, 'enemy', ox, SPAWN.ENEMY_Z + oz);
      }
    }

    // ---- Update towers (logic) ----
    for (const t of playerTowers) {
      t.update(dt, enemyUnits);
      if (t.justAttacked && t.target) {
        spawnProjectile(t.x, t.z, t.target, t.damage, 14, t.team === 'player' ? 0x4fc3f7 : 0xff7043, 0, t.team);
        sound.play('towerShoot');
      }
      if (t.justDied) {
        gm.onTowerDestroyed(t.team);
        towerRenderer.remove(t);
        if (t.towerType === 'princess') {
          const king = playerTowers[0];
          if (king && !king.isActivated) king.isActivated = true;
        }
      }
    }
    for (const t of enemyTowers) {
      t.update(dt, playerUnits);
      if (t.justAttacked && t.target) {
        spawnProjectile(t.x, t.z, t.target, t.damage, 14, t.team === 'player' ? 0x4fc3f7 : 0xff7043, 0, t.team);
        sound.play('towerShoot');
      }
      if (t.justDied) {
        gm.onTowerDestroyed(t.team);
        towerRenderer.remove(t);
        if (t.towerType === 'princess') {
          const king = enemyTowers[0];
          if (king && !king.isActivated) king.isActivated = true;
        }
      }
    }

    // ---- Update units (logic) ----
    for (const u of playerUnits) {
      if (!u.active) continue;
      u.findTarget(enemyUnits, enemyTowers);
      u.update(dt);
      if (u.justAttacked && u.target) {
        if (u.unitType === 'ranged' && u.projectileSpeed > 0) {
          spawnProjectile(u.x, u.z, u.target, u.damage, u.projectileSpeed, u.projectileColor, u.splashRadius, u.team);
        } else if (u.splashRadius > 0) {
          applySplashDamage(u.target.x, u.target.z, u.splashRadius, u.damage, u.team);
        } else {
          u.target.takeDamage(u.damage);
        }
        sound.play('hit');
      }
      if (u.justTookDamage) {
        particles.spawn(u.x, u.height * 0.5, u.z, 6, u.color, 3);
        if (u.lastDamageAmount >= 200) triggerShake(0.05, 0.1);
      }
      if (u.justDied) {
        particles.spawn(u.x, u.height * 0.5, u.z, 15, u.color, 5);
        sound.play('death');
      }
    }
    for (const u of enemyUnits) {
      if (!u.active) continue;
      u.findTarget(playerUnits, playerTowers);
      u.update(dt);
      if (u.justAttacked && u.target) {
        if (u.unitType === 'ranged' && u.projectileSpeed > 0) {
          spawnProjectile(u.x, u.z, u.target, u.damage, u.projectileSpeed, u.projectileColor, u.splashRadius, u.team);
        } else if (u.splashRadius > 0) {
          applySplashDamage(u.target.x, u.target.z, u.splashRadius, u.damage, u.team);
        } else {
          u.target.takeDamage(u.damage);
        }
        sound.play('hit');
      }
      if (u.justTookDamage) {
        particles.spawn(u.x, u.height * 0.5, u.z, 6, u.color, 3);
      }
      if (u.justDied) {
        particles.spawn(u.x, u.height * 0.5, u.z, 15, u.color, 5);
        sound.play('death');
      }
    }

    // ---- Update projectiles ----
    for (const p of projectiles) {
      if (!p.active) continue;
      p.update(dt);
      if (p.justHit) {
        if (p.splashRadius > 0) {
          applySplashDamage(p.targetX, p.targetZ, p.splashRadius, p.damage, p.team);
        } else if (p.target && p.target.active) {
          p.target.takeDamage(p.damage);
        }
        particles.spawn(p.x, 0.5, p.z, 8, p.color, 3);
      }
    }

    // ---- Cleanup dead ----
    for (let i = playerUnits.length - 1; i >= 0; i--) {
      if (!playerUnits[i].active) { unitRenderer.remove(playerUnits[i]); playerUnits.splice(i, 1); }
    }
    for (let i = enemyUnits.length - 1; i >= 0; i--) {
      if (!enemyUnits[i].active) { unitRenderer.remove(enemyUnits[i]); enemyUnits.splice(i, 1); }
    }
    for (let i = projectiles.length - 1; i >= 0; i--) {
      if (!projectiles[i].active) { projRenderer.remove(projectiles[i]); projectiles.splice(i, 1); }
    }

    // ---- Check king tower win condition ----
    if (playerTowers[0] && !playerTowers[0].active) {
      gm.onKingDestroyed('player');
      sound.play('matchEnd');
    }
    if (enemyTowers[0] && !enemyTowers[0].active) {
      gm.onKingDestroyed('enemy');
      sound.play('matchEnd');
    }
  }

  // ---- Update renderers (sync logic → mesh) ----
  for (const u of playerUnits) unitRenderer.update(u, camera);
  for (const u of enemyUnits) unitRenderer.update(u, camera);
  for (const t of playerTowers) towerRenderer.update(t, camera);
  for (const t of enemyTowers) towerRenderer.update(t, camera);
  for (const p of projectiles) projRenderer.update(p);
  particles.update(dt);

  // ---- Camera shake ----
  if (shakeDuration > 0) {
    shakeDuration -= dt;
    camera.position.x = cameraBasePos.x + (Math.random() - 0.5) * shakeIntensity;
    camera.position.y = cameraBasePos.y + (Math.random() - 0.5) * shakeIntensity;
  } else {
    camera.position.x = cameraBasePos.x;
    camera.position.y = cameraBasePos.y;
  }

  // ---- Render ----
  renderer.render(scene3d, camera);
}

gameLoop();
