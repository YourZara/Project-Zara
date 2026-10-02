/* ==========================================================================
   PROJECT ZARA: MAIN APPLICATION COORDINATOR
   Manages navigation, theme presets, audio visualizer, and keyboard shortcuts.
   ========================================================================== */

class AppCoordinator {
  constructor() {
    this.currentView = 'home';
    this.themes = ['default', 'theme-aurora', 'theme-cyberpunk', 'theme-supernova'];
    this.currentThemeIdx = 0;
    this.starfield = null;
    this.gameInstance = null;
  }

  init() {
    console.log('🌌 Project Zara: Initializing Sanctuary...');

    // 1. Initialize 3D Starfield Canvas
    this.starfield = new window.CosmicCanvas3D('cosmic-canvas', 'star-hover-tooltip');

    // 2. Initialize Subsystems
    if (window.ZaraLetters) window.ZaraLetters.init();
    if (window.ShardStudio) window.ShardStudio.init();
    if (window.ZaraMilestones) window.ZaraMilestones.init();
    if (window.ZaraTerminal) window.ZaraTerminal.init();
    if (window.QuantumCapsule) window.QuantumCapsule.init();

    // 3. Bind UI & Controls
    this.bindNavigation();
    this.bindAudioControls();
    this.bindKeyboardShortcuts();
    this.startVisualizer();

    // 4. Register Offline Service Worker
    if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(err => {
        console.log('SW registration note:', err);
      });
    }

