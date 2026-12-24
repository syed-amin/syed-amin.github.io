/* Play Zone — 5 games for Syed Amin Hussain portfolio. Vanilla JS, no assets. */
(function () {
  "use strict";
  var overlay = null, stage = null;
  var timers = [], rafs = [];
  var muted = false, audioCtx = null;
  var scores = {};
  try { scores = JSON.parse(localStorage.getItem("playzone-scores") || "{}"); } catch (e) { scores = {}; }
  function saveScores() { try { localStorage.setItem("playzone-scores", JSON.stringify(scores)); } catch (e) {} }
  function score(game, key) {
    scores[game] = scores[game] || {};
    return scores[game][key] || 0;
  }
  function addScore(game, key, n) {
    scores[game] = scores[game] || {};
    scores[game][key] = (scores[game][key] || 0) + (n || 1);
    saveScores();
    return scores[game][key];
  }
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function every(fn, ms) { var id = setInterval(fn, ms); timers.push(id); return id; }
  function raf(fn) { var id = requestAnimationFrame(fn); rafs.push(id); return id; }
  function cleanup() {
    timers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
    rafs.forEach(cancelAnimationFrame);
    timers = []; rafs = [];
  }
  /* ---------- sound ---------- */
  function beep(freq, dur, type, vol, delay) {
    if (muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol || 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.12));
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + (dur || 0.12) + 0.02);
    } catch (e) {}
  }
  var sfx = {
    move: function () { beep(520, 0.08, "triangle"); },
    place: function () { beep(340, 0.09, "square", 0.06); },
    capture: function () { beep(220, 0.14, "sawtooth", 0.1); beep(660, 0.12, "triangle", 0.1, 0.07); },
    shoot: function () { beep(180, 0.16, "sawtooth", 0.09); beep(90, 0.2, "sine", 0.14); },
    pop: function () { beep(880, 0.07, "sine", 0.12); beep(1320, 0.09, "sine", 0.1, 0.05); },
    dice: function () { [900, 620, 1100, 540, 980, 700, 1200].forEach(function (f, i) { beep(f, 0.035, "square", 0.045, i * 0.07); }); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { beep(f, 0.22, "triangle", 0.13, i * 0.13); }); },
    lose: function () { [440, 349, 262].forEach(function (f, i) { beep(f, 0.25, "triangle", 0.11, i * 0.16); }); },
    step: function () { beep(700, 0.05, "triangle", 0.08); beep(1050, 0.04, "sine", 0.05, 0.03); },
    pocket: function () { beep(240, 0.1, "sine", 0.16); beep(120, 0.22, "sine", 0.18, 0.06); beep(880, 0.08, "triangle", 0.08, 0.14); },
    cue: function () { beep(1400, 0.04, "square", 0.06); beep(300, 0.1, "sine", 0.14, 0.02); },
    turn: function () { beep(660, 0.07, "triangle", 0.07); beep(880, 0.07, "triangle", 0.07, 0.08); }
  };
  function el(html) { var d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; }
  function esc(s) { return String(s).replace(/[&<>"]/g, ""); }

  /* ---------- shell ---------- */
  var GAMES = [
    { id: "ttt", name: "Tic Tac Toe", desc: "X vs O — beat the AI or a friend",
      art: '<svg width="96" height="96" viewBox="0 0 96 96" class="gz-float"><rect x="6" y="6" width="84" height="84" rx="14" fill="#0b1120" stroke="#00d4ff" stroke-width="3"/><path d="M34 8v80M62 8v80M8 34h80M8 62h80" stroke="#6d5cff" stroke-width="3"/><path d="M14 14l14 14M28 14L14 28" stroke="#ff5ca8" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="48" r="10" fill="none" stroke="#00d4ff" stroke-width="5"/><circle cx="48" cy="76" r="10" fill="none" stroke="#2ee59d" stroke-width="5"/></svg>' },
    { id: "beads", name: "16 Beads", desc: "Sholo Guti — capture all 16",
      art: '<svg width="96" height="96" viewBox="0 0 96 96" class="gz-float"><rect x="10" y="6" width="76" height="84" rx="12" fill="#4a2c14" stroke="#ffd23d" stroke-width="2"/><path d="M24 20h48M24 48h48M24 76h48M24 20v56M48 20v56M72 20v56M24 20l48 56M72 20L24 76" stroke="#d9a05b" stroke-width="2"/><circle cx="24" cy="20" r="8" fill="#e11d2e"/><circle cx="48" cy="20" r="8" fill="#e11d2e"/><circle cx="72" cy="20" r="8" fill="#e11d2e"/><circle cx="24" cy="76" r="8" fill="#1565d8"/><circle cx="48" cy="76" r="8" fill="#1565d8"/><circle cx="72" cy="76" r="8" fill="#1565d8"/></svg>' },
    { id: "ludo", name: "Ludo", desc: "Race 4 tokens home, capture rivals",
      art: '<svg width="96" height="96" viewBox="0 0 96 96" class="gz-float"><rect x="6" y="6" width="84" height="84" rx="12" fill="#f7f8fc"/><rect x="6" y="6" width="34" height="34" rx="10" fill="#e11d2e"/><rect x="56" y="6" width="34" height="34" rx="10" fill="#12a150"/><rect x="6" y="56" width="34" height="34" rx="10" fill="#1565d8"/><rect x="56" y="56" width="34" height="34" rx="10" fill="#f5b301"/><path d="M40 48h16M48 40v16" stroke="#6d5cff" stroke-width="6" stroke-linecap="round"/><circle cx="23" cy="23" r="7" fill="#fff"/><circle cx="73" cy="73" r="7" fill="#fff"/></svg>' },
    { id: "pool", name: "8 Ball Pool", desc: "Aim, shoot, pot your balls",
      art: '<svg width="110" height="96" viewBox="0 0 110 96" class="gz-float"><rect x="4" y="14" width="102" height="68" rx="14" fill="#0e7a5f" stroke="#5a3a1e" stroke-width="6"/><circle cx="10" cy="20" r="6" fill="#111"/><circle cx="100" cy="20" r="6" fill="#111"/><circle cx="10" cy="76" r="6" fill="#111"/><circle cx="100" cy="76" r="6" fill="#111"/><circle cx="34" cy="48" r="9" fill="#fff"/><circle cx="74" cy="40" r="9" fill="#111"/><text x="74" y="44" text-anchor="middle" font-size="10" font-weight="bold" fill="#fff">8</text><circle cx="86" cy="58" r="9" fill="#e11d2e"/><path d="M12 66L28 52" stroke="#d9a05b" stroke-width="4" stroke-linecap="round"/></svg>' },
    { id: "bubble", name: "Bubble Shooter", desc: "Match 3+ bubbles to pop them",
      art: '<svg width="96" height="96" viewBox="0 0 96 96" class="gz-float"><circle cx="24" cy="22" r="13" fill="#e11d2e"/><circle cx="50" cy="22" r="13" fill="#1565d8"/><circle cx="76" cy="22" r="13" fill="#2ee59d"/><circle cx="37" cy="44" r="13" fill="#ffd23d"/><circle cx="63" cy="44" r="13" fill="#ff5ca8"/><circle cx="48" cy="82" r="11" fill="#00d4ff"/><path d="M48 68v-8" stroke="#fff" stroke-width="3" stroke-dasharray="3 4"/></svg>' }
  ];

  function buildShell() {
    overlay = document.getElementById("gamesOverlay");
    if (!overlay) return false;
    overlay.innerHTML =
      '<div class="gz-wrap"><div id="gzStage"></div></div>' +
      '<div class="gz-creator"><img src="img/profile-solid.svg" alt="Syed Amin Hussain">' +
      '<span><small>Creator</small>Syed Amin Hussain</span></div>';
    stage = overlay.querySelector("#gzStage");
    return true;
  }
  function topBar(title, sub, backLabel, onBack) {
    var bar = el('<div class="gz-topbar"></div>');
    var back = el('<button class="gz-btn" type="button">← ' + esc(backLabel) + "</button>");
    back.onclick = function () { sfx.move(); onBack(); };
    bar.appendChild(back);
    bar.appendChild(el('<div class="gz-title">' + esc(title) + "</div>"));
    bar.appendChild(el('<div class="gz-spacer"></div>'));
    var mute = el('<button class="gz-btn" type="button" aria-label="Toggle sound">' + (muted ? "🔇 Sound Off" : "🔊 Sound On") + "</button>");
    mute.onclick = function () {
      muted = !muted;
      mute.textContent = muted ? "🔇 Sound Off" : "🔊 Sound On";
      if (!muted) sfx.move();
    };
    bar.appendChild(mute);
    if (sub) bar.appendChild(el('<p class="gz-sub">' + esc(sub) + "</p>"));
    return bar;
  }
  function showMenu() {
    cleanup();
    stage.innerHTML = "";
    stage.appendChild(topBar("Play Zone", "Five games, one arena — pick your game. Everything plays right here, no new tab.", "Back to Portfolio", closeGames));
    var menu = el('<div class="gz-menu"></div>');
    GAMES.forEach(function (g) {
      var card = el('<div class="gz-card gz-card-' + g.id + '" role="button" tabindex="0"><div class="gz-art">' + g.art +
        "</div><h3>" + g.name + "</h3><p>" + g.desc + '</p><span class="gz-play">▶ Play</span></div>');
      function go() { sfx.place(); openGame(g.id); }
      card.onclick = go;
      card.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
      menu.appendChild(card);
    });
    stage.appendChild(menu);
  }
  function gameShell(title, modes, onMode) {
    cleanup();
    stage.innerHTML = "";
    stage.appendChild(topBar(title, "", "All Games", showMenu));
    var head = el('<div class="gz-head"></div>');
    var modeBox = el('<div class="gz-modes"></div>');
    modes.forEach(function (m, i) {
      var b = el('<button class="gz-mode' + (i === 0 ? " active" : "") + '" type="button">' + esc(m.label) + "</button>");
      b.onclick = function () {
        modeBox.querySelectorAll(".gz-mode").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active"); sfx.move(); onMode(m.value);
      };
      modeBox.appendChild(b);
    });
    head.appendChild(modeBox);
    stage.appendChild(head);
    var panel = el('<div class="gz-panel"></div>');
    stage.appendChild(panel);
    return panel;
  }
  function vsBar(left, right) {
    function side(d, cls) {
      var av = d.photo ? '<img class="gz-avatar" src="img/profile-solid.svg" alt="">'
        : '<span class="gz-avatar gz-ava-emoji" style="background:' + (d.color || "#334155") + '">' + (d.emoji || "👤") + "</span>";
      return '<div class="gz-player ' + cls + '">' + av +
        '<span class="gz-pinfo"><b>' + esc(d.name) + '</b><small data-sub>' + esc(d.sub || "") + "</small></span>" +
        '<span class="gz-pscore" data-score>' + esc(d.score === undefined ? "" : d.score) + "</span></div>";
    }
    var bar = el('<div class="gz-vs">' + side(left, "left") + '<span class="gz-vs-badge">VS</span>' + side(right, "right") + "</div>");
    bar.setActive = function (which) {
      bar.querySelector(".left").classList.toggle("active", which === "left");
      bar.querySelector(".right").classList.toggle("active", which === "right");
    };
    bar.setScore = function (which, v) { bar.querySelector("." + which + " [data-score]").textContent = v; };
    bar.setSub = function (which, v) { bar.querySelector("." + which + " [data-sub]").textContent = v; };
    bar.setName = function (which, v) { bar.querySelector("." + which + " b").textContent = v; };
    return bar;
  }
  function scoreBoard(items) {
    var box = el('<div class="gz-score"></div>');
    items.forEach(function (it) {
      box.appendChild(el("<div><b data-k=\"" + it.key + '">' + it.value + "</b><span>" + esc(it.label) + "</span></div>"));
    });
    box.set = function (key, v) { var n = box.querySelector('[data-k="' + key + '"]'); if (n) n.textContent = v; };
    return box;
  }
  function openGame(id) {
    if (id === "ttt") return playTTT();
    if (id === "beads") return playBeads();
    if (id === "ludo") return playLudo();
    if (id === "pool") return playPool();
    if (id === "bubble") return playBubble();
  }
  window.openGames = function () {
    if (!buildShell()) return;
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
    overlay.scrollTop = 0;
    showMenu();
  };
  function closeGames() {
    cleanup();
    if (overlay) { overlay.classList.remove("open"); overlay.innerHTML = ""; }
    document.body.style.overflow = "";
  }
  window.closeGames = closeGames;
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && overlay && overlay.classList.contains("open")) closeGames();
  });

  /* ================= Tic Tac Toe ================= */
  function playTTT() {
    var mode = "easy", board, turn, over;
    var panel = gameShell("Tic Tac Toe", [
      { label: "🤖 AI · Easy", value: "easy" },
      { label: "🧠 AI · Hard", value: "hard" },
      { label: "👥 2 Players", value: "2p" }
    ], function (m) { mode = m; reset(); });
    var sb = scoreBoard([
      { key: "x", label: "X Wins", value: score("ttt", "x") },
      { key: "o", label: "O Wins", value: score("ttt", "o") },
      { key: "d", label: "Draws", value: score("ttt", "d") }
    ]);
    var status = el('<div class="gz-status"></div>');
    var grid = el('<div class="gz-ttt"></div>');
    var actions = el('<div class="gz-actions"></div>');
    var again = el('<button class="gz-btn primary" type="button">↻ New Round</button>');
    again.onclick = function () { sfx.move(); reset(); };
    actions.appendChild(again);
    var resetScore = el('<button class="gz-btn reset-score" type="button" aria-label="Reset Tic Tac Toe score"><span class="gz-reset-icon" aria-hidden="true">↺</span> Reset Score</button>');
    resetScore.onclick = function () {
      cleanup();
      scores.ttt = { x: 0, o: 0, d: 0 };
      saveScores();
      sb.set("x", 0); sb.set("o", 0); sb.set("d", 0);
      vs.setScore("left", 0); vs.setScore("right", 0);
      reset();
      status.textContent = mode === "2p" ? "Score reset · Player X's turn" : "Score reset · Your turn (X)";
      resetScore.classList.remove("spinning");
      sb.classList.remove("gz-score-reset-pop");
      vs.classList.remove("gz-score-reset-pop");
      void resetScore.offsetWidth;
      resetScore.classList.add("spinning");
      sb.classList.add("gz-score-reset-pop");
      vs.classList.add("gz-score-reset-pop");
      sfx.pop();
      later(function () {
        resetScore.classList.remove("spinning");
        sb.classList.remove("gz-score-reset-pop");
        vs.classList.remove("gz-score-reset-pop");
      }, 650);
    };
    actions.appendChild(resetScore);
    var vs = vsBar({ name: "You", sub: "Player X", photo: true, score: score("ttt", "x") },
                   { name: "Computer", sub: "Player O", emoji: "🤖", color: "#7c2d52", score: score("ttt", "o") });
    panel.appendChild(vs); panel.appendChild(sb); panel.appendChild(status); panel.appendChild(grid); panel.appendChild(actions);
    var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    function winner(b) {
      for (var i = 0; i < LINES.length; i++) {
        var L = LINES[i];
        if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[1]] === b[L[2]]) return { p: b[L[0]], line: L };
      }
      return b.every(Boolean) ? { p: "draw" } : null;
    }
    function minimax(b, isMax) {
      var w = winner(b);
      if (w) return w.p === "O" ? 10 : w.p === "X" ? -10 : 0;
      var best = isMax ? -1e9 : 1e9;
      for (var i = 0; i < 9; i++) if (!b[i]) {
        b[i] = isMax ? "O" : "X";
        var s = minimax(b, !isMax); b[i] = "";
        best = isMax ? Math.max(best, s) : Math.min(best, s);
      }
      return best;
    }
    function aiMove() {
      var empty = board.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; });
      if (!empty.length) return;
      var pick;
      if (mode === "easy" && Math.random() < 0.75) {
        pick = empty[Math.floor(Math.random() * empty.length)];
      } else {
        var best = -1e9;
        empty.forEach(function (i) {
          board[i] = "O"; var s = minimax(board, false); board[i] = "";
          if (s > best) { best = s; pick = i; }
        });
      }
      place(pick);
    }
    function render(winLine) {
      grid.innerHTML = "";
      board.forEach(function (v, i) {
        var c = el('<button class="gz-cell ' + (v ? v.toLowerCase() : "") +
          (winLine && winLine.indexOf(i) >= 0 ? " winline" : "") + '" type="button">' +
          (v === "X" ? '<svg class="gz-mark" viewBox="0 0 60 60"><path d="M14 14 L46 46"/><path d="M46 14 L14 46"/></svg>'
           : v === "O" ? '<svg class="gz-mark" viewBox="0 0 60 60"><circle cx="30" cy="30" r="17"/></svg>' : "") + "</button>");
        c.disabled = !!v || over || (mode !== "2p" && turn === "O");
        c.onclick = function () { place(i); };
        grid.appendChild(c);
      });
    }
    function place(i) {
      if (over || board[i]) return;
      board[i] = turn; sfx.place();
      var w = winner(board);
      if (w) {
        over = true;
        if (w.p === "draw") {
          status.innerHTML = "🤝 It's a draw!";
          sb.set("d", addScore("ttt", "d")); sfx.move();
        } else {
          var who = mode === "2p" ? "Player " + w.p : (w.p === "X" ? "You" : "AI");
          status.innerHTML = '<span class="win">🏆 ' + who + " win" + (who === "You" ? "" : "s") + "!</span>";
          var nv = addScore("ttt", w.p.toLowerCase());
          sb.set(w.p.toLowerCase(), nv);
          vs.setScore(w.p === "X" ? "left" : "right", nv);
          vs.setActive(w.p === "X" ? "left" : "right");
          if (mode !== "2p" && w.p === "O") sfx.lose(); else sfx.win();
        }
        render(w.line);
        return;
      }
      turn = turn === "X" ? "O" : "X";
      vs.setActive(turn === "X" ? "left" : "right");
      status.textContent = mode === "2p" ? "Player " + turn + "'s turn" :
        (turn === "X" ? "Your turn (X)" : "AI is thinking…");
      render();
      if (mode !== "2p" && turn === "O") later(aiMove, 450);
    }
    function reset() {
      board = ["","","","","","","","",""]; turn = "X"; over = false;
      vs.setName("left", mode === "2p" ? "Player 1" : "You");
      vs.setName("right", mode === "2p" ? "Player 2" : "Computer");
      vs.setActive("left");
      status.textContent = mode === "2p" ? "Player X's turn" : "Your turn (X)";
      render();
    }
    reset();
  }

  /* ================= 16 Beads (Sholo Guti) ================= */
  function playBeads() {
    var mode = "easy";
    var panel = gameShell("16 Beads · Sholo Guti", [
      { label: "🤖 AI · Easy", value: "easy" },
      { label: "🧠 AI · Hard", value: "hard" },
      { label: "👥 2 Players", value: "2p" }
    ], function (m) { mode = m; reset(); });
    var sb = scoreBoard([
      { key: "red", label: "🔴 Red Wins", value: score("beads", "red") },
      { key: "blue", label: "🔵 Blue Wins", value: score("beads", "blue") },
      { key: "cap", label: "Captured", value: "0 – 0" }
    ]);
    var status = el('<div class="gz-status"></div>');
    var wrap = el('<div class="gz-beads-wrap"></div>');
    var boardEl = el('<div class="gz-beads"></div>');
    wrap.appendChild(boardEl);
    var actions = el('<div class="gz-actions"></div>');
    var again = el('<button class="gz-btn primary" type="button">↻ Restart</button>');
    again.onclick = function () { sfx.move(); reset(); };
    actions.appendChild(again);
    var vs = vsBar({ name: "You", sub: "🔵 Blue · 16 beads", photo: true, score: score("beads", "blue") },
                   { name: "Computer", sub: "🔴 Red · 16 beads", emoji: "🤖", color: "#7f1d1d", score: score("beads", "red") });
    panel.appendChild(vs); panel.appendChild(sb); panel.appendChild(status); panel.appendChild(wrap); panel.appendChild(actions);
    panel.appendChild(el('<p class="gz-hint">Tap your bead, then a glowing point. Jump over an enemy bead to capture it — chain jumps allowed!</p>'));

    /* Nodes: top camp (rows -2,-1 cols1-3) + 5x5 + bottom camp (rows5,6 cols1-3) = 37 points */
    var nodes = [], nodeAt = {};
    function addNode(r, c) { nodeAt[r + "," + c] = nodes.length; nodes.push({ r: r, c: c }); }
    [-2, -1].forEach(function (r) { [1, 2, 3].forEach(function (c) { addNode(r, c); }); });
    for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) addNode(r, c);
    [5, 6].forEach(function (r) { [1, 2, 3].forEach(function (c) { addNode(r, c); }); });
    var DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
    function nodeIndex(r, c) { var v = nodeAt[r + "," + c]; return v === undefined ? -1 : v; }
    var state, turn, selected, mustChain, over, busy;
    function other(p) { return p === "red" ? "blue" : "red"; }
    function movesFor(st, p, onlyFrom) {
      var out = [];
      st.forEach(function (v, i) {
        if (v !== p) return;
        if (onlyFrom !== undefined && onlyFrom !== null && i !== onlyFrom) return;
        var n = nodes[i];
        DIRS.forEach(function (d) {
          var mid = nodeIndex(n.r + d[0], n.c + d[1]);
          var land = nodeIndex(n.r + d[0] * 2, n.c + d[1] * 2);
          if (mid >= 0 && land >= 0 && st[mid] === other(p) && !st[land])
            out.push({ from: i, to: land, cap: mid });
          else if (onlyFrom === undefined || onlyFrom === null) {
            if (mid >= 0 && !st[mid]) out.push({ from: i, to: mid, cap: -1 });
          }
        });
      });
      return out;
    }
    function applyMove(st, m, p) {
      var ns = st.slice();
      ns[m.to] = p; ns[m.from] = "";
      if (m.cap >= 0) ns[m.cap] = "";
      return ns;
    }
    function count(st, p) { return st.filter(function (v) { return v === p; }).length; }
    function render() {
      boardEl.innerHTML = "";
      var svg = '<svg viewBox="0 0 5 9" preserveAspectRatio="none">';
      nodes.forEach(function (n, i) {
        DIRS.forEach(function (d) {
          var j = nodeIndex(n.r + d[0], n.c + d[1]);
          if (j > i) svg += '<line x1="' + (n.c + 0.5) + '" y1="' + (n.r + 2.5) + '" x2="' +
            (nodes[j].c + 0.5) + '" y2="' + (nodes[j].r + 2.5) + '" stroke="rgba(255,220,170,.55)" stroke-width="0.045"/>';
        });
      });
      svg += "</svg>";
      boardEl.appendChild(el(svg));
      var targets = {};
      if (selected !== null && !over && !busy) {
        movesFor(state, turn, mustChain !== null ? mustChain : undefined)
          .filter(function (m) { return m.from === selected; })
          .forEach(function (m) { targets[m.to] = m; });
      }
      nodes.forEach(function (n, i) {
        var left = ((n.c + 0.5) / 5 * 100) + "%", top = ((n.r + 2.5) / 9 * 100) + "%";
        if (state[i]) {
          var b = el('<div class="gz-bead ' + state[i] + (selected === i ? " sel" : "") + '"></div>');
          b.style.left = left; b.style.top = top;
          b.onclick = function () { onBead(i); };
          boardEl.appendChild(b);
        } else if (targets[i]) {
          var dot = el('<div class="gz-dot"></div>');
          dot.style.left = left; dot.style.top = top;
          (function (m) { dot.onclick = function () { doMove(m); }; })(targets[i]);
          boardEl.appendChild(dot);
        }
      });
      sb.set("cap", (16 - count(state, "blue")) + " – " + (16 - count(state, "red")));
      vs.setSub("left", "🔵 Blue · " + count(state, "blue") + " beads");
      vs.setSub("right", "🔴 Red · " + count(state, "red") + " beads");
      vs.setActive(turn === "blue" ? "left" : "right");
    }
    function isHumanTurn() { return mode === "2p" || turn === "blue"; }
    function onBead(i) {
      if (over || busy || !isHumanTurn() || state[i] !== turn) return;
      if (mustChain !== null && i !== mustChain) return;
      selected = selected === i ? null : i;
      sfx.move(); render();
    }
    function endCheck() {
      var next = other(turn);
      if (count(state, next) === 0 || movesFor(state, next).length === 0) {
        over = true;
        var label = mode === "2p" ? (turn === "red" ? "🔴 Red" : "🔵 Blue") :
          (turn === "blue" ? "🏆 You" : "🤖 AI");
        status.innerHTML = '<span class="win">' + label + " win" + (label.indexOf("You") >= 0 ? "" : "s") + " the battle!</span>";
        sb.set(turn, addScore("beads", turn));
        if (mode !== "2p" && turn === "red") sfx.lose(); else sfx.win();
        render();
        return true;
      }
      return false;
    }
    function doMove(m) {
      var capNode = m.cap >= 0 ? nodes[m.cap] : null;
      state = applyMove(state, m, turn);
      if (capNode) {
        render();
        var ghost = el('<div class="gz-bead ' + other(turn) + ' gz-captured"></div>');
        ghost.style.left = ((capNode.c + 0.5) / 5 * 100) + "%";
        ghost.style.top = ((capNode.r + 2.5) / 9 * 100) + "%";
        boardEl.appendChild(ghost);
        later(function () { if (ghost.isConnected) ghost.remove(); }, 520);
      }
      if (m.cap >= 0) {
        sfx.capture();
        var chains = movesFor(state, turn, m.to).filter(function (x) { return x.cap >= 0; });
        if (chains.length && count(state, other(turn)) > 0) {
          mustChain = m.to; selected = m.to;
          status.textContent = "💥 Capture! Jump again with the same bead…";
          render();
          if (!isHumanTurn()) later(aiStep, 550);
          return;
        }
      } else sfx.place();
      mustChain = null; selected = null;
      if (endCheck()) return;
      turn = other(turn);
      status.textContent = mode === "2p" ? (turn === "red" ? "🔴 Red's turn" : "🔵 Blue's turn") :
        (turn === "blue" ? "🔵 Your turn" : "🤖 AI is thinking…");
      render();
      if (!isHumanTurn()) { busy = true; later(aiStep, 550); }
    }
    function aiStep() {
      if (over) { busy = false; return; }
      var pool = mustChain !== null ?
        movesFor(state, turn, mustChain).filter(function (m) { return m.cap >= 0; }) :
        movesFor(state, turn);
      if (!pool.length) { busy = false; endCheck(); return; }
      var pick;
      if (mode === "easy") {
        var caps = pool.filter(function (m) { return m.cap >= 0; });
        var src = caps.length && Math.random() < 0.75 ? caps : pool;
        pick = src[Math.floor(Math.random() * src.length)];
      } else {
        var best = -1e9;
        pool.forEach(function (m) {
          var ns = applyMove(state, m, turn);
          var s = (m.cap >= 0 ? 100 : 0) + Math.random() * 4;
          var replies = movesFor(ns, other(turn)).filter(function (x) { return x.cap >= 0; });
          s -= replies.length * 55;
          /* prefer advancing toward enemy camp */
          s += nodes[m.to].r * 1.5;
          if (s > best) { best = s; pick = m; }
        });
      }
      busy = false;
      doMove(pick);
      if (!over && !isHumanTurn() && mustChain === null) { /* doMove re-schedules */ }
    }
    function reset() {
      state = nodes.map(function (n) {
        if (n.r < 2) return "red";
        if (n.r > 2) return "blue";
        return "";
      });
      turn = "blue"; selected = null; mustChain = null; over = false; busy = false;
      vs.setName("left", mode === "2p" ? "Player 1" : "You");
      vs.setName("right", mode === "2p" ? "Player 2" : "Computer");
      status.textContent = mode === "2p" ? "🔵 Blue starts" : "🔵 Your turn — you are Blue";
      render();
    }
    reset();
  }

  /* ================= Ludo ================= */
  function playLudo() {
    var mode = "ai";
    var panel = gameShell("Ludo", [
      { label: "🤖 vs Bot", value: "ai" },
      { label: "👥 2 Players", value: "2p" }
    ], function (m) { mode = m; reset(); });
    var sb = scoreBoard([
      { key: "blue", label: "🔵 Blue Wins", value: score("ludo", "blue") },
      { key: "green", label: "🟢 Green Wins", value: score("ludo", "green") },
      { key: "home", label: "Home", value: "0 – 0" }
    ]);
    var status = el('<div class="gz-status"></div>');
    var wrap = el('<div class="gz-ludo-wrap"></div>');
    var boardEl = el('<div class="gz-ludo"></div>');
    var ctl = el('<div class="gz-ludo-ctl"></div>');
    var diceEl = el('<div class="gz-dice"><span class="gz-pips"></span></div>');
    var rollBtn = el('<button class="gz-btn primary" type="button">🎲 Roll Dice</button>');
    var again = el('<button class="gz-btn" type="button">↻ Restart</button>');
    ctl.appendChild(diceEl); ctl.appendChild(rollBtn); ctl.appendChild(again);
    wrap.appendChild(boardEl); wrap.appendChild(ctl);
    var vs = vsBar({ name: "You", sub: "🔵 Blue", photo: true, score: score("ludo", "blue") },
                   { name: "Computer", sub: "🟢 Green", emoji: "🤖", color: "#14532d", score: score("ludo", "green") });
    panel.appendChild(vs); panel.appendChild(sb); panel.appendChild(status); panel.appendChild(wrap);
    panel.appendChild(el('<p class="gz-hint">Roll a 6 to bring a token out. Land on a rival to capture it. ⭐ cells are safe. First to bring all 4 home wins!</p>'));

    var TRACK = [[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],
      [0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],
      [8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],
      [14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
    var START = { blue: 39, green: 13 };
    var SAFE = [0, 8, 13, 21, 26, 34, 39, 47];
    var HOME_COL = { blue: [[13,7],[12,7],[11,7],[10,7],[9,7]], green: [[1,7],[2,7],[3,7],[4,7],[5,7]] };
    var BASE = { red: [[2,2],[2,3.6],[3.6,2],[3.6,3.6]], green: [[2,10.4],[2,12],[3.6,10.4],[3.6,12]],
                 blue: [[10.4,2],[10.4,3.6],[12,2],[12,3.6]], yellow: [[10.4,10.4],[10.4,12],[12,10.4],[12,12]] };
    var COLORS = { red: "#e11d2e", green: "#12a150", yellow: "#f5b301", blue: "#1565d8" };
    var tokens, turn, dice, awaiting, over, busy;
    function other(p) { return p === "blue" ? "green" : "blue"; }
    function cellColor(r, c) {
      if (r < 6 && c < 6) return COLORS.red;
      if (r < 6 && c > 8) return COLORS.green;
      if (r > 8 && c < 6) return COLORS.blue;
      if (r > 8 && c > 8) return COLORS.yellow;
      if (r >= 6 && r <= 8 && c >= 6 && c <= 8) return "#6d5cff";
      if (r === 7 && c >= 1 && c <= 5) return "#f6b8bf";
      if (c === 7 && r >= 1 && r <= 5) return "#a9e5c2";
      if (r === 7 && c >= 9 && c <= 13) return "#fde6a8";
      if (c === 7 && r >= 9 && r <= 13) return "#b3d2f7";
      if (r === 6 && c === 1) return "#f6b8bf";
      if (r === 1 && c === 8) return "#a9e5c2";
      if (r === 8 && c === 13) return "#fde6a8";
      if (r === 13 && c === 6) return "#b3d2f7";
      return "#ffffff";
    }
    function drawBoard() {
      boardEl.querySelectorAll(".gz-lcell").forEach(function (n) { n.remove(); });
      for (var r = 0; r < 15; r++) for (var c = 0; c < 15; c++) {
        var cell = el('<div class="gz-lcell"></div>');
        cell.style.left = (c / 15 * 100) + "%"; cell.style.top = (r / 15 * 100) + "%";
        cell.style.width = (100 / 15) + "%"; cell.style.height = (100 / 15) + "%";
        cell.style.background = cellColor(r, c);
        var ti = TRACK.findIndex(function (p) { return p[0] === r && p[1] === c; });
        if (ti >= 0 && SAFE.indexOf(ti) >= 0) cell.textContent = "⭐";
        if (r === 7 && c === 7) { cell.textContent = "🏠"; cell.style.fontSize = "1.1rem"; }
        boardEl.insertBefore(cell, boardEl.firstChild);
      }
      /* entry arrows */
      [[6,0,"▶"],[0,8,"▼"],[8,14,"◀"],[14,6,"▲"]].forEach(function (a) {
        var ar = el('<div class="gz-lcell gz-arrow">' + a[2] + "</div>");
        ar.style.left = (a[1] / 15 * 100) + "%"; ar.style.top = (a[0] / 15 * 100) + "%";
        ar.style.width = (100 / 15) + "%"; ar.style.height = (100 / 15) + "%";
        boardEl.appendChild(ar);
      });
      /* center home triangles */
      var center = el('<div class="gz-ludo-center"><i class="t-red"></i><i class="t-green"></i><i class="t-yellow"></i><i class="t-blue"></i><span>🏠</span></div>');
      boardEl.appendChild(center);
      /* white inner yards — all four */
      [[1.4,1.4],[1.4,10.4],[10.4,1.4],[10.4,10.4]].forEach(function (p) {
        var yard = el('<div class="gz-lcell"></div>');
        yard.style.left = (p[1] / 15 * 100) + "%"; yard.style.top = (p[0] / 15 * 100) + "%";
        yard.style.width = (4.2 / 15 * 100) + "%"; yard.style.height = (4.2 / 15 * 100) + "%";
        yard.style.background = "#fff"; yard.style.borderRadius = "14%"; yard.style.border = "none";
        boardEl.appendChild(yard);
      });
    }
    function tokenPos(p, i) {
      var prog = tokens[p][i];
      if (prog < 0) return BASE[p][i];
      if (prog >= 56) return [7, 7];
      if (prog >= 51) return HOME_COL[p][prog - 51];
      return TRACK[(START[p] + prog) % 52];
    }
    function movable(p, d) {
      var out = [];
      tokens[p].forEach(function (prog, i) {
        if (prog >= 56) return;
        if (prog < 0 && d !== 6) return;
        out.push(i);
      });
      return out;
    }
    function render(movableIdx) {
      boardEl.querySelectorAll(".gz-token").forEach(function (n) { n.remove(); });
      ["blue", "green"].forEach(function (p) {
        tokens[p].forEach(function (prog, i) {
          var pos = tokenPos(p, i);
          /* slight offset when sharing a cell */
          var same = 0;
          ["blue", "green"].forEach(function (q) {
            tokens[q].forEach(function (pr, j) {
              var pp = tokenPos(q, j);
              if (pp[0] === pos[0] && pp[1] === pos[1] && (q !== p || j < i)) same++;
            });
          });
          var t = el('<div class="gz-token ' + p + (movableIdx && p === turn && movableIdx.indexOf(i) >= 0 ? " movable" : "") + '"><i></i></div>');
          t.style.left = ((pos[1] + 0.5 + (same % 2) * 0.34 - 0.17) / 15 * 100) + "%";
          t.style.top = ((pos[0] + 0.5 + Math.floor(same / 2) * 0.34 - 0.17) / 15 * 100) + "%";
          t.title = p + " token " + (i + 1);
          (function (idx) { t.onclick = function () { onToken(idx); }; })(i);
          boardEl.appendChild(t);
        });
      });
      vs.setActive(turn === "blue" ? "left" : "right");
      vs.setSub("left", "🔵 Blue · home " + tokens.blue.filter(function (v) { return v >= 56; }).length + "/4");
      vs.setSub("right", "🟢 Green · home " + tokens.green.filter(function (v) { return v >= 56; }).length + "/4");
      sb.set("home", tokens.blue.filter(function (v) { return v >= 56; }).length + " – " +
        tokens.green.filter(function (v) { return v >= 56; }).length);
      rollBtn.disabled = over || busy || awaiting || (mode === "ai" && turn === "green");
      rollBtn.textContent = (mode === "ai" ? (turn === "blue" ? "🎲 Your Roll" : "🤖 Bot…") :
        "🎲 " + (turn === "blue" ? "Blue" : "Green") + " Roll");
    }
    function setDice(v) {
      var map = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
      var html = "";
      for (var i = 0; i < 9; i++) html += '<i class="' + (map[v].indexOf(i) >= 0 ? "on" : "") + '"></i>';
      diceEl.querySelector(".gz-pips").innerHTML = html;
      diceEl.classList.toggle("six", v === 6);
    }
    function isHuman() { return mode === "2p" || turn === "blue"; }
    function roll() {
      if (over || awaiting) return;
      busy = true; render();
      sfx.dice();
      diceEl.classList.remove("rolling"); void diceEl.offsetWidth; diceEl.classList.add("rolling");
      var n = 0;
      var iv = every(function () {
        setDice(1 + Math.floor(Math.random() * 6));
        if (++n > 7) {
          clearInterval(iv);
          dice = 1 + Math.floor(Math.random() * 6);
          setDice(dice);
          busy = false;
          var mv = movable(turn, dice);
          if (!mv.length) {
            status.textContent = (turn === "blue" ? "🔵" : "🟢") + " rolled " + dice + " — no move possible.";
            render();
            later(function () { nextTurn(false); }, 900);
          } else if (isHuman()) {
            awaiting = true;
            status.textContent = "🎲 Rolled " + dice + " — tap a glowing token!";
            render(mv);
          } else {
            render(mv);
            later(function () { moveToken(aiPick(mv)); }, 650);
          }
        }
      }, 70);
    }
    function aiPick(mv) {
      var best = mv[0], bestScore = -1e9;
      mv.forEach(function (i) {
        var prog = tokens.green[i], s = Math.random() * 3;
        var np = prog < 0 ? 0 : Math.min(56, prog + dice);
        if (prog < 0) s += 40;
        if (np >= 56) s += 60;
        if (np >= 51) s += 25;
        if (np < 51) {
          var cell = (START.green + np) % 52;
          if (SAFE.indexOf(cell) >= 0) s += 18;
          tokens.blue.forEach(function (rp) {
            if (rp >= 0 && rp < 51 && (START.blue + rp) % 52 === cell && SAFE.indexOf(cell) < 0) s += 70;
          });
        }
        s += np * 0.4;
        if (s > bestScore) { bestScore = s; best = i; }
      });
      return best;
    }
    function onToken(i) {
      if (!awaiting || !isHuman()) return;
      if (movable(turn, dice).indexOf(i) < 0) return;
      awaiting = false;
      moveToken(i);
    }
    function moveToken(i) {
      var p = turn;
      busy = true; render();
      function finish() {
        var captured = false, prog = tokens[p][i];
        if (prog >= 0 && prog < 51) {
          var cell = (START[p] + prog) % 52;
          if (SAFE.indexOf(cell) < 0) {
            tokens[other(p)].forEach(function (rp, j) {
              if (rp >= 0 && rp < 51 && (START[other(p)] + rp) % 52 === cell) {
                tokens[other(p)][j] = -1; captured = true;
              }
            });
          }
        }
        if (captured) { sfx.capture(); status.textContent = "💥 Capture! Rival pawn sent home!"; }
        busy = false;
        render();
        if (captured) {
          var cap = boardEl.querySelector(".gz-token." + other(p));
          if (cap) cap.classList.add("captured");
        }
        if (tokens[p].every(function (v) { return v >= 56; })) {
          over = true;
          var label = mode === "2p" ? (p === "blue" ? "🔵 Blue" : "🟢 Green") : (p === "blue" ? "🏆 You" : "🤖 Bot");
          status.innerHTML = '<span class="win">' + label + " win" + (label.indexOf("You") >= 0 ? "" : "s") + " Ludo! 🎉</span>";
          var nv = addScore("ludo", p);
          sb.set(p, nv); vs.setScore(p === "blue" ? "left" : "right", nv);
          if (mode === "ai" && p === "green") sfx.lose(); else sfx.win();
          render();
          return;
        }
        var extra = dice === 6 || captured || prog >= 56;
        later(function () { nextTurn(extra); }, captured ? 950 : 380);
      }
      if (tokens[p][i] < 0) {
        tokens[p][i] = 0; sfx.place(); render();
        later(finish, 320);
      } else {
        var steps = Math.min(dice, 56 - tokens[p][i]);
        (function step() {
          if (steps <= 0) { finish(); return; }
          tokens[p][i]++; steps--;
          sfx.step(); render();
          var tk = boardEl.querySelectorAll(".gz-token." + p)[i];
          if (tk) tk.classList.add("hop");
          later(step, 230);
        })();
      }
    }
    function nextTurn(extra) {
      if (over) return;
      if (!extra) turn = other(turn);
      status.textContent = extra ? "⭐ Extra turn!" :
        (mode === "2p" ? (turn === "blue" ? "🔵 Blue's turn" : "🟢 Green's turn") :
          (turn === "blue" ? "🔵 Your turn — roll!" : "🤖 Bot's turn…"));
      render();
      if (mode === "ai" && turn === "green") later(roll, 750);
    }
    function reset() {
      tokens = { blue: [-1,-1,-1,-1], green: [-1,-1,-1,-1] };
      turn = "blue"; dice = 0; awaiting = false; over = false; busy = false;
      setDice(6);
      vs.setName("left", mode === "2p" ? "Player 1" : "You");
      vs.setName("right", mode === "2p" ? "Player 2" : "Computer");
      status.textContent = mode === "2p" ? "🔵 Blue starts — roll a 6!" : "🔵 Your turn — roll a 6 to come out!";
      drawBoard(); render();
    }
    rollBtn.onclick = function () { if (isHuman()) roll(); };
    again.onclick = function () { sfx.move(); reset(); };
    reset();
  }

  /* ================= 8 Ball Pool ================= */
  function playPool() {
    var mode = "easy";
    var panel = gameShell("8 Ball Pool", [
      { label: "🤖 AI · Easy", value: "easy" },
      { label: "🧠 AI · Hard", value: "hard" },
      { label: "👥 2 Players", value: "2p" }
    ], function (m) { mode = m; reset(); });
    var sb = scoreBoard([
      { key: "p1", label: "🔵 Player 1", value: score("pool", "p1") },
      { key: "p2", label: "🔴 Player 2 / AI", value: score("pool", "p2") },
      { key: "pot", label: "Potted", value: "0 – 0" }
    ]);
    var status = el('<div class="gz-status"></div>');
    var canvas = el('<canvas class="gz-canvas" width="920" height="520"></canvas>');
    var powerBar = el('<div class="gz-power"><i></i></div>');
    var actions = el('<div class="gz-actions"></div>');
    var again = el('<button class="gz-btn primary" type="button">↻ New Game</button>');
    again.onclick = function () { sfx.move(); reset(); };
    actions.appendChild(again);
    var vs = vsBar({ name: "You", sub: "Open table", photo: true, score: score("pool", "p1") },
                   { name: "Computer", sub: "Open table", emoji: "🤖", color: "#7f1d1d", score: score("pool", "p2") });
    panel.appendChild(vs); panel.appendChild(sb); panel.appendChild(status); panel.appendChild(canvas);
    panel.appendChild(powerBar); panel.appendChild(actions);
    panel.appendChild(el('<p class="gz-hint">Move mouse / finger to aim, press &amp; drag back for power, release to shoot. Pot your group (solids or stripes), then the 8 ball. Potting the 8 early loses!</p>'));
    var ctx = canvas.getContext("2d");
    var W = 920, H = 520, RAIL = 34, BR = 13;
    var POCKETS = [[RAIL,RAIL],[W/2,RAIL-6],[W-RAIL,RAIL],[RAIL,H-RAIL],[W/2,H-RAIL+6],[W-RAIL,H-RAIL]];
    var COLORS = ["#f5b301","#1565d8","#e11d2e","#6d28a8","#f97316","#12a150","#8b2e2e"];
    var balls, turn, groups, moving, over, aim, dragStart, power, pottedThisShot, cuePotted, alive = true;
    function groupOf(n) { return n === 8 ? "eight" : n < 8 ? "solid" : "stripe"; }
    function rack() {
      balls = [{ n: 0, x: W * 0.26, y: H / 2, vx: 0, vy: 0, gone: false }];
      var order = [1, 9, 2, 8, 10, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15];
      var idx = 0, apexX = W * 0.68;
      for (var col = 0; col < 5; col++) {
        for (var row = 0; row <= col; row++) {
          balls.push({ n: order[idx++], x: apexX + col * (BR * 2 + 1),
            y: H / 2 + (row - col / 2) * (BR * 2 + 1), vx: 0, vy: 0, gone: false });
        }
      }
    }
    function cue() { return balls[0]; }
    function remaining(p) {
      if (!groups[p]) return balls.filter(function (b) { return b.n > 0 && b.n !== 8 && !b.gone; }).length;
      return balls.filter(function (b) { return groupOf(b.n) === groups[p] && !b.gone; }).length;
    }
    function pottedCount(p) {
      if (!groups[p]) return 0;
      return balls.filter(function (b) { return groupOf(b.n) === groups[p] && b.gone; }).length;
    }
    function syncVs() {
      vs.setActive(turn === 0 ? "left" : "right");
      [0, 1].forEach(function (pl) {
        var side = pl === 0 ? "left" : "right";
        vs.setName(side, mode === "2p" ? "Player " + (pl + 1) : (pl === 0 ? "You" : "Computer"));
        var dots = "";
        if (groups[pl]) {
          var left = remaining(pl);
          dots = (groups[pl] === "solid" ? "● Solids" : "◐ Stripes") + " · " +
            (left === 0 ? "🎱 on the 8!" : left + " left " + "●".repeat(left));
        } else dots = "Open table";
        vs.setSub(side, dots);
      });
    }
    function turnLabel() {
      var name = mode === "2p" ? "Player " + (turn + 1) : (turn === 0 ? "Your" : "AI's");
      var g = groups[turn] ? " (" + (groups[turn] === "solid" ? "solids" : "stripes") + ")" : " (open table)";
      if (groups[turn] && remaining(turn) === 0) g = " — go for the 8 ball! 🎱";
      return name + " turn" + g;
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var wood = ctx.createLinearGradient(0, 0, W, H);
      wood.addColorStop(0, "#7a4a22"); wood.addColorStop(0.5, "#4a2c14"); wood.addColorStop(1, "#6b3f1d");
      ctx.fillStyle = wood; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2;
      for (var wl = 0; wl < 26; wl++) {
        ctx.beginPath();
        ctx.moveTo(0, (wl * 53) % H);
        ctx.bezierCurveTo(W * 0.3, (wl * 53 + 14) % H, W * 0.7, (wl * 53 - 10) % H, W, (wl * 53 + 6) % H);
        ctx.stroke();
      }
      var grad = ctx.createRadialGradient(W/2, H/2, 80, W/2, H/2, 640);
      grad.addColorStop(0, "#17a97c"); grad.addColorStop(0.65, "#0e7a5f"); grad.addColorStop(1, "#084c3a");
      ctx.fillStyle = grad;
      ctx.fillRect(RAIL, RAIL, W - RAIL * 2, H - RAIL * 2);
      ctx.fillStyle = "rgba(255,255,255,.05)";
      for (var fn = 0; fn < 420; fn++) ctx.fillRect(RAIL + (fn * 197) % (W - RAIL * 2), RAIL + (fn * 131) % (H - RAIL * 2), 2, 1);
      ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 6;
      ctx.strokeRect(RAIL - 3, RAIL - 3, W - RAIL * 2 + 6, H - RAIL * 2 + 6);
      /* diamond sights */
      ctx.fillStyle = "#f5e6c8";
      [0.25, 0.5, 0.75].forEach(function (f) {
        [[W * f, RAIL / 2], [W * f, H - RAIL / 2]].forEach(function (d) {
          ctx.save(); ctx.translate(d[0], d[1]); ctx.rotate(Math.PI / 4);
          ctx.fillRect(-4, -4, 8, 8); ctx.restore();
        });
      });
      [0.25, 0.5, 0.75].forEach(function (f) {
        [[RAIL / 2, H * f], [W - RAIL / 2, H * f]].forEach(function (d) {
          ctx.save(); ctx.translate(d[0], d[1]); ctx.rotate(Math.PI / 4);
          ctx.fillRect(-4, -4, 8, 8); ctx.restore();
        });
      });
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(W * 0.26, RAIL); ctx.lineTo(W * 0.26, H - RAIL); ctx.stroke();
      POCKETS.forEach(function (p) {
        var pg = ctx.createRadialGradient(p[0] - 5, p[1] - 5, 3, p[0], p[1], 23);
        pg.addColorStop(0, "#3a2a18"); pg.addColorStop(0.7, "#120b06"); pg.addColorStop(1, "#000");
        ctx.beginPath(); ctx.arc(p[0], p[1], 22, 0, 7);
        ctx.fillStyle = pg; ctx.fill();
        ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, 7);
        ctx.fillStyle = "#000"; ctx.fill();
      });
      var c = cue();
      if (!moving && !over && !c.gone && (mode === "2p" || turn === 0)) {
        ctx.save();
        ctx.setLineDash([8, 8]); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x + Math.cos(aim) * 340, c.y + Math.sin(aim) * 340); ctx.stroke();
        ctx.restore();
        /* cue stick */
        var back = 26 + power * 90;
        var cueGrad = ctx.createLinearGradient(c.x - Math.cos(aim) * back, c.y - Math.sin(aim) * back,
          c.x - Math.cos(aim) * (back + 210), c.y - Math.sin(aim) * (back + 210));
        cueGrad.addColorStop(0, "#f3d9ae"); cueGrad.addColorStop(0.55, "#c98d4b"); cueGrad.addColorStop(1, "#2b1c10");
        ctx.strokeStyle = cueGrad; ctx.lineWidth = 7; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(c.x - Math.cos(aim) * back, c.y - Math.sin(aim) * back);
        ctx.lineTo(c.x - Math.cos(aim) * (back + 190), c.y - Math.sin(aim) * (back + 190));
        ctx.stroke();
      }
      balls.forEach(function (b) {
        if (b.gone) return;
        ctx.beginPath(); ctx.arc(b.x + 3, b.y + 4, BR, 0, 7);
        ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fill();
        var col = b.n === 0 ? "#ffffff" : b.n === 8 ? "#16181d" : COLORS[(b.n - 1) % 7];
        ctx.beginPath(); ctx.arc(b.x, b.y, BR, 0, 7);
        ctx.fillStyle = b.n > 8 ? "#ffffff" : col; ctx.fill();
        if (b.n > 8) {
          ctx.save(); ctx.beginPath(); ctx.arc(b.x, b.y, BR, 0, 7); ctx.clip();
          ctx.fillStyle = col; ctx.fillRect(b.x - BR, b.y - BR * 0.55, BR * 2, BR * 1.1);
          ctx.restore();
        }
        if (b.n > 0) {
          ctx.beginPath(); ctx.arc(b.x, b.y, BR * 0.52, 0, 7);
          ctx.fillStyle = "#fff"; ctx.fill();
          ctx.fillStyle = "#111"; ctx.font = "bold 10px Inter,sans-serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(b.n, b.x, b.y + 0.5);
        }
        var shine = ctx.createRadialGradient(b.x - 5, b.y - 6, 1, b.x - 4, b.y - 5, 8);
        shine.addColorStop(0, "rgba(255,255,255,.95)"); shine.addColorStop(1, "rgba(255,255,255,0)");
        ctx.beginPath(); ctx.arc(b.x - 4, b.y - 5, 8, 0, 7);
        ctx.fillStyle = shine; ctx.fill();
      });
    }
    function physics() {
      var anyMoving = false;
      balls.forEach(function (b) {
        if (b.gone) return;
        b.x += b.vx; b.y += b.vy;
        b.vx *= 0.988; b.vy *= 0.988;
        if (Math.hypot(b.vx, b.vy) < 0.06) { b.vx = 0; b.vy = 0; }
        else anyMoving = true;
        if (b.x < RAIL + BR) { b.x = RAIL + BR; b.vx = Math.abs(b.vx) * 0.92; }
        if (b.x > W - RAIL - BR) { b.x = W - RAIL - BR; b.vx = -Math.abs(b.vx) * 0.92; }
        if (b.y < RAIL + BR) { b.y = RAIL + BR; b.vy = Math.abs(b.vy) * 0.92; }
        if (b.y > H - RAIL - BR) { b.y = H - RAIL - BR; b.vy = -Math.abs(b.vy) * 0.92; }
        POCKETS.forEach(function (p) {
          if (!b.gone && Math.hypot(b.x - p[0], b.y - p[1]) < 22) {
            b.gone = true; b.vx = b.vy = 0;
            sfx.pocket();
            if (b.n === 0) cuePotted = true; else pottedThisShot.push(b.n);
          }
        });
      });
      for (var i = 0; i < balls.length; i++) for (var j = i + 1; j < balls.length; j++) {
        var a = balls[i], b = balls[j];
        if (a.gone || b.gone) continue;
        var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < BR * 2) {
          var nx = dx / d, ny = dy / d, overlap = (BR * 2 - d) / 2;
          a.x -= nx * overlap; a.y -= ny * overlap;
          b.x += nx * overlap; b.y += ny * overlap;
          var p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (p > 0) {
            a.vx -= p * nx; a.vy -= p * ny;
            b.vx += p * nx; b.vy += p * ny;
            if (p > 1.2) beep(900 + p * 60, 0.05, "sine", 0.07);
          }
        }
      }
      return anyMoving;
    }
    function endShot() {
      moving = false;
      var p = turn, opp = 1 - turn;
      var eight = pottedThisShot.indexOf(8) >= 0;
      var own = pottedThisShot.filter(function (n) {
        return groups[p] ? groupOf(n) === groups[p] : n !== 8;
      });
      if (!groups[p] && own.length) {
        groups[p] = groupOf(own[0]);
        groups[opp] = groups[p] === "solid" ? "stripe" : "solid";
      }
      sb.set("pot", pottedCount(0) + " – " + pottedCount(1));
      syncVs();
      if (eight) {
        over = true;
        var cleared = groups[p] && remaining(p) === 0;
        var winnerP = cleared && !cuePotted ? p : opp;
        var label = mode === "2p" ? "Player " + (winnerP + 1) : (winnerP === 0 ? "🏆 You" : "🤖 AI");
        status.innerHTML = '<span class="win">' + label + " win" + (label.indexOf("You") >= 0 ? "" : "s") +
          (cleared ? " — 8 ball potted! 🎱" : " — 8 ball potted too early!") + "</span>";
        var nv = addScore("pool", "p" + (winnerP + 1));
        sb.set("p" + (winnerP + 1), nv);
        vs.setScore(winnerP === 0 ? "left" : "right", nv);
        if (mode !== "2p" && winnerP === 1) sfx.lose(); else sfx.win();
        draw();
        return;
      }
      if (cuePotted) {
        var c = cue(); c.gone = false; c.x = W * 0.26; c.y = H / 2; c.vx = c.vy = 0;
        status.textContent = "⚠️ Foul! Cue ball potted — ball in hand for the other side.";
        turn = opp;
      } else if (own.length) {
        status.textContent = "🎯 Nice pot! " + turnLabel() + " again.";
      } else {
        turn = opp;
        status.textContent = turnLabel();
      }
      pottedThisShot = []; cuePotted = false;
      draw();
      maybeAI();
    }
    function shoot(angle, pow) {
      if (moving || over) return;
      var c = cue();
      c.vx = Math.cos(angle) * (4 + pow * 17);
      c.vy = Math.sin(angle) * (4 + pow * 17);
      moving = true; pottedThisShot = []; cuePotted = false;
      power = 0; powerBar.firstElementChild.style.width = "0%";
      sfx.cue();
      status.textContent = "🎱 Rolling…";
    }
    function maybeAI() {
      if (mode === "2p" || turn !== 1 || over) return;
      later(function () {
        if (over || !canvas.isConnected) return;
        var c = cue();
        var targets = balls.filter(function (b) {
          if (b.gone || b.n === 0) return false;
          if (!groups[1]) return b.n !== 8;
          return remaining(1) === 0 ? b.n === 8 : groupOf(b.n) === groups[1];
        });
        if (!targets.length) targets = balls.filter(function (b) { return !b.gone && b.n === 8; });
        targets.sort(function (a, b) {
          return Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y);
        });
        var t = targets[0];
        /* aim at ghost-ball point toward nearest pocket */
        var pocket = POCKETS.slice().sort(function (a, b) {
          return Math.hypot(a[0] - t.x, a[1] - t.y) - Math.hypot(b[0] - t.x, b[1] - t.y);
        })[0];
        var pa = Math.atan2(pocket[1] - t.y, pocket[0] - t.x);
        var gx = t.x - Math.cos(pa) * BR * 2, gy = t.y - Math.sin(pa) * BR * 2;
        var angle = Math.atan2(gy - c.y, gx - c.x);
        angle += (Math.random() - 0.5) * (mode === "hard" ? 0.035 : 0.14);
        aim = angle;
        draw();
        later(function () { shoot(angle, mode === "hard" ? 0.62 : 0.5); }, 500);
      }, 700);
    }
    function loop() {
      if (!alive || !canvas.isConnected) return;
      if (moving) {
        var still = false;
        for (var s = 0; s < 3; s++) still = physics() || still;
        draw();
        if (!still) endShot();
      }
      raf(loop);
    }
    function pos(e) {
      var r = canvas.getBoundingClientRect();
      var cx = (e.touches ? e.touches[0].clientX : e.clientX);
      var cy = (e.touches ? e.touches[0].clientY : e.clientY);
      return { x: (cx - r.left) / r.width * W, y: (cy - r.top) / r.height * H };
    }
    function humanTurn() { return !moving && !over && (mode === "2p" || turn === 0); }
    canvas.addEventListener("pointermove", function (e) {
      if (!humanTurn()) return;
      var p = pos(e), c = cue();
      if (dragStart) {
        power = Math.min(1, Math.hypot(p.x - dragStart.x, p.y - dragStart.y) / 260);
        powerBar.firstElementChild.style.width = (power * 100) + "%";
      } else {
        aim = Math.atan2(p.y - c.y, p.x - c.x);
      }
      draw();
    });
    canvas.addEventListener("pointerdown", function (e) {
      if (!humanTurn()) return;
      var p = pos(e), c = cue();
      aim = Math.atan2(p.y - c.y, p.x - c.x);
      dragStart = p; power = 0;
      draw();
    });
    canvas.addEventListener("pointerup", function () {
      if (!humanTurn() || !dragStart) return;
      dragStart = null;
      if (power > 0.04) shoot(aim, power);
      power = 0; powerBar.firstElementChild.style.width = "0%";
      draw();
    });
    function reset() {
      rack();
      turn = 0; groups = [null, null]; moving = false; over = false;
      aim = 0; dragStart = null; power = 0; pottedThisShot = []; cuePotted = false;
      sb.set("pot", "0 – 0");
      syncVs();
      status.textContent = turnLabel() + " — break!";
      draw();
    }
    reset();
    loop();
  }

  /* ================= Bubble Shooter ================= */
  function playBubble() {
    var mode = "easy";
    var panel = gameShell("Bubble Shooter", [
      { label: "😊 Easy", value: "easy" },
      { label: "🔥 Hard", value: "hard" }
    ], function (m) { mode = m; reset(); });
    var sb = scoreBoard([
      { key: "score", label: "Score", value: 0 },
      { key: "best", label: "🏆 Best", value: score("bubble", "best") },
      { key: "level", label: "Level", value: 1 }
    ]);
    var status = el('<div class="gz-status"></div>');
    var canvas = el('<canvas class="gz-canvas" width="480" height="620"></canvas>');
    var actions = el('<div class="gz-actions"></div>');
    var again = el('<button class="gz-btn primary" type="button">↻ New Game</button>');
    again.onclick = function () { sfx.move(); reset(); };
    actions.appendChild(again);
    var vs = vsBar({ name: "You", sub: "🎯 Score 0", photo: true, score: 0 },
                   { name: "Best", sub: "🏆 Level 1", emoji: "👑", color: "#713f12", score: score("bubble", "best") });
    panel.appendChild(vs); panel.appendChild(sb); panel.appendChild(status); panel.appendChild(canvas); panel.appendChild(actions);
    panel.appendChild(el('<p class="gz-hint">Aim with mouse / finger, click or tap to shoot. Match 3+ same colours to pop. New row drops every 5 shots — don\'t let bubbles reach the line!</p>'));
    var ctx = canvas.getContext("2d");
    var W = 480, H = 620, COLS = 12, R = 19, ROWH = 33;
    var PALETTE = ["#e11d2e", "#1565d8", "#2ee59d", "#ffd23d", "#ff5ca8", "#8b5cf6"];
    var grid, parity, shooter, nextColor, flying, aimAngle, scoreVal, level, shots, over, particles;
    function colorCount() { return mode === "hard" ? 6 : 4; }
    function randColor() { return Math.floor(Math.random() * colorCount()); }
    function cellXY(r, c) {
      var off = ((r + parity) % 2) ? R : 0;
      return { x: R + 2 + c * R * 2 + off, y: R + 6 + r * ROWH };
    }
    function neighbors(r, c) {
      var odd = ((r + parity) % 2) === 1;
      var dirs = odd ? [[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]
                     : [[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];
      var out = [];
      dirs.forEach(function (d) {
        var nr = r + d[0], nc = c + d[1];
        if (nr >= 0 && nc >= 0 && nc < COLS && grid[nr] && grid[nr][nc] !== null && grid[nr][nc] !== undefined)
          out.push([nr, nc]);
      });
      return out;
    }
    function ensureRow(r) { while (grid.length <= r) grid.push(new Array(COLS).fill(null)); }
    function drawBubble(x, y, color, scale) {
      var rr = R * (scale || 1);
      var g = ctx.createRadialGradient(x - rr * 0.35, y - rr * 0.4, rr * 0.15, x, y, rr);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.25, PALETTE[color]); g.addColorStop(1, PALETTE[color]);
      ctx.beginPath(); ctx.arc(x, y, rr - 1, 0, 7); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(x - rr * 0.35, y - rr * 0.42, rr * 0.22, 0, 7);
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fill();
    }
    function draw() {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#0e2a5c"); g.addColorStop(0.55, "#274b8f"); g.addColorStop(1, "#5b3a8e");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,.75)";
      for (var st = 0; st < 70; st++) ctx.fillRect((st * 173) % W, (st * 97) % (H - 140), 2, 2);
      ctx.fillStyle = "rgba(20,60,50,.55)";
      ctx.beginPath(); ctx.ellipse(60, H + 30, 220, 90, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 40, 240, 100, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.14)";
      ctx.beginPath(); ctx.ellipse(90, 120, 70, 20, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 90, 210, 84, 24, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,92,168,.8)"; ctx.setLineDash([8, 7]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, H - 92); ctx.lineTo(W, H - 92); ctx.stroke();
      ctx.setLineDash([]);
      grid.forEach(function (row, r) {
        row.forEach(function (v, c) {
          if (v === null || v === undefined) return;
          var p = cellXY(r, c);
          drawBubble(p.x, p.y, v);
        });
      });
      particles.forEach(function (pt) {
        ctx.globalAlpha = Math.max(0, pt.life);
        drawBubble(pt.x, pt.y, pt.color, pt.life);
        ctx.globalAlpha = 1;
      });
      if (!over) {
        var sx = W / 2, sy = H - 46;
        if (!flying) {
          ctx.save();
          ctx.setLineDash([5, 9]); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(aimAngle) * 190, sy + Math.sin(aimAngle) * 190);
          ctx.stroke(); ctx.restore();
          drawBubble(sx, sy, shooter);
        } else {
          drawBubble(flying.x, flying.y, flying.color);
        }
        ctx.fillStyle = "rgba(255,255,255,.85)";
        ctx.font = "bold 12px Inter,sans-serif"; ctx.textAlign = "center";
        ctx.fillText("NEXT", sx + 74, sy - 26);
        drawBubble(sx + 74, sy + 2, nextColor, 0.72);
        ctx.save();
        ctx.translate(sx, sy); ctx.rotate(aimAngle + Math.PI / 2);
        var cg = ctx.createLinearGradient(-16, 0, 16, 0);
        cg.addColorStop(0, "#334155"); cg.addColorStop(0.5, "#94a3b8"); cg.addColorStop(1, "#1e293b");
        ctx.fillStyle = cg;
        ctx.fillRect(-11, -34, 22, 34);
        ctx.fillStyle = "#f5b301"; ctx.fillRect(-13, -38, 26, 7);
        ctx.restore();
        ctx.beginPath(); ctx.arc(sx, sy + 16, 30, Math.PI, 0);
        ctx.fillStyle = "#1e293b"; ctx.fill();
        ctx.strokeStyle = "#f5b301"; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.arc(sx, sy, R + 7, 0, 7);
        ctx.strokeStyle = "rgba(0,212,255,.55)"; ctx.lineWidth = 2; ctx.stroke();
      }
      if (over) {
        ctx.fillStyle = "rgba(5,8,20,.72)"; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#fff"; ctx.textAlign = "center";
        ctx.font = "800 38px Sora,sans-serif";
        ctx.fillText("Game Over", W / 2, H / 2 - 16);
        ctx.font = "700 19px Inter,sans-serif";
        ctx.fillText("Score: " + scoreVal, W / 2, H / 2 + 24);
      }
    }
    function flood(r, c, color, seen) {
      var key = r + "," + c;
      if (seen[key] || !grid[r] || grid[r][c] !== color) return [];
      seen[key] = true;
      var out = [[r, c]];
      neighbors(r, c).forEach(function (n) { out = out.concat(flood(n[0], n[1], color, seen)); });
      return out;
    }
    function dropFloating() {
      var seen = {}, stack = [];
      if (grid[0]) grid[0].forEach(function (v, c) { if (v !== null && v !== undefined) stack.push([0, c]); });
      while (stack.length) {
        var cur = stack.pop(), key = cur[0] + "," + cur[1];
        if (seen[key]) continue;
        seen[key] = true;
        neighbors(cur[0], cur[1]).forEach(function (n) { stack.push(n); });
      }
      var dropped = 0;
      grid.forEach(function (row, r) {
        row.forEach(function (v, c) {
          if (v !== null && v !== undefined && !seen[r + "," + c]) {
            var p = cellXY(r, c);
            particles.push({ x: p.x, y: p.y, color: v, life: 1, vy: 2.5 });
            grid[r][c] = null; dropped++;
          }
        });
      });
      return dropped;
    }
    function checkOver() {
      for (var r = 0; r < grid.length; r++) {
        for (var c = 0; c < COLS; c++) {
          if (grid[r][c] !== null && grid[r][c] !== undefined && cellXY(r, c).y > H - 112) return true;
        }
      }
      return false;
    }
    function settle(bx, by, color) {
      var r = Math.max(0, Math.round((by - R - 6) / ROWH));
      ensureRow(r + 1);
      var best = null, bestD = 1e18;
      for (var rr = Math.max(0, r - 1); rr <= r + 1; rr++) {
        ensureRow(rr);
        for (var cc = 0; cc < COLS; cc++) {
          if (grid[rr][cc] !== null && grid[rr][cc] !== undefined) continue;
          var p = cellXY(rr, cc);
          if (p.x > W - R + 4) continue;
          var d = Math.hypot(p.x - bx, p.y - by);
          if (d < bestD) { bestD = d; best = [rr, cc]; }
        }
      }
      if (!best) best = [r, 0];
      grid[best[0]][best[1]] = color;
      sfx.place();
      var group = flood(best[0], best[1], color, {});
      if (group.length >= 3) {
        group.forEach(function (cell) {
          var p = cellXY(cell[0], cell[1]);
          particles.push({ x: p.x, y: p.y, color: color, life: 1, vy: 0.6 });
          grid[cell[0]][cell[1]] = null;
        });
        var dropped = dropFloating();
        scoreVal += group.length * 10 + dropped * 15;
        sfx.pop();
        status.textContent = "💥 Popped " + group.length + (dropped ? " + " + dropped + " dropped" : "") + "!";
        if (scoreVal >= level * 400) {
          level++;
          sb.set("level", level);
          status.textContent = "⭐ Level " + level + "!";
          sfx.win();
        }
      } else {
        status.textContent = "Aim and shoot!";
      }
      sb.set("score", scoreVal);
      vs.setScore("left", scoreVal);
      vs.setSub("left", "🎯 Level " + level);
      vs.setScore("right", score("bubble", "best"));
      if (scoreVal > score("bubble", "best")) {
        scores.bubble = scores.bubble || {};
        scores.bubble.best = scoreVal; saveScores();
        sb.set("best", scoreVal);
      }
      shots++;
      if (shots % 5 === 0 && !over) {
        parity = 1 - parity;
        grid.unshift(new Array(COLS).fill(null).map(function () { return randColor(); }));
        status.textContent = "⬇️ New row dropped!";
        beep(200, 0.18, "sawtooth", 0.08);
      }
      if (checkOver()) {
        over = true;
        status.innerHTML = '<span class="win">Game over — score ' + scoreVal + ". Play again?</span>";
        sfx.lose();
      }
      shooter = nextColor;
      nextColor = randColor();
      draw();
    }
    function shoot() {
      if (flying || over) return;
      var speed = 13;
      flying = { x: W / 2, y: H - 46, vx: Math.cos(aimAngle) * speed,
                 vy: Math.sin(aimAngle) * speed, color: shooter };
      sfx.shoot();
    }
    function loop() {
      if (!canvas.isConnected) return;
      var dirty = false;
      if (flying) {
        dirty = true;
        flying.x += flying.vx; flying.y += flying.vy;
        if (flying.x < R) { flying.x = R; flying.vx = Math.abs(flying.vx); }
        if (flying.x > W - R) { flying.x = W - R; flying.vx = -Math.abs(flying.vx); }
        var hit = flying.y <= R + 6;
        if (!hit) {
          outer: for (var r = 0; r < grid.length; r++) {
            for (var c = 0; c < COLS; c++) {
              if (grid[r][c] === null || grid[r][c] === undefined) continue;
              var p = cellXY(r, c);
              if (Math.hypot(p.x - flying.x, p.y - flying.y) < R * 2 - 3) { hit = true; break outer; }
            }
          }
        }
        if (hit) {
          var f = flying; flying = null;
          settle(f.x, f.y, f.color);
        }
      }
      if (particles.length) {
        dirty = true;
        particles = particles.filter(function (pt) {
          pt.y += pt.vy || 0.6; pt.life -= 0.045;
          return pt.life > 0;
        });
      }
      if (dirty) draw();
      raf(loop);
    }
    function aimAt(e) {
      var r = canvas.getBoundingClientRect();
      var cx = (e.touches ? e.touches[0].clientX : e.clientX);
      var cy = (e.touches ? e.touches[0].clientY : e.clientY);
      var x = (cx - r.left) / r.width * W, y = (cy - r.top) / r.height * H;
      var a = Math.atan2(y - (H - 46), x - W / 2);
      aimAngle = Math.max(-Math.PI + 0.28, Math.min(-0.28, a));
      if (!flying) draw();
    }
    canvas.addEventListener("pointermove", aimAt);
    canvas.addEventListener("pointerdown", function (e) { aimAt(e); shoot(); });
    function reset() {
      grid = []; parity = 0;
      var rows = mode === "hard" ? 7 : 5;
      for (var r = 0; r < rows; r++) {
        var row = [];
        for (var c = 0; c < COLS; c++) row.push(randColor());
        grid.push(row);
      }
      shooter = randColor(); nextColor = randColor();
      flying = null; aimAngle = -Math.PI / 2;
      scoreVal = 0; level = 1; shots = 0; over = false; particles = [];
      sb.set("score", 0); sb.set("level", 1);
      vs.setScore("left", 0); vs.setSub("left", "🎯 Level 1"); vs.setActive("left");
      status.textContent = "Aim and shoot! 🎯";
      draw();
    }
    reset();
    loop();
  }
})();
