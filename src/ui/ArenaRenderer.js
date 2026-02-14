// ============================================================
// ARENA RENDERER — Draws the Clash Royale arena background
// Phase 1: Arena, Phase 6: Polish
// ============================================================

import { GAME_WIDTH, GAME_HEIGHT, ARENA, COLORS } from '../constants.js';

export class ArenaRenderer {
  constructor(scene) {
    this.scene = scene;
    this.graphics = scene.add.graphics();
    this.draw();
  }

  draw() {
    const g = this.graphics;
    g.clear();

    // Main grass
    g.fillStyle(COLORS.ARENA_BG, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Grass stripes
    for (let i = 0; i < GAME_HEIGHT; i += 40) {
      g.fillStyle(i % 80 === 0 ? 0x3d6b4e : 0x4a7c59, 1);
      g.fillRect(0, i, GAME_WIDTH, 20);
    }

    // Side walls
    g.fillStyle(0x5a4a3a, 1);
    g.fillRect(0, 0, 20, GAME_HEIGHT);
    g.fillRect(GAME_WIDTH - 20, 0, 20, GAME_HEIGHT);

    // Lane paths
    g.fillStyle(COLORS.ARENA_PATH, 0.3);
    g.fillRect(GAME_WIDTH / 2 - 60, 0, 120, GAME_HEIGHT);

    // River
    g.fillStyle(COLORS.RIVER, 0.6);
    g.fillRect(20, ARENA.RIVER_Y - ARENA.RIVER_HEIGHT / 2, GAME_WIDTH - 40, ARENA.RIVER_HEIGHT);
    
    // River wave effect
    for (let x = 20; x < GAME_WIDTH - 20; x += 15) {
      g.fillStyle(0x5dade2, 0.4);
      g.fillCircle(x, ARENA.RIVER_Y, 5);
    }

    // Bridges
    const bridgeWidth = 50;
    const bridgeHeight = ARENA.RIVER_HEIGHT + 12;
    
    // Left bridge
    g.fillStyle(COLORS.BRIDGE, 1);
    g.fillRect(
      GAME_WIDTH / 2 - 120 - bridgeWidth / 2,
      ARENA.RIVER_Y - bridgeHeight / 2,
      bridgeWidth,
      bridgeHeight
    );
    g.lineStyle(2, 0x6B5B4C, 1);
    g.strokeRect(
      GAME_WIDTH / 2 - 120 - bridgeWidth / 2,
      ARENA.RIVER_Y - bridgeHeight / 2,
      bridgeWidth,
      bridgeHeight
    );

    // Right bridge
    g.fillStyle(COLORS.BRIDGE, 1);
    g.fillRect(
      GAME_WIDTH / 2 + 120 - bridgeWidth / 2,
      ARENA.RIVER_Y - bridgeHeight / 2,
      bridgeWidth,
      bridgeHeight
    );
    g.lineStyle(2, 0x6B5B4C, 1);
    g.strokeRect(
      GAME_WIDTH / 2 + 120 - bridgeWidth / 2,
      ARENA.RIVER_Y - bridgeHeight / 2,
      bridgeWidth,
      bridgeHeight
    );

    // Territory divider lines
    g.lineStyle(1, 0xffffff, 0.1);
    g.lineBetween(20, ARENA.RIVER_Y - 40, GAME_WIDTH - 20, ARENA.RIVER_Y - 40);
    g.lineBetween(20, ARENA.RIVER_Y + 40, GAME_WIDTH - 20, ARENA.RIVER_Y + 40);

    // Tower platforms
    this._drawPlatform(g, GAME_WIDTH / 2, GAME_HEIGHT - 60, 35, 0x3a5a3a);     // Player king
    this._drawPlatform(g, GAME_WIDTH / 2 - 100, GAME_HEIGHT - 140, 28, 0x3a5a3a); // Player left
    this._drawPlatform(g, GAME_WIDTH / 2 + 100, GAME_HEIGHT - 140, 28, 0x3a5a3a); // Player right
    this._drawPlatform(g, GAME_WIDTH / 2, 60, 35, 0x5a3a3a);                    // Enemy king
    this._drawPlatform(g, GAME_WIDTH / 2 - 100, 140, 28, 0x5a3a3a);             // Enemy left
    this._drawPlatform(g, GAME_WIDTH / 2 + 100, 140, 28, 0x5a3a3a);             // Enemy right

    // Set depth to be behind everything
    g.setDepth(-10);
  }

  _drawPlatform(g, x, y, size, color) {
    g.fillStyle(color, 0.5);
    g.fillCircle(x, y, size + 4);
    g.lineStyle(1, 0x888888, 0.3);
    g.strokeCircle(x, y, size + 4);
  }

  destroy() {
    this.graphics.destroy();
  }
}
