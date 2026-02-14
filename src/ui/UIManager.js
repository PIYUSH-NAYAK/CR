// ============================================================
// UI MANAGER — Cards, elixir bar, timer, score, overlays
// Phase 3: Card UI & Elixir, Phase 5: Timer/Score, Phase 6: Polish
// ============================================================

import { GAME_WIDTH, GAME_HEIGHT, ELIXIR, COLORS, UNIT_STATS } from '../constants.js';
import { MatchState } from '../systems/GameManager.js';

const UI_HEIGHT = 130;
const CARD_WIDTH = 70;
const CARD_HEIGHT = 85;
const CARD_GAP = 8;
const CARD_Y = GAME_HEIGHT - CARD_HEIGHT - 10;
const ELIXIR_BAR_Y = CARD_Y - 22;

export class UIManager {
  constructor(scene, gameManager) {
    this.scene = scene;
    this.gm = gameManager;

    // Card hover state
    this.hoveredCard = -1;
    this.cardAreas = [];

    // Create UI elements
    this._createBackground();
    this._createElixirBar();
    this._createCards();
    this._createTimer();
    this._createScoreDisplay();
    this._createOverlay();
    this._createPauseButton();
    this._createSoundButton();

    // Set up input
    this._setupInput();
  }

  _createBackground() {
    this.bgGraphics = this.scene.add.graphics();
    this.bgGraphics.setDepth(50);
    this.bgGraphics.fillStyle(COLORS.UI_BG, 0.95);
    this.bgGraphics.fillRect(0, GAME_HEIGHT - UI_HEIGHT, GAME_WIDTH, UI_HEIGHT);
    this.bgGraphics.lineStyle(2, 0x444444, 1);
    this.bgGraphics.lineBetween(0, GAME_HEIGHT - UI_HEIGHT, GAME_WIDTH, GAME_HEIGHT - UI_HEIGHT);
  }

