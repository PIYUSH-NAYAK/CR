// ============================================================
// TOWER (Logic) — Pure game state for towers
// ============================================================

export class Tower {
  constructor(x, z, stats, team, towerType) {
    this.team = team;
    this.towerType = towerType; // 'king' | 'princess'
    this.active = true;
    this.isBuilding = true;

    this.x = x;
    this.z = z;

    this.maxHp     = stats.hp;
    this.hp        = stats.hp;
    this.damage    = stats.damage;
    this.attackSpeed = stats.attackSpeed;
    this.range     = stats.range;
    this.color     = stats.color;
    this.width     = stats.width;
    this.height    = stats.height;
    this.depth     = stats.depth;
    this.activatesOnDamage = stats.activatesOnDamage || false;

    this.isActivated = towerType !== 'king';
    this.attackCooldown = 0;
    this.target = null;

    // Renderer flags
    this.flashTimer = 0;
    this.justAttacked = false;
    this.justDied = false;
    this.justTookDamage = false;
    this.lastDamageAmount = 0;
  }

  update(dt, enemyUnits) {
    if (!this.active || !this.isActivated) return;

    this.justAttacked = false;
    this.justDied = false;
    this.justTookDamage = false;

    if (this.flashTimer > 0) this.flashTimer -= dt;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;

    // Validate target
    if (this.target && (!this.target.active || this.target.hp <= 0)) {
      this.target = null;
    }

    // Find new target in range
    if (!this.target || this.distTo(this.target) > this.range) {
      this.target = null;
      let best = null, bestD = Infinity;
      for (const e of enemyUnits) {
        if (!e.active) continue;
        const d = this.distTo(e);
        if (d <= this.range && d < bestD) { bestD = d; best = e; }
      }
      this.target = best;
    }

    if (this.target && this.attackCooldown <= 0) {
      this.justAttacked = true;
      this.attackCooldown = this.attackSpeed;
      this.flashTimer = 0.08;
    }
  }

  takeDamage(amount) {
    if (!this.active) return;
    this.hp = Math.max(0, this.hp - amount);
    this.justTookDamage = true;
    this.lastDamageAmount = amount;
    this.flashTimer = 0.08;
    if (this.activatesOnDamage && !this.isActivated) this.isActivated = true;
    if (this.hp <= 0) this.die();
  }

  die() {
    this.active = false;
    this.hp = 0;
    this.justDied = true;
  }

  distTo(other) {
    const dx = other.x - this.x;
    const dz = other.z - this.z;
    return Math.sqrt(dx * dx + dz * dz);
  }
}
