// ============================================================
// TOWER ENTITY — Defensive building with auto-attack
// ============================================================

import { PARTICLES } from '../constants.js';

export class Tower {
  constructor(scene, x, y, stats, team, towerType) {
    this.scene = scene;
    this.team = team;
    this.towerType = towerType; // 'king' or 'princess'
    this.active = true;
    this.isBuilding = true; // For targeting priority

    // Stats
    this.maxHp = stats.hp;
    this.hp = stats.hp;
    this.damage = stats.damage;
    this.attackSpeed = stats.attackSpeed;
    this.range = stats.range;
    this.size = stats.size;
    this.baseColor = stats.color;
    this.activatesOnDamage = stats.activatesOnDamage || false;

    // King tower starts inactive (only fires when princess tower destroyed or king hit)
    this.isActivated = towerType !== 'king';

    // Position
    this.x = x;
    this.y = y;

    // Combat
    this.attackCooldown = 0;
    this.target = null;

    // Graphics
    this.graphics = scene.add.graphics();
    this.hpBarBg = scene.add.graphics();
    this.hpBar = scene.add.graphics();

    // Flash
    this.flashTimer = 0;
    this.isFlashing = false;

    this.draw();
    this.drawHpBar();
  }

  draw() {
    this.graphics.clear();

    const color = this.isFlashing ? 0xffffff : this.baseColor;
    const alpha = this.isActivated ? 1 : 0.7;

    // Shadow
    this.graphics.fillStyle(0x000000, 0.3);
    this.graphics.fillEllipse(this.x + 2, this.y + this.size * 0.5, this.size * 1.6, this.size * 0.6);

    // Base
    this.graphics.fillStyle(color, alpha);
    if (this.towerType === 'king') {
      // King tower — larger square with crown
      this.graphics.fillRoundedRect(
        this.x - this.size, this.y - this.size,
        this.size * 2, this.size * 2, 6
      );
      // Crown detail
      this.graphics.fillStyle(0xffd700, alpha);
      this.graphics.fillTriangle(
        this.x - this.size * 0.5, this.y - this.size,
        this.x, this.y - this.size - 10,
        this.x + this.size * 0.5, this.y - this.size
      );
    } else {
      // Princess tower — smaller rounded rect
      this.graphics.fillRoundedRect(
        this.x - this.size, this.y - this.size,
        this.size * 2, this.size * 2, 4
      );
      // Turret detail
      this.graphics.fillStyle(0x888888, alpha);
      this.graphics.fillCircle(this.x, this.y - this.size + 4, 5);
    }

    // Team border
    const teamColor = this.team === 'player' ? 0x2196f3 : 0xf44336;
    this.graphics.lineStyle(2, teamColor, 0.9);
    this.graphics.strokeRoundedRect(
      this.x - this.size - 1, this.y - this.size - 1,
      this.size * 2 + 2, this.size * 2 + 2,
      this.towerType === 'king' ? 6 : 4
    );

    // Range indicator (subtle)
    if (this.isActivated && this.target) {
      this.graphics.lineStyle(1, teamColor, 0.15);
      this.graphics.strokeCircle(this.x, this.y, this.range);
    }
  }

  drawHpBar() {
    const barWidth = this.size * 3;
    const barHeight = 5;
    const barX = this.x - barWidth / 2;
    const barY = this.y - this.size - 14;
    const hpRatio = Math.max(0, this.hp / this.maxHp);

    this.hpBarBg.clear();
    this.hpBarBg.fillStyle(0x000000, 0.6);
    this.hpBarBg.fillRoundedRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2, 2);

    this.hpBar.clear();
    const hpColor = hpRatio > 0.5 ? 0x2ecc71 : hpRatio > 0.25 ? 0xf39c12 : 0xe74c3c;
    this.hpBar.fillStyle(hpColor, 1);
    if (hpRatio > 0) {
      this.hpBar.fillRoundedRect(barX, barY, barWidth * hpRatio, barHeight, 2);
    }
  }

  update(delta, enemyUnits) {
    if (!this.active) return;
    if (!this.isActivated) return;

    const dt = delta / 1000;

    // Flash
    if (this.isFlashing) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) this.isFlashing = false;
    }

    // Cooldown
    if (this.attackCooldown > 0) {
      this.attackCooldown -= dt;
    }

    // Find target
    this._findTarget(enemyUnits);

    // Attack
    if (this.target && this.attackCooldown <= 0) {
      this._attack();
      this.attackCooldown = this.attackSpeed;
    }

    this.draw();
    this.drawHpBar();
  }

  _findTarget(enemies) {
    // Validate current target
    if (this.target && (!this.target.active || this.target.hp <= 0)) {
      this.target = null;
    }
    if (this.target) {
      const dist = this._distanceTo(this.target);
      if (dist <= this.range) return; // Keep current target
      this.target = null;
    }

    let nearest = null;
    let nearestDist = Infinity;

    for (const enemy of enemies) {
      if (!enemy.active || enemy.hp <= 0) continue;
      const dist = this._distanceTo(enemy);
      if (dist <= this.range && dist < nearestDist) {
        nearestDist = dist;
        nearest = enemy;
      }
    }

    this.target = nearest;
  }

  _attack() {
    // Towers always shoot projectiles
    this.scene.spawnProjectile(
      this.x, this.y - this.size * 0.5,
      this.target,
      this.damage,
      300,
      this.team === 'player' ? 0x4fc3f7 : 0xff7043,
      0,
      this.team
    );

    this.isFlashing = true;
    this.flashTimer = 0.08;

    this.scene.playSound('towerShoot');
  }

  takeDamage(amount, attacker) {
    if (!this.active) return;

    this.hp = Math.max(0, this.hp - amount);
    
    // Activate king tower if hit
    if (this.activatesOnDamage && !this.isActivated) {
      this.isActivated = true;
    }

    // Particles
    this.scene.spawnParticles(this.x, this.y, PARTICLES.HIT_COUNT, this.baseColor, PARTICLES.HIT_SPEED);

    // Shake on tower hit
    this.scene.cameras.main.shake(100, 0.005);

    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    this.active = false;
    this.hp = 0;

    // Big death effect
    this.scene.spawnParticles(this.x, this.y, PARTICLES.DEATH_COUNT * 2, this.baseColor, PARTICLES.DEATH_SPEED * 1.5);
    this.scene.cameras.main.shake(200, 0.01);
    this.scene.playSound('towerDestroy');

    // Activate king tower if princess tower destroyed
    this.scene.onTowerDestroyed(this);

    this.graphics.clear();
    // Draw rubble
    this.graphics.fillStyle(0x555555, 0.5);
    this.graphics.fillCircle(this.x, this.y, this.size * 0.6);
  }

  _distanceTo(other) {
    const dx = other.x - this.x;
    const dy = other.y - this.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  destroy() {
    this.graphics.destroy();
    this.hpBar.destroy();
    this.hpBarBg.destroy();
  }
}
