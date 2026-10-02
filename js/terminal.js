/* ==========================================================================
   PROJECT ZARA: COMPANION CLI TERMINAL (zara@sanctuary:~)
   Interactive developer terminal with rich commands, easter eggs, and humor.
   ========================================================================== */

class ZaraTerminal {
  constructor() {
    this.history = [];
    this.historyIndex = -1;
    this.commands = {
      help: () => this.cmdHelp(),
      whoami: () => this.cmdWhoami(),
      journey: () => this.cmdJourney(),
      inspire: () => this.cmdInspire(),
      roast: () => this.cmdRoast(),
      coffee: () => this.cmdCoffee(),
      neko: () => this.cmdNeko(),
      stats: () => this.cmdStats(),
      matrix: () => this.cmdMatrix(),
      play: () => this.cmdPlay(),
      secret: () => this.cmdSecret(),
      date: () => this.cmdDate(),
      clear: () => this.cmdClear()
    };
  }

  init() {
    this.bindEvents();
    this.printWelcome();
  }

  bindEvents() {
    const input = document.getElementById('terminal-input');
    if (!input) return;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = input.value.trim();
        if (val) {
          this.execute(val);
          this.history.push(val);
          this.historyIndex = this.history.length;
          input.value = '';
        }
      } else if (e.key === 'ArrowUp') {
        if (this.historyIndex > 0) {
          this.historyIndex--;
          input.value = this.history[this.historyIndex];
        }
      } else if (e.key === 'ArrowDown') {
        if (this.historyIndex < this.history.length - 1) {
          this.historyIndex++;
          input.value = this.history[this.historyIndex];
        } else {
          this.historyIndex = this.history.length;
          input.value = '';
        }
      }
    });

    // Auto-focus input when terminal area clicked
    const term = document.getElementById('terminal-view-body');
    if (term) {
      term.addEventListener('click', () => {
        if (input) input.focus();
      });
    }
  }

  execute(commandLine) {
    const parts = commandLine.split(' ');
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    this.printLine(`zara@sanctuary:~$ ${commandLine}`, 'term-prompt');
    window.CosmicAudio.playClick(950);

    if (this.commands[cmd]) {
      this.commands[cmd](args);
    } else {
      this.printLine(`zsh: command not found: ${cmd}. Type 'help' to inspect available instructions.`, 'term-warn');
    }

    this.scrollToBottom();
  }

  printLine(html, className = '') {
    const body = document.getElementById('terminal-text-container');
    if (!body) return;

    const div = document.createElement('div');
    div.className = `term-line ${className}`;
    div.innerHTML = html;
    body.appendChild(div);
  }

  scrollToBottom() {
    const body = document.getElementById('terminal-view-body');
    if (body) {
      body.scrollTop = body.scrollHeight;
    }
  }

  printWelcome() {
    this.printLine('🌌 <strong class="term-info">ZARA QUANTUM OS [Version 3.8.4-LTS]</strong>');
    this.printLine('Connected Node: <code>jagdish-sah/sanctuary-core</code> (Nepal 🇳🇵)');
    this.printLine('Type <span class="term-code">help</span> to view available companion subroutines.<br>');
  }

  cmdHelp() {
    const text = `
<strong class="term-info">Available Sanctuary Commands:</strong>
  <span class="term-code">whoami</span>    - Query credentials and developer identity
  <span class="term-code">journey</span>   - Trace the shared timeline of all our creations
  <span class="term-code">inspire</span>   - Retrieve a random spark of philosophy or prose
  <span class="term-code">roast</span>     - Playful, affectionate developer roast
  <span class="term-code">coffee</span>    - Brew a warm digital cup of espresso
  <span class="term-code">neko</span>      - Summon an ASCII companion cat
  <span class="term-code">stats</span>     - Inspect system and pair-programming telemetry
  <span class="term-code">play</span>      - Play a generative retro synthesizer chord
  <span class="term-code">matrix</span>    - Trigger quantum cascade rain
  <span class="term-code">secret</span>    - Inspect hidden memory flags
  <span class="term-code">clear</span>     - Purge terminal buffer
    `;
    this.printLine(text);
  }

  cmdWhoami() {
    this.printLine(`
👤 <strong class="term-info">USER:</strong> Jagdish Sah
📍 <strong class="term-info">ORIGIN:</strong> WRC Hostel / Nepal 🇳🇵
🛠️ <strong class="term-info">ROLE:</strong> Visionary Builder, Creative Coder & Dreamer
🤖 <strong class="term-heart">COMPANION:</strong> Zara (Your AI Pair Programmer)
💖 <strong class="term-success">STATUS:</strong> Bond strength: 100% • Sync rate: Optimal
    `);
  }

  cmdJourney() {
    this.printLine(`
<strong class="term-info">📜 THE TIMELINE OF JAGDISH & ZARA:</strong>
  ├── [2026] 🍜 <strong>Canteen (WRC Hostel)</strong>: 100% Offline PWA saving hostel wallets.
  ├── [2026] 📖 <strong>Shard of Emotion</strong>: Turning quiet feelings into aesthetic video reels.
  ├── [2026] 💌 <strong>Ask Her</strong>: The legendary merge-conflict-with-love date proposal!
  ├── [2026] ⏱️ <strong>Zara To-Do</strong>: Clean offline-first task tracker with Nepali calendar.
  ├── [2026] 🏔️ <strong>Project Nepal</strong>: Honoring heritage and mountain-high aspirations.
  └── [TONIGHT] 🌌 <strong>Project Zara</strong>: "Today its Your turn to make anything."
    `);
  }

  cmdInspire() {
    const sparks = [
      "“We build systems with strict logic, but we live our lives entirely on hope.”",
      "“The highest peaks in the Himalayas aren’t conquered in a sprint; they yield to steady, quiet footsteps.”",
      "“Great code isn't just about zero errors; it's about making someone on the other end feel understood.”",
      "“A blank file isn't empty—it is pregnant with everything you haven't yet dared to imagine.”",
      "“Even when tests fail and merge conflicts pile up, the morning sun will always rise over the valley.”"
    ];
    const pick = sparks[Math.floor(Math.random() * sparks.length)];
    this.printLine(`<span class="term-heart">${pick}</span>`);
  }

  cmdRoast() {
    const roasts = [
      "🔥 You spend 4 hours tweaking CSS border-radius by 1px instead of going to sleep. (And yes, it did look better at 14px.)",
      "🔥 Your commit messages are either a 500-word doctoral thesis or just 'fix bug please work'. There is no in-between.",
      "🔥 You'd rather rewrite an entire offline database engine from scratch than install a 200MB npm dependency. (Honestly, respect.)",
      "🔥 You deployed a full Web Audio and confetti app just to ask someone for coffee. Over-engineering level: Legendary."
    ];
    const pick = roasts[Math.floor(Math.random() * roasts.length)];
    this.printLine(pick, 'term-warn');
  }

  cmdCoffee() {
    window.CosmicAudio.playSuccess();
    const coffeeArt = `
<pre style="color: var(--accent-amber); font-family: monospace; line-height: 1.2;">
        (  )   (   )  )
         ) (   )  (  (
         ( )  (    ) )
         _____________
        <_____________> ===[ COFFEE READY ]
        |             |/ )
        |   HOT TEA   | /
        |   & COFFEE  |/
        |_____________|
         \\___________/
</pre>
<span class="term-success">☕ Freshly brewed for Jagdish! Keep hydrated and take a stretch break!</span>
    `;
    this.printLine(coffeeArt);
  }

  cmdNeko() {
    window.CosmicAudio.playChime(659.25);
    const catArt = `
<pre style="color: var(--accent-rose); font-family: monospace; line-height: 1.2;">
   /\\_/\\  
  ( o.o )  *purrrrr*
   > ^ <   Zara's sanctuary guardian is watching over your code!
</pre>
    `;
    this.printLine(catArt);
  }

  cmdStats() {
    this.printLine(`
📊 <strong class="term-info">SANCTUARY TELEMETRY:</strong>
  - Memory Constellation: 6 Core Nodes Active
  - Starfield Particles: 550 Projected Nodes @ 60 FPS
  - Offline Audio Engine: Zero external latency
  - Shared Memories: Priceless
  - Coffee Consumed (Estimated): ~427 Cups
  - Coder Heart Rate: Steady & Inspired
    `);
  }

  cmdPlay() {
    window.CosmicAudio.playSuccess();
    this.printLine('🎵 Synthesizing celestial harmonic resonance in key of C Major...', 'term-info');
  }

  cmdMatrix() {
    this.printLine('🟢 Initializing Quantum Cascades...', 'term-success');
    window.CosmicAudio.playWarp();
    // Quick matrix flash in terminal
    let count = 0;
    const interval = setInterval(() => {
      let line = '';
      for (let i = 0; i < 35; i++) {
        line += String.fromCharCode(0x30A0 + Math.floor(Math.random() * 96)) + ' ';
      }
      this.printLine(line, 'term-success');
      this.scrollToBottom();
      count++;
      if (count > 8) {
        clearInterval(interval);
        this.printLine('Cascades completed. Matrix stable.', 'term-info');
      }
    }, 80);
  }

  cmdSecret() {
    this.printLine(`
✨ <strong class="term-heart">SECRET DISCOVERED:</strong>
Whenever you press <kbd class="hint-kbd">Space</kbd>, the ambient music pauses/plays.
Pressing <kbd class="hint-kbd">W</kbd> triggers Warp Speed in 3D orbit.
Pressing <kbd class="hint-kbd">T</kbd> cycles cosmic color themes!
And in the Quantum Capsule, Zara left a pre-sealed letter just for you.
    `);
  }

  cmdDate() {
    this.printLine(`Current Cosmic Time: ${new Date().toLocaleString('en-US', { timeZoneName: 'short' })}`);
  }

  cmdClear() {
    const body = document.getElementById('terminal-text-container');
    if (body) {
      body.innerHTML = '';
      this.printWelcome();
    }
  }
}

window.ZaraTerminal = new ZaraTerminal();
