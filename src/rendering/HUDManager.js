// ============================================================
// HUD MANAGER — Updates HTML overlay UI from game state
// Cards, elixir bar, timer, score, overlay
// ============================================================

import { ELIXIR, UNIT_STATS } from '../constants.js';
import { MatchState } from '../logic/GameManager.js';

export class HUDManager {
  constructor(gameManager) {
    this.gm = gameManager;

    // Cache DOM elements
    this.elTimer       = document.getElementById('timer');
    this.elScore       = document.getElementById('score');
    this.elOvertimeLabel = document.getElementById('overtime-label');
    this.elElixirFill  = document.getElementById('elixir-fill');
    this.elElixirText  = document.getElementById('elixir-text');
    this.elCardTray    = document.getElementById('card-tray');
    this.elOverlay     = document.getElementById('overlay');
    this.elOverlayTitle = document.getElementById('overlay-title');
    this.elOverlaySub  = document.getElementById('overlay-sub');
    this.elOverlayBtn  = document.getElementById('overlay-btn');
    this.elBtnPause    = document.getElementById('btn-pause');
    this.elBtnSound    = document.getElementById('btn-sound');

    // Card click callback
    this.onCardClick = null;

    // Build initial cards
    this._buildCards();
  }

  _buildCards() {
    this.elCardTray.innerHTML = '';
    this.cardEls = [];

    for (let i = 0; i < 4; i++) {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-hotkey">${i + 1}</div>
        <div class="card-icon"></div>
        <div class="card-name"></div>
        <div class="card-cost"></div>
      `;
      card.addEventListener('click', () => {
        if (this.onCardClick) this.onCardClick(i);
      });
      this.elCardTray.appendChild(card);
      this.cardEls.push(card);
    }
  }

  update() {
    // Elixir
    const ratio = this.gm.playerElixir / ELIXIR.MAX;
    this.elElixirFill.style.width = `${ratio * 100}%`;
    this.elElixirText.textContent = `⚡ ${Math.floor(this.gm.playerElixir)} / ${ELIXIR.MAX}`;

    // Cards
    for (let i = 0; i < 4; i++) {
      const key = this.gm.playerHand[i];
      if (!key) continue;
      const stats = UNIT_STATS[key];
      const el = this.cardEls[i];
      const canAfford = this.gm.playerElixir >= stats.cost;

      el.querySelector('.card-icon').style.background = '#' + stats.color.toString(16).padStart(6, '0');
      el.querySelector('.card-name').textContent = stats.name;
      el.querySelector('.card-cost').textContent = `⚡${stats.cost}`;
      el.classList.toggle('disabled', !canAfford);
    }

    // Timer
    this.elTimer.textContent = this.gm.getFormattedTime();
    const isOT = this.gm.matchState === MatchState.OVERTIME;
    this.elTimer.classList.toggle('overtime', isOT);
    this.elOvertimeLabel.style.display = isOT ? 'inline' : 'none';

    // Flash timer < 30s
    if (!isOT && this.gm.matchTime < 30 && this.gm.matchState === MatchState.PLAYING) {
      this.elTimer.style.color = Math.sin(Date.now() / 200) > 0 ? '#ff4444' : '#ffffff';
    } else if (!isOT) {
      this.elTimer.style.color = '';
    }

    // Score
    this.elScore.textContent = `👑 ${this.gm.playerCrowns} — ${this.gm.enemyCrowns} 👑`;

    // Overlay
    this._updateOverlay();
  }

  _updateOverlay() {
    const s = this.gm.matchState;

    if (s === MatchState.WAITING) {
      this._showOverlay('⚔️ CLASH ROYALE 3D ⚔️', 'Click BATTLE to start', 'BATTLE!');
    } else if (s === MatchState.PAUSED) {
      this._showOverlay('⏸ PAUSED', '', 'RESUME');
    } else if (s === MatchState.ENDED) {
      let title, sub;
      if (this.gm.winner === 'player') { title = '🏆 VICTORY!'; sub = `${this.gm.playerCrowns} — ${this.gm.enemyCrowns}`; }
      else if (this.gm.winner === 'enemy') { title = '💀 DEFEAT'; sub = `${this.gm.playerCrowns} — ${this.gm.enemyCrowns}`; }
      else { title = '🤝 DRAW'; sub = 'No winner this time'; }
      this._showOverlay(title, sub, 'PLAY AGAIN');
    } else {
      this.elOverlay.classList.add('hidden');
    }
  }

  _showOverlay(title, sub, btn) {
    this.elOverlay.classList.remove('hidden');
    this.elOverlayTitle.textContent = title;
    this.elOverlaySub.textContent = sub;
    this.elOverlayBtn.textContent = btn;
  }

  /** Wire up the overlay button callback */
  setOverlayAction(fn) {
    this.elOverlayBtn.onclick = fn;
  }
}
