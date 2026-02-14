// ============================================================
// PARTICLE SYSTEM — Visual feedback particles
// Phase 6: Polish & Game Feel
// ============================================================

export class Particle {
  constructor(scene, x, y, color, speed) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.color = color;
    this.active = true;
    
    const angle = Math.random() * Math.PI * 2;
    const spd = speed * (0.5 + Math.random() * 0.5);
    this.vx = Math.cos(angle) * spd;
    this.vy = Math.sin(angle) * spd;
    
    this.life = 0.3 + Math.random() * 0.3;
    this.maxLife = this.life;
    this.size = 2 + Math.random() * 4;
    
    this.graphics = scene.add.graphics();
  }

  update(delta) {
    if (!this.active) return;

    const dt = delta / 1000;
    this.life -= dt;

    if (this.life <= 0) {
      this.active = false;
      this.graphics.destroy();
      return;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 200 * dt; // gravity

    const alpha = this.life / this.maxLife;
    const size = this.size * alpha;

    this.graphics.clear();
    this.graphics.fillStyle(this.color, alpha);
    this.graphics.fillCircle(this.x, this.y, size);
  }

  destroy() {
    if (this.graphics) {
      this.graphics.destroy();
    }
  }
}

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
  }

  spawn(x, y, count, color, speed) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(this.scene, x, y, color, speed));
    }
  }

  update(delta) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update(delta);
      if (!p.active) {
        this.particles.splice(i, 1);
      }
    }
  }

  destroy() {
    for (const p of this.particles) {
      p.destroy();
    }
    this.particles = [];
  }
}
