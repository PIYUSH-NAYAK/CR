// ============================================================
// UNIT (Logic) — Pure game state, no rendering
// State machine: MOVING → ATTACKING → DEAD
// ============================================================

export const UnitState = { MOVING: 0, ATTACKING: 1, DEAD: 2 };

export class Unit {
  constructor(x, z, stats, team) {
    this.team = team;
    this.state = UnitState.MOVING;
    this.active = true;
    this.isBuilding = false;

    // Position on ground plane
    this.x = x;
    this.z = z;

    // Stats
    this.name      = stats.name;
    this.maxHp     = stats.hp;
    this.hp        = stats.hp;
    this.damage    = stats.damage;
    this.attackSpeed  = stats.attackSpeed;
    this.range     = stats.range;
    this.speed     = stats.speed;
    this.unitType  = stats.type;          // 'melee' | 'ranged'
    this.splashRadius = stats.splashRadius || 0;
    this.targetPriority = stats.targetPriority || 'any';
    this.projectileSpeed = stats.projectileSpeed || 0;
    this.projectileColor = stats.projectileColor || 0xffffff;

    // Visual info (used by renderer)
    this.color  = stats.color;
    this.height = stats.height || 0.9;
    this.radius = stats.radius || 0.4;

    // Combat
    this.attackCooldown = 0;
    this.target = null;

    // Flags for renderer
    this.flashTimer = 0;
    this.justAttacked = false;
    this.justDied = false;
    this.justTookDamage = false;
    this.lastDamageAmount = 0;
  }

  update(dt) {
    if (this.state === UnitState.DEAD) return;

    // Reset per-frame flags
    this.justAttacked = false;
    this.justDied = false;
    this.justTookDamage = false;

    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;

    // Validate target
    if (this.target && (!this.target.active || this.target.hp <= 0)) {
      this.target = null;
    }

    switch (this.state) {
      case UnitState.MOVING:   this._moving(dt); break;
      case UnitState.ATTACKING: this._attacking(dt); break;
    }
  }

  _moving(dt) {
    if (!this.target) {
      // March forward
      const dir = this.team === 'player' ? -1 : 1;
      this.z += this.speed * dir * dt;
    } else {
      const d = this.distTo(this.target);
      if (d <= this.range) {
        this.state = UnitState.ATTACKING;
      } else {
        const dx = this.target.x - this.x;
        const dz = this.target.z - this.z;
        const len = Math.sqrt(dx * dx + dz * dz);
        this.x += (dx / len) * this.speed * dt;
        this.z += (dz / len) * this.speed * dt;
      }
    }
  }

  _attacking(dt) {
    if (!this.target || !this.target.active || this.target.hp <= 0) {
      this.target = null;
      this.state = UnitState.MOVING;
      return;
    }
    if (this.distTo(this.target) > this.range * 1.3) {
      this.state = UnitState.MOVING;
      return;
    }
    if (this.attackCooldown <= 0) {
      this.justAttacked = true;
      this.attackCooldown = this.attackSpeed;
      this.flashTimer = 0.1;
      return; // scene handles actual damage / projectile
    }
  }

  takeDamage(amount) {
    if (this.state === UnitState.DEAD) return;
    this.hp = Math.max(0, this.hp - amount);
    this.justTookDamage = true;
    this.lastDamageAmount = amount;
    this.flashTimer = 0.08;
    if (this.hp <= 0) this.die();
  }

  die() {
    this.state = UnitState.DEAD;
    this.active = false;
    this.target = null;
    this.justDied = true;
  }

  findTarget(enemies, towers) {
    let best = null;
    let bestDist = Infinity;

    if (this.targetPriority === 'buildings') {
      for (const t of towers) {
        if (!t.active) continue;
        const d = this.distTo(t);
        if (d < bestDist) { bestDist = d; best = t; }
      }
      if (best) { this.target = best; return; }
    }

    for (const e of enemies) {
      if (!e.active) continue;
      const d = this.distTo(e);
      if (d < bestDist) { bestDist = d; best = e; }
    }
    for (const t of towers) {
      if (!t.active) continue;
      const d = this.distTo(t);
      if (d < bestDist) { bestDist = d; best = t; }
    }
    this.target = best;
  }

  distTo(other) {
    const dx = other.x - this.x;
    const dz = other.z - this.z;
    return Math.sqrt(dx * dx + dz * dz);
  }
}
