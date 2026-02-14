// ============================================================
// PROJECTILE ENTITY — Ranged attack projectile
// Phase 4: Projectile system with splash support
// ============================================================

export class Projectile {
  constructor(scene, x, y, target, damage, speed, color, splashRadius, team) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.target = target;
    this.damage = damage;
    this.speed = speed;
    this.color = color;
    this.splashRadius = splashRadius;
    this.team = team;
    this.active = true;

    // Store target position in case target dies mid-flight
    this.targetX = target.x;
    this.targetY = target.y;

    // Trail
    this.trail = [];
    this.maxTrail = 5;

    this.graphics = scene.add.graphics();
  }

  update(delta) {
    if (!this.active) return;

    const dt = delta / 1000;

    // Update target position if target still alive
    if (this.target && this.target.active) {
      this.targetX = this.target.x;
      this.targetY = this.target.y;
    }

    // Move toward target position
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 8) {
      this._hit();
      return;
    }

    // Trail
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > this.maxTrail) this.trail.shift();

    const angle = Math.atan2(dy, dx);
    this.x += Math.cos(angle) * this.speed * dt;
    this.y += Math.sin(angle) * this.speed * dt;

    this.draw();
  }

  draw() {
    this.graphics.clear();

    // Trail
    for (let i = 0; i < this.trail.length; i++) {
      const alpha = (i / this.trail.length) * 0.4;
      const size = (i / this.trail.length) * 3;
      this.graphics.fillStyle(this.color, alpha);
      this.graphics.fillCircle(this.trail[i].x, this.trail[i].y, size);
    }

    // Projectile body
    this.graphics.fillStyle(this.color, 1);
    this.graphics.fillCircle(this.x, this.y, 4);
    
    // Glow
    this.graphics.fillStyle(this.color, 0.3);
    this.graphics.fillCircle(this.x, this.y, 7);
  }

  _hit() {
    if (this.splashRadius > 0) {
      this.scene.applySplashDamage(
        this.targetX, this.targetY,
        this.splashRadius,
        this.damage,
        this.team
      );
      // Splash visual
      this.scene.spawnParticles(this.targetX, this.targetY, 12, this.color, 150);
    } else {
      if (this.target && this.target.active) {
        this.target.takeDamage(this.damage, null);
      }
    }

    this.active = false;
    this.graphics.destroy();
  }

  destroy() {
    if (this.graphics) {
      this.graphics.destroy();
    }
  }
}
