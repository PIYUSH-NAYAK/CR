// ============================================================
// PROJECTILE (Logic) — Pure state: position, velocity, target
// ============================================================

export class Projectile {
  constructor(x, z, target, damage, speed, color, splashRadius, team) {
    this.x = x;
    this.z = z;
    this.y = 1.0; // height in air
    this.target = target;
    this.targetX = target.x;
    this.targetZ = target.z;
    this.damage = damage;
    this.speed = speed;
    this.color = color;
    this.splashRadius = splashRadius;
    this.team = team;
    this.active = true;
    this.justHit = false;
  }

  update(dt) {
    if (!this.active) return;

    // Track living target
    if (this.target && this.target.active) {
      this.targetX = this.target.x;
      this.targetZ = this.target.z;
    }

    const dx = this.targetX - this.x;
    const dz = this.targetZ - this.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist < 0.3) {
      this.justHit = true;
      this.active = false;
      return;
    }

    const s = this.speed * dt;
    this.x += (dx / dist) * s;
    this.z += (dz / dist) * s;
  }
}