    // 5. Welcome Toast
    setTimeout(() => {
      this.showToast('Welcome home, Jagdish. The Sanctuary is yours 💫');
    }, 1000);
  }

  /* ==========================================
     VIEW NAVIGATION
     ========================================== */
  bindNavigation() {
    const dockItems = document.querySelectorAll('.dock-item');
    dockItems.forEach(item => {
      item.addEventListener('click', () => {
        const target = item.dataset.view;
        this.navigateTo(target);
      });
    });

    // Close buttons on view panels
    const closeBtns = document.querySelectorAll('.view-close-btn');
    closeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.navigateTo('home');
      });
    });

    // Brand logo click goes home
    const brandLogo = document.getElementById('brand-home-link');
    if (brandLogo) {
      brandLogo.addEventListener('click', () => {
        this.navigateTo('home');
      });
    }

    // HUD CTA buttons
    const hudLettersBtn = document.getElementById('hud-open-letters');
    if (hudLettersBtn) {
      hudLettersBtn.addEventListener('click', () => this.navigateTo('letters'));
    }

    const hudStudioBtn = document.getElementById('hud-open-studio');
    if (hudStudioBtn) {
      hudStudioBtn.addEventListener('click', () => this.navigateTo('studio'));
    }
  }

  navigateTo(viewId) {
    if (this.currentView === viewId) return;

    window.CosmicAudio.playClick(800);
    this.currentView = viewId;

    // Update Dock
    document.querySelectorAll('.dock-item').forEach(item => {
      item.classList.toggle('active', item.dataset.view === viewId);
    });

    // Update Views
    document.querySelectorAll('.view-panel').forEach(panel => {
      const match = panel.id === `view-${viewId}`;
      panel.classList.toggle('active', match);
    });

    // Special handling for views
    if (viewId === 'game') {
      if (!this.gameInstance) {
        this.gameInstance = new window.CosmicGame('game-canvas');
      }
    } else if (this.gameInstance) {
      this.gameInstance.stop();
    }

    if (viewId === 'terminal') {
      setTimeout(() => {
        const input = document.getElementById('terminal-input');
        if (input) input.focus();
      }, 100);
    }
  }

  /* ==========================================
     AUDIO & THEME CONTROLS
     ========================================== */
  bindAudioControls() {
    const audioBtn = document.getElementById('btn-audio-toggle');
    const presetSelect = document.getElementById('ambient-preset-select');
    const themeBtn = document.getElementById('btn-cycle-theme');
    const warpBtn = document.getElementById('btn-warp-toggle');

    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        const playing = window.CosmicAudio.toggleAmbient(presetSelect ? presetSelect.value : 'deep-space');
        audioBtn.classList.toggle('playing', playing);
        audioBtn.innerHTML = playing ? '✨' : '🎵';
        this.showToast(playing ? 'Ambient soundscape playing 🎶' : 'Ambient soundscape paused ⏸️');
      });
    }

    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        window.CosmicAudio.setPreset(e.target.value);
        if (window.CosmicAudio.isPlayingAmbient) {
          this.showToast(`Switched soundscape to ${e.target.options[e.target.selectedIndex].text} 🎧`);
        }
      });
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        this.cycleTheme();
      });
    }

    if (warpBtn) {
      warpBtn.addEventListener('click', () => {
        if (this.starfield) {
          const isWarping = this.starfield.toggleWarp();
          warpBtn.classList.toggle('active', isWarping);
          this.showToast(isWarping ? 'Engaging Warp Drive ⚡🚀' : 'Dropping out of warp ✨');
        }
      });
    }
  }

  cycleTheme() {
    document.body.classList.remove(this.themes[this.currentThemeIdx]);
    this.currentThemeIdx = (this.currentThemeIdx + 1) % this.themes.length;
    const newTheme = this.themes[this.currentThemeIdx];
    if (newTheme !== 'default') {
      document.body.classList.add(newTheme);
    }
    window.CosmicAudio.playClick(1000);
    const themeNames = ['Cosmic Violet', 'Aurora Teal', 'Cyberpunk Neon', 'Supernova Gold'];
    this.showToast(`Atmosphere: ${themeNames[this.currentThemeIdx]} 🌌`);
  }

  /* ==========================================
     KEYBOARD SHORTCUTS
     ========================================== */
  bindKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Don't intercept if user is typing in input or textarea
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        return;
      }

      if (e.key >= '1' && e.key <= '7') {
        const map = {
          '1': 'home',
          '2': 'letters',
          '3': 'studio',
          '4': 'milestones',
          '5': 'terminal',
          '6': 'capsule',
          '7': 'game'
        };
        if (map[e.key]) this.navigateTo(map[e.key]);
      } else if (e.code === 'Space') {
        e.preventDefault();
        const audioBtn = document.getElementById('btn-audio-toggle');
        if (audioBtn) audioBtn.click();
      } else if (e.key.toLowerCase() === 't') {
        this.cycleTheme();
      } else if (e.key.toLowerCase() === 'w') {
        const warpBtn = document.getElementById('btn-warp-toggle');
        if (warpBtn) warpBtn.click();
      } else if (e.key.toLowerCase() === 'm') {
        const muted = window.CosmicAudio.toggleMute();
        this.showToast(muted ? 'Muted all sounds 🔇' : 'Unmuted sounds 🔊');
      }
    });
  }

  /* ==========================================
     AUDIO VISUALIZER (BOTTOM STRIP)
     ========================================== */
  startVisualizer() {
    const canvas = document.getElementById('visualizer-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const renderVis = () => {
      requestAnimationFrame(renderVis);

      if (!window.CosmicAudio || !window.CosmicAudio.analyser || !window.CosmicAudio.isPlayingAmbient) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      const bufferLength = window.CosmicAudio.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      window.CosmicAudio.analyser.getByteFrequencyData(dataArray);

      canvas.width = window.innerWidth;
      canvas.height = 60;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.2;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * 50;

        const grad = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        grad.addColorStop(0, 'rgba(139, 92, 246, 0.2)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0.8)');

        ctx.fillStyle = grad;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 3;
      }
    };

    renderVis();
  }

  /* ==========================================
     TOAST NOTIFICATIONS
     ========================================== */
  showToast(message, duration = 3200) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>✨</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-leave');
      setTimeout(() => toast.remove(), 350);
    }, duration);
  }
}

// Global bootstrap
window.addEventListener('DOMContentLoaded', () => {
  window.App = new AppCoordinator();
  window.App.init();
});
