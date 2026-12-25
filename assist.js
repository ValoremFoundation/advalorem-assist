(() => {
  if (window.__AV_ORB_V11__) return;
  window.__AV_ORB_V11__ = true;
  const API = "https://assist.advalorem.io", HKEY = "av_hist_v2", VKEY = "av_welcomed_v11_" + location.hostname;
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(HKEY) || "[]"); } catch {}

  const st = document.createElement("style");
  st.textContent = `
    #av-wrap{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
    #av-canvas{width:116px;height:116px;cursor:pointer;pointer-events:auto;display:block;transition:transform .5s cubic-bezier(.22,1,.36,1)}
    #av-canvas.welcome{transform:scale(1.5)}
    #av-canvas.sleeping{opacity:.68;transform:scale(.9)}
    #av-pill{position:fixed;z-index:2147483647;max-width:min(260px,calc(100vw - 28px));background:rgba(8,13,26,.93);color:#f8fafc;
      border:1px solid rgba(148,163,184,.32);border-radius:14px;padding:8px 11px;font-size:12px;line-height:1.38;
      box-shadow:0 12px 32px rgba(0,0,0,.45);backdrop-filter:blur(12px);display:none;pointer-events:auto}
    #av-pill.show{display:block}
    #av-pill-x{float:right;margin-left:8px;background:none;border:none;color:#94a3b8;cursor:pointer;font-size:15px;line-height:1;padding:0 2px}
    #av-overlay,#av-fx{position:fixed;inset:0;z-index:2147483645;pointer-events:none;width:100vw;height:100vh}
    #av-fx{z-index:2147483646}
    .av-hl{outline:2px solid rgba(56,189,248,.75)!important;outline-offset:4px!important;box-shadow:0 0 22px rgba(56,189,248,.32)!important;transition:outline .2s,box-shadow .2s!important}
  `;
  document.head.appendChild(st);

  const svgNS = "http://www.w3.org/2000/svg";
  const overlay = document.createElementNS(svgNS, "svg");
  overlay.id = "av-overlay";
  overlay.innerHTML = `<defs>
    <marker id="av-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M0 1 L10 5 L0 9 z" fill="rgba(125,211,252,0.9)"/>
    </marker>
    <linearGradient id="av-beam" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="rgba(52,211,153,0.15)"/>
      <stop offset="60%" stop-color="rgba(56,189,248,0.85)"/>
      <stop offset="100%" stop-color="rgba(168,85,247,0.95)"/>
    </linearGradient>
  </defs><path id="av-path-1" fill="none" stroke="url(#av-beam)" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#av-arr)"/><path id="av-path-2" fill="none" stroke="rgba(168,85,247,0.35)" stroke-width="1.2" stroke-dasharray="3 5"/>`;
  document.body.appendChild(overlay);
  const beam1 = overlay.querySelector("#av-path-1"), beam2 = overlay.querySelector("#av-path-2");

  const fx = document.createElement("canvas"); fx.id = "av-fx";
  fx.width = innerWidth; fx.height = innerHeight;
  document.body.appendChild(fx);
  const fxCtx = fx.getContext("2d");
  addEventListener("resize", () => { fx.width = innerWidth; fx.height = innerHeight; });

  let sparks = [], swarm = [];
  function burstConfetti(bx, by) {
    const colors = ["#38bdf8", "#34d399", "#a855f7", "#facc15", "#f472b6", "#ffffff"];
    for (let i = 0; i < 65; i++) {
      const a = Math.random() * Math.PI * 2, sp = 2.5 + Math.random() * 8.5;
      sparks.push({
        x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
        w: 4 + Math.random() * 6, h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.25,
        col: colors[i % colors.length], life: 1
      });
    }
  }

  function launchSwarm(el) {
    const r = el.getBoundingClientRect();
    const ox = x + 58, oy = y + 58;
    const targets = [
      [r.left + 6, r.top + 6], [r.right - 6, r.top + 6],
      [r.right - 6, r.bottom - 6], [r.left + 6, r.bottom - 6],
      [(r.left + r.right) / 2, r.top - 6]
    ];
    const cols = ["#38bdf8", "#34d399", "#a855f7", "#facc15", "#7dd3fc"];
    swarm = targets.map((pt, i) => ({ x: ox, y: oy, tx: pt[0], ty: pt[1], col: cols[i % cols.length], life: 1, ph: i * 1.2 }));
  }

  const wrap = document.createElement("div"); wrap.id = "av-wrap";
  const canvas = document.createElement("canvas"); canvas.id = "av-canvas";
  canvas.width = 232; canvas.height = 232; canvas.title = "Click to talk";
  wrap.appendChild(canvas); document.body.appendChild(wrap);
  const ctx = canvas.getContext("2d");

  const pill = document.createElement("div"); pill.id = "av-pill";
  pill.innerHTML = `<button id="av-pill-x">×</button><span id="av-pill-t"></span>`;
  document.body.appendChild(pill);
  const pillT = pill.querySelector("#av-pill-t");
  pill.querySelector("#av-pill-x").onclick = () => pill.classList.remove("show");

  const host = location.hostname.toLowerCase();
  let glyph = "compass", glyphDepth = 0.35, moodIdx = 0;
  const MOODS = [
    { name: "Ethereal", shape: "nebula", pal: ["rgba(52,211,153,0.48)", "rgba(56,189,248,0.24)", "rgba(16,185,129,0)"], speed: 1.0 },
    { name: "Curious Square", shape: "square", pal: ["rgba(96,165,250,0.55)", "rgba(129,140,248,0.3)", "rgba(59,130,246,0)"], speed: 0.9 },
    { name: "Happy", shape: "happy", pal: ["rgba(250,204,21,0.6)", "rgba(52,211,153,0.34)", "rgba(250,204,21,0)"], speed: 1.45 },
    { name: "Fierce", shape: "angry", pal: ["rgba(248,113,113,0.65)", "rgba(251,146,60,0.36)", "rgba(239,68,68,0)"], speed: 2.1 },
    { name: "Constellation", shape: "constellation", pal: ["rgba(168,85,247,0.56)", "rgba(56,189,248,0.3)", "rgba(139,92,246,0)"], speed: 1.1 }
  ];

  function pickMoodForText(txt) {
    const s = (txt || "").toLowerCase();
    if (/(love|humanity|charity|civic|community|relief|welcome)/.test(s)) return 2;
    if (/(gp|syndicate|equity|market|vault|invest|warrant|fund|job)/.test(s)) return 1;
    if (/(ai|agent|starknet|network|mesh|tech|lodge|build)/.test(s)) return 4;
    if (/(ops|alert|urgent|security|warning|defense)/.test(s)) return 3;
    return 0;
  }

  let intro = "Hi, I'm your AdValorem guide. Scroll to any section and I'll explain it, or tap me anytime to talk.";
  if (host.includes("gp.")) { glyph = "equity"; intro = "Hi, I'm your Syndicate guide. Scroll to any section and I'll explain it, or tap me anytime to talk."; }
  else if (host.includes("market")) glyph = "vault";
  else if (host.includes("lovehumanity")) glyph = "heart";
  else if (host.includes("starknet")) glyph = "hex";

  const particles = Array.from({ length: 30 }, (_, i) => ({
    a: (i / 30) * Math.PI * 2, r: 28 + Math.random() * 54,
    sp: (0.004 + Math.random() * 0.012) * (i % 2 ? 1 : -1),
    sz: 1.2 + Math.random() * 2.2, ph: Math.random() * Math.PI * 2
  }));

  // Only main concept headings/research blocks — NEVER links, buttons, nav, header, or footer
  function findConceptTarget(el) {
    if (!el || wrap.contains(el) || pill.contains(el)) return null;
    if (el.closest("a,button,nav,header,footer,[role='button'],input,select,textarea")) return null;
    const c = el.closest("h1,h2,h3,p");
    if (!c || c.closest("a,button,nav,header,footer,[role='button']")) return null;
    const txt = (c.innerText || "").trim();
    if (txt.length < 4 || txt.length > 260) return null;
    return c;
  }

  function findVisibleCenterConcept() {
    const cands = Array.from(document.querySelectorAll("h1,h2,h3")).filter((el) => {
      if (el.closest("a,button,nav,header,footer,[role='button']")) return false;
      const r = el.getBoundingClientRect();
      return r.width > 40 && r.height > 10 && r.top >= 60 && r.bottom <= innerHeight - 60 && (el.innerText || "").trim().length >= 4;
    });
    if (!cands.length) return null;
    const mid = innerHeight * 0.45;
    cands.sort((a, b) => Math.abs(a.getBoundingClientRect().top - mid) - Math.abs(b.getBoundingClientRect().top - mid));
    return cands[0];
  }

  let tx = innerWidth - 138, ty = innerHeight - 158, x = tx, y = ty;
  let lastMove = Date.now(), state = "idle", inWelcome = false, hovering = false, t = 0;
  let activeEl = null, lastTarget = null, dwellTimer = null, scrollTimer = null, speakToken = 0;
  const inspectCache = new Map();

  wrap.addEventListener("mouseenter", () => { hovering = true; });
  wrap.addEventListener("mouseleave", () => { hovering = false; });

  function clearHighlight() {
    clearTimeout(dwellTimer);
    if (activeEl) { activeEl.classList.remove("av-hl"); activeEl = null; }
    beam1.setAttribute("d", ""); beam2.setAttribute("d", "");
    swarm = [];
  }

  async function fetchRetry(url, opts) {
    try { return await fetch(url, opts); }
    catch { await new Promise((r) => setTimeout(r, 600)); return await fetch(url, opts); }
  }

  async function inspectElement(el) {
    const label = (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120);
    const parent = el.closest("section,article,div") || el.parentElement;
    const snippet = parent ? (parent.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) : label;
    if (!label || label.length < 4) return;
    moodIdx = pickMoodForText(label + " " + snippet);
    const key = label;
    launchSwarm(el);
    if (inspectCache.has(key)) {
      const s = inspectCache.get(key);
      if (activeEl === el && state !== "listening") { showPill(s); speakText(s); }
      return;
    }
    setState("thinking");
    try {
      const res = await fetchRetry(`${API}/api/inspect`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, snippet, page_url: location.href })
      });
      const data = await res.json();
      if (data.summary) {
        inspectCache.set(key, data.summary);
        if (data.glyph) { glyph = data.glyph; glyphDepth = Math.min(0.85, glyphDepth + 0.08); }
        if (activeEl === el && state !== "listening") {
          showPill(data.summary);
          speakText(data.summary);
          return;
        }
      }
    } catch {}
    if (state === "thinking") setState("idle");
  }

  function targetElement(el, delayMs) {
    if (!el || el === lastTarget) return;
    clearHighlight();
    activeEl = el; lastTarget = el;
    el.classList.add("av-hl");
    moodIdx = pickMoodForText(el.innerText || "");
    if (state !== "listening") {
      dwellTimer = setTimeout(() => { if (activeEl === el && state !== "listening") inspectElement(el); }, delayMs);
    }
  }

  function updateBeam() {
    if (!activeEl || state === "listening") { beam1.setAttribute("d", ""); beam2.setAttribute("d", ""); return; }
    const r = activeEl.getBoundingClientRect();
    const ox = x + 58, oy = y + 58;
    const ex = Math.max(r.left, Math.min(r.right, ox)), ey = Math.max(r.top, Math.min(r.bottom, oy));
    const mx = (ox + ex) / 2, my = (oy + ey) / 2 - 28;
    beam1.setAttribute("d", `M ${ox} ${oy} Q ${mx} ${my} ${ex} ${ey}`);
    beam2.setAttribute("d", `M ${ox} ${oy} Q ${mx + 18} ${my + 22} ${ex} ${ey}`);
  }

  document.addEventListener("mousemove", (e) => {
    lastMove = Date.now();
    if (inWelcome || hovering) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const target = findConceptTarget(el);
    if (target) targetElement(target, 700);
    const cx = x + 58, cy = y + 58;
    if (Math.hypot(e.clientX - cx, e.clientY - cy) < 165) return;
    canvas.classList.remove("sleeping");
    tx = Math.min(innerWidth - 130, Math.max(12, e.clientX + 64));
    ty = Math.min(innerHeight - 150, Math.max(12, e.clientY + 56));
  });

  window.addEventListener("scroll", () => {
    lastMove = Date.now();
    if (inWelcome || state === "listening") return;
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const target = findVisibleCenterConcept();
      if (target) targetElement(target, 250);
    }, 850);
  }, { passive: true });

  function posPill() {
    if (!pill.classList.contains("show")) return;
    const pw = pill.offsetWidth || 250, ph = pill.offsetHeight || 48;
    let px = x - pw - 10; if (px < 12) px = x + 124;
    px = Math.max(12, Math.min(innerWidth - pw - 12, px));
    let py = Math.max(12, Math.min(innerHeight - ph - 12, y + 14));
    pill.style.left = px + "px"; pill.style.top = py + "px";
  }

  function drawGlyph(cx, cy, alpha) {
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = 2.1; ctx.beginPath();
    if (glyph === "compass") { ctx.arc(0,0,21,0,Math.PI*2); ctx.moveTo(0,-15); ctx.lineTo(6,0); ctx.lineTo(0,15); ctx.lineTo(-6,0); ctx.closePath(); }
    else if (glyph === "equity") { ctx.moveTo(-18,12); ctx.lineTo(-6,0); ctx.lineTo(3,8); ctx.lineTo(18,-12); }
    else if (glyph === "vault") { ctx.roundRect(-17,-13,34,26,6); ctx.moveTo(8,0); ctx.arc(0,0,8,0,Math.PI*2); }
    else if (glyph === "heart") { ctx.moveTo(0,15); ctx.bezierCurveTo(-21,2,-19,-15,0,-6); ctx.bezierCurveTo(19,-15,21,2,0,15); }
    else if (glyph === "hex") { for (let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/6; i?ctx.lineTo(Math.cos(a)*19,Math.sin(a)*19):ctx.moveTo(Math.cos(a)*19,Math.sin(a)*19);} ctx.closePath(); }
    ctx.stroke(); ctx.restore();
  }

  function render() {
    const mood = MOODS[moodIdx];
    t += (state === "thinking" ? 0.065 : state === "speaking" ? 0.055 : state === "listening" ? 0.036 : 0.018) * mood.speed;
    x += (tx - x) * 0.05; y += (ty - y) * 0.05;
    wrap.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (state === "idle" && !inWelcome && Date.now() - lastMove > 14000) canvas.classList.add("sleeping");
    posPill(); updateBeam();

    if (sparks.length || swarm.length) {
      fxCtx.clearRect(0, 0, fx.width, fx.height);
      sparks = sparks.filter((s) => s.life > 0.02);
      for (const s of sparks) {
        s.x += s.vx; s.y += s.vy; s.vy += 0.16; s.vx *= 0.985; s.rot += s.vr; s.life -= 0.014;
        fxCtx.save(); fxCtx.translate(s.x, s.y); fxCtx.rotate(s.rot);
        fxCtx.globalAlpha = Math.max(0, s.life); fxCtx.fillStyle = s.col;
        fxCtx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); fxCtx.restore();
      }
      swarm = swarm.filter((c) => c.life > 0.03);
      for (const c of swarm) {
        c.x += (c.tx + Math.sin(t * 4 + c.ph) * 6 - c.x) * 0.16;
        c.y += (c.ty + Math.cos(t * 4 + c.ph) * 6 - c.y) * 0.16;
        c.life -= 0.008;
        fxCtx.save(); fxCtx.translate(c.x, c.y);
        fxCtx.globalAlpha = Math.min(0.95, c.life * 1.4);
        fxCtx.fillStyle = c.col;
        fxCtx.beginPath();
        fxCtx.moveTo(0, 0); fxCtx.lineTo(12, 5); fxCtx.lineTo(6, 7); fxCtx.lineTo(4, 13); fxCtx.closePath();
        fxCtx.fill(); fxCtx.restore();
      }
      if (!sparks.length && !swarm.length) fxCtx.clearRect(0, 0, fx.width, fx.height);
    }

    ctx.clearRect(0, 0, 232, 232);
    const cx = 116, cy = 116;
    const pal = state === "listening" ? ["rgba(56,189,248,0.62)", "rgba(168,85,247,0.34)", "rgba(56,189,248,0)"]
              : state === "thinking" ? ["rgba(168,85,247,0.7)", "rgba(56,189,248,0.4)", "rgba(168,85,247,0)"]
              : mood.pal;

    for (let layer = 0; layer < 3; layer++) {
      ctx.save(); ctx.translate(cx, cy);
      ctx.rotate(t * (layer % 2 ? 0.55 : -0.42) + layer * 0.9);
      const baseR = 45 + layer * 10 + (state === "speaking" ? Math.sin(t * 4 + layer) * 8 : Math.sin(t * 2 + layer) * 4);
      ctx.beginPath();
      if (mood.shape === "square") {
        const s = baseR * 1.45;
        ctx.roundRect(-s / 2, -s / 2, s, s, 14 + Math.sin(t * 2) * 5);
      } else {
        const steps = mood.shape === "angry" ? 28 : 48;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          let wob = Math.sin(a * (3 + layer) + t * 2.2) * 7 + Math.cos(a * 5 - t * 1.6) * 4;
          if (mood.shape === "angry") wob = (i % 2 ? 13 : -7) + Math.sin(t * 8 + i) * 4;
          else if (mood.shape === "happy") wob = Math.abs(Math.sin(a * 6 + t * 2)) * 12;
          const r = baseR + wob;
          i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
      }
      const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, baseR + 26);
      grad.addColorStop(0, pal[0]); grad.addColorStop(0.6, pal[1]); grad.addColorStop(1, pal[2]);
      ctx.fillStyle = grad; ctx.fill(); ctx.restore();
    }

    // Distinct spinning thinking ring animation
    if (state === "thinking") {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 2.8);
      ctx.strokeStyle = "rgba(192,132,252,0.9)"; ctx.lineWidth = 3.5; ctx.setLineDash([20, 14]);
      ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.stroke();
      ctx.rotate(-t * 4.5);
      ctx.strokeStyle = "rgba(56,189,248,0.85)"; ctx.lineWidth = 2.5; ctx.setLineDash([12, 18]);
      ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    if (inWelcome || state === "speaking" || state === "listening" || mood.shape === "happy") {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.55);
      const beam = ctx.createLinearGradient(-86, 0, 86, 0);
      beam.addColorStop(0, "rgba(255,255,255,0)"); beam.addColorStop(0.5, "rgba(255,255,255,0.48)"); beam.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = beam; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-86, 0); ctx.lineTo(86, 0); ctx.stroke(); ctx.restore();
    }

    const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 32);
    core.addColorStop(0, "rgba(255,255,255,0.95)"); core.addColorStop(0.45, pal[0]); core.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();

    drawGlyph(cx, cy, Math.min(0.85, glyphDepth + Math.sin(t * 2) * 0.08));

    const pts = [];
    for (const p of particles) {
      p.a += p.sp * mood.speed * (state === "thinking" ? 2.8 : state === "speaking" ? 1.7 : 1);
      const pr = p.r + Math.sin(t * 2 + p.ph) * (mood.shape === "angry" ? 12 : 6);
      const px = cx + Math.cos(p.a) * pr, py = cy + Math.sin(p.a) * pr;
      pts.push([px, py]);
      ctx.fillStyle = `rgba(220,255,248,${0.35 + 0.4 * Math.sin(t * 3 + p.ph)})`;
      ctx.beginPath(); ctx.arc(px, py, p.sz, 0, Math.PI * 2); ctx.fill();
    }
    if (mood.shape === "constellation") {
      ctx.strokeStyle = "rgba(186,230,253,0.24)"; ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 3) % pts.length;
        ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
      }
    }
    requestAnimationFrame(render);
  }
  render();

  const showPill = (m) => { pillT.textContent = m; pill.classList.add("show"); posPill(); };
  const setState = (s) => { state = s; canvas.classList.remove("sleeping", "welcome"); };
  let rec = null, chunks = [], stream = null, audio = null, timer = null;

  async function speakText(text) {
    const myTok = ++speakToken;
    if (audio) { audio.pause(); audio = null; }
    try {
      const ab = await (await fetchRetry(`${API}/api/tts`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text })
      })).blob();
      if (myTok !== speakToken) return false;
      if (ab.size > 0) {
        const u = URL.createObjectURL(ab); audio = new Audio(u); audio.playbackRate = 1.06; setState("speaking");
        audio.onended = () => { if (myTok === speakToken) setState("idle"); URL.revokeObjectURL(u); };
        audio.onerror = () => { if (myTok === speakToken) setState("idle"); };
        await audio.play(); return true;
      }
    } catch {}
    if (myTok === speakToken) setState("idle"); return false;
  }

  async function initWelcome() {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((tr) => tr.stop()); } catch {}
    }
    if (!localStorage.getItem(VKEY)) {
      localStorage.setItem(VKEY, "1");
      inWelcome = true;
      tx = innerWidth * 0.65; ty = innerHeight * 0.42;
      x = tx; y = ty;
      canvas.classList.add("welcome");
      burstConfetti(tx + 58, ty + 58);
      showPill(intro);
      const played = await speakText(intro);
      if (!played) document.addEventListener("click", () => speakText(intro), { once: true });
      setTimeout(() => {
        inWelcome = false;
        canvas.classList.remove("welcome");
        tx = innerWidth - 138; ty = innerHeight - 158;
      }, 6500);
    }
  }
  initWelcome();

  const stopRec = () => { clearTimeout(timer); if (rec && rec.state === "recording") rec.stop(); };

  async function listen() {
    inWelcome = false; canvas.classList.remove("welcome"); clearHighlight();
    speakToken++;
    if (audio) { audio.pause(); audio = null; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { showPill("Allow microphone access in your browser, then tap me to talk."); setState("idle"); return; }
    chunks = [];
    const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
    rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach((tr) => tr.stop());
      setState("thinking"); showPill("Thinking…");
      try {
        const fd = new FormData(); fd.append("audio", new Blob(chunks, { type: mime || "audio/webm" }), "s.webm");
        const sttRes = await fetchRetry(`${API}/api/stt`, { method: "POST", body: fd });
        const sttData = await sttRes.json();
        const txt = (sttData.text || "").trim();
        if (!txt) { showPill("Didn't catch that — tap me to speak."); setState("idle"); return; }
        showPill(`"${txt}"`);
        const chatRes = await fetchRetry(`${API}/api/chat`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: txt, page_url: location.href, page_text: (document.body.innerText || "").slice(0, 2500), history })
        });
        const cd = await chatRes.json();
        const reply = cd.reply || cd.error || "Sorry, something went wrong.";
        if (cd.glyph) { glyph = cd.glyph; glyphDepth = Math.min(0.85, glyphDepth + 0.15); }
        moodIdx = pickMoodForText(reply);
        history = [...history, { role: "user", content: txt }, { role: "assistant", content: reply }].slice(-10);
        try { sessionStorage.setItem(HKEY, JSON.stringify(history)); } catch {}
        showPill(reply);
        await speakText(reply);
      } catch (err) { showPill(`Error: ${err.message || "tap me to try again"}`); setState("idle"); }
    };
    rec.start(); setState("listening"); showPill("Listening… tap me when done.");
    timer = setTimeout(stopRec, 12000);
  }

  canvas.addEventListener("click", (e) => {
    e.stopPropagation();
    if (state === "listening") stopRec();
    else { if (audio) { audio.pause(); audio = null; } listen(); }
  });
})();
