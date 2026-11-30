// The Bolt House - Core Game Engine & Controller
import { generateLevel, LEVEL_SPECS } from './levels.js';
import { isMoveLegal, isBoardSolved, isBoltSolved, getNextHint, cloneBolts } from './solver.js';
import { WHISPERS, LAST_LOGS } from './whispers.js';
import { t, getLanguage, setLanguage } from './i18n.js';
import {
  isSoundEnabled,
  toggleSound,
  playLiftSound,
  playDropSound,
  playBoltTightenedSound,
  playLevelWinSound,
  playHeartbeatSound,
  playCursedTremorSound
} from './audio.js';
import {
  renderGameShell,
  renderBoard,
  updateHUD,
  updateLampsRack,
  showWhisper,
  announceLive,
  renderLevelMenu,
  renderFinalReveal
} from './render.js';

export class BoltHouseGame {
  constructor(container, urlMetadata) {
    this.container = container;
    this.urlMetadata = urlMetadata;
    this.baseSeed = urlMetadata.seed;

    this.currentLevel = 1;
    this.maxUnlockedLevel = 1;
    this.bolts = [];
    this.capacity = 3;
    this.spec = null;

    this.selectedBoltIndex = null;
    this.moveHistory = [];
    this.moveCount = 0;
    this.bestMoves = 0;
    this.streakCount = 0;

    this.revealedNuts = new Set();
    this.cursedBoltIndex = -1;
    this.rustedBoltIndex = -1;
    this.rustedUnlocked = false;
    this.foggedBoltIndex = -1;

    this.hintsRemaining = 3;
    this.peekAvailable = false;
    this.peekActive = false;

    this.calmMode = false;
    this.highContrast = false;
    this.candleRemaining = 0;
    this.candleTimer = null;
    this.candleWarned50 = false;
    this.candleWarned25 = false;
    this.candleWarned10 = false;

    this.isNearWin = false;
    this.gameCompleted = false;

    this.loadPreferences();
  }

  loadPreferences() {
    try {
      const savedMax = localStorage.getItem('bolt_house_max_unlocked');
      if (savedMax) {
        this.maxUnlockedLevel = Math.max(1, Math.min(12, parseInt(savedMax, 10)));
      }
      const savedCalm = localStorage.getItem('bolt_house_calm_mode');
      if (savedCalm === 'true') {
        this.calmMode = true;
      }
    } catch {}
  }

  savePreferences() {
    try {
      localStorage.setItem('bolt_house_max_unlocked', this.maxUnlockedLevel.toString());
      localStorage.setItem('bolt_house_calm_mode', this.calmMode ? 'true' : 'false');
    } catch {}
  }

  init() {
    renderGameShell(this.container);
    this.attachEventListeners();
    this.loadLevel(this.currentLevel);
  }

