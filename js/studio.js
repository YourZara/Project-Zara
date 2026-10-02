/* ==========================================================================
   PROJECT ZARA: SHARD OF EMOTION VISUAL STUDIO
   Generate polished typography cards and quotes for Instagram Stories & Posts.
   ========================================================================== */

class ShardStudio {
  constructor() {
    this.currentText = "We build systems with strict logic, but we live our lives entirely on hope.";
    this.currentAuthor = "— Jagdish & Zara";
    this.currentTheme = "cosmic";
    this.currentRatio = "story"; // 'story', 'square', 'banner'

    this.presets = [
      {
        title: "Logic & Hope",
        text: "We build systems with strict logic, but we live our lives entirely on hope.",
        author: "— Jagdish & Zara"
      },
      {
        title: "Midnight Commits",
        text: "In the quiet hours when the world is fast asleep, the terminal screen feels like the warmest fireplace.",
        author: "— Coder's Solitude"
      },
      {
        title: "Unspoken Shards",
        text: "Some words never make it into conversation; they linger between keystrokes and fade into the margin.",
        author: "— Shard of Emotion"
      },
      {
        title: "Himalayan Horizon",
        text: "The highest summits look impossible from the valley, yet every trail is conquered one step at a time.",
        author: "— Nepal Dreams"
      },
      {
        title: "Free Will",
        text: "Given a universe of infinite possibilities, the only thing worth building is something that carries love.",
        author: "— Project Zara"
      }
    ];

    this.themes = {
      cosmic: {
        bg: 'linear-gradient(145deg, #070919 0%, #151a3d 50%, #060814 100%)',
        textColor: '#ffffff',
        accentColor: '#38bdf8',
        canvasBg: ['#070919', '#151a3d', '#060814']
      },
      rose: {
        bg: 'linear-gradient(145deg, #1c0b1e 0%, #3a1532 50%, #100612 100%)',
        textColor: '#ffffff',
        accentColor: '#f43f5e',
        canvasBg: ['#1c0b1e', '#3a1532', '#100612']
      },
      cyber: {
        bg: 'linear-gradient(145deg, #020b14 0%, #0a2540 50%, #01060d 100%)',
        textColor: '#00f0ff',
        accentColor: '#ff007f',
        canvasBg: ['#020b14', '#0a2540', '#01060d']
      },
      gold: {
        bg: 'linear-gradient(145deg, #171206 0%, #38290c 50%, #0c0903 100%)',
        textColor: '#fef3c7',
        accentColor: '#fbbf24',
        canvasBg: ['#171206', '#38290c', '#0c0903']
      }
    };
  }

  init() {
    this.renderPresets();
    this.bindEvents();
    this.updatePreview();
  }

  renderPresets() {
    const container = document.getElementById('studio-presets-container');
    if (!container) return;

    container.innerHTML = this.presets.map((p, idx) => `
      <button class="preset-pill" data-preset-idx="${idx}">
        ${p.title}
      </button>
    `).join('');
  }

