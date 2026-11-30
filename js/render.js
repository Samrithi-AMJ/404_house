// The Bolt House - DOM Rendering & Accessible View Components
import { t, getLanguage, getFooterCreditHtml } from './i18n.js';
import { isSoundEnabled } from './audio.js';
import { isBoltSolved } from './solver.js';

export function renderGameShell(container) {
  container.innerHTML = `
    <div class="machine-header">
      <div class="level-indicator">
        <span class="level-badge" id="hud-level-badge">LEVEL 1</span>
        <span class="level-flavor" id="hud-level-desc"></span>
      </div>

      <div class="stats-cluster">
        <div class="stat-item">
          <span class="stat-label" id="label-moves">${t('moves_label')}:</span>
          <span class="stat-val" id="hud-moves">0</span>
        </div>
        <div class="stat-item">
          <span class="stat-label" id="label-best">${t('best_label')}:</span>
          <span class="stat-val" id="hud-best">-</span>
        </div>
      </div>

      <div class="header-controls">
        <button type="button" class="btn btn-tool" id="btn-toggle-calm" aria-pressed="false" title="${t('calm_mode_desc')}">
          ${t('calm_mode')}
        </button>
        <button type="button" class="btn btn-tool" id="btn-toggle-contrast" aria-pressed="false" title="${t('high_contrast')}">
          <span aria-hidden="true">◐</span> ${t('high_contrast')}
        </button>
        <button type="button" class="btn btn-tool" id="btn-toggle-sound" aria-pressed="false">
          <span aria-hidden="true">♪</span> <span id="sound-label">${t('sound_off')}</span>
        </button>
        <select class="btn btn-tool" id="select-lang" aria-label="Select Language">
          <option value="en" ${getLanguage() === 'en' ? 'selected' : ''}>English</option>
          <option value="ta" ${getLanguage() === 'ta' ? 'selected' : ''}>தமிழ்</option>
          <option value="hi" ${getLanguage() === 'hi' ? 'selected' : ''}>हिन्दी</option>
        </select>
      </div>
    </div>

    <div class="candle-assembly" id="candle-meter-box" style="display: none;">
      <div class="candle-icon">
        <span class="candle-flame" aria-hidden="true"></span>
        <span id="candle-title">${t('candle_label')}</span>
      </div>
      <div class="candle-bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" id="candle-progress">
        <div class="candle-bar-fill" id="candle-fill" style="width: 100%;"></div>
      </div>
      <span class="candle-time-text" id="candle-time-text">120s</span>
    </div>

    <div class="whisper-chute" id="whisper-display" role="status" aria-live="polite">
      The machine waits for an honest hand.
    </div>

    <div id="mechanic-banner-container"></div>

    <div class="panel-lamp-row" id="lamps-rack" aria-label="Level Progress Lamps"></div>

    <div class="bolts-board" id="bolts-board" role="group" aria-label="Nut Sorting Board"></div>

    <div class="game-toolbar">
      <div class="toolbar-group">
        <button type="button" class="btn btn-tool" id="btn-undo" title="${t('btn_undo')}">${t('btn_undo')}</button>
        <button type="button" class="btn btn-tool" id="btn-restart" title="${t('btn_restart')}">${t('btn_restart')}</button>
        <button type="button" class="btn btn-tool" id="btn-hint" title="${t('btn_hint')}">${t('btn_hint')} (3)</button>
        <button type="button" class="btn btn-tool" id="btn-peek" title="${t('btn_peek')}">${t('btn_peek')}</button>
      </div>
      <div class="toolbar-group">
        <button type="button" class="btn btn-tool" id="btn-level-menu">${t('level_select')}</button>
        <button type="button" class="btn btn-tool" id="btn-skip">${t('btn_skip')}</button>
      </div>
    </div>

    <div id="level-menu-modal" style="display: none;"></div>
    <div id="secret-tag-container" style="display: none;"></div>
    <div id="final-reveal-container" style="display: none;"></div>
  `;
}

