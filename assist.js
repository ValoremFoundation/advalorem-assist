(() => {
  if (window.__AV_ORB_V2__) return;
  window.__AV_ORB_V2__ = true;
  const API = "https://assist.advalorem.io", HKEY = "av_hist_v2", VKEY = "av_welcomed_" + location.hostname;
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(HKEY) || "[]"); } catch {}

  const st = document.createElement("style");
  st.textContent = `
    #av-wrap{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
    #av-orb{width:68px;height:68px;border-radius:50%;cursor:pointer;pointer-events:auto;border:none;padding:0;display:flex;align-items:center;justify-content:center;
      background:radial-gradient(circle at 32% 30%,#a5f3fc 0%,#3b82f6 42%,#1e1b4b 100%);
      box-shadow:0 0 26px rgba(59,130,246,.6),inset 0 0 18px rgba(255,255,255,.38);transition:transform .45s ease,box-shadow .35s ease,opacity .4s ease}
    #av-orb.welcome{transform:scale(1.45);box-shadow:0 0 55px rgba(125,211,252,.95),0 0 95px rgba(139,92,246,.65),inset 0 0 26px rgba(255,255,255,.65)}
    #av-orb.sleeping{opacity:.7;transform:scale(.92)}
    #av-orb.listening{box-shadow:0 0 38px rgba(56,189,248,.95),0 0 70px rgba(168,85,247,.6);animation:avP 1.1s infinite ease-in-out}
    #av-orb.thinking{box-shadow:0 0 34px rgba(168,85,247,.9);animation:avS 1.6s infinite linear}
    #av-orb.speaking{box-shadow:0 0 38px rgba(52,211,153,.95);animation:avP .85s infinite ease-in-out}
    @keyframes avP{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
    @keyframes avS{from{filter:hue-rotate(0deg)}to{filter:hue-rotate(360deg)}}
    #av-glyph{width:34px;height:34px;opacity:.85;pointer-events:none}
    #av-pill{position:fixed;z-index:2147483647;max-width:min(330px,calc(100vw - 28px));background:rgba(10,16,32,.92);color:#f8fafc;
      border:1px solid rgba(148,163,184,.3);border-radius:16px;padding:11px 14px;font-size:13.5px;line-height:1.45;
      box-shadow:0 12px 32px rgba(0,0,0,.42);backdrop-filter:blur(12px);display:none;pointer-events:auto}
    #av-pill.show{display:block}
    #av-pill-x{float:right;margin-left:8px;background:none;border:none;color:#94a3b8;cursor:pointer;font-size:16px;line-height:1;padding:0 2px}
  `;
  document.head.appendChild(st);

  const G = {
    compass: '<circle cx="12" cy="12" r="9" stroke="white" stroke-width="1.5" fill="none"/><polygon points="12,5 14.5,12 12,19 9.5,12" fill="white" opacity=".88"/>',
    equity: '<path d="M4 17l5-5 4 4 7-9" stroke="white" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="20" cy="7" r="2" fill="white"/>',
    vault: '<rect x="4" y="5" width="16" height="14" rx="3" stroke="white" stroke-width="1.6" fill="none"/><circle cx="12" cy="12" r="3" stroke="white" stroke-width="1.5" fill="none"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" stroke="white" stroke-width="1.6" fill="none"/>',
    hex: '<polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" stroke="white" stroke-width="1.6" fill="none"/>'
  };

  const wrap = document.createElement("div"); wrap.id = "av-wrap";
  const orb = document.createElement("button"); orb.id = "av-orb"; orb.title = "Click to speak";
  orb.innerHTML = `<svg id="av-glyph" viewBox="0 0 24 24">${G.compass}</svg>`;
  wrap.appendChild(orb); document.body.appendChild(wrap);

  const pill = document.createElement("div"); pill.id = "av-pill";
  pill.innerHTML = `<button id="av-pill-x">×</button><span id="av-pill-t"></span>`;
  document.body.appendChild(pill);
  const pillT = pill.querySelector("#av-pill-t");
  pill.querySelector("#av-pill-x").onclick = () => pill.classList.remove("show");

  const setGlyph = (n) => { const g = orb.querySelector("#av-glyph"); if (g && G[n]) g.innerHTML = G[n]; };
  const host = location.hostname.toLowerCase();
  let intro = "You can talk to me like a normal person — just tell me what you're looking for across Ad Valorem's four paths, and I'll guide the way.";
  if (host.includes("gp.")) { setGlyph("equity"); intro = "You can talk to me like a normal person — ask me anything about the AdValorem Syndicate and how it works, and I'll guide the way."; }
  else if (host.includes("market")) setGlyph("vault");
  else if (host.includes("lovehumanity")) setGlyph("heart");
  else if (host.includes("starknet")) setGlyph("hex");

  let tx = innerWidth - 96, ty = innerHeight - 96, x = tx, y = ty, lastMove = Date.now(), state = "idle", inWelcome = false;
  document.addEventListener("mousemove", (e) => {
    lastMove = Date.now();
    if (inWelcome) return;
    orb.classList.remove("sleeping");
    tx = Math.min(innerWidth - 88, Math.max(16, e.clientX + 44));
    ty = Math.min(innerHeight - 88, Math.max(16, e.clientY + 44));
  });

  function posPill() {
    if (!pill.classList.contains("show")) return;
    const pw = pill.offsetWidth || 280, ph = pill.offsetHeight || 64;
    let px = x - pw - 14; if (px < 12) px = x + 84;
    px = Math.max(12, Math.min(innerWidth - pw - 12, px));
    let py = Math.max(12, Math.min(innerHeight - ph - 12, y + 6));
    pill.style.left = px + "px"; pill.style.top = py + "px";
  }
  (function tick() {
    x += (tx - x) * 0.06; y += (ty - y) * 0.06;
    wrap.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (state === "idle" && !inWelcome && Date.now() - lastMove > 12000) orb.classList.add("sleeping");
    posPill(); requestAnimationFrame(tick);
  })();

  const showPill = (m) => { pillT.textContent = m; pill.classList.add("show"); posPill(); };
  const setState = (s) => { state = s; orb.classList.remove("listening", "thinking", "speaking", "sleeping", "welcome"); if (s !== "idle") orb.classList.add(s); };

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => s.getTracks().forEach((t) => t.stop())).catch(() => {});
  }

  if (!localStorage.getItem(VKEY)) {
    localStorage.setItem(VKEY, "1");
    inWelcome = true;
    tx = innerWidth - 150; ty = innerHeight - 150;
    orb.classList.add("welcome");
    showPill(intro + " Click me anytime to talk.");
    setTimeout(() => {
      inWelcome = false;
      orb.classList.remove("welcome");
      tx = innerWidth - 96; ty = innerHeight - 96;
    }, 6500);
  }

  let rec = null, chunks = [], stream = null, audio = null, timer = null;
  const stopRec = () => { clearTimeout(timer); if (rec && rec.state === "recording") rec.stop(); };

  async function listen() {
    inWelcome = false; orb.classList.remove("welcome");
    if (audio) { audio.pause(); audio = null; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { showPill("Allow microphone access in your browser, then click the orb."); setState("idle"); return; }
    chunks = [];
    const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
    rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      setState("thinking"); showPill("Thinking…");
      try {
        const fd = new FormData(); fd.append("audio", new Blob(chunks, { type: mime || "audio/webm" }), "s.webm");
        const t = ((await (await fetch(`${API}/api/stt`, { method: "POST", body: fd })).json()).text || "").trim();
        if (!t) { showPill("Didn't catch that — click the orb to speak."); setState("idle"); return; }
        showPill(`"${t}"`);
        const cd = await (await fetch(`${API}/api/chat`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: t, page_url: location.href, page_text: (document.body.innerText || "").slice(0, 3500), history })
        })).json();
        const reply = cd.reply || cd.error || "Sorry, something went wrong.";
        if (cd.glyph) setGlyph(cd.glyph);
        history = [...history, { role: "user", content: t }, { role: "assistant", content: reply }].slice(-10);
        try { sessionStorage.setItem(HKEY, JSON.stringify(history)); } catch {}
        showPill(reply);
        const ab = await (await fetch(`${API}/api/tts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: reply }) })).blob();
        if (ab.size > 0) {
          const u = URL.createObjectURL(ab); audio = new Audio(u); setState("speaking");
          audio.onended = () => { setState("idle"); URL.revokeObjectURL(u); };
          audio.onerror = () => setState("idle");
          audio.play().catch(() => setState("idle"));
        } else setState("idle");
      } catch { showPill("Connection hiccup — click the orb to try again."); setState("idle"); }
    };
    rec.start(); setState("listening"); showPill("Listening… click the orb when done.");
    timer = setTimeout(stopRec, 12000);
  }

  orb.addEventListener("click", (e) => {
    e.stopPropagation();
    if (state === "listening") stopRec();
    else { if (audio) { audio.pause(); audio = null; } listen(); }
  });
})();
