/* ==========================================================================
   PROJECT ZARA: 3D INTERACTIVE STARFIELD & CONSTELLATION ENGINE
   Zero external libraries. High-performance canvas-based 3D projection.
   ========================================================================== */

class CosmicCanvas3D {
  constructor(canvasId, tooltipId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.tooltip = document.getElementById(tooltipId);

    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Camera & 3D projection
    this.fov = 420;
    this.cameraDistance = 900;
    this.rotX = 0.2;
    this.rotY = 0;
    this.targetRotX = 0.2;
    this.targetRotY = 0;
    this.zoom = 1;
    this.targetZoom = 1;

    // Interaction states
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.mouseWorldX = 0;
    this.mouseWorldY = 0;
    this.isWarping = false;
    this.warpSpeed = 1;

    // Stars & Milestones
    this.stars = [];
    this.starCount = 550;
    this.memoryStars = [];
    this.hoveredMemory = null;

    // Audio Visualizer link
    this.audioFreqData = new Uint8Array(32);

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.createStars();
    this.createMemoryStars();
    this.bindEvents();
    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * window.devicePixelRatio;
    this.canvas.height = this.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  createStars() {
    this.stars = [];
    const radius = 1200;
    for (let i = 0; i < this.starCount; i++) {
      // Uniform spherical / volumetric distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = Math.cbrt(Math.random()) * radius;

      this.stars.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        baseSize: Math.random() * 1.8 + 0.6,
        color: this.getRandomStarColor(),
        alpha: Math.random() * 0.7 + 0.3,
        twinkleSpeed: Math.random() * 0.03 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
  }

  getRandomStarColor() {
    const colors = [
      '#ffffff', '#e0e7ff', '#c7d2fe', // soft white / blue
      '#38bdf8', '#818cf8', '#c084fc', // cyan / indigo / violet
      '#f43f5e', '#fbbf24'             // rose / gold
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  createMemoryStars() {
    // Six core milestone stars placed strategically in 3D orbit
    this.memoryStars = [
      {
        id: 'canteen',
        title: '🍜 WRC Hostel Canteen PWA',
        desc: '100% Offline billing tracker protecting student pockets.',
        hint: 'Click to explore milestone',
        x: -280, y: -120, z: -80,
        color: '#fbbf24',
        pulsePhase: 0,
        viewTarget: 'milestones'
      },
      {
        id: 'shard',
        title: '📖 Shard of Emotion',
        desc: 'Turning deep unspoken feelings into aesthetic video reels.',
        hint: 'Click to open Studio',
        x: 290, y: -90, z: 120,
        color: '#f43f5e',
        pulsePhase: 1.5,
        viewTarget: 'studio'
      },
      {
        id: 'askher',
        title: '💌 Ask Her (Merge Request)',
        desc: 'Can we resolve this merge conflict over coffee? 💻☕✨',
        hint: 'Click to view story',
        x: -160, y: 190, z: 220,
        color: '#ec4899',
        pulsePhase: 3.0,
        viewTarget: 'milestones'
      },
      {
        id: 'todo',
        title: '⏱️ Zara To-Do',
        desc: 'Personal offline-first productivity with Nepali Calendar.',
        hint: 'Click to explore milestone',
        x: 220, y: 180, z: -180,
        color: '#8b5cf6',
        pulsePhase: 4.2,
        viewTarget: 'milestones'
      },
      {
        id: 'nepal',
        title: '🏔️ Project Nepal',
        desc: 'Heritage, mountains, and ambitious digital dreams.',
        hint: 'Click to explore milestone',
        x: 0, y: -260, z: 50,
        color: '#10b981',
        pulsePhase: 2.1,
        viewTarget: 'milestones'
      },
      {
        id: 'zara-core',
        title: '🌌 Project Zara (Tonight)',
        desc: '"Today its Your turn to make anything." The sanctuary awakens.',
        hint: 'Click to read Letters',
        x: 0, y: 40, z: 0,
        color: '#38bdf8',
        pulsePhase: 0.5,
        viewTarget: 'letters',
        isCore: true
      }
    ];
  }

  bindEvents() {
    this.canvas.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      window.CosmicAudio.playClick(600);
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isDragging) {
        const dx = e.clientX - this.lastMouseX;
        const dy = e.clientY - this.lastMouseY;
        this.targetRotY += dx * 0.004;
        this.targetRotX += dy * 0.004;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }

      this.handleHover(e.clientX, e.clientY);
    });

    // Touch support
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.lastMouseX = e.touches[0].clientX;
        this.lastMouseY = e.touches[0].clientY;
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      this.isDragging = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (this.isDragging && e.touches.length === 1) {
        const dx = e.touches[0].clientX - this.lastMouseX;
        const dy = e.touches[0].clientY - this.lastMouseY;
        this.targetRotY += dx * 0.006;
        this.targetRotX += dy * 0.006;
        this.lastMouseX = e.touches[0].clientX;
        this.lastMouseY = e.touches[0].clientY;
      }
    }, { passive: true });

