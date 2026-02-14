// ============================================================
// CONSTANTS — All game config. Positions now in 3D (X, Z ground plane)
// ============================================================

// Arena dimensions (world units on XZ plane)
export const ARENA_WIDTH = 18;
export const ARENA_DEPTH = 30;

// Tower positions { x, z }
export const TOWERS = {
  PLAYER_KING:   { x: 0,    z: 12 },
  PLAYER_LEFT:   { x: -5,   z: 9 },
  PLAYER_RIGHT:  { x: 5,    z: 9 },
  ENEMY_KING:    { x: 0,    z: -12 },
  ENEMY_LEFT:    { x: -5,   z: -9 },
  ENEMY_RIGHT:   { x: 5,    z: -9 },
};

// Spawn positions
export const SPAWN = {
  PLAYER_Z: 8,
  ENEMY_Z: -8,
};

// River
export const RIVER_Z = 0;
export const RIVER_HALF_WIDTH = 0.8;
export const BRIDGE_X = [-5, 5];

// Elixir
export const ELIXIR = {
  MAX: 10,
  START: 5,
  REGEN_RATE: 0.35,
  REGEN_RATE_OVERTIME: 0.7,
};

// Match
export const MATCH = {
  DURATION: 180,
  OVERTIME_DURATION: 60,
};

// Unit stats (speed is in world-units / sec on XZ plane)
export const UNIT_STATS = {
  knight: {
    name: 'Knight',
    hp: 800, damage: 100, attackSpeed: 1.2,
    range: 1.5, speed: 3.0, cost: 3,
    type: 'melee', splashRadius: 0,
    color: 0x3498db, height: 0.9, radius: 0.4,
  },
  archer: {
    name: 'Archer',
    hp: 300, damage: 80, attackSpeed: 1.0,
    range: 7, speed: 2.8, cost: 3,
    type: 'ranged', splashRadius: 0,
    color: 0xe74c3c, height: 0.85, radius: 0.3,
    projectileSpeed: 14, projectileColor: 0xffffff,
  },
  giant: {
    name: 'Giant',
    hp: 2000, damage: 150, attackSpeed: 1.5,
    range: 1.5, speed: 1.8, cost: 5,
    type: 'melee', splashRadius: 0,
    targetPriority: 'buildings',
    color: 0xf39c12, height: 1.4, radius: 0.55,
  },
  wizard: {
    name: 'Wizard',
    hp: 400, damage: 130, attackSpeed: 1.4,
    range: 6.5, speed: 2.5, cost: 5,
    type: 'ranged', splashRadius: 2.5,
    color: 0x9b59b6, height: 0.95, radius: 0.35,
    projectileSpeed: 12, projectileColor: 0xff6600,
  },
  minipekka: {
    name: 'Mini PEKKA',
    hp: 700, damage: 350, attackSpeed: 1.8,
    range: 1.5, speed: 3.3, cost: 4,
    type: 'melee', splashRadius: 0,
    color: 0x2c3e50, height: 1.05, radius: 0.4,
  },
  skeleton: {
    name: 'Skeletons',
    hp: 80, damage: 50, attackSpeed: 0.8,
    range: 1.2, speed: 3.8, cost: 1,
    type: 'melee', splashRadius: 0,
    spawnCount: 3,
    color: 0xbdc3c7, height: 0.55, radius: 0.25,
  },
  musketeer: {
    name: 'Musketeer',
    hp: 500, damage: 120, attackSpeed: 1.1,
    range: 8, speed: 2.5, cost: 4,
    type: 'ranged', splashRadius: 0,
    color: 0xe91e63, height: 0.9, radius: 0.3,
    projectileSpeed: 16, projectileColor: 0xffdd00,
  },
  valkyrie: {
    name: 'Valkyrie',
    hp: 1100, damage: 110, attackSpeed: 1.5,
    range: 1.5, speed: 2.5, cost: 4,
    type: 'melee', splashRadius: 2.0,
    color: 0xff6f61, height: 1.0, radius: 0.4,
  },
};

// Tower stats
export const TOWER_STATS = {
  king: {
    hp: 2500, damage: 80, attackSpeed: 1.0,
    range: 7, color: 0xf1c40f,
    width: 1.8, height: 2.5, depth: 1.8,
    activatesOnDamage: true,
  },
  princess: {
    hp: 1500, damage: 60, attackSpeed: 0.8,
    range: 8, color: 0xe67e22,
    width: 1.3, height: 2.0, depth: 1.3,
  },
};

// Camera
export const CAMERA = {
  POS: { x: 0, y: 28, z: 22 },
  LOOK_AT: { x: 0, y: 0, z: -1 },
  FOV: 40,
};

// Colors
export const COLORS = {
  PLAYER: 0x2196f3,
  ENEMY: 0xf44336,
  GROUND: 0x4a7c59,
  RIVER: 0x2980b9,
  BRIDGE: 0x8B7355,
  SKY: 0x87CEEB,
};
