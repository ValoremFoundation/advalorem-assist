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

def pick_ctx(url: str, page_text: str, msg: str) -> str:
    parts = [f"Current page ({url}):\n{page_text[:3000]}"] if page_text else []
    q = (url + " " + msg).lower()
    words = re.findall(r"[a-z0-9]{3,}", q)
    scored = sorted(
        KB,
        key=lambda i: sum(1 for w in words if w in (str(i.get("url", "")) + " " + str(i.get("text", ""))).lower())
        + (10 if url and url.lower().rstrip("/") in str(i.get("url", "")).lower() else 0),
        reverse=True,
    )
    for item in scored[:3]:
        parts.append(f"Site ({item.get('url')}):\n{str(item.get('text') or '')[:1800]}")
    return "\n\n".join(parts)[:6500]

def pick_glyph(url: str, text: str) -> str:
    s = (url + " " + text).lower()
    if any(k in s for k in ("lovehumanity", "charity", "philanthrop", "energy relief")):
        return "heart"
    if any(k in s for k in ("starknet", "blockchain", "hex")):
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
        headers={"Cache-Control": "no-store"},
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
        return {"reply": "I didn't catch that. Click the orb and speak again.", "glyph": pick_glyph(url, "")}
    sys_p = (
        "You are the AdValorem voice guide. Reply in 2 to 3 natural spoken sentences. "
        "Plain text only, no markdown, no bullets, no JSON.\n\n" + pick_ctx(url, ptxt, msg)
    )
    msgs = (
        [{"role": "system", "content": sys_p}]
        + [{"role": h["role"], "content": h["content"][:400]} for h in hist[-6:] if h.get("role") in ("user", "assistant")]
        + [{"role": "user", "content": msg}]
    )
    async with httpx.AsyncClient(timeout=30) as c:
        r = await c.post(
            "https://api.cerebras.ai/v1/chat/completions",
            headers={"Authorization": f"Bearer {CEREBRAS_KEY}"},
            json={"model": "gpt-oss-120b", "messages": msgs, "max_tokens": 1024, "temperature": 0.6},
        )
        r.raise_for_status()
        reply = clean(r.json()["choices"][0]["message"]["content"] or "") or "I'm here to help guide you."
    return {"reply": reply, "glyph": pick_glyph(url, msg + " " + reply)}

@app.post("/api/inspect")
async def inspect(request: Request):
    b = await request.json()
    label = (b.get("label") or "").strip()[:200]
    href = (b.get("href") or "").strip()[:300]
    url = (b.get("page_url") or "").strip()
    ptxt = (b.get("page_text") or "").strip()
    ctx = pick_ctx(href or url, ptxt, label + " " + href)
    sys_p = (
        "You are the AdValorem proactive site guide. The visitor is hovering over an element on the page. "
        "Explain in 1 to 2 crisp, warm, practical sentences what this section or subsite does and how it benefits them. "
        "Plain text only, no markdown, no JSON.\n\n" + ctx
    )
    user_p = f"Element text: {label}\nLink target: {href or 'same page'}\nCurrent page: {url}"
    async with httpx.AsyncClient(timeout=20) as c:
        r = await c.post(
            "https://api.cerebras.ai/v1/chat/completions",
            headers={"Authorization": f"Bearer {CEREBRAS_KEY}"},
            json={
                "model": "gpt-oss-120b",
                "messages": [{"role": "system", "content": sys_p}, {"role": "user", "content": user_p}],
                "max_tokens": 512,
                "temperature": 0.5,
            },
        )
        r.raise_for_status()
        summary = clean(r.json()["choices"][0]["message"]["content"] or "")
    return {"summary": summary, "glyph": pick_glyph(href or url, label + " " + summary)}

@app.post("/api/tts")
async def tts(request: Request):
    text = clean((await request.json()).get("text") or "")[:600]
    if not text:
        return Response(content=b"", media_type="audio/mpeg")
    chunks = [c["data"] async for c in edge_tts.Communicate(text, voice="en-US-AriaNeural").stream() if c["type"] == "audio"]
    return Response(content=b"".join(chunks), media_type="audio/mpeg")