export function updateLampsRack(currentLevel, maxUnlocked) {
  const rack = document.getElementById('lamps-rack');
  if (!rack) return;
  rack.innerHTML = '';

  for (let lvl = 1; lvl <= 12; lvl++) {
    const lamp = document.createElement('div');
    lamp.className = 'level-lamp-node';
    if (lvl < currentLevel || maxUnlocked > lvl) {
      lamp.classList.add('lit');
    }
    lamp.setAttribute('title', `Level ${lvl} Lamp: ${lvl < currentLevel ? 'Restored' : (lvl === currentLevel ? 'Current' : 'Dark')}`);
    rack.appendChild(lamp);
  }
}

export function renderBoard(gameState, onBoltClick) {
  const board = document.getElementById('bolts-board');
  if (!board) return;
  board.innerHTML = '';

  const { bolts, capacity, selectedBoltIndex, spec, revealedNuts, cursedBoltIndex, rustedBoltIndex, foggedBoltIndex, rustedUnlocked } = gameState;

  bolts.forEach((bolt, boltIdx) => {
    const isSelected = selectedBoltIndex === boltIdx;
    const isSolved = isBoltSolved(bolt, capacity, spec.hanoi);
    const isCursed = cursedBoltIndex === boltIdx;
    const isRusted = rustedBoltIndex === boltIdx && !rustedUnlocked;
    const isFogged = foggedBoltIndex === boltIdx;

    // Accessible description of bolt state
    const emptySlots = capacity - bolt.length;
    let desc = `Bolt ${boltIdx + 1}: `;
    if (bolt.length === 0) {
      desc += 'Empty. ';
    } else {
      const topNut = bolt[bolt.length - 1];
      const isTopHidden = isFogged && !revealedNuts.has(topNut.id);
      desc += isTopHidden ? 'Top nut is fogged. ' : `Top nut: ${topNut.symbol.name} (color ${topNut.color}). `;
      desc += `${bolt.length} nuts total. `;
    }
    desc += `${emptySlots} slots free.`;
    if (isCursed) desc += ' (Cursed bolt)';
    if (isRusted) desc += ' (Rusted bolt, locked)';
    if (isSolved) desc += ' (Secured)';

    const boltBtn = document.createElement('button');
    boltBtn.type = 'button';
    boltBtn.className = 'bolt-column';
    if (isSelected) boltBtn.classList.add('selected');
    if (isSolved) boltBtn.classList.add('locked');
    if (isCursed) boltBtn.classList.add('cursed');
    if (isRusted) boltBtn.classList.add('rusted');

    boltBtn.setAttribute('data-bolt-index', boltIdx);
    boltBtn.setAttribute('aria-label', desc);
    boltBtn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

    if (isRusted) {
      boltBtn.setAttribute('disabled', 'true');
    }

    // Sigil for cursed bolt
    if (isCursed) {
      const sigil = document.createElement('span');
      sigil.className = 'bolt-sigil';
      sigil.setAttribute('aria-hidden', 'true');
      sigil.textContent = '✦';
      boltBtn.appendChild(sigil);
    }

    // Spindle rod
    const rod = document.createElement('div');
    rod.className = 'bolt-rod';
    rod.setAttribute('aria-hidden', 'true');
    boltBtn.appendChild(rod);

    // Nut stack
    const stack = document.createElement('div');
    stack.className = 'nuts-stack';
    stack.setAttribute('aria-hidden', 'true');

    bolt.forEach((nut, nutIdx) => {
      const isTopNut = nutIdx === bolt.length - 1;
      const isLifted = isSelected && isTopNut;

      // Hidden nuts rule:
      // In levels with hidden depth, nuts with index < hiddenDepth are shrouded UNLESS already revealed
      // Or in fogged bolt: top nut is hidden until peeked/lifted
      let isShrouded = false;
      if (isFogged && isTopNut && !revealedNuts.has(nut.id) && !isLifted) {
        isShrouded = true;
      } else if (nutIdx < spec.hidden && !revealedNuts.has(nut.id)) {
        isShrouded = true;
      }

      const nutEl = document.createElement('div');
      nutEl.className = 'nut-token';

      // Hanoi size classes
      if (spec.hanoi) {
        const sizeClass = nut.size === 1 ? 'size-s' : (nut.size === 2 ? 'size-m' : 'size-l');
        nutEl.classList.add(sizeClass);
      }

      if (isShrouded) {
        nutEl.classList.add('shrouded');
      } else {
        nutEl.classList.add(`nut-color-${nut.color}`);
        const sym = document.createElement('span');
        sym.className = 'nut-symbol';
        sym.textContent = nut.symbol.glyph;
        nutEl.appendChild(sym);
      }

      if (isLifted) {
        nutEl.classList.add('lifted');
      }

      stack.appendChild(nutEl);
    });

    boltBtn.appendChild(stack);

    // Bolt base mount
    const base = document.createElement('div');
    base.className = 'bolt-base';
    base.setAttribute('aria-hidden', 'true');
    boltBtn.appendChild(base);

    boltBtn.addEventListener('click', () => onBoltClick(boltIdx));

    board.appendChild(boltBtn);
  });
}

