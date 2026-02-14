// ============================================================
// CONSTANTS — All game configuration in one place
// ============================================================

export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 800;

// Arena layout
export const ARENA = {
  LANE_CENTER_X: GAME_WIDTH / 2,
  BRIDGE_Y: GAME_HEIGHT / 2,
  PLAYER_SPAWN_Y: GAME_HEIGHT - 120,
  ENEMY_SPAWN_Y: 120,
  RIVER_Y: GAME_HEIGHT / 2,
  RIVER_HEIGHT: 30,
};

// Tower positions
export const TOWERS = {
  PLAYER_KING:   { x: GAME_WIDTH / 2, y: GAME_HEIGHT - 60 },
  PLAYER_LEFT:   { x: GAME_WIDTH / 2 - 100, y: GAME_HEIGHT - 140 },
  PLAYER_RIGHT:  { x: GAME_WIDTH / 2 + 100, y: GAME_HEIGHT - 140 },
  ENEMY_KING:    { x: GAME_WIDTH / 2, y: 60 },
  ENEMY_LEFT:    { x: GAME_WIDTH / 2 - 100, y: 140 },
  ENEMY_RIGHT:   { x: GAME_WIDTH / 2 + 100, y: 140 },
};

// Elixir
export const ELIXIR = {
  MAX: 10,
  START: 5,
  REGEN_RATE: 0.35,        // per second (normal)
  REGEN_RATE_OVERTIME: 0.7, // per second (sudden death / overtime)
};

// Match
export const MATCH = {
  DURATION: 180,         // 3 minutes in seconds
  OVERTIME_DURATION: 60, // 1 minute sudden death
};

// Unit stats database
export const UNIT_STATS = {
  knight: {
    name: 'Knight',
    hp: 800,
    damage: 100,
    attackSpeed: 1.2,   // seconds between attacks
    range: 40,
    speed: 60,
    cost: 3,
    type: 'melee',
    splashRadius: 0,
    color: 0x3498db,
    size: 16,
  },
  archer: {
    name: 'Archer',
    hp: 300,
    damage: 80,
    attackSpeed: 1.0,
    range: 180,
    speed: 55,
    cost: 3,
    type: 'ranged',
    splashRadius: 0,
    color: 0xe74c3c,
    size: 12,
    projectileSpeed: 300,
    projectileColor: 0xffffff,
  },
  giant: {
    name: 'Giant',
    hp: 2000,
    damage: 150,
    attackSpeed: 1.5,
    range: 40,
    speed: 35,
    cost: 5,
    type: 'melee',
    splashRadius: 0,
    targetPriority: 'buildings',
    color: 0xf39c12,
    size: 22,
  },
  wizard: {
    name: 'Wizard',
    hp: 400,
    damage: 130,
    attackSpeed: 1.4,
    range: 170,
    speed: 50,
    cost: 5,
    type: 'ranged',
    splashRadius: 50,
    color: 0x9b59b6,
    size: 14,
    projectileSpeed: 250,
    projectileColor: 0xff6600,
  },
  minipekka: {
    name: 'Mini P.E.K.K.A',
    hp: 700,
    damage: 350,
    attackSpeed: 1.8,
    range: 40,
    speed: 65,
    cost: 4,
    type: 'melee',
    splashRadius: 0,
    color: 0x2c3e50,
    size: 18,
  },
  skeleton: {
    name: 'Skeletons',
    hp: 80,
    damage: 50,
    attackSpeed: 0.8,
    range: 30,
    speed: 75,
    cost: 1,
    type: 'melee',
    splashRadius: 0,
    spawnCount: 3,
    color: 0xbdc3c7,
    size: 10,
  },
  musketeer: {
    name: 'Musketeer',
    hp: 500,
    damage: 120,
    attackSpeed: 1.1,
    range: 200,
    speed: 50,
    cost: 4,
    type: 'ranged',
    splashRadius: 0,
    color: 0xe91e63,
    size: 14,
    projectileSpeed: 350,
    projectileColor: 0xffdd00,
  },
  valkyrie: {
    name: 'Valkyrie',
    hp: 1100,
    damage: 110,
    attackSpeed: 1.5,
    range: 40,
    speed: 50,
    cost: 4,
    type: 'melee',
    splashRadius: 45,
    color: 0xff6f61,
    size: 18,
  },
};

// Tower stats
export const TOWER_STATS = {
  king: {
    hp: 2500,
    damage: 80,
    attackSpeed: 1.0,
    range: 150,
    color: 0xf1c40f,
    size: 28,
    activatesOnDamage: true,
  },
  princess: {
    hp: 1500,
    damage: 60,
    attackSpeed: 0.8,
    range: 200,
    color: 0xe67e22,
    size: 22,
  },
};

// Colors
export const COLORS = {
  PLAYER: 0x2196f3,
  ENEMY: 0xf44336,
  ARENA_BG: 0x4a7c59,
  ARENA_PATH: 0x8B7355,
  RIVER: 0x3498db,
  BRIDGE: 0x8B7355,
  ELIXIR_BAR: 0x9b59b6,
  ELIXIR_BG: 0x333333,
  CARD_BG: 0x2c3e50,
  CARD_BORDER: 0xf1c40f,
  HP_GREEN: 0x2ecc71,
  HP_RED: 0xe74c3c,
  HP_BG: 0x333333,
  UI_BG: 0x1a1a2e,
  TIMER_TEXT: '#ffffff',
};

// Particle effects
export const PARTICLES = {
  HIT_COUNT: 8,
  DEATH_COUNT: 15,
  HIT_SPEED: 120,
  DEATH_SPEED: 180,
  LIFETIME: 400,
};
