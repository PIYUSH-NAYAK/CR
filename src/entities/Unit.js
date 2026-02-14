// ============================================================
// UNIT ENTITY — Core unit class with state machine
// Phases 1-4: Combat entity with melee/ranged/splash support
// ============================================================

import { PARTICLES } from '../constants.js';

// Unit states
export const UnitState = {
  MOVING: 'MOVING',
  ATTACKING: 'ATTACKING',
  DEAD: 'DEAD',
};

export class Unit {
  constructor(scene, x, y, stats, team) {
    this.scene = scene;
    this.team = team; // 'player' or 'enemy'
    this.state = UnitState.MOVING;
    this.active = true;

    // Copy stats
    this.name = stats.name;
    this.maxHp = stats.hp;
    this.hp = stats.hp;
    this.damage = stats.damage;
    this.attackSpeed = stats.attackSpeed;
    this.range = stats.range;
    this.speed = stats.speed;
    this.unitType = stats.type; // 'melee' or 'ranged'
    this.splashRadius = stats.splashRadius || 0;
    this.targetPriority = stats.targetPriority || 'any';
    this.projectileSpeed = stats.projectileSpeed || 0;
    this.projectileColor = stats.projectileColor || 0xffffff;
    this.size = stats.size || 14;

    // Cooldown
    this.attackCooldown = 0;

    // Target
    this.target = null;

    // Graphics — body
    this.graphics = scene.add.graphics();
    this.x = x;
    this.y = y;
    this.drawBody();

    // HP bar
    this.hpBarBg = scene.add.graphics();
    this.hpBar = scene.add.graphics();
    this.drawHpBar();

    // Attack flash timer
    this.flashTimer = 0;
    this.isFlashing = false;

    // Store base color
    this.baseColor = team === 'player' ? stats.color : this._shiftColor(stats.color);
  }

  _shiftColor(color) {
    // Make enemy units slightly redder
    let r = (color >> 16) & 0xff;
    let g = (color >> 8) & 0xff;
    let b = color & 0xff;
    r = Math.min(255, r + 60);
    g = Math.max(0, g - 30);
    b = Math.max(0, b - 30);
    return (r << 16) | (g << 8) | b;
  }

  drawBody() {
    this.graphics.clear();
    const color = this.isFlashing ? 0xffffff : this.baseColor;
    
    // Shadow
    this.graphics.fillStyle(0x000000, 0.3);
    this.graphics.fillEllipse(this.x + 2, this.y + this.size * 0.6, this.size * 1.4, this.size * 0.5);
    
    // Body circle
    this.graphics.fillStyle(color, 1);
    this.graphics.fillCircle(this.x, this.y, this.size);
    
    // Team indicator ring
    const teamColor = this.team === 'player' ? 0x2196f3 : 0xf44336;
    this.graphics.lineStyle(2, teamColor, 0.8);
    this.graphics.strokeCircle(this.x, this.y, this.size + 2);

    // Ranged indicator (small dot on top)
    if (this.unitType === 'ranged') {
      this.graphics.fillStyle(0xffffff, 0.9);
      this.graphics.fillCircle(this.x, this.y - this.size * 0.4, 3);
    }
  }

  drawHpBar() {
    const barWidth = this.size * 2.5;
    const barHeight = 4;
    const barX = this.x - barWidth / 2;
    const barY = this.y - this.size - 10;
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

  update(delta) {
    if (this.state === UnitState.DEAD) return;

    const dt = delta / 1000;

    // Handle flash
    if (this.isFlashing) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) {
        this.isFlashing = false;
      }
    }

    // Reduce cooldown
    if (this.attackCooldown > 0) {
      this.attackCooldown -= dt;
    }

    // Validate target
    if (this.target && (!this.target.active || this.target.hp <= 0)) {
      this.target = null;
    }

    // State machine
    switch (this.state) {
      case UnitState.MOVING:
        this._stateMoving(dt);
        break;
      case UnitState.ATTACKING:
        this._stateAttacking(dt);
        break;
    }

    this.drawBody();
    this.drawHpBar();
  }

  _stateMoving(dt) {
    if (!this.target) {
      // Move toward enemy side
      const dir = this.team === 'player' ? -1 : 1;
      this.y += this.speed * dir * dt;
    } else {
      const dist = this._distanceTo(this.target);
      if (dist <= this.range) {
        this.state = UnitState.ATTACKING;
      } else {
        // Move toward target
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const angle = Math.atan2(dy, dx);
        this.x += Math.cos(angle) * this.speed * dt;
        this.y += Math.sin(angle) * this.speed * dt;
      }
    }
  }

  _stateAttacking(dt) {
    if (!this.target || !this.target.active || this.target.hp <= 0) {
      this.target = null;
      this.state = UnitState.MOVING;
      return;
    }

    const dist = this._distanceTo(this.target);
    if (dist > this.range * 1.2) {
      // Target moved out of range
      this.state = UnitState.MOVING;
      return;
    }

    if (this.attackCooldown <= 0) {
      this._performAttack();
      this.attackCooldown = this.attackSpeed;
    }
  }

  _performAttack() {
    if (this.unitType === 'ranged' && this.projectileSpeed > 0) {
      // Spawn projectile
      this.scene.spawnProjectile(
        this.x, this.y,
        this.target,
        this.damage,
        this.projectileSpeed,
        this.projectileColor,
        this.splashRadius,
        this.team
      );
    } else {
      // Melee: direct damage
      if (this.splashRadius > 0) {
        this.scene.applySplashDamage(
          this.target.x, this.target.y,
          this.splashRadius,
          this.damage,
          this.team
        );
      } else {
        this.target.takeDamage(this.damage, this);
      }
    }

    // Attack flash
    this.isFlashing = true;
    this.flashTimer = 0.1;
  }

  takeDamage(amount, attacker) {
    if (this.state === UnitState.DEAD) return;

    this.hp = Math.max(0, this.hp - amount);
    
    // Spawn hit particles
    this.scene.spawnParticles(this.x, this.y, PARTICLES.HIT_COUNT, this.baseColor, PARTICLES.HIT_SPEED);

    // Camera shake on heavy hit
    if (amount >= 200) {
      this.scene.cameras.main.shake(80, 0.003);
    }

    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    this.state = UnitState.DEAD;
    this.active = false;
    this.target = null;

    // Death particles
    this.scene.spawnParticles(this.x, this.y, PARTICLES.DEATH_COUNT, this.baseColor, PARTICLES.DEATH_SPEED);

    // Play death sound
    this.scene.playSound('death');

    this.destroy();
  }

  destroy() {
    this.graphics.destroy();
    this.hpBar.destroy();
    this.hpBarBg.destroy();
  }

  findTarget(enemies, towers) {
    let nearest = null;
    let nearestDist = Infinity;

    // If targetPriority is 'buildings', prefer towers
    if (this.targetPriority === 'buildings') {
      for (const tower of towers) {
        if (!tower.active || tower.hp <= 0) continue;
        const dist = this._distanceTo(tower);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = tower;
        }
      }
      if (nearest) {
        this.target = nearest;
        return;
      }
    }

    // Find nearest enemy unit
    for (const enemy of enemies) {
      if (!enemy.active || enemy.hp <= 0) continue;
      const dist = this._distanceTo(enemy);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = enemy;
      }
    }

    // Also check towers
    for (const tower of towers) {
      if (!tower.active || tower.hp <= 0) continue;
      const dist = this._distanceTo(tower);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = tower;
      }
    }

    this.target = nearest;
  }

  _distanceTo(other) {
    const dx = other.x - this.x;
    const dy = other.y - this.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}