export function updateHUD(gameState) {
  const badge = document.getElementById('hud-level-badge');
  const moves = document.getElementById('hud-moves');
  const best = document.getElementById('hud-best');
  const bannerContainer = document.getElementById('mechanic-banner-container');

  if (badge) badge.textContent = `${t('level_label')} ${gameState.currentLevel}`;
  if (moves) moves.textContent = gameState.moveCount;
  if (best) best.textContent = gameState.bestMoves > 0 ? gameState.bestMoves : '-';

  // Mechanic banners
  if (bannerContainer) {
    bannerContainer.innerHTML = '';
    if (gameState.spec.cursed) {
      const banner = document.createElement('div');
      banner.className = 'mechanic-banner cursed';
      banner.textContent = t('cursed_bolt_warning');
      bannerContainer.appendChild(banner);
    }
    if (gameState.spec.hanoi) {
      const banner = document.createElement('div');
      banner.className = 'mechanic-banner hanoi';
      banner.textContent = t('hanoi_rule_notice');
      bannerContainer.appendChild(banner);
    }
  }

  // Update candle
  const candleBox = document.getElementById('candle-meter-box');
  if (candleBox) {
    if (gameState.spec.candle && !gameState.calmMode) {
      candleBox.style.display = 'flex';
      const pct = Math.max(0, Math.min(100, (gameState.candleRemaining / gameState.spec.candle) * 100));
      const fill = document.getElementById('candle-fill');
      const timeText = document.getElementById('candle-time-text');
      const progress = document.getElementById('candle-progress');
      if (fill) fill.style.width = `${pct}%`;
      if (timeText) timeText.textContent = `${Math.ceil(gameState.candleRemaining)}s`;
      if (progress) progress.setAttribute('aria-valuenow', Math.round(pct));
    } else {
      candleBox.style.display = 'none';
    }
  }

  // Update hints remaining
  const hintBtn = document.getElementById('btn-hint');
  if (hintBtn) {
    hintBtn.textContent = `${t('btn_hint')} (${gameState.hintsRemaining})`;
    hintBtn.disabled = gameState.hintsRemaining <= 0;
  }

  // Update Peek button
  const peekBtn = document.getElementById('btn-peek');
  if (peekBtn) {
    peekBtn.disabled = !gameState.peekAvailable || gameState.peekActive;
  }
}

export function showWhisper(text) {
  const chute = document.getElementById('whisper-display');
  if (chute) {
    chute.textContent = text;
    chute.classList.remove('tremor');
    void chute.offsetWidth; // trigger reflow
    chute.classList.add('tremor');
  }
}

export function announceLive(text) {
  const announcer = document.getElementById('live-announcer');
  if (announcer) {
    announcer.textContent = text;
  }
}

