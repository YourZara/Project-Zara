/* ==========================================================================
   PROJECT ZARA: COSMIC ORBIT (ZEN MINI-GAME)
   A soothing particle flow game. Collect constellation shards to synthesize music.
   ========================================================================== */

class CosmicGame {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.width = 800;
    this.height = 500;
    this.isRunning = false;

    // Player orb
    this.player = {
      x: 400,
      y: 250,
      targetX: 400,
      targetY: 250,
      radius: 9,
      trail: [],
      color: '#38bdf8'
    };

    // Shards & Particles
    this.shards = [];
    this.particles = [];
    this.score = 0;
    this.chimeScale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25];
    this.scaleIdx = 0;

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.bindEvents();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = this.width * window.devicePixelRatio;
    this.canvas.height = this.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  bindEvents() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.player.targetX = e.clientX - rect.left;
      this.player.targetY = e.clientY - rect.top;
    });

    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        const rect = this.canvas.getBoundingClientRect();
        this.player.targetX = e.touches[0].clientX - rect.left;
        this.player.targetY = e.touches[0].clientY - rect.top;
      }
    }, { passive: true });

    const startBtn = document.getElementById('game-start-btn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.start();
      });
    }
  }

  start() {
    this.isRunning = true;
    this.score = 0;
    this.shards = [];
    this.particles = [];
    this.player.x = this.width / 2;
    this.player.y = this.height / 2;
    this.player.targetX = this.player.x;
    this.player.targetY = this.player.y;

    const overlay = document.getElementById('game-overlay');
    if (overlay) overlay.style.display = 'none';

    window.CosmicAudio.ensureContext();
    window.CosmicAudio.playSuccess();

    // Spawn initial shards
    for (let i = 0; i < 14; i++) {
      this.spawnShard();
    }

    this.loop();
  }

  spawnShard() {
    const colors = ['#f43f5e', '#fbbf24', '#38bdf8', '#8b5cf6', '#10b981'];
    this.shards.push({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 1.4,
      radius: Math.random() * 4 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      pulse: Math.random() * Math.PI * 2
    });
  }

  loop() {
    if (!this.isRunning) return;
    requestAnimationFrame(() => this.loop());

    // Update player with smooth easing
    this.player.x += (this.player.targetX - this.player.x) * 0.12;
    this.player.y += (this.player.targetY - this.player.y) * 0.12;

    // Trail
    this.player.trail.unshift({ x: this.player.x, y: this.player.y });
    if (this.player.trail.length > 20) this.player.trail.pop();

    // Clear
    this.ctx.fillStyle = 'rgba(5, 7, 20, 0.25)';
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Draw Trail
    for (let i = 0; i < this.player.trail.length; i++) {
      const p = this.player.trail[i];
      const alpha = (1 - i / this.player.trail.length) * 0.5;
      const size = this.player.radius * (1 - i / this.player.trail.length);
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(56, 189, 248, ' + alpha + ')';
      this.ctx.fill();
    }

    // Draw Player
    this.ctx.beginPath();
    this.ctx.arc(this.player.x, this.player.y, this.player.radius, 0, Math.PI * 2);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.shadowColor = '#38bdf8';
    this.ctx.shadowBlur = 18;
    this.ctx.fill();
    this.ctx.shadowBlur = 0;

    // Update & Draw Shards
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.x += s.vx;
      s.y += s.vy;
      s.pulse += 0.05;

      // Bounce on borders
      if (s.x < 10 || s.x > this.width - 10) s.vx *= -1;
      if (s.y < 10 || s.y > this.height - 10) s.vy *= -1;

      // Check distance to player
      const dist = Math.hypot(this.player.x - s.x, this.player.y - s.y);
      if (dist < this.player.radius + s.radius + 6) {
        // Collect shard!
        this.collectShard(s);
        this.shards.splice(i, 1);
        this.spawnShard();
        continue;
      }

      // Render shard
      const r = s.radius + Math.sin(s.pulse) * 1.5;
      this.ctx.beginPath();
      this.ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
      this.ctx.fillStyle = s.color;
      this.ctx.shadowColor = s.color;
      this.ctx.shadowBlur = 12;
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.025;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.alpha;
      this.ctx.fill();
      this.ctx.globalAlpha = 1.0;
    }
  }

  collectShard(shard) {
    this.score += 10;
    const scoreEl = document.getElementById('game-score-val');
    if (scoreEl) scoreEl.textContent = this.score;

    // Play next note in chime scale
    const note = this.chimeScale[this.scaleIdx % this.chimeScale.length];
    this.scaleIdx++;
    window.CosmicAudio.playChime(note);

    // Particle burst
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 1;
      this.particles.push({
        x: shard.x,
        y: shard.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3 + 1,
        color: shard.color,
        alpha: 1.0
      });
    }
  }

  stop() {
    this.isRunning = false;
  }
}

window.CosmicGame = CosmicGame;
