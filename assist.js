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
      if (orbMode === 2) {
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
      if (orbMode === 2) { tx = Math.max(12, innerWidth - 124); ty = Math.max(12, innerHeight - 134); } const followEase = orbMode === 1 ? 0.025 : orbMode === 2 ? 0.06 : 0.1; x += (tx - x) * followEase; y += (ty - y) * followEase;
      wrap.style.transform = `translate3d(${x | 0}px,${y | 0}px,0)`;
      if (state === "idle" && !inWelcome && Date.now() - lastMove > 14000) canvas.classList.add("sleeping");
      posPill(); if (orbMode !== 2) updateBeam();

      if (orbMode === 2) { if (sparks.length || swarm.length) { sparks = []; swarm = []; fxCtx.clearRect(0, 0, fx.width, fx.height); } } else if (sparks.length || swarm.length) {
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
    if (![0, 1, 2].includes(orbMode)) orbMode = 0;
    let mode2Timers = [];
    function clearMode2Timers() {
      mode2Timers.forEach((id) => clearTimeout(id));
      mode2Timers = [];
    }
    const MODE2_TIPS = [
      "Tip: Delegate 10+ STRK (or use 1-click Avnu Zap) on /ops/ at a flat 2% fee — keep 98% of staking yield.",
      "Tip: Hover any card in Mode 1 (single double-click) for silent visual guides, or double-click again for full voice.",
      "Tip: Visit /civic/ to lock STRK or RWAs and mint portable ERC-721 avCIVIC Stakeholder NFTs.",
      "Tip: Connect Claude or ChatGPT to our open-source Starknet MCP server via /agents/.",
      "Need help or want to partner? Reach us anytime below — I'll stay quietly docked here until you double-click."
    ];
    const MODE2_LINKS = '<div style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(77,234,200,.22);display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px"><a href="https://discord.gg/8AYXu7YTsz" target="_blank" rel="noopener" style="color:#4deac8;text-decoration:none;font-weight:700">Discord ↗</a><span style="opacity:.4">·</span><a href="mailto:info@advalorem.io" style="color:#b7aeff;text-decoration:none;font-weight:700">info@advalorem.io</a></div>';
    function scheduleMode2Tips() {
      clearMode2Timers();
      const delays = [30, 60, 90, 180, 360];
      delays.forEach((sec, idx) => {
        const id = setTimeout(() => {
          if (orbMode !== 2) return;
          if (typeof pillT !== "undefined" && pillT && typeof pill !== "undefined" && pill) {
            pillT.innerHTML = '<span>' + MODE2_TIPS[idx] + '</span>' + MODE2_LINKS;
            pill.classList.add("show");
            if (typeof posPill === "function") posPill();
          }
        }, sec * 1000);
        mode2Timers.push(id);
      });
    }
    function setOrbMode(m) {
      orbMode = m % 3;
      clearMode2Timers();
      try { localStorage.setItem("advalorem_orb_mode", String(orbMode)); } catch (_) {}
      if (orbMode === 0) {
        canvas.style.filter = "";
        canvas.title = "Active — Click to talk · Double-click for Gray (muted)";
      } else if (orbMode === 1) {
        ++speakToken;
        if (audio) { audio.pause(); audio = null; }
        if (typeof setState === "function") setState("idle");
        canvas.style.filter = "grayscale(100%) brightness(0.92) contrast(0.95)";
        canvas.title = "Muted (gray) — Points & shows text silently · Double-click to dock";
      } else {
        ++speakToken;
        if (audio) { audio.pause(); audio = null; }
        if (typeof clearHighlight === "function") clearHighlight(); sparks = []; swarm = []; if (typeof fxCtx !== "undefined" && fxCtx) fxCtx.clearRect(0, 0, fx.width, fx.height);
        if (typeof pill !== "undefined" && pill) pill.classList.remove("show");
        if (typeof setState === "function") setState("idle");
        canvas.style.filter = "grayscale(100%) brightness(0.50) contrast(1.1)";
        canvas.title = "Docked (dark gray) — Double-click to re-enable";
        tx = Math.max(12, innerWidth - 124);
        ty = Math.max(12, innerHeight - 134);
        scheduleMode2Tips();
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
      setOrbMode((orbMode + 1) % 3);
    });
    canvas.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleTalk(e); }
    });
  }

  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot, { once: true });
})();