  _createElixirBar() {
    this.elixirBg = this.scene.add.graphics();
    this.elixirBg.setDepth(51);
    this.elixirFill = this.scene.add.graphics();
    this.elixirFill.setDepth(52);

    this.elixirText = this.scene.add.text(GAME_WIDTH / 2, ELIXIR_BAR_Y, '', {
      fontSize: '13px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5, 0.5).setDepth(53);
  }

  _createCards() {
    this.cardGraphics = this.scene.add.graphics();
    this.cardGraphics.setDepth(52);
    this.cardTexts = [];
    this.cardCostTexts = [];

    const totalWidth = 4 * CARD_WIDTH + 3 * CARD_GAP;
    const startX = (GAME_WIDTH - totalWidth) / 2;

    for (let i = 0; i < 4; i++) {
      const cx = startX + i * (CARD_WIDTH + CARD_GAP) + CARD_WIDTH / 2;
      const cy = CARD_Y + CARD_HEIGHT / 2;

      // Card name
      const txt = this.scene.add.text(cx, cy - 8, '', {
        fontSize: '10px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 1,
        align: 'center',
        wordWrap: { width: CARD_WIDTH - 8 },
      }).setOrigin(0.5, 0.5).setDepth(54);
      this.cardTexts.push(txt);

      // Cost text
      const costTxt = this.scene.add.text(cx, cy + 25, '', {
        fontSize: '14px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: '#e0b0ff',
        stroke: '#000000',
        strokeThickness: 2,
      }).setOrigin(0.5, 0.5).setDepth(54);
      this.cardCostTexts.push(costTxt);

      // Store card area for hit testing
      this.cardAreas.push({
        x: startX + i * (CARD_WIDTH + CARD_GAP),
        y: CARD_Y,
        w: CARD_WIDTH,
        h: CARD_HEIGHT,
        index: i,
      });
    }
  }

  _createTimer() {
    this.timerText = this.scene.add.text(GAME_WIDTH / 2, 16, '', {
      fontSize: '22px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: COLORS.TIMER_TEXT,
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5).setDepth(60);

    this.overtimeText = this.scene.add.text(GAME_WIDTH / 2, 38, '', {
      fontSize: '12px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ff6666',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5, 0.5).setDepth(60);
  }

  _createScoreDisplay() {
    this.scoreText = this.scene.add.text(GAME_WIDTH / 2, 54, '', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5, 0.5).setDepth(60);
  }

  _createOverlay() {
    this.overlay = this.scene.add.graphics();
    this.overlay.setDepth(100);
    this.overlay.setVisible(false);

    this.overlayTitle = this.scene.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 50, '', {
      fontSize: '36px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5).setDepth(101).setVisible(false);

    this.overlaySubtitle = this.scene.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, '', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#cccccc',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5, 0.5).setDepth(101).setVisible(false);

    this.overlayButton = this.scene.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 60, '', {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 3,
      backgroundColor: '#333333',
      padding: { x: 20, y: 10 },
    }).setOrigin(0.5, 0.5).setDepth(101).setVisible(false).setInteractive({ useHandCursor: true });
  }

  _createPauseButton() {
    this.pauseBtn = this.scene.add.text(GAME_WIDTH - 40, 14, '⏸', {
      fontSize: '20px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5, 0.5).setDepth(60).setInteractive({ useHandCursor: true });

    this.pauseBtn.on('pointerdown', () => {
      this.scene.togglePause();
    });
  }

  _createSoundButton() {
    this.soundBtn = this.scene.add.text(40, 14, '🔊', {
      fontSize: '20px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5, 0.5).setDepth(60).setInteractive({ useHandCursor: true });

    this.soundBtn.on('pointerdown', () => {
      const enabled = this.scene.toggleSound();
      this.soundBtn.setText(enabled ? '🔊' : '🔇');
    });
  }

  _setupInput() {
    this.scene.input.on('pointerdown', (pointer) => {
      if (this.gm.matchState === MatchState.ENDED) return;
      if (this.gm.matchState === MatchState.WAITING) return;

      for (const area of this.cardAreas) {
        if (
          pointer.x >= area.x && pointer.x <= area.x + area.w &&
          pointer.y >= area.y && pointer.y <= area.y + area.h
        ) {
          this.scene.onCardClicked(area.index);
          return;
        }
      }
    });

    this.scene.input.on('pointermove', (pointer) => {
      this.hoveredCard = -1;
      for (const area of this.cardAreas) {
        if (
          pointer.x >= area.x && pointer.x <= area.x + area.w &&
          pointer.y >= area.y && pointer.y <= area.y + area.h
        ) {
          this.hoveredCard = area.index;
          break;
        }
      }
    });
  }

  update() {
    this._updateElixirBar();
    this._updateCards();
    this._updateTimer();
    this._updateScore();
    this._updateOverlay();
  }

  _updateElixirBar() {
    const barWidth = GAME_WIDTH - 40;
    const barHeight = 14;
    const barX = 20;
    const ratio = this.gm.playerElixir / ELIXIR.MAX;

    this.elixirBg.clear();
    this.elixirBg.fillStyle(COLORS.ELIXIR_BG, 0.8);
    this.elixirBg.fillRoundedRect(barX, ELIXIR_BAR_Y - barHeight / 2, barWidth, barHeight, 4);

    this.elixirFill.clear();
    this.elixirFill.fillStyle(COLORS.ELIXIR_BAR, 1);
    if (ratio > 0) {
      this.elixirFill.fillRoundedRect(barX, ELIXIR_BAR_Y - barHeight / 2, barWidth * ratio, barHeight, 4);
    }

    // Segment lines
    for (let i = 1; i < ELIXIR.MAX; i++) {
      const sx = barX + (barWidth * i) / ELIXIR.MAX;
      this.elixirBg.lineStyle(1, 0x555555, 0.5);
      this.elixirBg.lineBetween(sx, ELIXIR_BAR_Y - barHeight / 2, sx, ELIXIR_BAR_Y + barHeight / 2);
    }

    this.elixirText.setText(`⚡ ${Math.floor(this.gm.playerElixir)} / ${ELIXIR.MAX}`);
  }

  _updateCards() {
    this.cardGraphics.clear();

    const totalWidth = 4 * CARD_WIDTH + 3 * CARD_GAP;
    const startX = (GAME_WIDTH - totalWidth) / 2;

    for (let i = 0; i < 4; i++) {
      const cardKey = this.gm.playerHand[i];
      if (!cardKey) continue;

      const stats = UNIT_STATS[cardKey];
      const canAfford = this.gm.playerElixir >= stats.cost;
      const isHovered = this.hoveredCard === i;
      const cx = startX + i * (CARD_WIDTH + CARD_GAP);
      const cy = CARD_Y;
      const offsetY = isHovered && canAfford ? -5 : 0;

      // Card background
      const bgColor = canAfford ? 0x2c3e50 : 0x1a1a1a;
      this.cardGraphics.fillStyle(bgColor, canAfford ? 1 : 0.6);
      this.cardGraphics.fillRoundedRect(cx, cy + offsetY, CARD_WIDTH, CARD_HEIGHT, 6);

      // Border
      const borderColor = canAfford ? (isHovered ? 0xffd700 : 0xf1c40f) : 0x555555;
      this.cardGraphics.lineStyle(canAfford ? 2 : 1, borderColor, canAfford ? 1 : 0.4);
      this.cardGraphics.strokeRoundedRect(cx, cy + offsetY, CARD_WIDTH, CARD_HEIGHT, 6);

      // Unit color preview circle
      this.cardGraphics.fillStyle(stats.color, canAfford ? 1 : 0.4);
      this.cardGraphics.fillCircle(cx + CARD_WIDTH / 2, cy + 25 + offsetY, 12);

      // Type indicator
      if (stats.type === 'ranged') {
        this.cardGraphics.fillStyle(0xffffff, 0.7);
        this.cardGraphics.fillCircle(cx + CARD_WIDTH / 2, cy + 21 + offsetY, 2);
      }

      // Update text
      this.cardTexts[i].setText(stats.name);
      this.cardTexts[i].setY(cy + CARD_HEIGHT / 2 + offsetY + 2);
      this.cardTexts[i].setAlpha(canAfford ? 1 : 0.4);

      this.cardCostTexts[i].setText(`⚡${stats.cost}`);
      this.cardCostTexts[i].setY(cy + CARD_HEIGHT - 14 + offsetY);
      this.cardCostTexts[i].setAlpha(canAfford ? 1 : 0.4);
    }
  }

  _updateTimer() {
    this.timerText.setText(this.gm.getFormattedTime());

    if (this.gm.isOvertime()) {
      this.overtimeText.setText('⚡ SUDDEN DEATH ⚡');
      this.timerText.setColor('#ff6666');
    } else {
      this.overtimeText.setText('');
      // Flash timer when < 30 seconds
      if (this.gm.matchTime < 30 && this.gm.matchState === MatchState.PLAYING) {
        const flash = Math.sin(Date.now() / 200) > 0;
        this.timerText.setColor(flash ? '#ff4444' : '#ffffff');
      } else {
        this.timerText.setColor('#ffffff');
      }
    }
  }

  _updateScore() {
    this.scoreText.setText(`👑 ${this.gm.playerCrowns}  —  ${this.gm.enemyCrowns} 👑`);
  }

  _updateOverlay() {
    if (this.gm.matchState === MatchState.WAITING) {
      this._showOverlay('⚔️ CLASH ROYALE ⚔️', 'Click "BATTLE!" to start', 'BATTLE!', () => {
        this.scene.startMatch();
      });
    } else if (this.gm.matchState === MatchState.PAUSED) {
      this._showOverlay('⏸ PAUSED', '', 'RESUME', () => {
        this.scene.togglePause();
      });
    } else if (this.gm.matchState === MatchState.ENDED) {
      let title, subtitle;
      if (this.gm.winner === 'player') {
        title = '🏆 VICTORY!';
        subtitle = `${this.gm.playerCrowns} — ${this.gm.enemyCrowns}`;
      } else if (this.gm.winner === 'enemy') {
        title = '💀 DEFEAT';
        subtitle = `${this.gm.playerCrowns} — ${this.gm.enemyCrowns}`;
      } else {
        title = '🤝 DRAW';
        subtitle = 'No winner this time';
      }
      this._showOverlay(title, subtitle, 'PLAY AGAIN', () => {
        this.scene.restartMatch();
      });
    } else {
      this._hideOverlay();
    }
  }

  _showOverlay(title, subtitle, buttonText, onClick) {
    this.overlay.clear();
    this.overlay.fillStyle(0x000000, 0.7);
    this.overlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.overlay.setVisible(true);

    this.overlayTitle.setText(title).setVisible(true);
    this.overlaySubtitle.setText(subtitle).setVisible(true);
    this.overlayButton.setText(buttonText).setVisible(true);
    this.overlayButton.removeAllListeners('pointerdown');
    this.overlayButton.on('pointerdown', onClick);
  }

  _hideOverlay() {
    this.overlay.setVisible(false);
    this.overlayTitle.setVisible(false);
    this.overlaySubtitle.setVisible(false);
    this.overlayButton.setVisible(false);
  }

  destroy() {
    this.bgGraphics.destroy();
    this.elixirBg.destroy();
    this.elixirFill.destroy();
    this.elixirText.destroy();
    this.cardGraphics.destroy();
    this.cardTexts.forEach(t => t.destroy());
    this.cardCostTexts.forEach(t => t.destroy());
    this.timerText.destroy();
    this.overtimeText.destroy();
    this.scoreText.destroy();
    this.overlay.destroy();
    this.overlayTitle.destroy();
    this.overlaySubtitle.destroy();
    this.overlayButton.destroy();
    this.pauseBtn.destroy();
    this.soundBtn.destroy();
  }
}
