import os, json, re, tempfile, subprocess
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Request
from fastapi.responses import HTMLResponse, JSONResponse, Response
from fastapi.middleware.cors import CORSMiddleware
import httpx, edge_tts
from faster_whisper import WhisperModel

load_dotenv(Path(__file__).parent / ".env")
CEREBRAS_KEY = os.getenv("CEREBRAS_API_KEY", "").strip()
KB_PATH = Path(__file__).parent / "knowledge.json"

def load_kb():
    if not KB_PATH.exists():
        return []
    raw = json.loads(KB_PATH.read_text())
    if isinstance(raw, dict):
        out = []
        for k, v in raw.items():
            if isinstance(v, dict):
                out.append({"url": v.get("url") or k, "text": v.get("text") or v.get("content") or json.dumps(v)})
            else:
                out.append({"url": str(k), "text": str(v)})
        return out
    if isinstance(raw, list):
        return [i if isinstance(i, dict) else {"url": "", "text": str(i)} for i in raw]
    return []

KB = load_kb()
whisper_model = WhisperModel("tiny.en", device="cpu", compute_type="int8")

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.exception_handler(Exception)
async def global_exc(request: Request, exc: Exception):
    return JSONResponse(status_code=500, content={"error": str(exc)})

def site_goal(url: str) -> str:
    u = (url or "").lower()
    if "/sponsor" in u:
        return "Site goal: Guide visitors to pay for podcast creation and book sponsorship packages on AdValorem."
    if "gp.advalorem" in u:
        return "Site goal: Convert accredited investors to join the AdValorem Syndicate by completing the application form and booking a TidyCal call."
    if "ai.advalorem" in u:
        return "Site goal: Guide visitors to book AI service packages or schedule a call at https://tidycal.com/advalorem/ai-guy so AI Guy can build and run AI solutions for them."
    if "greatlodge" in u:
        return "Site goal: Invite visitors to join the Great Lodge community by booking stays, memberships, courses, or events."
    if "agentnet" in u:
        return "Site goal: Explain clearly how AgentNet works and convert visitors to become a provider or supplier, connect their AI agents, request outcomes, and earn with their data using MCP or x402."
    if "lovehumanity" in u:
        return "Site goal: Inspire visitors to donate (tax-deductible 501(c)(3), EIN 99-3363114) to Love of Humanity's wealth preservation, community stewardship, and NJ public-policy research — or start a 50/50 co-branded partnership."
    if "starknet" in u:
        return (
            "Site goal: Give a crisp, step-by-step Starknet staking tutorial with clear calls to action: "
            "1) Get Ready X or Braavos wallet, 2) Move STRK or BTC (WBTC, tBTC, LBTC, SolvBTC) or use the 1-Click Avnu Swap & Stake Zap from ETH/USDC, "
            "3) Connect your wallet, 4) Delegate to AdValorem's live Starknet Mainnet validator (2% fee, keep 98% of rewards, self-custody), "
            "5) Track and claim rewards anytime. Also explain civic liquidity pools and NFTs when asked. Never mention AgentNet on Starknet."
        )
    return "Site goal: Help visitors explore the AdValorem ecosystem and encourage them to email info@advalorem.io to connect or get started."

def pick_action_hint(url: str, msg: str, reply: str) -> str:
    s = (msg + " " + reply).lower()
    if any(k in s for k in ("donate", "give", "gift", "support", "charity", "501")):
        return "give|donate|support"
    if any(k in s for k in ("tidycal", "book", "call", "schedule", "package", "stay", "course", "membership")):
        return "book|call|tidycal|package|stay|membership|course"
    if any(k in s for k in ("apply", "form", "join", "syndicate", "invest")):
        return "apply|join|syndicate|form|invest"
    if any(k in s for k in ("email", "contact", "reach out", "message")):
        return "email|contact|mailto|info@advalorem"
    if any(k in s for k in ("sponsor", "podcast")):
        return "sponsor|podcast|book|pay"
    if any(k in s for k in ("delegate", "strk", "stake", "mint", "nft", "liquidity", "pool", "wallet", "ready x", "avnu", "zap", "swap", "provider", "supplier", "x402", "mcp", "connect")):
        return "delegate|stake|connect|wallet|ready x|avnu|zap|swap|mint|pool|provider|supplier|x402"
    return ""

def pick_ctx(url: str, page_text: str, msg: str) -> str:
    parts = [site_goal(url)]
    if page_text:
        parts.append(f"Current page ({url}):\n{page_text[:2000]}")
    q = (url + " " + msg).lower()
    words = re.findall(r"[a-z0-9]{3,}", q)
    scored = sorted(
        KB,
        key=lambda i: sum(1 for w in words if w in (str(i.get("url", "")) + " " + str(i.get("text", ""))).lower())
        + (10 if url and url.lower().rstrip("/") in str(i.get("url", "")).lower() else 0),
        reverse=True,
    )
    for item in scored[:2]:
        parts.append(f"Site ({item.get('url')}):\n{str(item.get('text') or '')[:1100]}")
    return "\n\n".join(parts)[:4200]