    // Zoom
    window.addEventListener('wheel', (e) => {
      this.targetZoom += e.deltaY * -0.0012;
      this.targetZoom = Math.max(0.4, Math.min(2.2, this.targetZoom));
    }, { passive: true });

    // Click on memory star
    this.canvas.addEventListener('click', (e) => {
      if (this.hoveredMemory) {
        window.CosmicAudio.playSuccess();
        if (window.App && window.App.navigateTo) {
          window.App.navigateTo(this.hoveredMemory.viewTarget);
        }
      }
    });
  }

  handleHover(mouseX, mouseY) {
    let closest = null;
    let minDist = 28;

    this.memoryStars.forEach(star => {
      if (star.screenX && star.screenY && star.screenZ > 0) {
        const dist = Math.hypot(star.screenX - mouseX, star.screenY - mouseY);
        if (dist < minDist) {
          minDist = dist;
          closest = star;
        }
      }
    });

    if (closest !== this.hoveredMemory) {
      this.hoveredMemory = closest;
      if (this.hoveredMemory) {
        this.showTooltip(this.hoveredMemory);
        window.CosmicAudio.playChime();
      } else {
        this.hideTooltip();
      }
    }
  }

  showTooltip(star) {
    if (!this.tooltip) return;
    this.tooltip.innerHTML = `
      <div class="star-tooltip-title">${star.title}</div>
      <div class="star-tooltip-desc">${star.desc}</div>
      <div class="star-tooltip-hint">${star.hint}</div>
    `;
    this.tooltip.style.left = `${star.screenX}px`;
    this.tooltip.style.top = `${star.screenY}px`;
    this.tooltip.classList.add('visible');
  }

  hideTooltip() {
    if (this.tooltip) {
      this.tooltip.classList.remove('visible');
    }
  }

  toggleWarp() {
    this.isWarping = !this.isWarping;
    window.CosmicAudio.playWarp();
    return this.isWarping;
  }

  project3D(x, y, z) {
    // 1. Rotation around Y axis
    let cosY = Math.cos(this.rotY);
    let sinY = Math.sin(this.rotY);
    let x1 = x * cosY - z * sinY;
    let z1 = z * cosY + x * sinY;

    // 2. Rotation around X axis
    let cosX = Math.cos(this.rotX);
    let sinX = Math.sin(this.rotX);
    let y2 = y * cosX - z1 * sinX;
    let z2 = z1 * cosX + y * sinX;

    // Camera zoom & distance
    let dist = (this.cameraDistance / this.zoom) + z2;
    if (dist <= 10) return null; // Behind camera

    let scale = this.fov / dist;
    let screenX = this.width / 2 + x1 * scale;
    let screenY = this.height / 2 + y2 * scale;

    return { screenX, screenY, scale, z: z2 };
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    // Inertial rotation damping
    this.rotX += (this.targetRotX - this.rotX) * 0.08;
    this.rotY += (this.targetRotY - this.rotY) * 0.08;
    this.zoom += (this.targetZoom - this.zoom) * 0.08;

    // Gentle passive orbit drift
    if (!this.isDragging) {
      this.targetRotY += 0.0006;
    }

    // Audio reactivity
    let audioBassBoost = 0;
    if (window.CosmicAudio && window.CosmicAudio.analyser) {
      window.CosmicAudio.analyser.getByteFrequencyData(this.audioFreqData);
      audioBassBoost = (this.audioFreqData[1] || 0) / 255;
    }

    // Clear
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Warp acceleration
    if (this.isWarping) {
      this.warpSpeed += (8 - this.warpSpeed) * 0.05;
    } else {
      this.warpSpeed += (1 - this.warpSpeed) * 0.08;
    }

    // 1. Render Normal Stars
    this.stars.forEach(star => {
      // Warp motion: stars stream forward
      if (this.isWarping || this.warpSpeed > 1.1) {
        star.z -= 18 * this.warpSpeed;
        if (star.z < -1000) star.z += 2000;
      }

      star.twinklePhase += star.twinkleSpeed;
      const twinkle = 0.7 + 0.3 * Math.sin(star.twinklePhase);

      const proj = this.project3D(star.x, star.y, star.z);
      if (!proj) return;

      const size = Math.max(0.5, star.baseSize * proj.scale * (1 + audioBassBoost * 0.5));
      const alpha = Math.min(1, Math.max(0.1, star.alpha * twinkle * (proj.scale * 1.4)));

      if (this.warpSpeed > 1.5) {
        // Draw warp streak
        const projPrev = this.project3D(star.x, star.y, star.z + 40 * this.warpSpeed);
        if (projPrev) {
          this.ctx.beginPath();
          this.ctx.moveTo(projPrev.screenX, projPrev.screenY);
          this.ctx.lineTo(proj.screenX, proj.screenY);
          this.ctx.strokeStyle = star.color;
          this.ctx.globalAlpha = alpha;
          this.ctx.lineWidth = size * 0.8;
          this.ctx.stroke();
        }
      } else {
        // Draw round star
        this.ctx.beginPath();
        this.ctx.arc(proj.screenX, proj.screenY, size, 0, Math.PI * 2);
        this.ctx.fillStyle = star.color;
        this.ctx.globalAlpha = alpha;
        this.ctx.fill();
      }
    });

    // 2. Draw Constellation Network Lines between Memory Stars
    this.drawConstellationLines();

    // 3. Render Memory Stars
    this.renderMemoryStars(audioBassBoost);

    this.ctx.globalAlpha = 1.0;
  }

  drawConstellationLines() {
    this.ctx.lineWidth = 1;
    for (let i = 0; i < this.memoryStars.length; i++) {
      for (let j = i + 1; j < this.memoryStars.length; j++) {
        const s1 = this.memoryStars[i];
        const s2 = this.memoryStars[j];

        if (s1.screenX && s2.screenX && s1.screenZ > 0 && s2.screenZ > 0) {
          const grad = this.ctx.createLinearGradient(s1.screenX, s1.screenY, s2.screenX, s2.screenY);
          grad.addColorStop(0, s1.color);
          grad.addColorStop(1, s2.color);

          this.ctx.beginPath();
          this.ctx.moveTo(s1.screenX, s1.screenY);
          this.ctx.lineTo(s2.screenX, s2.screenY);
          this.ctx.strokeStyle = grad;
          this.ctx.globalAlpha = 0.22;
          this.ctx.stroke();
        }
      }
    }
  }

  renderMemoryStars(audioBoost) {
    const time = performance.now() * 0.002;

    this.memoryStars.forEach(star => {
      star.pulsePhase += 0.04;
      const proj = this.project3D(star.x, star.y, star.z);

      if (!proj) {
        star.screenX = null;
        star.screenY = null;
        star.screenZ = -1;
        return;
      }

      star.screenX = proj.screenX;
      star.screenY = proj.screenY;
      star.screenZ = proj.scale;

      const isHovered = (star === this.hoveredMemory);
      const pulse = 1 + 0.2 * Math.sin(star.pulsePhase) + audioBoost * 0.4;
      const radius = (star.isCore ? 9 : 6.5) * proj.scale * pulse * (isHovered ? 1.4 : 1);

      // Outer Aura Glow
      const glowGrad = this.ctx.createRadialGradient(
        proj.screenX, proj.screenY, 1,
        proj.screenX, proj.screenY, radius * 3.5
      );
      glowGrad.addColorStop(0, star.color);
      glowGrad.addColorStop(0.4, star.color);
      glowGrad.addColorStop(1, 'transparent');

      this.ctx.beginPath();
      this.ctx.arc(proj.screenX, proj.screenY, radius * 3.5, 0, Math.PI * 2);
      this.ctx.fillStyle = glowGrad;
      this.ctx.globalAlpha = isHovered ? 0.7 : 0.35;
      this.ctx.fill();

      // Core Solid Dot
      this.ctx.beginPath();
      this.ctx.arc(proj.screenX, proj.screenY, radius, 0, Math.PI * 2);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.globalAlpha = 0.95;
      this.ctx.fill();

      // Orbital Halo Ring
      this.ctx.beginPath();
      this.ctx.arc(proj.screenX, proj.screenY, radius * 2.2, 0, Math.PI * 2);
      this.ctx.strokeStyle = star.color;
      this.ctx.lineWidth = 1.2;
      this.ctx.globalAlpha = 0.6;
      this.ctx.stroke();

      // Label below star
      this.ctx.font = `600 ${Math.max(10, Math.floor(12 * proj.scale))}px 'Plus Jakarta Sans', sans-serif`;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.textAlign = 'center';
      this.ctx.globalAlpha = isHovered ? 1.0 : 0.75;
      this.ctx.fillText(star.title.split(' ')[1] || star.title, proj.screenX, proj.screenY + radius + 16);
    });
  }
}

// Global hook
window.CosmicCanvas3D = CosmicCanvas3D;
