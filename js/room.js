/* IMP3RIAL room runtime */

const Room = (() => {
  const STORAGE_GB = "imp3rial_guestbook";
  const STORAGE_HITS = "imp3rial_hits";
  const STORAGE_PBS = "imp3rial_cube_pbs";

  /* ── clock ── */
  function tickClock() {
    const el = document.getElementById("live-clock");
    if (!el) return;
    const now = new Date();
    const opts = {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    };
    el.textContent = now.toLocaleString(undefined, opts);
  }

  /* ── hit counter (local, charmingly fake-global) ── */
  function initHits() {
    const el = document.getElementById("hit-counter");
    if (!el) return;
    let n = parseInt(localStorage.getItem(STORAGE_HITS) || "0", 10);
    if (!sessionStorage.getItem("imp3rial_session_hit")) {
      n += 1;
      localStorage.setItem(STORAGE_HITS, String(n));
      sessionStorage.setItem("imp3rial_session_hit", "1");
    }
    // pad with a base so it looks lived-in
    const display = String(1337 + n).padStart(6, "0");
    el.innerHTML = display
      .split("")
      .map((d) => `<span>${d}</span>`)
      .join("");
  }

  /* ── toast ── */
  function toast(msg, ms = 2800) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), ms);
  }

  /* ── soft cursor trail ── */
  function initTrail() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const dots = [];
    const N = 8;
    for (let i = 0; i < N; i++) {
      const d = document.createElement("div");
      d.className = "trail-dot";
      d.style.opacity = String(0.35 - i * 0.03);
      d.style.transform = `scale(${1 - i * 0.08})`;
      document.body.appendChild(d);
      dots.push({ el: d, x: 0, y: 0 });
    }
    let mx = 0,
      my = 0;
    window.addEventListener(
      "mousemove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
      },
      { passive: true }
    );
    function frame() {
      let x = mx,
        y = my;
      dots.forEach((d, i) => {
        d.x += (x - d.x) * (0.35 - i * 0.02);
        d.y += (y - d.y) * (0.35 - i * 0.02);
        d.el.style.left = d.x - 3 + "px";
        d.el.style.top = d.y - 3 + "px";
        x = d.x;
        y = d.y;
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ── konami / secret ── */
  function initSecrets() {
    const seq = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a",
    ];
    let i = 0;
    window.addEventListener("keydown", (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const expect = seq[i].length === 1 ? seq[i].toLowerCase() : seq[i];
      if (key === expect) {
        i++;
        if (i === seq.length) {
          i = 0;
          unlockSecret();
        }
      } else {
        i = key === (seq[0].length === 1 ? seq[0].toLowerCase() : seq[0]) ? 1 : 0;
      }
    });

    // click brand 7 times
    const brand = document.querySelector(".brand");
    if (brand) {
      let clicks = 0;
      brand.addEventListener("click", (e) => {
        e.preventDefault();
        clicks++;
        if (clicks >= 7) {
          clicks = 0;
          unlockSecret();
        }
      });
    }
  }

  function unlockSecret() {
    const room = document.getElementById("secret-room");
    if (room) {
      room.classList.add("open");
      room.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    toast("you found the back room ✨");
    document.body.style.setProperty("--accent", "#c38d9e");
  }

  /* ── terminal ── */
  function initTerminal() {
    const out = document.getElementById("term-out");
    const input = document.getElementById("term-input");
    if (!out || !input) return;

    const history = [];
    let histIdx = -1;

    const commands = {
      help: () =>
        [
          "commands:",
          "  help        — this list",
          "  whoami      — short identity dump",
          "  status      — what's cooking",
          "  chess/poker/cube — obsessions",
          "  dream/rig   — the wishlist PC",
          "  rooms       — site map",
          "  now/log/…   — warp to a room",
          "  mood <text> — set status chip",
          "  clear/date  — utilities",
          "  secret      — or is it?",
        ].join("\n"),
      whoami: () =>
        "visitor@imp3rial — you are in someone else's digital room.\nhost: a builder of languages, hands, and half-finished toys.",
      status: () =>
        "music · chess (Italian) · poker (3bet OOP) · cubes · imp3 · dream rig · this site",
      chess: () =>
        "opening: Italian Game\nweakness: walking into Fried Liver\nplan: stop doing that",
      poker: () =>
        "focus: 3-bet pots out of position\nmantra: study > tilt (mostly)\nstatus: still replaying that thin value call",
      cube: () =>
        "method: CFOP\ntimer: playground.html\ngoal: quieter solves, not just faster ones",
      dream: () => {
        navigate("dream.html");
        return "opening the wishlist…\npremium ~₦4.0M · optimized ~₦3.3M · QD-OLED non-negotiable";
      },
      rig: () => commands.dream(),
      pc: () => commands.dream(),
      wishlist: () => commands.dream(),
      rooms: () =>
        "home · now · log · playground · dream · guestbook\ntype a room name to open it (e.g. dream)",
      clear: () => {
        out.innerHTML = "";
        return null;
      },
      date: () => new Date().toString(),
      secret: () => "nice try. try the konami code — or click the brand a lot.",
      spotify: () => {
        toggleSpotifyDock();
        return "toggling background audio dock…";
      },
      music: () => commands.spotify(),
      player: () => commands.spotify(),
      home: () => {
        navigate("index.html");
        return "warping…";
      },
      now: () => {
        navigate("now.html");
        return "warping…";
      },
      log: () => {
        navigate("log.html");
        return "warping…";
      },
      playground: () => {
        navigate("playground.html");
        return "warping…";
      },
      guestbook: () => {
        navigate("guestbook.html");
        return "warping…";
      },
      mood: (args) => {
        const chip = document.getElementById("mood-chip");
        const m = args.join(" ") || "undefined";
        if (chip) chip.textContent = m;
        return `mood set → ${m}`;
      },
      about: () =>
        "IMP3RIAL is a personal digital room — not a portfolio, not a product.\nSticky notes optional. Personality mandatory.",
      ls: () => "index.html  now.html  log.html  playground.html  dream.html  guestbook.html",
      sudo: () => "permission denied. this is a living room, not a root shell.",
    };

    // help text already lists status; keep alias
    commands.who = commands.whoami;

    function print(text, cls = "out") {
      if (text == null) return;
      const line = document.createElement("div");
      line.className = `term-line ${cls}`;
      line.textContent = text;
      out.appendChild(line);
      out.parentElement.scrollTop = out.parentElement.scrollHeight;
    }

    function run(raw) {
      const trimmed = raw.trim();
      if (!trimmed) return;
      print(`› ${trimmed}`, "cmd");
      history.push(trimmed);
      histIdx = history.length;
      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();
      const args = parts.slice(1);
      if (commands[cmd]) {
        const res = commands[cmd](args);
        if (res) print(res, "out");
      } else {
        print(`command not found: ${cmd}\ntype 'help'`, "err");
      }
    }

    print("IMP3RIAL shell v0.1 — type 'help'", "sys");
    print("welcome to the room.", "sys");

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        run(input.value);
        input.value = "";
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (histIdx > 0) {
          histIdx--;
          input.value = history[histIdx] || "";
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (histIdx < history.length - 1) {
          histIdx++;
          input.value = history[histIdx] || "";
        } else {
          histIdx = history.length;
          input.value = "";
        }
      }
    });

    // click terminal focuses input
    document.querySelector(".terminal")?.addEventListener("click", () => input.focus());
  }

  /* ── load JSON with file:// fallback ── */
  async function loadJSON(path, fallback) {
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error("bad status");
      return await res.json();
    } catch {
      return fallback;
    }
  }

  /* ── Spotify persistent background audio dock ──
     Keeps audio alive seamlessly across SPA transitions without iframe reload
  */
  let globalDockState = { minimized: false, label: "on rotation", openSrc: "#", initialized: false };

  function setSpotifyDockState(minimize) {
    const dock = document.getElementById("global-spotify-dock");
    if (!dock) return;
    globalDockState.minimized = minimize;
    if (minimize) {
      dock.classList.add("minimized");
      dock.classList.remove("expanded");
    } else {
      dock.classList.add("expanded");
      dock.classList.remove("minimized");
    }
  }

  function toggleSpotifyDock() {
    const dock = document.getElementById("global-spotify-dock");
    if (!dock) {
      toast("audio dock not active on this configuration");
      return;
    }
    setSpotifyDockState(!globalDockState.minimized);
    toast(globalDockState.minimized ? "audio dock minimized" : "audio dock expanded");
  }

  function parseSpotifyRef(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    // full URL or URI
    const urlMatch = s.match(
      /(?:open\.spotify\.com\/(track|playlist|album|episode|show)\/|spotify:(track|playlist|album|episode|show):)([a-zA-Z0-9]+)/
    );
    if (urlMatch) {
      return { type: urlMatch[1] || urlMatch[2], id: urlMatch[3] };
    }
    // bare id
    if (/^[a-zA-Z0-9]{10,30}$/.test(s)) return { type: null, id: s };
    return null;
  }

  async function initGlobalSpotifyDock() {
    if (document.getElementById("global-spotify-dock") || globalDockState.initialized) return;
    globalDockState.initialized = true;

    const cfg = (await loadJSON("data/spotify.json", null)) || window.__SPOTIFY__ || {};
    if (cfg.enabled === false) {
      syncSpotifyMount(true);
      return;
    }

    const parsed = parseSpotifyRef(cfg.id || cfg.url || "");
    const type = (parsed && parsed.type) || cfg.type || "playlist";
    const id = (parsed && parsed.id) || (cfg.id && !String(cfg.id).includes("http") ? cfg.id : "");
    const label = cfg.label || "on rotation";
    const theme = cfg.theme != null ? String(cfg.theme) : "0";
    const compact = cfg.compact !== false && type === "track";
    const height = cfg.height || (compact ? 152 : type === "playlist" || type === "album" ? 352 : 152);

    if (!id || id === "YOUR_ID" || id === "PASTE_ID_HERE") {
      syncSpotifyMount(true);
      return;
    }

    const embedSrc = `https://open.spotify.com/embed/${encodeURIComponent(type)}/${encodeURIComponent(id)}?utm_source=generator&theme=${encodeURIComponent(theme)}`;
    const openSrc = `https://open.spotify.com/${encodeURIComponent(type)}/${encodeURIComponent(id)}`;
    globalDockState.label = label;
    globalDockState.openSrc = openSrc;

    // Determine initial view state
    const initialPage = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const startMinimized = (initialPage !== "index.html" && initialPage !== "now.html" && initialPage !== "");
    globalDockState.minimized = startMinimized;

    const dock = document.createElement("div");
    dock.id = "global-spotify-dock";
    dock.className = `global-spotify-dock ${startMinimized ? "minimized" : "expanded"}`;
    dock.innerHTML = `
      <div class="dock-window-view">
        <div class="window-titlebar">
          <div class="traffic" aria-hidden="true"><span class="r"></span><span class="y"></span><span class="g"></span></div>
          <span class="window-title">spotify · audio engine (background)</span>
          <button type="button" class="dock-btn-min" title="Minimize to background pill" aria-label="Minimize player">—</button>
        </div>
        <div class="dock-window-body">
          <div class="spotify-meta">
            <span class="label">♪ ${escapeHtml(label)}</span>
            <a class="open-link" href="${openSrc}" target="_blank" rel="noopener noreferrer">spotify ↗</a>
          </div>
          <div class="spotify-frame-wrap">
            <iframe
              title="Spotify background player"
              src="${embedSrc}"
              height="${height}"
              allowfullscreen
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"></iframe>
          </div>
        </div>
      </div>
      <div class="dock-pill-view" title="Click to expand audio dock">
        <span class="music-icon-spin">♫</span>
        <span class="pill-label">♪ ${escapeHtml(label)}</span>
        <span class="pill-expand-badge" style="color: var(--amber);">🗖</span>
      </div>
    `;

    document.body.appendChild(dock);

    dock.querySelector(".dock-btn-min")?.addEventListener("click", (e) => {
      e.stopPropagation();
      setSpotifyDockState(true);
    });
    dock.querySelector(".dock-pill-view")?.addEventListener("click", () => {
      setSpotifyDockState(false);
    });

    syncSpotifyMount(false);
  }

  function syncSpotifyMount(noPlaylist = false) {
    const mount = document.getElementById("spotify-mount");
    const currently = document.getElementById("currently-playing");

    if (noPlaylist) {
      if (mount) {
        mount.innerHTML = `
          <div class="spotify-setup">
            <strong style="color: var(--text)">No playlist hooked up yet.</strong>
            <ol>
              <li>Open Spotify → your track / playlist / album</li>
              <li>⋯ → <strong>Share</strong> → <strong>Copy link</strong></li>
              <li>Paste the whole link (or just the ID) into <code>data/spotify.json</code> → <code>id</code></li>
              <li>Set <code>type</code> to <code>track</code>, <code>playlist</code>, or <code>album</code></li>
              <li>Refresh this page</li>
            </ol>
          </div>`;
      }
      if (currently) {
        currently.innerHTML = `add a link in <strong>data/spotify.json</strong>`;
      }
      return;
    }

    if (mount) {
      mount.innerHTML = `
        <div class="spotify-meta">
          <span class="label">♪ ${escapeHtml(globalDockState.label)} (Active in Dock)</span>
          <a class="open-link" href="${globalDockState.openSrc}" target="_blank" rel="noopener noreferrer">open spotify ↗</a>
        </div>
        <div class="spotify-remote-deck">
          <div class="deck-status">
            <span class="status-dot" style="display:inline-block; margin-right:6px;"></span>
            <span style="color: var(--text-dim); font-size: 13px;">Streaming in background dock · Persistent across rooms</span>
          </div>
          <div class="btn-row" style="justify-content: flex-start; margin-top: 12px;">
            <button type="button" class="btn primary" id="btn-remote-toggle">🎜 toggle player dock</button>
            <a class="btn" href="${globalDockState.openSrc}" target="_blank" rel="noopener noreferrer">open app ↗</a>
          </div>
        </div>`;

      mount.querySelector("#btn-remote-toggle")?.addEventListener("click", () => toggleSpotifyDock());
    }

    if (currently) {
      currently.innerHTML = `<strong>${escapeHtml(globalDockState.label)}</strong> · <a href="${globalDockState.openSrc}" target="_blank" rel="noopener noreferrer">spotify</a> · <span id="currently-toggle-dock" style="color:var(--cyan); cursor:pointer; text-decoration:underline;">[toggle dock]</span>`;
      document.getElementById("currently-toggle-dock")?.addEventListener("click", () => toggleSpotifyDock());
    }
  }

  /* ── Now page ── */
  async function initNow() {
    const grid = document.getElementById("now-grid");
    if (!grid) return;
    const fallback = {
      updated: "2026-08-03",
      items: [
        {
          icon: "🎵",
          label: "On repeat",
          main: "local fallback track",
          note: "Open via a local server if fetch fails.",
        },
      ],
    };
    // inline fallback from known seed if fetch blocked
    const data = await loadJSON("data/now.json", null);
    const payload =
      data ||
      (window.__NOW__ ? window.__NOW__ : fallback);

    grid.innerHTML = payload.items
      .map(
        (it) => `
      <article class="now-card">
        <div class="icon">${it.icon}</div>
        <h3>${escapeHtml(it.label)}</h3>
        <p class="main">${escapeHtml(it.main)}</p>
        <p class="note">${escapeHtml(it.note)}</p>
      </article>`
      )
      .join("");

    const upd = document.getElementById("now-updated");
    if (upd) upd.textContent = `last rearranged · ${payload.updated}`;
  }

  /* ── Log page ── */
  async function initLog() {
    const list = document.getElementById("log-list");
    if (!list) return;
    const data = await loadJSON("data/log.json", window.__LOG__ || { entries: [] });
    list.innerHTML = data.entries
      .map(
        (e) => `
      <article class="log-entry">
        <time class="log-date">${escapeHtml(e.date)}</time>
        <div class="log-body">
          <h3>${escapeHtml(e.title)}</h3>
          <p>${escapeHtml(e.body)}</p>
          <div class="log-tags">${(e.tags || [])
            .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
            .join("")}</div>
        </div>
      </article>`
      )
      .join("");
  }

  /* ── Guestbook ── */
  async function initGuestbook() {
    const list = document.getElementById("gb-list");
    const form = document.getElementById("gb-form");
    if (!list) return;

    const seedData = await loadJSON(
      "data/guestbook.json",
      window.__GUESTBOOK__ || { seed: [] }
    );
    const local = JSON.parse(localStorage.getItem(STORAGE_GB) || "[]");
    const entries = [...local, ...(seedData.seed || [])];

    function render() {
      const all = [
        ...JSON.parse(localStorage.getItem(STORAGE_GB) || "[]"),
        ...(seedData.seed || []),
      ];
      list.innerHTML = all
        .map(
          (e) => `
        <article class="gb-entry">
          <div class="gb-meta">
            <span class="gb-name">${escapeHtml(e.name)}</span>
            <span class="gb-date">${escapeHtml(e.date)}</span>
          </div>
          <p class="gb-msg">${escapeHtml(e.message)}</p>
        </article>`
        )
        .join("");
    }

    render();

    form?.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const name = (form.querySelector("[name=name]")?.value || "").trim();
      const message = (form.querySelector("[name=message]")?.value || "").trim();
      if (!name || !message) {
        toast("name + message required");
        return;
      }
      if (message.length > 280) {
        toast("keep it under 280 chars — zine energy, not essay");
        return;
      }
      const entry = {
        name: name.slice(0, 40),
        message: message.slice(0, 280),
        date: new Date().toISOString().slice(0, 10),
      };
      const cur = JSON.parse(localStorage.getItem(STORAGE_GB) || "[]");
      cur.unshift(entry);
      localStorage.setItem(STORAGE_GB, JSON.stringify(cur.slice(0, 50)));
      form.reset();
      render();
      toast("trace left. thanks for stopping by.");
    });
  }

  /* ── Playground: cube timer ── */
  function initCubeTimer() {
    const display = document.getElementById("timer-display");
    const scrambleEl = document.getElementById("scramble");
    const pbList = document.getElementById("pb-list");
    const btnScramble = document.getElementById("btn-scramble");
    const btnReset = document.getElementById("btn-reset-timer");
    if (!display) return;

    let running = false;
    let start = 0;
    let raf = null;
    let ready = false; // space held

    const MOVES = ["R", "L", "U", "D", "F", "B"];
    const MODS = ["", "'", "2"];

    function genScramble(n = 20) {
      let prev = "";
      const parts = [];
      for (let i = 0; i < n; i++) {
        let m;
        do {
          m = MOVES[Math.floor(Math.random() * MOVES.length)];
        } while (m === prev);
        prev = m;
        parts.push(m + MODS[Math.floor(Math.random() * MODS.length)]);
      }
      return parts.join(" ");
    }

    function formatMs(ms) {
      const s = Math.floor(ms / 1000);
      const m = Math.floor(s / 60);
      const rem = s % 60;
      const cs = Math.floor((ms % 1000) / 10);
      if (m > 0) {
        return `${m}:${String(rem).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
      }
      return `${rem}.${String(cs).padStart(2, "0")}`;
    }

    function renderPBs() {
      if (!pbList) return;
      const pbs = JSON.parse(localStorage.getItem(STORAGE_PBS) || "[]");
      if (!pbs.length) {
        pbList.innerHTML = "<li>no times yet — space to start/stop</li>";
        return;
      }
      pbList.innerHTML = pbs
        .slice(0, 8)
        .map((t, i) => `<li>#${i + 1} · ${formatMs(t)}</li>`)
        .join("");
    }

    function setScramble() {
      if (scrambleEl) scrambleEl.textContent = genScramble();
    }

    function loop() {
      display.textContent = formatMs(performance.now() - start);
      raf = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
      const ms = performance.now() - start;
      display.textContent = formatMs(ms);
      const pbs = JSON.parse(localStorage.getItem(STORAGE_PBS) || "[]");
      pbs.unshift(Math.round(ms));
      pbs.sort((a, b) => a - b);
      localStorage.setItem(STORAGE_PBS, JSON.stringify(pbs.slice(0, 20)));
      renderPBs();
      setScramble();
      toast(`solve · ${formatMs(ms)}`);
    }

    function startTimer() {
      running = true;
      start = performance.now();
      loop();
    }

    window.addEventListener("keydown", (e) => {
      if (e.code !== "Space") return;
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      if (running) {
        stop();
      } else {
        ready = true;
        display.style.color = "var(--green)";
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.code !== "Space") return;
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      if (!running && ready) {
        ready = false;
        display.style.color = "var(--amber)";
        startTimer();
      }
    });

    btnScramble?.addEventListener("click", setScramble);
    btnReset?.addEventListener("click", () => {
      if (running) {
        running = false;
        cancelAnimationFrame(raf);
      }
      display.textContent = "0.00";
      display.style.color = "var(--amber)";
    });

    document.getElementById("btn-clear-pbs")?.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_PBS);
      renderPBs();
      toast("PBs cleared");
    });

    setScramble();
    renderPBs();
  }

  /* ── Playground: poker fold/shove ── */
  function initPoker() {
    const handEl = document.getElementById("poker-hand");
    const qEl = document.getElementById("poker-q");
    const resultEl = document.getElementById("poker-result");
    const btnDeal = document.getElementById("btn-deal");
    const btnFold = document.getElementById("btn-fold");
    const btnShove = document.getElementById("btn-shove");
    if (!handEl) return;

    const ranks = ["A", "K", "Q", "J", "T", "9", "8", "7", "6", "5", "4", "3", "2"];
    const suits = [
      { s: "♠", red: false },
      { s: "♥", red: true },
      { s: "♦", red: true },
      { s: "♣", red: false },
    ];

    const spots = [
      {
        q: "BTN opens 2.5bb. You are BB with this hand. Villain is loose-aggro.",
        grade: (c1, c2) => scoreHand(c1, c2) >= 8,
      },
      {
        q: "UTG opens. You are BTN. Stack 25bb effective. Jam or fold?",
        grade: (c1, c2) => scoreHand(c1, c2) >= 10,
      },
      {
        q: "CO opens, SB 3-bets. You are BB, cold 4-bet shove?",
        grade: (c1, c2) => scoreHand(c1, c2) >= 12,
      },
      {
        q: "Everyone folds to you on BTN. SB is a nit. Open-shove 18bb?",
        grade: (c1, c2) => scoreHand(c1, c2) >= 6,
      },
    ];

    let current = null;
    let cards = [];

    function drawCard() {
      return {
        r: ranks[Math.floor(Math.random() * ranks.length)],
        ...suits[Math.floor(Math.random() * suits.length)],
      };
    }

    function scoreHand(a, b) {
      const order = Object.fromEntries(ranks.map((r, i) => [r, 14 - i]));
      const hi = Math.max(order[a.r], order[b.r]);
      const lo = Math.min(order[a.r], order[b.r]);
      let s = hi;
      if (a.r === b.r) s += 10; // pair
      if (a.s === b.s) s += 2; // suited
      if (hi - lo === 1) s += 2; // connector
      if (hi >= 12 && lo >= 10) s += 3;
      return s;
    }

    function renderCards(cs) {
      handEl.innerHTML = cs
        .map(
          (c) => `
        <div class="card ${c.red ? "red" : ""}">
          <span>${c.r}</span>
          <span class="suit">${c.s}</span>
        </div>`
        )
        .join("");
    }

    function deal() {
      cards = [drawCard(), drawCard()];
      // avoid identical card
      while (cards[0].r === cards[1].r && cards[0].s === cards[1].s) {
        cards[1] = drawCard();
      }
      current = spots[Math.floor(Math.random() * spots.length)];
      renderCards(cards);
      if (qEl) qEl.textContent = current.q;
      if (resultEl) resultEl.textContent = "";
    }

    function answer(shove) {
      if (!current) return;
      const should = current.grade(cards[0], cards[1]);
      const ok = shove === should;
      const label = shove ? "SHOVE" : "FOLD";
      if (resultEl) {
        resultEl.style.color = ok ? "var(--green)" : "var(--red)";
        resultEl.textContent = ok
          ? `nice · ${label} is reasonable here`
          : `hmm · solver might prefer ${should ? "shove" : "fold"} (vibes-based, not GTO)`;
      }
    }

    btnDeal?.addEventListener("click", deal);
    btnFold?.addEventListener("click", () => answer(false));
    btnShove?.addEventListener("click", () => answer(true));
    deal();
  }

  /* ── imp3 toy ── */
  function initImp3() {
    const input = document.getElementById("imp3-input");
    const out = document.getElementById("imp3-out");
    const btn = document.getElementById("btn-imp3");
    if (!input || !out) return;

    function run() {
      const src = input.value.trim();
      if (!src) {
        out.textContent = "// nothing to run";
        return;
      }
      // tiny playful interpreter: lines like `say hello` / `let x = 3` / `x`
      const env = Object.create(null);
      const lines = src.split(/\n/);
      const logs = [];
      try {
        for (const raw of lines) {
          const line = raw.trim();
          if (!line || line.startsWith("#") || line.startsWith("//")) continue;
          if (line.startsWith("say ")) {
            logs.push(String(evalExpr(line.slice(4).trim(), env)));
          } else if (line.startsWith("let ")) {
            const m = line.slice(4).match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
            if (!m) throw new Error("let needs name = value");
            env[m[1]] = evalExpr(m[2], env);
            logs.push(`ok · ${m[1]} = ${env[m[1]]}`);
          } else if (line === "env") {
            logs.push(JSON.stringify(env, null, 2) || "{}");
          } else {
            logs.push(String(evalExpr(line, env)));
          }
        }
        out.textContent = logs.join("\n") || "// done";
      } catch (err) {
        out.textContent = "err · " + err.message;
      }
    }

    function evalExpr(expr, env) {
      expr = expr.trim();
      if (/^".*"$/.test(expr) || /^'.*'$/.test(expr)) return expr.slice(1, -1);
      if (/^\d+(\.\d+)?$/.test(expr)) return Number(expr);
      if (expr in env) return env[expr];
      // very small math: a + b, a - b
      const m = expr.match(/^(.+?)\s*([+\-*/])\s*(.+)$/);
      if (m) {
        const a = Number(evalExpr(m[1], env));
        const b = Number(evalExpr(m[3], env));
        if (Number.isNaN(a) || Number.isNaN(b)) throw new Error("math needs numbers");
        switch (m[2]) {
          case "+":
            return a + b;
          case "-":
            return a - b;
          case "*":
            return a * b;
          case "/":
            return a / b;
        }
      }
      // bare word as string
      if (/^[a-zA-Z_]\w*$/.test(expr)) {
        if (expr in env) return env[expr];
        throw new Error(`unknown name '${expr}'`);
      }
      return expr;
    }

    btn?.addEventListener("click", run);
  }

  /* ── Dream Rig page ── */
  function initDream() {
    const table = document.querySelector(".build-table");
    const btnAll = document.getElementById("btn-view-all");
    const btnPrem = document.getElementById("btn-view-premium");
    const btnOpt = document.getElementById("btn-view-optimized");
    if (!table || !btnAll || !btnPrem || !btnOpt) return;

    const setMode = (mode) => {
      table.classList.remove("table-mode-premium", "table-mode-optimized");
      btnAll.classList.remove("active");
      btnPrem.classList.remove("active");
      btnOpt.classList.remove("active");

      if (mode === "premium") {
        table.classList.add("table-mode-premium");
        btnPrem.classList.add("active");
        toast("highlighting Premium build (~₦4.0M) ⚡");
      } else if (mode === "optimized") {
        table.classList.add("table-mode-optimized");
        btnOpt.classList.add("active");
        toast("highlighting Optimized build (~₦3.3M) 🛡️");
      } else {
        btnAll.classList.add("active");
        toast("showing side-by-side comparison ✨");
      }
    };

    btnAll.addEventListener("click", () => setMode("all"));
    btnPrem.addEventListener("click", () => setMode("premium"));
    btnOpt.addEventListener("click", () => setMode("optimized"));
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ── client-side routing & view management ── */
  async function navigate(url) {
    if (!url) return;
    const cleanTarget = (url.split("#")[0].split("/").pop() || "index.html").toLowerCase();
    const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (cleanTarget === current) return;

    try {
      toast("warping…", 800);
      const res = await fetch(url, { headers: { "X-Requested-With": "XMLHttpRequest" } });
      if (!res.ok) throw new Error("bad status");
      const html = await res.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      const newMain = doc.querySelector("main.desktop");
      const oldMain = document.querySelector("main.desktop");
      if (!newMain || !oldMain) {
        location.href = url;
        return;
      }

      oldMain.style.transition = "opacity 0.15s ease, transform 0.15s ease";
      oldMain.style.opacity = "0";
      oldMain.style.transform = "translateY(4px)";

      setTimeout(() => {
        oldMain.replaceWith(newMain);
        document.title = doc.title;

        const newMood = doc.getElementById("mood-chip");
        const curMood = document.getElementById("mood-chip");
        if (newMood && curMood) curMood.textContent = newMood.textContent;

        const newFooter = doc.querySelector(".site-footer");
        const curFooter = document.querySelector(".site-footer");
        if (newFooter && curFooter) {
          curFooter.innerHTML = newFooter.innerHTML;
          initHits();
        }

        history.pushState(null, "", url);
        window.scrollTo({ top: 0, behavior: "smooth" });

        // Minimize dock on non-home/now pages so it doesn't block gameplay or long reading
        if (cleanTarget !== "index.html" && cleanTarget !== "now.html" && cleanTarget !== "") {
          setSpotifyDockState(true);
        }

        initPageView();
      }, 160);
    } catch (err) {
      // Fallback to traditional browser navigation if fetch fails (e.g. offline file:// without server)
      location.href = url;
    }
  }

  function initRouter() {
    window.addEventListener("popstate", async () => {
      try {
        const res = await fetch(location.href);
        if (!res.ok) throw new Error();
        const html = await res.text();
        const doc = new DOMParser().parseFromString(html, "text/html");
        const newMain = doc.querySelector("main.desktop");
        const oldMain = document.querySelector("main.desktop");
        if (newMain && oldMain) {
          oldMain.replaceWith(newMain);
          document.title = doc.title;
          const newMood = doc.getElementById("mood-chip");
          const curMood = document.getElementById("mood-chip");
          if (newMood && curMood) curMood.textContent = newMood.textContent;
          initPageView();
        }
      } catch {
        location.reload();
      }
    });

    document.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("http") || a.target === "_blank") {
        return;
      }
      if (href.endsWith(".html") || href === "" || !href.includes(".")) {
        e.preventDefault();
        navigate(href);
      }
    });
  }

  function initPageView() {
    initTerminal();
    syncSpotifyMount();
    initNow();
    initLog();
    initGuestbook();
    initCubeTimer();
    initPoker();
    initImp3();
    initDream();
    initHits();

    // mark active nav
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav-pills a, .mobile-nav a").forEach((a) => {
      const href = (a.getAttribute("href") || "").toLowerCase();
      if (href === page || (page === "" && href === "index.html") || (page === "/" && href === "index.html")) {
        a.classList.add("active");
      } else {
        a.classList.remove("active");
      }
    });
  }

  /* ── boot ── */
  function boot() {
    tickClock();
    setInterval(tickClock, 1000);
    initHits();
    initTrail();
    initSecrets();
    initGlobalSpotifyDock();
    initRouter();
    initPageView();
  }

  return { boot, toast, unlockSecret, navigate, toggleSpotifyDock };
})();

document.addEventListener("DOMContentLoaded", () => Room.boot());
