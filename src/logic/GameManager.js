// ============================================================
// GAME MANAGER — Pure game logic: elixir, timer, AI, cards
// No rendering code here — completely separated
// ============================================================

import { ELIXIR, MATCH, UNIT_STATS } from '../constants.js';

export const MatchState = {
  WAITING: 'WAITING',
  PLAYING: 'PLAYING',
  OVERTIME: 'OVERTIME',
  ENDED: 'ENDED',
  PAUSED: 'PAUSED',
};

export class GameManager {
  constructor() {
    this.reset();
  }

  reset() {
    this.playerElixir = ELIXIR.START;
    this.enemyElixir = ELIXIR.START;
    this.elixirRegenRate = ELIXIR.REGEN_RATE;
    this.matchTime = MATCH.DURATION;
    this.overtimeTime = MATCH.OVERTIME_DURATION;
    this.matchState = MatchState.WAITING;

    this.playerDeck = ['knight','archer','giant','wizard','minipekka','skeleton','musketeer','valkyrie'];
    this.playerHand = [];
    this.nextCardIndex = 0;
    this._fillHand();

    this.playerCrowns = 0;
    this.enemyCrowns = 0;
    this.winner = null;

    this.aiTimer = 0;
  }

  _fillHand() {
    this._shuffled = [...this.playerDeck].sort(() => Math.random() - 0.5);
    this.playerHand = this._shuffled.slice(0, 4);
    this.nextCardIndex = 4;
  }

  startMatch() {
    this.matchState = MatchState.PLAYING;
  }

  update(dt) {
    if (this.matchState === MatchState.PAUSED ||
        this.matchState === MatchState.ENDED ||
        this.matchState === MatchState.WAITING) return;

    // Elixir regen
    this.playerElixir = Math.min(ELIXIR.MAX, this.playerElixir + this.elixirRegenRate * dt);
    this.enemyElixir  = Math.min(ELIXIR.MAX, this.enemyElixir  + this.elixirRegenRate * dt);

    // Timer
    if (this.matchState === MatchState.PLAYING) {
      this.matchTime -= dt;
      if (this.matchTime <= 0) {
        this.matchTime = 0;
        this._checkTimeUp();
      }
    } else if (this.matchState === MatchState.OVERTIME) {
      this.overtimeTime -= dt;
      if (this.overtimeTime <= 0) {
        this.overtimeTime = 0;
        this._endMatch();
      }
    }

    this.aiTimer -= dt;
  }

  _checkTimeUp() {
    if (this.playerCrowns !== this.enemyCrowns) {
      this._endMatch();
    } else {
      this.matchState = MatchState.OVERTIME;
      this.elixirRegenRate = ELIXIR.REGEN_RATE_OVERTIME;
    }
  }

  _endMatch() {
    this.matchState = MatchState.ENDED;
    if (this.playerCrowns > this.enemyCrowns) this.winner = 'player';
    else if (this.enemyCrowns > this.playerCrowns) this.winner = 'enemy';
    else this.winner = 'draw';
  }

  canPlayCard(i) {
    if (this.matchState !== MatchState.PLAYING && this.matchState !== MatchState.OVERTIME) return false;
    if (i < 0 || i >= this.playerHand.length) return false;
    return this.playerElixir >= UNIT_STATS[this.playerHand[i]].cost;
  }

  playCard(i) {
    if (!this.canPlayCard(i)) return null;
    const key = this.playerHand[i];
    this.playerElixir -= UNIT_STATS[key].cost;
    const next = this._shuffled[this.nextCardIndex % this._shuffled.length];
    this.playerHand[i] = next;
    this.nextCardIndex++;
    return { key, stats: { ...UNIT_STATS[key] } };
  }

  getAIAction() {
    if (this.aiTimer > 0) return null;
    if (this.matchState !== MatchState.PLAYING && this.matchState !== MatchState.OVERTIME) return null;
    const affordable = Object.entries(UNIT_STATS).filter(([, s]) => s.cost <= this.enemyElixir);
    if (!affordable.length) return null;
    const [key, stats] = affordable[Math.floor(Math.random() * affordable.length)];
    this.enemyElixir -= stats.cost;
    this.aiTimer = 2.5 + Math.random() * 3;
    return { key, stats: { ...stats } };
  }

  onTowerDestroyed(team) {
    if (team === 'enemy') this.playerCrowns++;
    else this.enemyCrowns++;
  }

  onKingDestroyed(team) {
    this.matchState = MatchState.ENDED;
    this.winner = team === 'enemy' ? 'player' : 'enemy';
  }

  togglePause() {
    if (this.matchState === MatchState.PLAYING || this.matchState === MatchState.OVERTIME) {
      this.matchState = MatchState.PAUSED;
    } else if (this.matchState === MatchState.PAUSED) {
      this.matchState = MatchState.PLAYING;
    }
  }

  getFormattedTime() {
    const t = this.matchState === MatchState.OVERTIME ? this.overtimeTime : this.matchTime;
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}
