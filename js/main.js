// The Bolt House - Main Application Controller
import { getPathMetadata } from './prng.js';
import { suggestRoute } from './routes.js';
import { BoltHouseGame } from './game.js';
import { renderKeeperTag } from './render.js';
import { handleVisibilityChange } from './audio.js';
import { t } from './i18n.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Extract path metadata safely
  const pathMeta = getPathMetadata(window.location.pathname);

  // Set Machine Unit Tag (e.g. "UNIT /GHOST") via textContent only (no XSS)
  const unitTagEl = document.getElementById('machine-unit-tag');
  if (unitTagEl) {
    unitTagEl.textContent = pathMeta.machineName;
  }

  // 2. Intelligent Routing & Suggestions
  const routeHintEl = document.getElementById('route-hint');
  if (routeHintEl) {
    const suggested = suggestRoute(pathMeta.cleanPath);
    if (suggested) {
      routeHintEl.innerHTML = `
        <span>${t('did_you_mean')} <a href="${suggested.path}" class="suggested-link">${suggested.path}</a>? (${suggested.label})</span>
      `;
    } else {
      routeHintEl.innerHTML = `
        <span>${t('route_suggest_intro')} <a href="/" class="suggested-link">${t('go_home')}</a></span>
      `;
    }
  }

  // 3. Graceful Back Button
  const btnBack = document.getElementById('btn-back');
  if (btnBack) {
    if (window.history.length > 1) {
      btnBack.addEventListener('click', () => {
        window.history.back();
      });
    } else {
      btnBack.style.display = 'none'; // Fresh tab with zero history: gracefully hide
    }
  }

  // 4. Secret Keeper Interaction
  let lampTapCount = 0;
  const lampBtn = document.getElementById('secret-lamp');
  const secretContainer = document.getElementById('secret-tag-container');

  function openSecretTag() {
    if (secretContainer) {
      renderKeeperTag(secretContainer);
    }
  }

  if (lampBtn) {
    lampBtn.addEventListener('click', () => {
      lampTapCount++;
      lampBtn.classList.add('flicker');
      setTimeout(() => lampBtn.classList.remove('flicker'), 200);

      if (lampTapCount >= 3) {
        lampTapCount = 0;
        openSecretTag();
      }
    });
  }

  // Secret keyword listener: typing "keeper"
  let keySequence = '';
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    keySequence += e.key.toLowerCase();
    if (keySequence.length > 10) {
      keySequence = keySequence.slice(-10);
    }
    if (keySequence.endsWith('keeper')) {
      keySequence = '';
      openSecretTag();
    }
  });

  // 5. Visibility Change (CPU & Audio optimization)
  document.addEventListener('visibilitychange', () => {
    handleVisibilityChange();
  });

  // 6. Initialize Game Engine
  const gameContainer = document.getElementById('game-container');
  if (gameContainer) {
    const game = new BoltHouseGame(gameContainer, pathMeta);
    game.init();
  }
});
