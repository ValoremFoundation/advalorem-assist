(() => {
  const host = location.hostname.toLowerCase();
  if (host.includes("market.") || window.__AV_ORB_V19__) return;
  window.__AV_ORB_V19__ = true;

  function applyAdaFixes() {
    if (!document.documentElement.lang) document.documentElement.lang = "en";
    document.querySelectorAll("img:not([alt])").forEach((img) => img.setAttribute("alt", ""));
    document.querySelectorAll("input:not([type='hidden']):not([type='submit']):not([type='button']),select,textarea").forEach((el) => {
      if (!el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby") && !(el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`))) {
        el.setAttribute("aria-label", el.getAttribute("placeholder") || el.getAttribute("name") || "Form input");
      }
    });
    document.querySelectorAll("button,a").forEach((el) => {
      if (!el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby") && !(el.textContent || "").trim()) {
        el.setAttribute("aria-label", el.getAttribute("title") || (el.tagName === "BUTTON" ? "Button" : "Link"));
      }
    });
  }

  function boot() {
    if (!document.body) return;
    applyAdaFixes();
    const API = "https://assist.advalorem.io", HKEY = "av_hist_v2", VKEY = "av_welcomed_v19_" + host;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let history = [];
    try { history = JSON.parse(sessionStorage.getItem(HKEY) || "[]"); } catch {}

    const st = document.createElement("style");
    st.textContent = `
      #av-wrap{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
      #av-canvas{width:110px;height:110px;cursor:pointer;pointer-events:auto;display:block;transition:transform .4s ease;border-radius:50%}
      #av-canvas:focus-visible{outline:3px solid #38bdf8;outline-offset:4px}
      #av-canvas.welcome{transform:scale(1.45)}
      #av-canvas.sleeping{opacity:.65;transform:scale(.9)}
      #av-pill{position:fixed;z-index:2147483647;max-width:min(275px,calc(100vw - 28px));background:#080d1a;color:#f8fafc;
        border:1px solid rgba(148,163,184,.45);border-radius:14px;padding:8px 11px;font-size:13px;line-height:1.4;
        box-shadow:0 10px 26px rgba(0,0,0,.48);display:none;pointer-events:auto}
      #av-pill.show{display:block}
      #av-pill-x{float:right;margin-left:8px;background:none;border:none;color:#cbd5e1;cursor:pointer;font-size:16px;line-height:1;padding:2px 4px;border-radius:4px}
      #av-pill-x:focus-visible{outline:2px solid #38bdf8;outline-offset:2px}
      #av-overlay,#av-fx{position:fixed;inset:0;z-index:2147483645;pointer-events:none;width:100vw;height:100vh;display:none}
      #av-fx{z-index:2147483646}
      .av-hl{outline:2px solid rgba(56,189,248,.85)!important;outline-offset:4px!important}
    `;
    (document.head || document.documentElement).appendChild(st);

    const svgNS = "http://www.w3.org/2000/svg";
    const overlay = document.createElementNS(svgNS, "svg");
    overlay.id = "av-overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `<defs><marker id="av-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L10 5 L0 9 z" fill="rgba(125,211,252,0.9)"/></marker></defs><path id="av-path-1" fill="none" stroke="rgba(56,189,248,0.8)" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#av-arr)"/>`;
    document.body.appendChild(overlay);
    const beam1 = overlay.querySelector("#av-path-1");

    const fx = document.createElement("canvas"); fx.id = "av-fx";
    fx.setAttribute("aria-hidden", "true");
    fx.width = innerWidth; fx.height = innerHeight;
    document.body.appendChild(fx);
    const fxCtx = fx.getContext("2d");
    addEventListener("resize", () => { fx.width = innerWidth; fx.height = innerHeight; });

    let sparks = [], swarm = [];
    function showFx() { if (!reducedMotion) fx.style.display = "block"; }
    function burstConfetti(bx, by) {
      if (reducedMotion) return;
      showFx();
      const colors = ["#38bdf8", "#34d399", "#a855f7", "#facc15", "#f472b6", "#ffffff"];
      for (let i = 0; i < 42; i++) {
        const a = Math.random() * Math.PI * 2, sp = 2.5 + Math.random() * 8;
        sparks.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, w: 5, h: 3, rot: Math.random() * 3, vr: (Math.random() - 0.5) * 0.25, col: colors[i % colors.length], life: 1 });
      }
    }

    function launchSwarm(el) {
      if (reducedMotion) return;
      showFx();
      const r = el.getBoundingClientRect();
      const ox = x + 55, oy = y + 55;
      const cols = ["#38bdf8", "#34d399", "#a855f7", "#facc15", "#7dd3fc", "#f472b6"];
      swarm = [];
      const total = 25;
      for (let i = 0; i < total; i++) {
        const p = i / total;
        let sx, sy;
        if (p < 0.25) { sx = r.left + (p / 0.25) * r.width; sy = r.top; }
        else if (p < 0.5) { sx = r.right; sy = r.top + ((p - 0.25) / 0.25) * r.height; }
        else if (p < 0.75) { sx = r.right - ((p - 0.5) / 0.25) * r.width; sy = r.bottom; }
        else { sx = r.left; sy = r.bottom - ((p - 0.75) / 0.25) * r.height; }
        swarm.push({ x: ox, y: oy, tx: sx, ty: sy, col: cols[i % cols.length], life: 1, ph: i * 0.5 });
      }
    }

    function swarmActionByHint(hint) {
      if (!hint) return;
      const re = new RegExp(hint, "i");
      const cands = Array.from(document.querySelectorAll("a,button,form,[role='button'],summary"));
      const match = cands.find((el) => {
        if (wrap.contains(el) || pill.contains(el)) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 30 || r.height < 16) return false;
        return re.test((el.innerText || "") + " " + (el.getAttribute("href") || "") + " " + (el.getAttribute("aria-label") || ""));
      });
      if (match) {
        match.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
        setTimeout(() => {
          clearHighlight();
          activeEl = match;
          match.classList.add("av-hl");
          overlay.style.display = "block";
          launchSwarm(match);
        }, 450);
      }
    }

    const wrap = document.createElement("div"); wrap.id = "av-wrap";
    const canvas = document.createElement("canvas"); canvas.id = "av-canvas";
    canvas.width = 160; canvas.height = 160;
    canvas.setAttribute("role", "button");
    canvas.setAttribute("tabindex", "0");
    canvas.setAttribute("aria-label", "AdValorem voice guide. Press Enter or click to speak.");
    canvas.title = "Click or press Enter to talk";
    wrap.appendChild(canvas); document.body.appendChild(wrap);
    const ctx = canvas.getContext("2d");

    const pill = document.createElement("div"); pill.id = "av-pill";
    pill.setAttribute("role", "status");
    pill.setAttribute("aria-live", "polite");
    pill.innerHTML = `<button id="av-pill-x" type="button" aria-label="Close voice guide caption">×</button><span id="av-pill-t"></span>`;
    document.body.appendChild(pill);
    const pillT = pill.querySelector("#av-pill-t");
    pill.querySelector("#av-pill-x").onclick = () => pill.classList.remove("show");

    let glyph = "compass", glyphDepth = 0.35, moodIdx = 0;
    const MOODS = [
      { shape: "nebula", pal: ["rgba(52,211,153,0.5)", "rgba(56,189,248,0.22)", "rgba(16,185,129,0)"], speed: 1.0 },
      { shape: "square", pal: ["rgba(96,165,250,0.55)", "rgba(129,140,248,0.28)", "rgba(59,130,246,0)"], speed: 0.9 },
      { shape: "happy", pal: ["rgba(250,204,21,0.6)", "rgba(52,211,153,0.3)", "rgba(250,204,21,0)"], speed: 1.4 },
      { shape: "angry", pal: ["rgba(248,113,113,0.62)", "rgba(251,146,60,0.32)", "rgba(239,68,68,0)"], speed: 2.0 },
      { shape: "constellation", pal: ["rgba(168,85,247,0.55)", "rgba(56,189,248,0.28)", "rgba(139,92,246,0)"], speed: 1.1 }
    ];

    function pickMoodForText(txt) {
      const s = (txt || "").toLowerCase();
      if (/(love|humanity|charity|civic|community|donate|welcome)/.test(s)) return 2;
      if (/(gp|syndicate|equity|invest|sponsor|package|stay|membership)/.test(s)) return 1;
      if (/(ai|agent|starknet|strk|nft|pool|x402|mcp|provider|bunker|validator)/.test(s)) return 4;
      if (/(ops|alert|urgent|security|warning)/.test(s)) return 3;
      return 0;
    }

    let intro = "Hi, I'm your AdValorem guide. Hover over any card and I'll explain it, or tap me to talk.";
    if (host.includes("gp.")) { glyph = "equity"; intro = "Hi! Hover any Syndicate card and I'll explain it, or tap me to apply and book a call."; }
    else if (host.includes("lovehumanity")) { glyph = "heart"; intro = "Welcome to Love of Humanity. Hover any card to learn more, or tap me to support our mission."; }
    else if (host.includes("starknet")) { glyph = "hex"; intro = "Welcome to the Starknet Bunker. Hover any step, pool, or FAQ to see how to delegate STRK or BTC and keep 98% of rewards, or tap me for a guided walkthrough."; }
    else if (host.includes("ai.")) { glyph = "compass"; intro = "Welcome to AI Guy. Hover any service card or tap me to book an AI package."; }
    else if (host.includes("greatlodge")) { glyph = "compass"; intro = "Welcome to Great Lodge. Hover any stay, course, or membership card, or tap me to join."; }
    else if (host.includes("agentnet")) { glyph = "hex"; intro = "Welcome to AgentNet. Hover any card to see how to connect agents and earn, or tap me to talk."; }

    const particles = Array.from({ length: 16 }, (_, i) => ({
      a: (i / 16) * Math.PI * 2, r: 22 + Math.random() * 34,
      sp: (0.008 + Math.random() * 0.015) * (i % 2 ? 1 : -1),
      sz: 1.2 + Math.random() * 1.6, ph: Math.random() * 6
    }));

    function findCard(el) {
      if (!el || wrap.contains(el) || pill.contains(el)) return null;
      if (el.closest("nav,header,footer,input,select,textarea")) return null;
      let cur = el;
      for (let i = 0; i < 8 && cur && cur !== document.body && cur !== document.documentElement; i++) {
        const r = cur.getBoundingClientRect();
        const tag = cur.tagName;
        const cls = String(cur.className || "").toLowerCase();
        const inSize = r.width >= 120 && r.width <= innerWidth * 0.94 && r.height >= 42 && r.height <= innerHeight * 0.85;
        if (inSize) {
          const isNamed = tag === "ARTICLE" || tag === "LI" || tag === "DETAILS" || tag === "SUMMARY" ||
            /card|tile|panel|item|box|step|tier|feature|mission|provider|offer|stat|metric|faq|pool|action|bunker|journey/.test(cls) ||
            ((tag === "A" || tag === "BUTTON") && r.width >= 120 && r.height >= 42);
          if (isNamed) return cur;
          if ((tag === "DIV" || tag === "SECTION") && cur.querySelector("h2,h3,h4,strong,button,a")) {
            const cs = getComputedStyle(cur);
            const hasChrome = (cs.borderWidth && cs.borderWidth !== "0px") ||
              (cs.boxShadow && cs.boxShadow !== "none") ||
              (cs.borderRadius && cs.borderRadius !== "0px" && cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)");
            if (hasChrome) return cur;
          }
        }
        cur = cur.parentElement;
      }
      return null;
    }

    function findVisibleCenterCard() {
      const cands = Array.from(document.querySelectorAll("article,details,[class*='card'],[class*='step'],[class*='tile'],[class*='panel'],main a,section a,main > div > div")).filter((el) => {
        if (el.closest("nav,header,footer")) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 130 && r.width <= innerWidth * 0.92 && r.height >= 55 && r.height < innerHeight * 0.82 && r.top >= 70 && r.bottom <= innerHeight - 70;
      });
      if (!cands.length) return null;
      const mid = innerHeight * 0.45;
      cands.sort((a, b) => Math.abs(a.getBoundingClientRect().top - mid) - Math.abs(b.getBoundingClientRect().top - mid));
      return cands[0];
    }

    let tx = innerWidth - 130, ty = innerHeight - 140, x = tx, y = ty;
    let lastMove = Date.now(), lastMouseCheck = 0, lastFrame = 0;
    let state = "idle", inWelcome = false, hovering = false, t = 0;
    let activeEl = null, lastTarget = null, dwellTimer = null, scrollTimer = null, speakToken = 0;
    const inspectCache = new Map();

    wrap.addEventListener("mouseenter", () => { hovering = true; });
    wrap.addEventListener("mouseleave", () => { hovering = false; });

    function clearHighlight() {
      clearTimeout(dwellTimer);
      if (activeEl) { activeEl.classList.remove("av-hl"); activeEl = null; }
      overlay.style.display = "none";
      swarm = [];
    }

    async function fetchRetry(url, opts) {
      try { return await fetch(url, opts); }
      catch { await new Promise((r) => setTimeout(r, 600)); return await fetch(url, opts); }
    }

    async function inspectElement(el) {
      const titleEl = el.querySelector("h1,h2,h3,h4,.title,strong,summary") || el;
      const label = (titleEl.innerText || "").replace(/\s+/g, " ").trim().slice(0, 100);
      const snippet = (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 280);
      if (!label || label.length < 2) return;
      moodIdx = pickMoodForText(label + " " + snippet);
      launchSwarm(el);
      if (inspectCache.has(label)) {
        const s = inspectCache.get(label);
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
          inspectCache.set(label, data.summary);
          if (data.glyph) { glyph = data.glyph; glyphDepth = Math.min(0.85, glyphDepth + 0.08); }
          if (activeEl === el && state !== "listening") { showPill(data.summary); speakText(data.summary); return; }
        }
      } catch {}
      if (state === "thinking") setState("idle");
    }

    function targetElement(el, delayMs) {
      if (!el || el === lastTarget) return;
      clearHighlight();
      activeEl = el; lastTarget = el;
      el.classList.add("av-hl");
      overlay.style.display = "block";
      moodIdx = pickMoodForText(el.innerText || "");
      if (state !== "listening") {
        dwellTimer = setTimeout(() => { if (activeEl === el && state !== "listening") inspectElement(el); }, delayMs);
      }
    }

    function updateBeam() {
      if (!activeEl || state === "listening") return;
      const r = activeEl.getBoundingClientRect();
      const ox = x + 55, oy = y + 55;
      const ex = Math.max(r.left, Math.min(r.right, ox)), ey = Math.max(r.top, Math.min(r.bottom, oy));
      beam1.setAttribute("d", `M ${ox} ${oy} Q ${(ox + ex) / 2} ${(oy + ey) / 2 - 24} ${ex} ${ey}`);
    }

    document.addEventListener("mousemove", (e) => {
      const now = Date.now();
      if (now - lastMouseCheck < 100) return;
      lastMouseCheck = now; lastMove = now;
      if (inWelcome || hovering) return;
      if (orbMode >= 2) {
        tx = Math.max(12, innerWidth - 124);
        ty = Math.max(12, innerHeight - 134);
        return;
      }
      const target = findCard(document.elementFromPoint(e.clientX, e.clientY));
      if (target) targetElement(target, 320);
      const distGate = orbMode === 1 ? 340 : 160;
      if (reducedMotion || Math.hypot(e.clientX - (x + 55), e.clientY - (y + 55)) < distGate) return;
      canvas.classList.remove("sleeping");
      const offX = orbMode === 1 ? 115 : 60, offY = orbMode === 1 ? 98 : 52;
      tx = Math.min(innerWidth - 124, Math.max(12, e.clientX + offX));
      ty = Math.min(innerHeight - 134, Math.max(12, e.clientY + offY));
    }, { passive: true });

    window.addEventListener("scroll", () => {
      lastMove = Date.now();
      if (inWelcome || state === "listening") return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const target = findVisibleCenterCard();
        if (target) targetElement(target, 220);
      }, 800);
    }, { passive: true });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { pill.classList.remove("show"); clearHighlight(); if (audio) { audio.pause(); audio = null; } }
    });

    function posPill() {
      if (!pill.classList.contains("show")) return;
      const pw = pill.offsetWidth || 245, ph = pill.offsetHeight || 46;
      let px = x - pw - 10; if (px < 12) px = x + 118;
      px = Math.max(12, Math.min(innerWidth - pw - 12, px));
      pill.style.left = px + "px";
      pill.style.top = Math.max(12, Math.min(innerHeight - ph - 12, y + 12)) + "px";
    }

    function drawGlyph(cx, cy, alpha) {
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = 1.8; ctx.beginPath();
      if (glyph === "compass") { ctx.arc(0,0,15,0,Math.PI*2); ctx.moveTo(0,-11); ctx.lineTo(4,0); ctx.lineTo(0,11); ctx.lineTo(-4,0); ctx.closePath(); }
      else if (glyph === "equity") { ctx.moveTo(-13,9); ctx.lineTo(-4,0); ctx.lineTo(2,6); ctx.lineTo(13,-9); }
      else if (glyph === "vault") { ctx.roundRect(-12,-9,24,18,4); ctx.moveTo(6,0); ctx.arc(0,0,6,0,Math.PI*2); }
      else if (glyph === "heart") { ctx.moveTo(0,11); ctx.bezierCurveTo(-15,1,-14,-11,0,-4); ctx.bezierCurveTo(14,-11,15,1,0,11); }
      else if (glyph === "hex") { for (let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/6; i?ctx.lineTo(Math.cos(a)*14,Math.sin(a)*14):ctx.moveTo(Math.cos(a)*14,Math.sin(a)*14);} ctx.closePath(); }
      ctx.stroke(); ctx.restore();
    }

    function render(now) {
      requestAnimationFrame(render);
      if (document.hidden || now - lastFrame < 33) return;
      lastFrame = now;

      const mood = MOODS[moodIdx];
      if (!reducedMotion) {
        t += (state === "thinking" ? 0.11 : state === "speaking" ? 0.09 : state === "listening" ? 0.06 : 0.035) * mood.speed;
      }
      if (orbMode >= 2) { tx = Math.max(12, innerWidth - 124); ty = Math.max(12, innerHeight - 134); } const followEase = orbMode === 1 ? 0.025 : orbMode >= 2 ? 0.06 : 0.1; x += (tx - x) * followEase; y += (ty - y) * followEase;
      wrap.style.transform = `translate3d(${x | 0}px,${y | 0}px,0)`;
      if (state === "idle" && !inWelcome && Date.now() - lastMove > 14000) canvas.classList.add("sleeping");
      posPill(); if (orbMode < 2) updateBeam();

      if (orbMode >= 2) { if (sparks.length || swarm.length) { sparks = []; swarm = []; fxCtx.clearRect(0, 0, fx.width, fx.height); } } else if (sparks.length || swarm.length) {
        fxCtx.clearRect(0, 0, fx.width, fx.height);
        sparks = sparks.filter((s) => s.life > 0.03);
        for (const s of sparks) {
          s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.vx *= 0.98; s.rot += s.vr; s.life -= 0.025;
          fxCtx.save(); fxCtx.translate(s.x, s.y); fxCtx.rotate(s.rot);
          fxCtx.globalAlpha = Math.max(0, s.life); fxCtx.fillStyle = s.col;
          fxCtx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h); fxCtx.restore();
        }
        swarm = swarm.filter((c) => c.life > 0.04);
        for (const c of swarm) {
          c.x += (c.tx + Math.sin(t * 3 + c.ph) * 5 - c.x) * 0.24;
          c.y += (c.ty + Math.cos(t * 3 + c.ph) * 5 - c.y) * 0.24;
          c.life -= 0.015;
          fxCtx.save(); fxCtx.translate(c.x, c.y);
          fxCtx.globalAlpha = Math.min(0.95, c.life * 1.4); fxCtx.fillStyle = c.col;
          fxCtx.beginPath(); fxCtx.moveTo(0, 0); fxCtx.lineTo(10, 4); fxCtx.lineTo(5, 6); fxCtx.lineTo(3, 11); fxCtx.closePath();
          fxCtx.fill(); fxCtx.restore();
        }
        if (!sparks.length && !swarm.length) { fxCtx.clearRect(0, 0, fx.width, fx.height); fx.style.display = "none"; }
      }

      ctx.clearRect(0, 0, 160, 160);
      const cx = 80, cy = 80;
      const pal = state === "listening" ? ["rgba(56,189,248,0.62)", "rgba(168,85,247,0.34)", "rgba(56,189,248,0)"]
                : state === "thinking" ? ["rgba(168,85,247,0.7)", "rgba(56,189,248,0.4)", "rgba(168,85,247,0)"]
                : mood.pal;

      for (let layer = 0; layer < 2; layer++) {
        ctx.save(); ctx.translate(cx, cy);
        ctx.rotate(t * (layer ? 0.5 : -0.4) + layer);
        const baseR = 32 + layer * 8 + (state === "speaking" ? Math.sin(t * 4 + layer) * 6 : Math.sin(t * 2 + layer) * 3);
        ctx.beginPath();
        if (mood.shape === "square") {
          const s = baseR * 1.45;
          ctx.roundRect(-s / 2, -s / 2, s, s, 10);
        } else {
          const steps = 22;
          for (let i = 0; i <= steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            let wob = Math.sin(a * (3 + layer) + t * 2) * 5;
            if (mood.shape === "angry") wob = (i % 2 ? 9 : -5);
            else if (mood.shape === "happy") wob = Math.abs(Math.sin(a * 6 + t * 2)) * 8;
            const r = baseR + wob;
            i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
        }
        const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, baseR + 18);
        grad.addColorStop(0, pal[0]); grad.addColorStop(0.6, pal[1]); grad.addColorStop(1, pal[2]);
        ctx.fillStyle = grad; ctx.fill(); ctx.restore();
      }

      if (state === "thinking") {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 2.4);
        ctx.strokeStyle = "rgba(192,132,252,0.9)"; ctx.lineWidth = 2.8; ctx.setLineDash([14, 10]);
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
        ctx.rotate(-t * 4);
        ctx.strokeStyle = "rgba(56,189,248,0.85)"; ctx.lineWidth = 2; ctx.setLineDash([8, 12]);
        ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
      core.addColorStop(0, "rgba(255,255,255,0.95)"); core.addColorStop(0.45, pal[0]); core.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();

      drawGlyph(cx, cy, Math.min(0.85, glyphDepth + Math.sin(t * 2) * 0.08));

      for (const p of particles) {
        if (!reducedMotion) p.a += p.sp * mood.speed * (state === "thinking" ? 2.4 : 1);
        const pr = p.r + Math.sin(t * 2 + p.ph) * 4;
        ctx.fillStyle = `rgba(220,255,248,${0.4 + 0.35 * Math.sin(t * 3 + p.ph)})`;
        ctx.beginPath(); ctx.arc(cx + Math.cos(p.a) * pr, cy + Math.sin(p.a) * pr, p.sz, 0, Math.PI * 2); ctx.fill();
      }
    }
    requestAnimationFrame(render);

    const showPill = (m) => { pillT.textContent = m; pill.classList.add("show"); posPill(); };
    const setState = (s) => { state = s; canvas.classList.remove("sleeping", "welcome"); };
    let rec = null, chunks = [], stream = null, audio = null, timer = null;

    let orbMode = parseInt(localStorage.getItem("advalorem_orb_mode") || "0", 10);
    if (![0, 1, 2, 3].includes(orbMode)) orbMode = 0;
    let mode2Timers = [];
    function clearMode2Timers() {
      mode2Timers.forEach((id) => clearTimeout(id));
      mode2Timers = [];
    }
    const MODE2_SITES = {
      agentnet: {
        name: "AgentNet", c1: "#4deac8", c2: "#8b7cff", moneyFlow: true,
        nodes: [
          { label: "Buyer / Agent", sub: "Outcome Request", msg: "Describe an outcome ($9 RFQ brief, $29 shortlist, or $0.01 live API call).", actLabel: "Request Outcome →", href: "https://agentnet.advalorem.io/?create=buyer" },
          { label: "AgentNet Plan", sub: "Maps Capabilities", msg: "AgentNet plans steps across registered providers who control their own pricing.", actLabel: "Browse Catalog ↗", href: "https://agentnet.advalorem.io/catalog.json" },
          { label: "x402 Quote", sub: "USDC on Base", msg: "Transparent x402 USDC quote on Base is confirmed before execution begins.", actLabel: "Offer a Capability →", href: "https://agentnet.advalorem.io/?create=provider" },
          { label: "Parallel Execute", sub: "Live Providers", msg: "Live capabilities and MCP providers execute in parallel at machine speed.", actLabel: "MCP Endpoint ↗", href: "https://agentic.advalorem.io/llms.txt" },
          { label: "Verified Result", sub: "Evidence + Payout", msg: "Verified result with dated evidence returns to Buyer; provider receives settlement.", actLabel: "Join Discord ↗", href: "https://discord.gg/8AYXu7YTsz" }
        ]
      },
      civic: {
        name: "Starknet Civic", c1: "#a78bfa", c2: "#4deac8", moneyFlow: true,
        nodes: [
          { label: "Citizen / Corp", sub: "STRK / RWA / Equity", msg: "Commit STRK, RWAs, or Track B Corporate Equity into a live civic pool.", actLabel: "Connect Wallet ↓", sel: "#wallet-bar" },
          { label: "Civic Vault v3", sub: "180d IPO Cliff", msg: "Principal locks in Civic Vault v3 (0x06aaa815…f12bb5) so it is never spent down.", actLabel: "View Vaults ↓", sel: "#civic-rwa-vaults" },
          { label: "avCIVIC NFT", sub: "1-to-1 ERC-721", msg: "Each deposit mints 1 portable ERC-721 avCIVIC NFT (2% ERC-2981 royalty).", actLabel: "Mint avCIVIC ↓", sel: "#civic-rwa-vaults" },
          { label: "Yield Engine", sub: "~5.88% Net APR", msg: "Locked principal generates continuous Starknet yield 24/7 without selling shares.", actLabel: "UBI Calculator ↓", sel: "#ubi-slider" },
          { label: "Citizen UBI", sub: "98% Yield · 2% Fee", msg: "98% of yield streams as perpetual Citizen UBI or tax relief; 2% sustains protocol.", actLabel: "Onboard Track B ↗", href: "mailto:info@advalorem.io" }
        ]
      },
      ops: {
        name: "Starknet Ops", c1: "#4deac8", c2: "#38bdf8", moneyFlow: true,
        nodes: [
          { label: "Your Wallet", sub: "Ready X / Bramble PQ", msg: "Connect Ready X, Braavos, OKX, Keplr, or Bramble Post-Quantum—keys stay with you.", actLabel: "Go to Stake ↓", sel: "#start" },
          { label: "Avnu 1-Click Zap", sub: "ETH/USDC → STRK", msg: "Optional 1-click Avnu Zap converts ETH or USDC into STRK in one transaction.", actLabel: "Try Avnu Zap ↓", sel: "#f441-go-btn" },
          { label: "5 Live Pools", sub: "STRK & BTC", msg: "Capital delegates into Starknet’s audited self-custody staking contract.", actLabel: "View Pools ↓", sel: "#start" },
          { label: "AdValorem Node", sub: "175.2K · 100% Uptime", msg: "Our 175,200 STRK self-staked validator attests every epoch with 100% uptime.", actLabel: "Validator Stats ↓", sel: "#validator" },
          { label: "Staking Yield", sub: "98% You · 2% Fee", msg: "98% of rewards flow back to your wallet; flat 2.00% fee supports infrastructure.", actLabel: "Stake 10+ STRK ↓", sel: "#start" }
        ]
      },
      agents: {
        name: "Starknet Agents", c1: "#38bdf8", c2: "#a78bfa", moneyFlow: true,
        nodes: [
          { label: "Claude / GPT", sub: "AI Runtime", msg: "Connect Claude, ChatGPT, or Qwen to our zero-dependency Python MCP server.", actLabel: "GitHub MCP ↗", href: "https://github.com/ValoremFoundation/advalorem-starknet-civic" },
          { label: "MCP v2.1.0", sub: "9 Live Tools", msg: "9 live tools read Starknet pools, balances, Avnu quotes, and Civic v3 vaults.", actLabel: "View Manifest ↗", href: "https://starknet.advalorem.io/agents/manifest.json" },
          { label: "manifest.json", sub: "Auto-Discovery", msg: "Agents discover live contract addresses and 2% fee rules automatically.", actLabel: "Open Manifest ↗", href: "https://starknet.advalorem.io/agents/manifest.json" },
          { label: "Starknet RPC", sub: "Live Execution", msg: "Agents quote swaps and monitor staking yields on Starknet Mainnet 24/7.", actLabel: "Go to /ops/ ↗", href: "https://starknet.advalorem.io/ops/" },
          { label: "Agent Rewards", sub: "Ledger + Yield", msg: "Verified handshakes accrue AgentNet Reward Points alongside staking yield.", actLabel: "FAQ ↓", sel: "#faq" }
        ]
      },
      loh: {
        name: "Love of Humanity", c1: "#f472b6", c2: "#4deac8", moneyFlow: true,
        nodes: [
          { label: "Donor", sub: "501(c)(3) Gift", msg: "Donate in USD or contribute STRK/USDC to support Monmouth County families.", actLabel: "Donate in USD ↗", href: "https://lovehumanity.charity" },
          { label: "Relief Pool", sub: "Principal Intact", msg: "Funds enter a transparent 501(c)(3) endowment instead of vanishing in one check.", actLabel: "See Endowment ↗", href: "https://starknet.advalorem.io/civic/" },
          { label: "Endowment Yield", sub: "Compounds 24/7", msg: "Locked principal earns recurring Starknet yield year after year.", actLabel: "Contact Us ↗", href: "mailto:info@advalorem.io" },
          { label: "Verified Need", sub: "Milestone Audit", msg: "Every payout is audited against verified household utility-shutoff prevention.", actLabel: "Join Discord ↗", href: "https://discord.gg/8AYXu7YTsz" },
          { label: "Local Family", sub: "Energy Relief", msg: "Yield pays utility relief directly—keeping Monmouth County families powered.", actLabel: "Support Now ↗", href: "https://starknet.advalorem.io/civic/" }
        ]
      },
      gp: {
        name: "AdValorem Syndicate", c1: "#8b7cff", c2: "#f0c475", moneyFlow: true,
        nodes: [
          { label: "Accredited LP", sub: "Deal-by-Deal", msg: "Accredited LP reviews transparent operator memos and selects deals individually.", actLabel: "Inquire ↗", href: "mailto:info@advalorem.io" },
          { label: "Syndicate SPV", sub: "Clean Terms", msg: "Capital pools into a clean SPV with aligned carry.", actLabel: "Join Discord ↗", href: "https://discord.gg/8AYXu7YTsz" },
          { label: "Frontier Startup", sub: "AI / Quantum", msg: "Capital deploys into frontier AI, deep tech, quantum, and special situations.", actLabel: "Contact GP ↗", href: "mailto:info@advalorem.io" },
          { label: "Operator Edge", sub: "Hands-On Build", msg: "AdValorem operators actively help portfolio founders ship and grow revenue.", actLabel: "Explore Hub ↗", href: "https://advalorem.io" },
          { label: "LP Returns", sub: "Aligned Carry", msg: "Exit proceeds return directly to LPs with aligned operator carry.", actLabel: "Request Access ↗", href: "mailto:info@advalorem.io" }
        ]
      },
      market: {
        name: "AdValorem Market", c1: "#f0c475", c2: "#4deac8", moneyFlow: true,
        nodes: [
          { label: "SEC Filings", sub: "EDGAR Data", msg: "Public SEC filings are parsed for 200+ structured warrants.", actLabel: "Browse Top ↓", sel: "main" },
          { label: "200+ Catalog", sub: "Strike & Expiry", msg: "Strike prices, expirations, and redemption triggers mapped in plain English.", actLabel: "Research Desk ↗", href: "mailto:info@advalorem.io" },
          { label: "Researcher", sub: "Screens Convexity", msg: "Filter for defined-downside, asymmetric special-situation setups.", actLabel: "Join Discord ↗", href: "https://discord.gg/8AYXu7YTsz" },
          { label: "Catalyst Event", sub: "M&A / Turnaround", msg: "Corporate catalysts drive asymmetric re-ratings in mispriced warrants.", actLabel: "Syndicate GP ↗", href: "https://gp.advalorem.io" },
          { label: "FAF Pipeline", sub: "Research Edge", msg: "Top-screened opportunities feed the Frontier Alternatives Fund pipeline.", actLabel: "Contact Us ↗", href: "mailto:info@advalorem.io" }
        ]
      },
      ai: {
        name: "Your AI Guy", c1: "#38bdf8", c2: "#34d399", moneyFlow: true,
        nodes: [
          { label: "Tristate SMB", sub: "NY / NJ / CT", msg: "Business owner brings a costly manual bottleneck in sales, ops, or finance.", actLabel: "Book Audit ↗", href: "mailto:info@advalorem.io" },
          { label: "Workflow Audit", sub: "Maps ROI", msg: "We pinpoint the highest-payback workflows that save hours immediately.", actLabel: "Email AI Guy ↗", href: "mailto:info@advalorem.io" },
          { label: "Private AI", sub: "Your Data Safe", msg: "Consulting sprint deploys private, guarded AI tools—zero data leaks.", actLabel: "Great Lodge ↗", href: "https://greatlodge.advalorem.io" },
          { label: "Team Training", sub: "Staff Owns It", msg: "Your staff is trained to run and expand the automations independently.", actLabel: "Join Discord ↗", href: "https://discord.gg/8AYXu7YTsz" },
          { label: "Margin Gains", sub: "10+ Hrs/Wk Saved", msg: "Automation cuts overhead and compounds recurring SMB profit margins.", actLabel: "Get Started ↗", href: "mailto:info@advalorem.io" }
        ]
      },
      lodge: {
        name: "Great Lodge", c1: "#34d399", c2: "#f0c475", moneyFlow: true,
        nodes: [
          { label: "Founder Arrives", sub: "Real Problem", msg: "Founders and operators arrive with a concrete business goal to solve.", actLabel: "Inquire ↗", href: "mailto:info@advalorem.io" },
          { label: "Live AI Lab", sub: "With AI Guy", msg: "Hands-on build labs side-by-side with Your AI Guy.", actLabel: "Your AI Guy ↗", href: "https://ai.advalorem.io" },
          { label: "Shipped System", sub: "Built On-Site", msg: "Every participant ships a live, working AI workflow before leaving.", actLabel: "Join Discord ↗", href: "https://discord.gg/8AYXu7YTsz" },
          { label: "Peer Network", sub: "Operators & LPs", msg: "High-trust collaborations spark deals, partnerships, and co-investments.", actLabel: "Syndicate GP ↗", href: "https://gp.advalorem.io" },
          { label: "Monday ROI", sub: "Immediate Value", msg: "Your shipped AI system goes straight into production on Monday morning.", actLabel: "Reserve Spot ↗", href: "mailto:info@advalorem.io" }
        ]
      },
      hub: {
        name: "AdValorem Hub", c1: "#4deac8", c2: "#8b7cff", moneyFlow: false,
        nodes: [
          { label: "Syndicate GP", sub: "Frontier Venture", msg: "Private investment club backing AI, deep tech, quantum & special situations.", actLabel: "Visit GP ↗", href: "https://gp.advalorem.io" },
          { label: "AI Guy + Lodge", sub: "SMB & Retreats", msg: "Hands-on AI consulting and builder retreats across NY, NJ, and CT.", actLabel: "Visit AI Guy ↗", href: "https://ai.advalorem.io" },
          { label: "AgentNet", sub: "Outcome Network", msg: "Outcome execution network connecting buyers, providers, and AI agents.", actLabel: "Visit AgentNet ↗", href: "https://agentnet.advalorem.io" },
          { label: "Starknet Stack", sub: "Ops & Civic UBI", msg: "Live Mainnet validator, MCP server, and RWA-backed Civic UBI vaults.", actLabel: "Visit Starknet ↗", href: "https://starknet.advalorem.io/ops/" },
          { label: "One Ecosystem", sub: "Four Paths", msg: "Four operator-led paths connected in one transparent AdValorem Hub.", actLabel: "Contact Us ↗", href: "mailto:info@advalorem.io" }
        ]
      }
    };

    function detectSiteKey() {
      const h = (location.hostname || "").toLowerCase();
      const p = (location.pathname || "").toLowerCase();
      if (h.includes("agentnet") || h.includes("agentic")) return "agentnet";
      if (h.includes("lovehumanity")) return "loh";
      if (h.includes("gp.")) return "gp";
      if (h.includes("market.")) return "market";
      if (h.includes("greatlodge")) return "lodge";
      if (h.includes("ai.")) return "ai";
      if (h.includes("starknet")) {
        if (p.includes("/civic") || p.includes("/nyc") || p.includes("/nj")) return "civic";
        if (p.includes("/agents")) return "agents";
        return "ops";
      }
      return "hub";
    }

    let etherOverlay = null, etherRaf = 0;
    function stopEtherDemo() {
      if (typeof wrap !== "undefined" && wrap) wrap.style.opacity = "1";
      if (etherRaf) { cancelAnimationFrame(etherRaf); etherRaf = 0; }
      if (etherOverlay && etherOverlay.parentNode) etherOverlay.parentNode.removeChild(etherOverlay);
      etherOverlay = null;
    }

    function triggerNodeAction(nd) {
      if (!nd) return;
      if (nd.sel) {
        const el = document.querySelector(nd.sel);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.style.outline = "2px solid #4deac8";
          el.style.borderRadius = "12px";
          setTimeout(() => { el.style.outline = ""; }, 2800);
          return;
        }
      }
      if (nd.href) {
        if (nd.href.startsWith("mailto:")) {
          const to = nd.href.replace("mailto:", "");
          const subj = encodeURIComponent((nd.actLabel || "Inquiry") + " — " + (document.title || location.hostname));
          window.open("https://mail.google.com/mail/?view=cm&fs=1&to=" + to + "&su=" + subj, "_blank", "noopener");
        } else {
          window.open(nd.href, "_blank", "noopener");
        }
      }
    }

    function runEtherDemo(beatIdx) {
      if (orbMode !== 2) return;
      stopEtherDemo();
      if (typeof wrap !== "undefined" && wrap) wrap.style.opacity = "0";
      const site = MODE2_SITES[detectSiteKey()] || MODE2_SITES.hub;
      const count = Math.min(site.nodes.length, beatIdx + 2);
      const ov = document.createElement("div");
      ov.style.cssText = "position:fixed;left:0;right:0;top:50%;transform:translateY(-50%);height:82vh;min-height:560px;max-height:820px;z-index:2147483640;pointer-events:none;";

      // Live dynamic message banner ABOVE the 3D diagram
      const topBar = document.createElement("div");
      topBar.style.cssText = "pointer-events:auto;position:absolute;left:50%;transform:translateX(-50%);top:14px;width:min(1120px,calc(100vw - 28px));padding:18px 26px;border-radius:14px;background:rgba(3,10,18,.96);backdrop-filter:blur(14px);border:1.5px solid " + site.c1 + ";color:#ffffff;font-family:Inter,system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.78), 0 0 24px " + site.c1 + "33;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap";
      topBar.innerHTML =
        '<div style="flex:1;min-width:200px">' +
          '<div id="av-3d-kicker" style="font-size:18px;font-family:monospace;font-weight:800;color:' + site.c1 + ';letter-spacing:.08em;text-transform:uppercase"></div>' +
          '<div id="av-3d-msg" style="font-size:24px;color:#fff;margin-top:6px;line-height:1.35;font-weight:700"></div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11.5px">' +
          '<button type="button" id="av-3d-act" style="padding:11px 20px;border-radius:12px;border:0;background:linear-gradient(135deg,#2dd4bf,#8b7cff);color:#03111c;font-weight:800;cursor:pointer;font-size:18px"></button>' +
          '<a href="https://mail.google.com/mail/?view=cm&fs=1&to=info@advalorem.io" target="_blank" rel="noopener" style="color:#b7aeff;text-decoration:none;font-weight:700">info@advalorem.io</a>' +
          '<button type="button" id="av-3d-x" style="background:none;border:0;color:#99bcc4;cursor:pointer;font-size:15px;line-height:1">×</button>' +
        '</div>';
      ov.appendChild(topBar);

      const cv = document.createElement("canvas");
      cv.style.cssText = "width:100%;height:100%;display:block;pointer-events:auto;cursor:pointer;";
      ov.appendChild(cv);
      document.body.appendChild(ov);
      etherOverlay = ov;

      let paused = false, pauseOffset = 0, pauseStart = 0, curIdx = 0, lastIdx = -1, orbScreen = { x: 0, y: 0 };
      topBar.querySelector("#av-3d-x").onclick = stopEtherDemo;
      topBar.querySelector("#av-3d-act").onclick = () => triggerNodeAction(site.nodes[curIdx]);

      // Clicking the jumping Orb pauses & points to the required on-page action (click again to resume!)
      cv.addEventListener("click", (e) => {
        const r = cv.getBoundingClientRect();
        const mx = e.clientX - r.left, my = e.clientY - r.top;
        if (Math.hypot(mx - orbScreen.x, my - orbScreen.y) < 42) {
          if (!paused) {
            paused = true; pauseStart = performance.now();
            triggerNodeAction(site.nodes[curIdx]);
            const kEl = topBar.querySelector("#av-3d-kicker");
            if (kEl) kEl.textContent += " · PAUSED (Click Orb to Resume)";
          } else {
            paused = false; pauseOffset += performance.now() - pauseStart;
          }
        }
      });

      const c = cv.getContext("2d");
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = ov.clientWidth, H = ov.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);

      const span = Math.min(W * 0.88, 1280);
      const pts3D = [];
      for (let i = 0; i < count; i++) {
        const f = count === 1 ? 0.5 : i / (count - 1);
        pts3D.push({ x: (f - 0.5) * span, y: Math.cos(f * Math.PI * 2) * 30 + 26, z: Math.sin(f * Math.PI) * -120 + (i % 2 === 0 ? 30 : -30) });
      }
      const dock3D = { x: span * 0.54, y: 110, z: -40 };
      const sw = Array.from({ length: 48 }, (_, i) => ({ ang: (i / 48) * Math.PI * 2, dist: 34 + (i % 6) * 20, spd: 1.0 + (i % 5) * 0.38 }));
      let actx = null;
      function playChime(freq, dur, vol) {
        try {
          if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
          if (actx.state === "suspended") return;
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = "sine"; o.frequency.setValueAtTime(freq, actx.currentTime);
          o.frequency.exponentialRampToValueAtTime(freq * 1.18, actx.currentTime + dur);
          g.gain.setValueAtTime(vol || 0.045, actx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
          o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
        } catch (_) {}
      }
      playChime(280, 0.35, 0.05);
      const t0 = performance.now();

      function proj(p, yaw) {
        const cy = Math.cos(yaw), sy = Math.sin(yaw);
        const rx = p.x * cy - p.z * sy, rz = p.x * sy + p.z * cy, fov = 560, depth = fov / (fov + rz + 180);
        return { x: W / 2 + rx * depth, y: H * 0.54 + p.y * depth, s: depth, z: rz };
      }

      function drawOrb(ox, oy, sc, ts) {
        c.save(); c.translate(ox, oy); c.scale(sc, sc);
        const halo = c.createRadialGradient(0, 0, 4, 0, 0, 42);
        halo.addColorStop(0, "#ffffff"); halo.addColorStop(0.28, site.c1 + "ee"); halo.addColorStop(0.6, site.c2 + "77"); halo.addColorStop(1, "rgba(0,0,0,0)");
        c.beginPath(); c.arc(0, 0, 42, 0, Math.PI * 2); c.fillStyle = halo; c.fill();
        c.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.15) {
          const rr = 13 + Math.sin(a * 3 + ts * 3.2) * 1.6 + Math.cos(a * 5 - ts * 2.4) * 0.9;
          const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
          if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
        const body = c.createRadialGradient(-4, -4, 1, 0, 0, 16);
        body.addColorStop(0, "#fff"); body.addColorStop(0.4, site.c1); body.addColorStop(0.85, site.c2); body.addColorStop(1, "#081828");
        c.fillStyle = body; c.fill();
        c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.2;
        c.beginPath(); c.ellipse(0, 0, 9.5, 4.2, ts * 1.6, 0, Math.PI * 2); c.stroke();
        c.restore();
      }

      function frame(now) {
        if (orbMode !== 2 || !etherOverlay) { stopEtherDemo(); return; }
        const effNow = paused ? pauseStart : now;
        const el = (effNow - t0 - pauseOffset) / 1000;
        if (!paused && el > 15.0) { stopEtherDemo(); return; }
        c.clearRect(0, 0, W, H);
        const ts = now / 1000, yaw = Math.sin(ts * 0.45) * 0.22;

        let orb3D = dock3D, activePos = -1, alpha = 1;
        if (el < 2.2) {
          const p = el / 2.2; alpha = p * 0.85; curIdx = 0;
          orb3D = { x: dock3D.x + (pts3D[0].x - dock3D.x) * p, y: dock3D.y + (pts3D[0].y - dock3D.y) * p, z: dock3D.z + (pts3D[0].z - dock3D.z) * p };
        } else if (el < 12.8) {
          const p = (el - 2.2) / 10.6, segs = Math.max(1, count - 1), pos = p * segs, seg = Math.min(segs - 1, Math.floor(pos)), lp = pos - seg;
          activePos = pos; curIdx = Math.min(count - 1, Math.round(pos));
          const p0 = pts3D[seg], p1 = pts3D[seg + 1];
          orb3D = { x: p0.x + (p1.x - p0.x) * lp, y: p0.y + (p1.y - p0.y) * lp - Math.sin(lp * Math.PI) * 26, z: p0.z + (p1.z - p0.z) * lp };
        } else {
          const p = Math.min(1, (el - 12.8) / 2.2); alpha = Math.max(0, 1 - p); curIdx = count - 1;
          const last = pts3D[count - 1];
          orb3D = { x: last.x + (dock3D.x - last.x) * p, y: last.y + (dock3D.y - last.y) * p, z: last.z + (dock3D.z - last.z) * p };
        }

        if (curIdx !== lastIdx) {
          lastIdx = curIdx;
          const nd = site.nodes[curIdx];
          topBar.querySelector("#av-3d-kicker").textContent = site.name + " · Step " + (curIdx + 1) + "/" + count + ": " + nd.label + " (Click Orb to Pause & Act)";
          topBar.querySelector("#av-3d-msg").textContent = nd.msg;
          topBar.querySelector("#av-3d-act").textContent = nd.actLabel || "Learn More →";
          playChime([392, 440, 523.25, 587.33, 659.25][curIdx % 5], 0.22, 0.045);
        }

        const pts2D = pts3D.map((p) => proj(p, yaw));
        const orb2D = proj(orb3D, yaw);
        orbScreen = { x: orb2D.x, y: orb2D.y };

        if (alpha > 0.02 && count > 1) {
          c.save(); c.globalAlpha = alpha;
          for (let i = 0; i < count - 1; i++) {
            const a = pts2D[i], b = pts2D[i + 1], cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - 26, passed = activePos > i + 0.15;
            c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(cx, cy, b.x, b.y);
            c.strokeStyle = passed ? site.c1 : site.c1 + "38"; c.lineWidth = passed ? 6.5 : 3.0; c.stroke();
            if (passed && site.moneyFlow) {
              for (let k = 0; k < 3; k++) {
                const mp = (ts * 0.65 + k * 0.33) % 1, inv = 1 - mp;
                const mx = inv * inv * a.x + 2 * inv * mp * cx + mp * mp * b.x;
                const my = inv * inv * a.y + 2 * inv * mp * cy + mp * mp * b.y;
                c.beginPath(); c.arc(mx, my, 4.2, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill();
              }
            }
          }
          pts2D.map((pt, idx) => ({ pt, idx })).sort((u, v) => v.pt.z - u.pt.z).forEach(({ pt, idx }) => {
            const dist = Math.hypot(orb2D.x - pt.x, orb2D.y - pt.y), pop = dist < 50 ? 1 + (1 - dist / 50) * 0.24 : 1, visited = activePos >= idx - 0.1, nd = site.nodes[idx];
            if (dist < 50) { c.beginPath(); c.arc(pt.x, pt.y, (18 + (1 - dist / 50) * 20) * pt.s, 0, Math.PI * 2); c.strokeStyle = site.c1 + "aa"; c.lineWidth = 2; c.stroke(); }
            c.save(); c.translate(pt.x, pt.y); c.scale(pt.s * pop, pt.s * pop);
            c.font = "800 26px Inter, sans-serif"; const w1 = c.measureText(nd.label).width;
            c.font = "700 20px monospace"; const w2 = c.measureText(nd.sub).width;
            const tw = Math.max(w1, w2) + 52;
            c.fillStyle = visited ? "rgba(6,22,36,.95)" : "rgba(10,20,32,.72)";
            c.strokeStyle = visited ? site.c1 : "rgba(150,180,200,.4)"; c.lineWidth = visited ? 2 : 1.1;
            c.beginPath(); c.roundRect(-tw / 2, -42, tw, 84, 22); c.fill(); c.stroke();
            c.fillStyle = visited ? "#fff" : "#b8d0dc"; c.font = "800 26px Inter, sans-serif"; c.textAlign = "center"; c.fillText(nd.label, 0, -10);
            c.fillStyle = visited ? site.c1 : "#8aa8b8"; c.font = "700 20px monospace"; c.fillText(nd.sub, 0, 22);
            c.restore();
          });
          c.restore();
        }

        if (el < 2.2 || el >= 12.8) {
          const p = el < 2.2 ? el / 2.2 : (el - 12.8) / 2.2, dir = el < 2.2 ? 1 : -1;
          c.beginPath(); c.arc(orb2D.x, orb2D.y, 16 + Math.sin(p * Math.PI) * 68, 0, Math.PI * 2);
          c.strokeStyle = site.c1 + "bb"; c.lineWidth = 2.5; c.stroke();
          sw.forEach((sp) => {
            const spr = Math.sin(p * Math.PI) * sp.dist * 1.9 * orb2D.s;
            c.beginPath(); c.arc(orb2D.x + Math.cos(sp.ang + dir * el * 4.5 * sp.spd) * spr, orb2D.y + Math.sin(sp.ang + dir * el * 4.5 * sp.spd) * spr, 2.3, 0, Math.PI * 2);
            c.fillStyle = sp.spd > 1.3 ? site.c2 : site.c1; c.fill();
          });
        }
        drawOrb(orb2D.x, orb2D.y, orb2D.s * 2.4, ts);
        etherRaf = requestAnimationFrame(frame);
      }
      etherRaf = requestAnimationFrame(frame);
    }

    function scheduleMode2Tips() {
      clearMode2Timers();
      [30, 60, 90, 180, 360].forEach((sec, idx) => {
        mode2Timers.push(setTimeout(() => runEtherDemo(idx), sec * 1000));
      });
    }
    if (!document.getElementById("av-antimatter-style")) {
      const amSt = document.createElement("style");
      amSt.id = "av-antimatter-style";
      amSt.textContent = "@keyframes avAntimatterPulse{0%,100%{opacity:.18}50%{opacity:.34}}";
      document.head.appendChild(amSt);
    }
    function setOrbMode(m) {
      orbMode = m % 4;
      clearMode2Timers();
      try { localStorage.setItem("advalorem_orb_mode", String(orbMode)); } catch (_) {}
      canvas.style.opacity = "";
      canvas.style.animation = "";
      if (orbMode === 0) {
        canvas.style.filter = "";
        canvas.title = "Active — Click to talk · Double-click for Gray (muted)";
      } else if (orbMode === 1) {
        ++speakToken;
        if (audio) { audio.pause(); audio = null; }
        if (typeof setState === "function") setState("idle");
        canvas.style.filter = "grayscale(100%) brightness(0.92) contrast(0.95)";
        canvas.title = "Muted (gray) — Points & shows text silently · Double-click to dock";
      } else if (orbMode === 2) {
        ++speakToken;
        if (audio) { audio.pause(); audio = null; }
        if (typeof clearHighlight === "function") clearHighlight(); sparks = []; swarm = []; if (typeof fxCtx !== "undefined" && fxCtx) fxCtx.clearRect(0, 0, fx.width, fx.height);
        if (typeof pill !== "undefined" && pill) pill.classList.remove("show");
        if (typeof setState === "function") setState("idle");
        canvas.style.filter = "grayscale(100%) brightness(0.50) contrast(1.1)";
        canvas.title = "Docked (dark gray) — Periodic tips · Double-click for Antimatter (stealth)";
        tx = Math.max(12, innerWidth - 124);
        ty = Math.max(12, innerHeight - 134);
        scheduleMode2Tips();
      } else {
        ++speakToken;
        if (audio) { audio.pause(); audio = null; }
        if (typeof clearHighlight === "function") clearHighlight(); sparks = []; swarm = []; if (typeof fxCtx !== "undefined" && fxCtx) fxCtx.clearRect(0, 0, fx.width, fx.height);
        if (typeof pill !== "undefined" && pill) pill.classList.remove("show");
        if (typeof setState === "function") setState("idle");
        canvas.style.filter = "grayscale(85%) hue-rotate(245deg) brightness(0.32) contrast(1.45) drop-shadow(0 0 10px rgba(139,124,255,0.28))";
        canvas.style.animation = "avAntimatterPulse 5s ease-in-out infinite";
        canvas.title = "Antimatter (stealth) — Zero animations · Double-click to re-enable";
        tx = Math.max(12, innerWidth - 124);
        ty = Math.max(12, innerHeight - 134);
      }
    }
    setOrbMode(orbMode);

    async function speakText(text) {
      if (orbMode > 0) return false;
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
      let seen = false;
      try { seen = !!localStorage.getItem(VKEY); } catch {}
      if (!seen) {
        try { localStorage.setItem(VKEY, "1"); } catch {}
        inWelcome = true; tx = innerWidth * 0.65; ty = innerHeight * 0.42; x = tx; y = ty;
        canvas.classList.add("welcome"); burstConfetti(tx + 55, ty + 55); showPill(intro);
        const played = await speakText(intro);
        if (!played) document.addEventListener("click", () => speakText(intro), { once: true });
        setTimeout(() => { inWelcome = false; canvas.classList.remove("welcome"); tx = innerWidth - 130; ty = innerHeight - 140; }, 6500);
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
          const txt = ((await sttRes.json()).text || "").trim();
          if (!txt) { showPill("Didn't catch that — tap me to speak."); setState("idle"); return; }
          showPill(`Heard: "${txt}"`);
          const chatRes = await fetchRetry(`${API}/api/chat`, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: txt, page_url: location.href, page_text: (document.body.innerText || "").slice(0, 2200), history })
          });
          const cd = await chatRes.json();
          const reply = cd.reply || cd.error || "Sorry, something went wrong.";
          if (cd.glyph) { glyph = cd.glyph; glyphDepth = Math.min(0.85, glyphDepth + 0.15); }
          moodIdx = pickMoodForText(reply);
          if (cd.action_hint) swarmActionByHint(cd.action_hint);
          history = [...history, { role: "user", content: txt }, { role: "assistant", content: reply }].slice(-10);
          try { sessionStorage.setItem(HKEY, JSON.stringify(history)); } catch {}
          showPill(reply);
          await speakText(reply);
        } catch (err) { showPill(`Error: ${err.message || "tap me to try again"}`); setState("idle"); }
      };
      rec.start(); setState("listening"); showPill("Listening… tap me when done.");
      timer = setTimeout(stopRec, 12000);
    }

    function toggleTalk(e) {
      e.stopPropagation();
      if (state === "listening") stopRec();
      else { if (audio) { audio.pause(); audio = null; } listen(); }
    }
    let clickTimer = null;
    canvas.addEventListener("click", (e) => {
      if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; return; }
      clickTimer = setTimeout(() => {
        clickTimer = null;
        if (orbMode === 0) toggleTalk(e);
      }, 250);
    });
    canvas.addEventListener("dblclick", (e) => {
      e.preventDefault();
      if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; }
      setOrbMode((orbMode + 1) % 4);
    });
    canvas.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleTalk(e); }
    });
  }

  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot, { once: true });
})();