  bindEvents() {
    const textInput = document.getElementById('studio-input-text');
    const authorInput = document.getElementById('studio-input-author');

    if (textInput) {
      textInput.value = this.currentText;
      textInput.addEventListener('input', (e) => {
        this.currentText = e.target.value;
        this.updatePreview();
      });
    }

    if (authorInput) {
      authorInput.value = this.currentAuthor;
      authorInput.addEventListener('input', (e) => {
        this.currentAuthor = e.target.value;
        this.updatePreview();
      });
    }

    // Presets click
    const presetContainer = document.getElementById('studio-presets-container');
    if (presetContainer) {
      presetContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.preset-pill');
        if (btn) {
          const idx = parseInt(btn.dataset.presetIdx, 10);
          const p = this.presets[idx];
          if (p) {
            this.currentText = p.text;
            this.currentAuthor = p.author;
            if (textInput) textInput.value = p.text;
            if (authorInput) authorInput.value = p.author;
            window.CosmicAudio.playClick(850);
            this.updatePreview();
          }
        }
      });
    }

    // Theme selector
    const themeSwatches = document.querySelectorAll('.theme-swatch');
    themeSwatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        themeSwatches.forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        this.currentTheme = swatch.dataset.theme;
        window.CosmicAudio.playClick(900);
        this.updatePreview();
      });
    });

    // Aspect ratio selector
    const aspectBtns = document.querySelectorAll('.aspect-btn');
    aspectBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        aspectBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentRatio = btn.dataset.ratio;
        window.CosmicAudio.playClick(750);
        this.updatePreview();
      });
    });

    // Export PNG
    const exportBtn = document.getElementById('studio-export-png-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        this.exportPNG();
      });
    }
  }

  updatePreview() {
    const card = document.getElementById('studio-poster-card');
    const textEl = document.getElementById('poster-preview-text');
    const authorEl = document.getElementById('poster-preview-author');

    if (!card) return;

    // Apply aspect ratio class
    card.className = `poster-card ratio-${this.currentRatio}`;

    // Apply theme
    const theme = this.themes[this.currentTheme] || this.themes.cosmic;
    card.style.background = theme.bg;

    if (textEl) {
      textEl.textContent = this.currentText || 'Your quote here...';
      textEl.style.color = theme.textColor;
    }

    if (authorEl) {
      authorEl.textContent = this.currentAuthor || '— Author';
      authorEl.style.color = theme.accentColor;
    }
  }

  exportPNG() {
    window.CosmicAudio.playSuccess();
    window.App.showToast('Rendering high-res poster card... 🎨');

    // Generate high resolution canvas (2x scale)
    const exportCanvas = document.createElement('canvas');
    let w = 1080;
    let h = 1920; // 9:16 Story default

    if (this.currentRatio === 'square') {
      w = 1080;
      h = 1080;
    } else if (this.currentRatio === 'banner') {
      w = 1920;
      h = 1080;
    }

    exportCanvas.width = w;
    exportCanvas.height = h;
    const ctx = exportCanvas.getContext('2d');
    const theme = this.themes[this.currentTheme] || this.themes.cosmic;

    // 1. Background gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, theme.canvasBg[0]);
    grad.addColorStop(0.5, theme.canvasBg[1]);
    grad.addColorStop(1, theme.canvasBg[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle starlight particle dust on poster
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 180; i++) {
      const rx = Math.random() * w;
      const ry = Math.random() * h;
      const r = Math.random() * 2.5 + 0.5;
      const alpha = Math.random() * 0.4 + 0.1;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(rx, ry, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // 3. Top Watermark / Brand Header
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.letterSpacing = '2px';
    ctx.fillText('SHARD OF EMOTION', 80, 100);

    ctx.textAlign = 'right';
    ctx.fillText('PROJECT ZARA', w - 80, 100);
    ctx.textAlign = 'left';

    // 4. Quote Mark
    ctx.font = '800 110px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = theme.accentColor;
    ctx.globalAlpha = 0.5;
    ctx.fillText('“', 80, h * 0.38);
    ctx.globalAlpha = 1.0;

    // 5. Wrap Main Text
    ctx.font = '700 52px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = theme.textColor;
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 18;

    const maxWidth = w - 160;
    const lineHeight = 76;
    const words = this.currentText.split(' ');
    let line = '';
    const lines = [];

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        lines.push(line);
        line = words[n] + ' ';
      } else {
        line = testLine;
      }
    }
    lines.push(line);

    const totalTextHeight = lines.length * lineHeight;
    let startY = (h - totalTextHeight) / 2 + 30;

    for (let k = 0; k < lines.length; k++) {
      ctx.fillText(lines[k].trim(), 80, startY + (k * lineHeight));
    }

    ctx.shadowBlur = 0;

    // 6. Author Signoff
    ctx.font = 'italic 44px "Caveat", cursive, serif';
    ctx.fillStyle = theme.accentColor;
    ctx.fillText(this.currentAuthor, 80, startY + totalTextHeight + 60);

    // 7. Bottom border & tag
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, h - 120);
    ctx.lineTo(w - 80, h - 120);
    ctx.stroke();

    ctx.font = '500 22px "Fira Code", monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillText('zara.sanctuary • 100% offline craft', 80, h - 70);

    // Download as image
    const link = document.createElement('a');
    link.download = `zara-shard-${Date.now()}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();

    window.App.showToast('Poster saved to downloads! 📸✨');
  }
}

window.ShardStudio = new ShardStudio();
