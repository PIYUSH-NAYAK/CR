// ============================================================
// GAME SCENE — Main game scene orchestrating all systems
// All Phases combined into the core scene
// ============================================================

import Phaser from 'phaser';
import {
  GAME_WIDTH, GAME_HEIGHT, ARENA, TOWERS, TOWER_STATS, UNIT_STATS
} from '../constants.js';
import { Unit } from '../entities/Unit.js';
import { Tower } from '../entities/Tower.js';
import { Projectile } from '../entities/Projectile.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { SoundManager } from '../systems/SoundManager.js';
import { GameManager, MatchState } from '../systems/GameManager.js';
import { ArenaRenderer } from '../ui/ArenaRenderer.js';
import { UIManager } from '../ui/UIManager.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // ---- Systems ----
    this.soundManager = new SoundManager();
    this.gameManager = new GameManager();
    this.particleSystem = new ParticleSystem(this);

    // ---- Entity arrays (Phase 2 & 7: managed arrays) ----
    this.playerUnits = [];
    this.enemyUnits = [];
    this.projectiles = [];

    // ---- Towers ----
    this.playerTowers = [];
    this.enemyTowers = [];
    this._createTowers();

    // ---- Rendering ----
    this.arena = new ArenaRenderer(this);

    // ---- UI ----
    this.ui = new UIManager(this, this.gameManager);

    // ---- Keyboard ----
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard.on('keydown-R', () => {
      if (this.gameManager.matchState === MatchState.ENDED) this.restartMatch();
    });

    // Card hotkeys 1-4
    for (let i = 1; i <= 4; i++) {
      this.input.keyboard.on(`keydown-${i}`, () => this.onCardClicked(i - 1));
    }
  }

  _createTowers() {
    // Player towers
    const pKing = new Tower(this, TOWERS.PLAYER_KING.x, TOWERS.PLAYER_KING.y,
      TOWER_STATS.king, 'player', 'king');
    const pLeft = new Tower(this, TOWERS.PLAYER_LEFT.x, TOWERS.PLAYER_LEFT.y,
      TOWER_STATS.princess, 'player', 'princess');
    const pRight = new Tower(this, TOWERS.PLAYER_RIGHT.x, TOWERS.PLAYER_RIGHT.y,
      TOWER_STATS.princess, 'player', 'princess');
    this.playerTowers.push(pKing, pLeft, pRight);

    // Enemy towers
    const eKing = new Tower(this, TOWERS.ENEMY_KING.x, TOWERS.ENEMY_KING.y,
      TOWER_STATS.king, 'enemy', 'king');
    const eLeft = new Tower(this, TOWERS.ENEMY_LEFT.x, TOWERS.ENEMY_LEFT.y,
      TOWER_STATS.princess, 'enemy', 'princess');
    const eRight = new Tower(this, TOWERS.ENEMY_RIGHT.x, TOWERS.ENEMY_RIGHT.y,
      TOWER_STATS.princess, 'enemy', 'princess');
    this.enemyTowers.push(eKing, eLeft, eRight);
  }

  // ============================================================
  // UPDATE LOOP — The heart of the game (Phase 0: delta time)
  // ============================================================
  update(time, delta) {
    const state = this.gameManager.matchState;
    if (state === MatchState.PAUSED || state === MatchState.ENDED || state === MatchState.WAITING) {
      this.ui.update();
      return;
    }

    const dt = delta / 1000;

    // Update GameManager (timer, elixir)
    this.gameManager.update(dt);

    // AI spawning
    this._updateAI();

    // Update towers
    for (const tower of this.playerTowers) {
      tower.update(delta, this.enemyUnits);
    }
    for (const tower of this.enemyTowers) {
      tower.update(delta, this.playerUnits);
    }

    // Update player units
    for (const unit of this.playerUnits) {
      if (!unit.active) continue;
      unit.findTarget(this.enemyUnits, this.enemyTowers);
      unit.update(delta);
    }

    // Update enemy units
    for (const unit of this.enemyUnits) {
      if (!unit.active) continue;
      unit.findTarget(this.playerUnits, this.playerTowers);
      unit.update(delta);
    }

    // Update projectiles
    for (const proj of this.projectiles) {
      if (!proj.active) continue;
      proj.update(delta);
    }

    // Cleanup dead entities (Phase 2: safe array removal)
    this._cleanup();

    // Update particles
    this.particleSystem.update(delta);

    // Update UI
    this.ui.update();

    // Check win condition
    this._checkWinCondition();
  }

  // ============================================================
  // ENTITY MANAGEMENT
  // ============================================================

  _updateAI() {
    const action = this.gameManager.getAIAction();
    if (!action) return;

    const stats = action.stats;
    const spawnCount = stats.spawnCount || 1;

    for (let i = 0; i < spawnCount; i++) {
      const offsetX = (Math.random() - 0.5) * 60;
      const offsetY = (Math.random() - 0.5) * 20;
      const x = ARENA.LANE_CENTER_X + offsetX;
      const y = ARENA.ENEMY_SPAWN_Y + offsetY;
      const unit = new Unit(this, x, y, stats, 'enemy');
      this.enemyUnits.push(unit);
    }
  }

  _cleanup() {
    // Remove dead units (iterate backwards for safe splicing — Phase 2)
    for (let i = this.playerUnits.length - 1; i >= 0; i--) {
      if (!this.playerUnits[i].active) {
        this.playerUnits.splice(i, 1);
      }
    }
    for (let i = this.enemyUnits.length - 1; i >= 0; i--) {
      if (!this.enemyUnits[i].active) {
        this.enemyUnits.splice(i, 1);
      }
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      if (!this.projectiles[i].active) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  _checkWinCondition() {
    // King tower destroyed = instant win
    const playerKing = this.playerTowers[0];
    const enemyKing = this.enemyTowers[0];

    if (!playerKing.active) {
      this.gameManager.onKingTowerDestroyed('player');
      this.soundManager.play('matchEnd');
    }
    if (!enemyKing.active) {
      this.gameManager.onKingTowerDestroyed('enemy');
      this.soundManager.play('matchEnd');
    }
  }

  // ============================================================
  // ACTIONS — Called by UI / input
  // ============================================================

  onCardClicked(cardIndex) {
    if (this.gameManager.matchState !== MatchState.PLAYING &&
        this.gameManager.matchState !== MatchState.OVERTIME) return;

    if (!this.gameManager.canPlayCard(cardIndex)) {
      this.soundManager.play('noElixir');
      // Visual feedback — flash elixir bar
      this.cameras.main.shake(50, 0.002);
      return;
    }

    const result = this.gameManager.playCard(cardIndex);
    if (!result) return;

    const stats = result.stats;
    const spawnCount = stats.spawnCount || 1;

    // Spawn on player side
    for (let i = 0; i < spawnCount; i++) {
      const offsetX = (Math.random() - 0.5) * 50;
      const offsetY = (Math.random() - 0.5) * 20;
      const x = ARENA.LANE_CENTER_X + offsetX;
      const y = ARENA.PLAYER_SPAWN_Y + offsetY;
      const unit = new Unit(this, x, y, stats, 'player');
      this.playerUnits.push(unit);
    }

    this.soundManager.play('cardPlay');
  }

  startMatch() {
    this.gameManager.startMatch();
    this.soundManager.play('matchStart');
  }

  togglePause() {
    this.gameManager.togglePause();
  }

  toggleSound() {
    return this.soundManager.toggle();
  }

  restartMatch() {
    // Destroy everything
    this.playerUnits.forEach(u => u.destroy());
    this.enemyUnits.forEach(u => u.destroy());
    this.projectiles.forEach(p => p.destroy());
    this.playerTowers.forEach(t => t.destroy());
    this.enemyTowers.forEach(t => t.destroy());
    this.particleSystem.destroy();
    this.ui.destroy();
    this.arena.destroy();

    this.playerUnits = [];
    this.enemyUnits = [];
    this.projectiles = [];
    this.playerTowers = [];
    this.enemyTowers = [];

    // Reset game manager
    this.gameManager.reset();

    // Recreate
    this.particleSystem = new ParticleSystem(this);
    this._createTowers();
    this.arena = new ArenaRenderer(this);
    this.ui = new UIManager(this, this.gameManager);
  }

  // ============================================================
  // COMBAT HELPERS — Called by entities
  // ============================================================

  spawnProjectile(x, y, target, damage, speed, color, splashRadius, team) {
    const proj = new Projectile(this, x, y, target, damage, speed, color, splashRadius, team);
    this.projectiles.push(proj);
  }

  applySplashDamage(x, y, radius, damage, attackerTeam) {
    const targets = attackerTeam === 'player'
      ? [...this.enemyUnits, ...this.enemyTowers]
      : [...this.playerUnits, ...this.playerTowers];

    for (const target of targets) {
      if (!target.active || target.hp <= 0) continue;
      const dx = target.x - x;
      const dy = target.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= radius) {
        // Damage falls off with distance
        const falloff = 1 - (dist / radius) * 0.5;
        target.takeDamage(Math.floor(damage * falloff), null);
      }
    }
  }

  spawnParticles(x, y, count, color, speed) {
    this.particleSystem.spawn(x, y, count, color, speed);
  }

  playSound(name) {
    this.soundManager.play(name);
  }

  onTowerDestroyed(tower) {
    this.gameManager.onTowerDestroyed(tower.team);

    // Activate king tower when princess tower is destroyed
    if (tower.towerType === 'princess') {
      const kingTower = tower.team === 'player' ? this.playerTowers[0] : this.enemyTowers[0];
      if (kingTower && !kingTower.isActivated) {
        kingTower.isActivated = true;
      }
    }
  }
}