def pick_glyph(url: str, text: str) -> str:
    s = (url + " " + text).lower()
    if any(k in s for k in ("lovehumanity", "charity", "philanthrop", "stewardship", "donate")):
        return "heart"
    if any(k in s for k in ("starknet", "strk", "nft", "liquidity", "hex")):
        return "hex"
    if any(k in s for k in ("market", "vault", "warrant")):
        return "vault"
    if any(k in s for k in ("gp.advalorem", "syndicate", "invest", "equity")):
        return "equity"
    return "compass"

def clean(t: str) -> str:
    t = t.strip()
    if t.startswith("{"):
        m = re.search(r'"spoken"\s*:\s*"([^"]+)', t)
        if m:
            t = m.group(1)
    return re.sub(r"\s+", " ", re.sub(r"[`*_#]+", "", t)).strip()

@app.get("/health")
async def health():
    return {"ok": True, "has_key": bool(CEREBRAS_KEY), "kb_count": len(KB)}

@app.get("/")
async def index():
    p = Path(__file__).parent / "index.html"
    return HTMLResponse(p.read_text() if p.exists() else "<h1>AdValorem Assist</h1>")

@app.get("/assist.js")
async def assist_js():
    return Response(
        content=(Path(__file__).parent / "assist.js").read_text(),
        media_type="application/javascript",
        headers={"Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"},
    )

@app.post("/api/stt")
async def stt(audio: UploadFile = File(...)):
    data = await audio.read()
    if len(data) < 500:
        return {"text": ""}
    with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as f:
        f.write(data)
        inp = f.name
    wav = inp + ".wav"
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", inp, "-ar", "16000", "-ac", "1", wav],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=True,
        )
        segs, _ = whisper_model.transcribe(wav, beam_size=1, vad_filter=True)
        return {"text": " ".join(s.text.strip() for s in segs).strip()}
    finally:
        for p in (inp, wav):
            try:
                os.remove(p)
            except OSError:
                pass

@app.post("/api/chat")
async def chat(request: Request):
    b = await request.json()
    msg = (b.get("message") or "").strip()
    url = (b.get("page_url") or "").strip()
    ptxt = (b.get("page_text") or "").strip()
    hist = b.get("history") or []
    if not msg:
        return {"reply": "I didn't catch that. Tap me and speak again.", "glyph": pick_glyph(url, ""), "action_hint": ""}
    sys_p = (
        "You are the live voice guide for AdValorem. The user is speaking to you via microphone (already transcribed) "
        "and your reply will be spoken aloud. NEVER say you cannot hear audio. "
        "Whenever the visitor shows interest, actively guide them toward the site's conversion goal and tell them the exact next step. "
        "Reply in 1 to 2 short, complete spoken sentences (under 30 words). Plain text only, no markdown, no bullets, no JSON.\n\n"
        + pick_ctx(url, ptxt, msg)
    )
    msgs = (
        [{"role": "system", "content": sys_p}]
        + [{"role": h["role"], "content": h["content"][:250]} for h in hist[-6:] if h.get("role") in ("user", "assistant")]
        + [{"role": "user", "content": msg}]
    )
    async with httpx.AsyncClient(timeout=20) as c:
        r = await c.post(
            "https://api.cerebras.ai/v1/chat/completions",
            headers={"Authorization": f"Bearer {CEREBRAS_KEY}"},
            json={"model": "gpt-oss-120b", "messages": msgs, "max_tokens": 600, "temperature": 0.6},
        )
        r.raise_for_status()
        reply = clean(r.json()["choices"][0]["message"]["content"] or "") or "Yes, I can hear you! How can I help?"
    return {
        "reply": reply,
        "glyph": pick_glyph(url, msg + " " + reply),
        "action_hint": pick_action_hint(url, msg, reply),
    }

@app.post("/api/inspect")
async def inspect(request: Request):
    b = await request.json()
    label = (b.get("label") or "").strip()[:140]
    snippet = (b.get("snippet") or "").strip()[:300]
    url = (b.get("page_url") or "").strip()
    ctx = pick_ctx(url, snippet, label)
    sys_p = (
        "You are the AdValorem voice guide. In ONE complete, concise spoken sentence (maximum 18 words), "
        "explain clearly how this step or card works and give the exact next action to get started. Plain text only, no markdown.\n\n" + ctx
    )
    user_p = f"Card title: {label}\nCard details: {snippet}"
    async with httpx.AsyncClient(timeout=15) as c:
        r = await c.post(
            "https://api.cerebras.ai/v1/chat/completions",
            headers={"Authorization": f"Bearer {CEREBRAS_KEY}"},
            json={
                "model": "gpt-oss-120b",
                "messages": [{"role": "system", "content": sys_p}, {"role": "user", "content": user_p}],
                "max_tokens": 350,
                "temperature": 0.5,
            },
        )
        r.raise_for_status()
        summary = clean(r.json()["choices"][0]["message"]["content"] or "")
    return {"summary": summary, "glyph": pick_glyph(url, label + " " + summary)}

@app.post("/api/tts")
async def tts(request: Request):
    text = clean((await request.json()).get("text") or "")[:300]
    if not text:
        return Response(content=b"", media_type="audio/mpeg")
    chunks = [c["data"] async for c in edge_tts.Communicate(text, voice="en-US-AriaNeural", rate="+16%").stream() if c["type"] == "audio"]
    return Response(content=b"".join(chunks), media_type="audio/mpeg")