export function renderLevelMenu(maxUnlocked, onSelectLevel, onClose) {
  const container = document.getElementById('level-menu-modal');
  if (!container) return;
  container.style.display = 'block';

  let gridHtml = '';
  for (let lvl = 1; lvl <= 12; lvl++) {
    const isUnlocked = lvl <= maxUnlocked;
    gridHtml += `
      <button type="button" class="level-select-btn" data-level="${lvl}" ${!isUnlocked ? 'disabled' : ''}>
        <span>${t('level_label')} ${lvl}</span>
        <span style="font-size: 0.75rem; opacity: 0.8;">${isUnlocked ? t('level_completed') : t('level_locked')}</span>
      </button>
    `;
  }

  container.innerHTML = `
    <div class="level-menu-card">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h3 style="margin: 0;">${t('level_select')}</h3>
        <button type="button" class="btn btn-tool" id="btn-close-menu">✕</button>
      </div>
      <div class="level-menu-grid">
        ${gridHtml}
      </div>
    </div>
  `;

  container.querySelector('#btn-close-menu')?.addEventListener('click', () => {
    container.style.display = 'none';
    if (onClose) onClose();
  });

  container.querySelectorAll('.level-select-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = parseInt(btn.getAttribute('data-level'), 10);
      container.style.display = 'none';
      onSelectLevel(selected);
    });
  });
}

export function renderFinalReveal(chosenLog, lang = getLanguage()) {
  const container = document.getElementById('final-reveal-container');
  if (!container) return;
  container.style.display = 'block';

  const logLines = chosenLog[lang] || chosenLog.en || [];

  container.innerHTML = `
    <div class="harbor-path">
      <h2 style="color: var(--phosphor); margin: 0 0 0.5rem; text-align: center;">${t('all_repaired_title')}</h2>
      <p style="color: var(--bone-muted); margin: 0 0 1rem; text-align: center;">${t('all_repaired_subtitle')}</p>

      <div class="last-log-box" id="typewriter-log" aria-live="polite">
        <!-- Lines typewriter here -->
      </div>

      <div style="margin-top: 1.5rem; display: flex; flex-direction: column; align-items: center; gap: 0.8rem;">
        <a href="/" class="btn btn-primary beacon-glow" id="btn-final-home" style="font-size: 1.1rem; padding: 0.8rem 1.8rem;">
          ${t('go_home')}
        </a>
        <span class="harbor-path-text">The green harbor light is steady. The road is clear.</span>
      </div>
    </div>
  `;

  // Typewriter effect
  const logBox = container.querySelector('#typewriter-log');
  let lineIdx = 0;
  let charIdx = 0;
  let currentP = null;

  function typeNext() {
    if (lineIdx >= logLines.length) return;

    if (charIdx === 0) {
      currentP = document.createElement('p');
      currentP.style.margin = '0.35rem 0';
      logBox.appendChild(currentP);
    }

    const currentLine = logLines[lineIdx];
    currentP.textContent = currentLine.slice(0, charIdx + 1);
    charIdx++;

    if (charIdx < currentLine.length) {
      setTimeout(typeNext, 22);
    } else {
      lineIdx++;
      charIdx = 0;
      setTimeout(typeNext, 250);
    }
  }

  typeNext();
}

export function renderKeeperTag(container) {
  container.style.display = 'block';
  container.innerHTML = `
    <div class="secret-tag-dialog" role="dialog" aria-labelledby="secret-dialog-title">
      <div class="secret-tag-header">
        <h3 class="secret-title" id="secret-dialog-title">${t('secret_found_title')}</h3>
        <span class="secret-code">KEEPER-0404</span>
      </div>
      <p style="margin: 0.5rem 0 1rem; font-size: 0.95rem; color: var(--bone);">
        ${t('secret_found_body')}
      </p>
      <button type="button" class="btn btn-tool" id="btn-close-secret">Close Tag</button>
    </div>
  `;
  container.querySelector('#btn-close-secret')?.addEventListener('click', () => {
    container.style.display = 'none';
  });
}
