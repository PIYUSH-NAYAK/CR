// ============================================================
// GAME MANAGER — Central game state & match logic
// Phase 5: Match system, timer, sudden death, win/lose
// Phase 7: Separated from rendering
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
    // Elixir
    this.playerElixir = ELIXIR.START;
    this.enemyElixir = ELIXIR.START;
    this.elixirRegenRate = ELIXIR.REGEN_RATE;

    // Match timer
    this.matchTime = MATCH.DURATION;
    this.overtimeTime = MATCH.OVERTIME_DURATION;
    this.matchState = MatchState.WAITING;

    // Cards — full deck, current hand
    this.playerDeck = ['knight', 'archer', 'giant', 'wizard', 'minipekka', 'skeleton', 'musketeer', 'valkyrie'];
    this.playerHand = [];
    this.nextCardIndex = 0;
    this._fillHand();

    // Score
    this.playerCrowns = 0;
    this.enemyCrowns = 0;

    // Towers destroyed tracking
    this.playerTowersDestroyed = 0;
    this.enemyTowersDestroyed = 0;

    // AI
    this.aiTimer = 0;
    this.aiInterval = 3 + Math.random() * 2; // AI plays every 3-5 seconds

    // Result
    this.winner = null;
  }

  _fillHand() {
    // Shuffle deck for initial hand
    const shuffled = [...this.playerDeck].sort(() => Math.random() - 0.5);
    this.playerHand = shuffled.slice(0, 4);
    this.nextCardIndex = 4;
    this._shuffledDeck = shuffled;
  }

  startMatch() {
    this.matchState = MatchState.PLAYING;
  }

  update(dt) {
    if (this.matchState === MatchState.PAUSED || this.matchState === MatchState.ENDED) return;
    if (this.matchState === MatchState.WAITING) return;

    // Regenerate elixir
    this.playerElixir = Math.min(ELIXIR.MAX, this.playerElixir + this.elixirRegenRate * dt);
    this.enemyElixir = Math.min(ELIXIR.MAX, this.enemyElixir + this.elixirRegenRate * dt);

    // Match timer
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

    // AI logic
    this.aiTimer -= dt;
  }

  _checkTimeUp() {
    if (this.playerCrowns !== this.enemyCrowns) {
      this._endMatch();
    } else {
      // Tied — go to overtime / sudden death
      this.matchState = MatchState.OVERTIME;
      this.elixirRegenRate = ELIXIR.REGEN_RATE_OVERTIME;
    }
  }

  _endMatch() {
    this.matchState = MatchState.ENDED;
    if (this.playerCrowns > this.enemyCrowns) {
      this.winner = 'player';
    } else if (this.enemyCrowns > this.playerCrowns) {
      this.winner = 'enemy';
    } else {
      this.winner = 'draw';
    }
  }

  canPlayCard(cardIndex) {
    if (this.matchState !== MatchState.PLAYING && this.matchState !== MatchState.OVERTIME) return false;
    if (cardIndex < 0 || cardIndex >= this.playerHand.length) return false;
    const cardKey = this.playerHand[cardIndex];
    const stats = UNIT_STATS[cardKey];
    return this.playerElixir >= stats.cost;
  }

  playCard(cardIndex) {
    if (!this.canPlayCard(cardIndex)) return null;

    const cardKey = this.playerHand[cardIndex];
    const stats = UNIT_STATS[cardKey];
    this.playerElixir -= stats.cost;

    // Replace card from deck
    const nextCard = this._shuffledDeck[this.nextCardIndex % this._shuffledDeck.length];
    this.playerHand[cardIndex] = nextCard;
    this.nextCardIndex++;

    return { key: cardKey, stats: { ...UNIT_STATS[cardKey] } };
  }

  getAIAction() {
    if (this.aiTimer > 0) return null;
    if (this.matchState !== MatchState.PLAYING && this.matchState !== MatchState.OVERTIME) return null;

    // Simple AI: pick a random affordable unit
    const affordable = Object.entries(UNIT_STATS).filter(([key, stats]) => stats.cost <= this.enemyElixir);
    if (affordable.length === 0) return null;

    const [key, stats] = affordable[Math.floor(Math.random() * affordable.length)];
    this.enemyElixir -= stats.cost;
    this.aiTimer = 2.5 + Math.random() * 3;

    return { key, stats: { ...stats } };
  }

  onTowerDestroyed(team) {
    if (team === 'enemy') {
      this.playerCrowns++;
      this.enemyTowersDestroyed++;
    } else {
      this.enemyCrowns++;
      this.playerTowersDestroyed++;
    }
  }

  onKingTowerDestroyed(team) {
    // Instant win when king tower falls
    this.matchState = MatchState.ENDED;
    this.winner = team === 'enemy' ? 'player' : 'enemy';
  }

  togglePause() {
    if (this.matchState === MatchState.PLAYING || this.matchState === MatchState.OVERTIME) {
      this.matchState = MatchState.PAUSED;
      return true;
    } else if (this.matchState === MatchState.PAUSED) {
      this.matchState = MatchState.PLAYING; // or OVERTIME — simplified
      return false;
    }
    return false;
  }

  getFormattedTime() {
    const time = this.matchState === MatchState.OVERTIME ? this.overtimeTime : this.matchTime;
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  isOvertime() {
    return this.matchState === MatchState.OVERTIME;
  }
}