  attachEventListeners() {
    // Controls toolbar
    document.getElementById('btn-undo')?.addEventListener('click', () => this.undoMove());
    document.getElementById('btn-restart')?.addEventListener('click', () => this.restartLevel());
    document.getElementById('btn-hint')?.addEventListener('click', () => this.triggerHint());
    document.getElementById('btn-peek')?.addEventListener('click', () => this.triggerPeek());
    document.getElementById('btn-skip')?.addEventListener('click', () => this.skipAllLevels());
    document.getElementById('btn-level-menu')?.addEventListener('click', () => {
      renderLevelMenu(this.maxUnlockedLevel, (lvl) => this.loadLevel(lvl));
    });

    // Preferences & Toggles
    const calmBtn = document.getElementById('btn-toggle-calm');
    calmBtn?.addEventListener('click', () => {
      this.calmMode = !this.calmMode;
      calmBtn.classList.toggle('active', this.calmMode);
      calmBtn.setAttribute('aria-pressed', this.calmMode ? 'true' : 'false');
      this.savePreferences();
      updateHUD(this);
    });

    const contrastBtn = document.getElementById('btn-toggle-contrast');
    contrastBtn?.addEventListener('click', () => {
      this.highContrast = !this.highContrast;
      document.body.classList.toggle('high-contrast-mode', this.highContrast);
      contrastBtn.classList.toggle('active', this.highContrast);
      contrastBtn.setAttribute('aria-pressed', this.highContrast ? 'true' : 'false');
      renderBoard(this, (idx) => this.handleBoltClick(idx));
    });

    const soundBtn = document.getElementById('btn-toggle-sound');
    soundBtn?.addEventListener('click', () => {
      const active = toggleSound();
      soundBtn.classList.toggle('active', active);
      soundBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      const label = document.getElementById('sound-label');
      if (label) label.textContent = active ? t('sound_on') : t('sound_off');
    });

    const langSelect = document.getElementById('select-lang');
    langSelect?.addEventListener('change', (e) => {
      setLanguage(e.target.value);
      this.refreshLanguageStrings();
    });

    // Keyboard support
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      const key = e.key.toLowerCase();
      if (key === 'u') {
        e.preventDefault();
        this.undoMove();
      } else if (key === 'r') {
        e.preventDefault();
        this.restartLevel();
      } else if (key === 'h') {
        e.preventDefault();
        this.triggerHint();
      } else if (key === 'escape') {
        if (this.selectedBoltIndex !== null) {
          e.preventDefault();
          this.selectedBoltIndex = null;
          renderBoard(this, (idx) => this.handleBoltClick(idx));
          announceLive('Selection cancelled.');
        }
      }
    });
  }

  refreshLanguageStrings() {
    // Re-render Shell
    renderGameShell(this.container);
    this.attachEventListeners();
    updateLampsRack(this.currentLevel, this.maxUnlockedLevel);
    updateHUD(this);
    renderBoard(this, (idx) => this.handleBoltClick(idx));
  }

  loadLevel(levelNum) {
    this.stopCandleTimer();
    this.currentLevel = levelNum;
    this.selectedBoltIndex = null;
    this.moveHistory = [];
    this.moveCount = 0;
    this.streakCount = 0;
    this.hintsRemaining = 3;
    this.peekAvailable = false;
    this.peekActive = false;
    this.rustedUnlocked = false;
    this.candleWarned50 = false;
    this.candleWarned25 = false;
    this.candleWarned10 = false;
    this.isNearWin = false;

    // Load best score for level from storage
    try {
      const savedBest = localStorage.getItem(`bolt_house_best_lvl_${levelNum}`);
      this.bestMoves = savedBest ? parseInt(savedBest, 10) : 0;
    } catch {
      this.bestMoves = 0;
    }

    // Generate level board
    const gen = generateLevel(levelNum, this.baseSeed);
    this.spec = gen.spec;
    this.bolts = gen.bolts;
    this.capacity = gen.capacity;
    this.cursedBoltIndex = gen.cursedBoltIndex;
    this.rustedBoltIndex = gen.rustedBoltIndex;
    this.foggedBoltIndex = gen.foggedBoltIndex;

    // Initialize revealed nuts: top nut of each non-fogged bolt is initially revealed
    this.revealedNuts = new Set();
    this.bolts.forEach((bolt, idx) => {
      if (bolt.length > 0 && idx !== this.foggedBoltIndex) {
        this.revealedNuts.add(bolt[bolt.length - 1].id);
      }
    });

    // Candle setup
    if (this.spec.candle) {
      this.candleRemaining = this.spec.candle;
      if (!this.calmMode) {
        this.startCandleTimer();
      }
    }

    updateLampsRack(this.currentLevel, this.maxUnlockedLevel);
    updateHUD(this);
    renderBoard(this, (idx) => this.handleBoltClick(idx));

    // Announce level start
    const levelName = `Level ${this.currentLevel}: ${this.spec.colors} colors, ${this.bolts.length} bolts.`;
    announceLive(levelName);
    showWhisper(`Level ${this.currentLevel} engaged. ${this.spec.cursed ? t('cursed_bolt_warning') : 'Restore the connections.'}`);
  }

  startCandleTimer() {
    this.stopCandleTimer();
    this.candleTimer = setInterval(() => {
      if (document.hidden) return; // pause if tab is hidden

      this.candleRemaining -= 1;
      updateHUD(this);

      const ratio = this.candleRemaining / this.spec.candle;
      if (ratio <= 0.5 && !this.candleWarned50) {
        this.candleWarned50 = true;
        this.triggerWhisper('candle_50');
      } else if (ratio <= 0.25 && !this.candleWarned25) {
        this.candleWarned25 = true;
        this.triggerWhisper('candle_25');
      } else if (ratio <= 0.1 && !this.candleWarned10) {
        this.candleWarned10 = true;
        this.triggerWhisper('candle_10');
      }

      if (this.candleRemaining <= 0) {
        this.stopCandleTimer();
        this.handleCandleExtinguished();
      }
    }, 1000);
  }

  stopCandleTimer() {
    if (this.candleTimer) {
      clearInterval(this.candleTimer);
      this.candleTimer = null;
    }
  }

  handleCandleExtinguished() {
    this.triggerWhisper('candle_extinguished');
    announceLive('The candle died. Resetting level with fresh alignment.');
    // Soft reset level without losing progress
    this.loadLevel(this.currentLevel);
  }

  handleBoltClick(boltIdx) {
    if (this.gameCompleted) return;

    // Check if target is locked rusted bolt
    if (boltIdx === this.rustedBoltIndex && !this.rustedUnlocked) {
      this.triggerWhisper('invalid_move');
      announceLive('Rusted bolt is locked. Free another bolt first.');
      return;
    }

    // If nothing selected: attempt to LIFT
    if (this.selectedBoltIndex === null) {
      const bolt = this.bolts[boltIdx];
      if (bolt.length === 0) {
        announceLive(`Bolt ${boltIdx + 1} is empty.`);
        return;
      }

      this.selectedBoltIndex = boltIdx;
      playLiftSound();
      renderBoard(this, (idx) => this.handleBoltClick(idx));

      const topNut = bolt[bolt.length - 1];
      announceLive(`Lifted ${topNut.symbol.name} from bolt ${boltIdx + 1}.`);
      return;
    }

    // If tapping SAME bolt: cancel lift
    if (this.selectedBoltIndex === boltIdx) {
      this.selectedBoltIndex = null;
      renderBoard(this, (idx) => this.handleBoltClick(idx));
      announceLive('Lift cancelled.');
      return;
    }

    // Attempt to DROP
    const fromIdx = this.selectedBoltIndex;
    const toIdx = boltIdx;
    const fromBolt = this.bolts[fromIdx];
    const toBolt = this.bolts[toIdx];

    if (!isMoveLegal(fromBolt, toBolt, this.capacity, this.spec.hanoi)) {
      this.streakCount = 0;
      this.triggerWhisper('invalid_move');
      announceLive(`Illegal move to bolt ${toIdx + 1}.`);
      return;
    }

    // Execute Move
    this.moveHistory.push(cloneBolts(this.bolts));
    const movingNut = fromBolt.pop();
    toBolt.push(movingNut);
    this.selectedBoltIndex = null;
    this.moveCount++;
    this.streakCount++;

    playDropSound();

    // Reveal newly exposed nut on fromBolt
    if (fromBolt.length > 0) {
      const exposedNut = fromBolt[fromBolt.length - 1];
      if (!this.revealedNuts.has(exposedNut.id)) {
        this.revealedNuts.add(exposedNut.id);
        this.triggerWhisper('first_reveal');
        announceLive(`Unveiled ${exposedNut.symbol.name} on bolt ${fromIdx + 1}.`);
      }
    }

    // Check Cursed Bolt Effect:
    // If destination was cursed bolt, swap 2 hidden nuts on a random other bolt
    if (toIdx === this.cursedBoltIndex) {
      this.triggerCursedSwap();
    }

    // Check if any bolt became fully sorted
    if (isBoltSolved(toBolt, this.capacity, this.spec.hanoi)) {
      playBoltTightenedSound();
      this.peekAvailable = true; // Earn peek key!
      this.triggerWhisper('bolt_tightened');

      // If level 9: unlock rusted bolt!
      if (this.spec.rusted && !this.rustedUnlocked) {
        this.rustedUnlocked = true;
        announceLive('Rusted bolt unlocked!');
      }
    }

    // Check streak
    if (this.streakCount >= 4 && this.streakCount % 3 === 1) {
      this.triggerWhisper('streak');
    }

    // Check Near-Win (only 1 bolt remaining to solve)
    this.checkNearWin();

    // Render updated board & HUD
    updateHUD(this);
    renderBoard(this, (idx) => this.handleBoltClick(idx));

    // Check Win Condition
    if (isBoardSolved(this.bolts, this.capacity, this.spec.hanoi)) {
      this.handleLevelWin();
    }
  }

  triggerCursedSwap() {
    playCursedTremorSound();
    // Find bolts that have at least 2 hidden nuts
    const eligible = [];
    this.bolts.forEach((b, idx) => {
      if (idx !== this.cursedBoltIndex && b.length >= 2) {
        const hiddenIndices = [];
        b.forEach((nut, nutIdx) => {
          if (nutIdx < this.spec.hidden && !this.revealedNuts.has(nut.id)) {
            hiddenIndices.push(nutIdx);
          }
        });
        if (hiddenIndices.length >= 2) {
          eligible.push({ boltIdx: idx, hiddenIndices });
        }
      }
    });

    if (eligible.length > 0) {
      const pick = eligible[Math.floor(Math.random() * eligible.length)];
      const b = this.bolts[pick.boltIdx];
      const i1 = pick.hiddenIndices[0];
      const i2 = pick.hiddenIndices[1];
      [b[i1], b[i2]] = [b[i2], b[i1]];

      this.triggerWhisper('cursed_swap');
      announceLive(`The red sigil trembled. Hardware shuffled on bolt ${pick.boltIdx + 1}.`);
    }
  }

  checkNearWin() {
    let unsortedCount = 0;
    this.bolts.forEach((b) => {
      if (b.length > 0 && !isBoltSolved(b, this.capacity, this.spec.hanoi)) {
        unsortedCount++;
      }
    });

    if (unsortedCount === 1 && !this.isNearWin) {
      this.isNearWin = true;
      playHeartbeatSound();
      this.triggerWhisper('near_win');
      announceLive(t('near_win_alert'));
    }
  }

  handleLevelWin() {
    this.stopCandleTimer();
    playLevelWinSound();

    // Update best moves
    if (this.bestMoves === 0 || this.moveCount < this.bestMoves) {
      this.bestMoves = this.moveCount;
      try {
        localStorage.setItem(`bolt_house_best_lvl_${this.currentLevel}`, this.bestMoves.toString());
      } catch {}
    }

    // Unlock next level
    if (this.currentLevel === this.maxUnlockedLevel && this.maxUnlockedLevel < 12) {
      this.maxUnlockedLevel = this.currentLevel + 1;
      this.savePreferences();
    }

    updateLampsRack(this.currentLevel, this.maxUnlockedLevel);
    announceLive(`Level ${this.currentLevel} complete in ${this.moveCount} moves!`);

    if (this.currentLevel === 12) {
      this.handleFinale();
    } else {
      showWhisper(`Level ${this.currentLevel} secured. Advancing to Level ${this.currentLevel + 1}...`);
      setTimeout(() => {
        this.loadLevel(this.currentLevel + 1);
      }, 1500);
    }
  }

  handleFinale() {
    this.gameCompleted = true;
    this.maxUnlockedLevel = 12;
    this.savePreferences();

    // All lamps lit
    const panelLamp = document.getElementById('secret-lamp');
    panelLamp?.classList.add('lit');

    // Choose last log based on seed and depth
    const depth = this.urlMetadata.depth;
    const eligibleLogs = LAST_LOGS.filter((l) => l.minDepth <= depth);
    const chosenLog = eligibleLogs[this.baseSeed % eligibleLogs.length] || LAST_LOGS[0];

    renderFinalReveal(chosenLog, getLanguage());
    announceLive(t('all_repaired_title'));
  }

  skipAllLevels() {
    this.maxUnlockedLevel = 12;
    this.savePreferences();
    this.currentLevel = 12;
    this.handleFinale();
  }

  undoMove() {
    if (this.moveHistory.length === 0) {
      announceLive('Nothing to undo.');
      return;
    }
    this.bolts = this.moveHistory.pop();
    this.selectedBoltIndex = null;
    this.triggerWhisper('undo');
    updateHUD(this);
    renderBoard(this, (idx) => this.handleBoltClick(idx));
    announceLive('Move undone.');
  }

  restartLevel() {
    this.loadLevel(this.currentLevel);
    announceLive(`Level ${this.currentLevel} restarted.`);
  }

  triggerHint() {
    if (this.hintsRemaining <= 0) {
      announceLive('No hints remaining for this level.');
      return;
    }

    const hint = getNextHint(this.bolts, this.capacity, this.spec.hanoi);
    if (!hint) {
      announceLive('No safe move found. Consider undoing or restarting.');
      return;
    }

    this.hintsRemaining--;
    updateHUD(this);

    // Announce and highlight hint
    const msg = `Hint: Move nut from Bolt ${hint.from + 1} to Bolt ${hint.to + 1}.`;
    announceLive(msg);
    showWhisper(msg);

    // Visual highlight on board
    const board = document.getElementById('bolts-board');
    if (board) {
      const fromEl = board.children[hint.from];
      const toEl = board.children[hint.to];
      fromEl?.classList.add('selected');
      setTimeout(() => {
        fromEl?.classList.remove('selected');
      }, 1200);
    }
  }

  triggerPeek() {
    if (!this.peekAvailable || this.peekActive) return;

    this.peekActive = true;
    this.peekAvailable = false;
    updateHUD(this);

    // Reveal all hidden nuts temporarily for 2 seconds
    const previousRevealed = new Set(this.revealedNuts);
    this.bolts.forEach((bolt) => {
      bolt.forEach((nut) => this.revealedNuts.add(nut.id));
    });
    renderBoard(this, (idx) => this.handleBoltClick(idx));
    announceLive('Peek key activated: All hidden nuts revealed for 2 seconds.');

    setTimeout(() => {
      this.revealedNuts = previousRevealed;
      this.peekActive = false;
      renderBoard(this, (idx) => this.handleBoltClick(idx));
      updateHUD(this);
    }, 2000);
  }

  triggerWhisper(category) {
    const lines = WHISPERS[category];
    if (lines && lines.length > 0) {
      const line = lines[Math.floor(Math.random() * lines.length)];
      showWhisper(line);
    }
  }
}
