import { useState, useRef, useEffect } from "react";

// ── UNE SEULE CLÉ GROQ POUR TOUT (chat + images) ──────────────
const GROQ_URL   = "https://api.groq.com/openai/v1/chat/completions";
const CHAT_MODEL = "llama-3.3-70b-versatile";
const VIS_MODEL  = "meta-llama/llama-4-scout-17b-16e-instruct"; // Groq Vision
// ──────────────────────────────────────────────────────────────

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Righteous&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --pink: #ff3cac; --cyan: #00d2ff; --orange: #ff6b35;
  --yellow: #ffd23f; --purple: #784ba0; --bg: #0f0c1a;
}
body { font-family: 'Nunito', sans-serif; background: var(--bg); }

.root { min-height:100vh; display:flex; flex-direction:column; background:var(--bg); position:relative; overflow:hidden; }

.orb { position:fixed; border-radius:50%; filter:blur(80px); opacity:0.18; pointer-events:none; z-index:0; animation:float linear infinite; }
.orb1 { width:500px;height:500px;background:var(--pink);top:-150px;left:-100px;animation-duration:18s; }
.orb2 { width:400px;height:400px;background:var(--cyan);bottom:-120px;right:-80px;animation-duration:22s;animation-direction:reverse; }
.orb3 { width:300px;height:300px;background:var(--orange);top:40%;left:40%;animation-duration:14s;animation-delay:-7s; }
@keyframes float {
  0%   { transform:translate(0,0) scale(1); }
  25%  { transform:translate(40px,-30px) scale(1.05); }
  50%  { transform:translate(-20px,50px) scale(0.95); }
  75%  { transform:translate(30px,20px) scale(1.02); }
  100% { transform:translate(0,0) scale(1); }
}

.header {
  position:sticky; top:0; z-index:30;
  padding:0 20px;
  background:rgba(15,12,26,0.88);
  backdrop-filter:blur(24px);
  border-bottom:1px solid rgba(255,255,255,0.08);
}
.header-inner { max-width:800px; margin:0 auto; padding:14px 0; display:flex; align-items:center; gap:14px; }

.logo-icon {
  width:46px; height:46px; border-radius:14px; flex-shrink:0;
  background:linear-gradient(135deg,var(--pink),var(--orange));
  display:flex; align-items:center; justify-content:center; font-size:22px;
  animation:pulse 3s ease-in-out infinite;
}
@keyframes pulse {
  0%,100% { box-shadow:0 0 20px rgba(255,60,172,0.4); }
  50%      { box-shadow:0 0 40px rgba(255,60,172,0.7),0 0 60px rgba(255,107,53,0.3); }
}
.logo-text {
  font-family:'Righteous',cursive; font-size:26px; line-height:1;
  background:linear-gradient(135deg,#ff3cac,#ff6b35,#ffd23f);
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
}
.logo-tag { font-size:10px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:rgba(255,255,255,0.35); margin-top:2px; }

.key-zone { margin-left:auto; display:flex; align-items:center; gap:8px; }
.key-status { font-size:11px; font-weight:700; padding:4px 10px; border-radius:20px; }
.key-ok  { background:rgba(6,214,160,0.15); color:#06d6a0; border:1px solid rgba(6,214,160,0.3); }
.key-no  { background:rgba(255,60,172,0.1);  color:var(--pink); border:1px solid rgba(255,60,172,0.25); }

.key-wrap { max-width:800px; margin:0 auto; padding-bottom:12px; display:flex; gap:8px; }
.key-input {
  flex:1; padding:11px 16px;
  background:rgba(255,255,255,0.05);
  border:1.5px solid rgba(255,255,255,0.1);
  border-radius:12px; color:white;
  font-family:'Nunito',sans-serif; font-size:13px; font-weight:600; outline:none;
  transition:border-color 0.2s;
}
.key-input:focus { border-color:var(--pink); }
.key-input::placeholder { color:rgba(255,255,255,0.25); }
.key-save {
  padding:0 18px; border-radius:12px; border:none; cursor:pointer; font-weight:800; font-size:13px;
  background:linear-gradient(135deg,var(--pink),var(--orange));
  color:white; transition:all 0.2s;
}
.key-save:hover { transform:scale(1.04); }

.messages-area {
  flex:1; overflow-y:auto; padding:24px 20px 0;
  scrollbar-width:thin; scrollbar-color:rgba(255,60,172,0.4) transparent;
  position:relative; z-index:1;
}
.messages-area::-webkit-scrollbar { width:4px; }
.messages-area::-webkit-scrollbar-thumb { background:rgba(255,60,172,0.4); border-radius:2px; }
.messages-inner { max-width:800px; margin:0 auto; padding-bottom:24px; }

.welcome { text-align:center; padding:32px 20px; animation:up 0.6s ease both; }
.welcome-title {
  font-family:'Righteous',cursive; font-size:36px; line-height:1.15;
  background:linear-gradient(135deg,#ff3cac,#ff6b35,#ffd23f,#06d6a0,#00d2ff);
  background-size:300%; -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  animation:shift 4s ease infinite; margin-bottom:10px;
}
@keyframes shift { 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
.welcome-sub { font-size:15px; color:rgba(255,255,255,0.45); font-weight:600; margin-bottom:24px; }
.pills { display:flex; gap:10px; flex-wrap:wrap; justify-content:center; }
.pill { padding:9px 18px; border-radius:20px; font-size:12px; font-weight:800; cursor:pointer; border:none; transition:all 0.2s; }
.pill:hover { transform:translateY(-2px) scale(1.04); }
.p1 { background:linear-gradient(135deg,#ff3cac,#b721ff); color:white; box-shadow:0 4px 18px rgba(255,60,172,0.35); }
.p2 { background:linear-gradient(135deg,#00d2ff,#2b86c5); color:white; box-shadow:0 4px 18px rgba(0,210,255,0.3); }
.p3 { background:linear-gradient(135deg,#06d6a0,#0891b2); color:white; box-shadow:0 4px 18px rgba(6,214,160,0.3); }
.p4 { background:linear-gradient(135deg,#ff6b35,#ffd23f); color:#1a0a00; box-shadow:0 4px 18px rgba(255,107,53,0.35); }

.msg-row { display:flex; margin-bottom:16px; animation:up 0.3s cubic-bezier(0.16,1,0.3,1) both; }
@keyframes up { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
.msg-row.user { justify-content:flex-end; }
.msg-row.bot  { justify-content:flex-start; }

.avatar {
  width:34px; height:34px; border-radius:50%; flex-shrink:0;
  background:linear-gradient(135deg,var(--pink),var(--purple));
  display:flex; align-items:center; justify-content:center;
  font-size:16px; margin-right:10px; margin-top:2px;
  box-shadow:0 0 14px rgba(255,60,172,0.4);
}
.bubble { max-width:72%; padding:13px 17px; white-space:pre-wrap; line-height:1.65; font-size:14px; font-weight:600; position:relative; }
.bubble.user {
  background:linear-gradient(135deg,#7c3aed,#2563eb);
  border-radius:18px 4px 18px 18px; color:white;
  box-shadow:0 4px 20px rgba(124,58,237,0.35);
}
.bubble.bot {
  background:rgba(255,255,255,0.07);
  border:1.5px solid rgba(255,255,255,0.1);
  border-radius:4px 18px 18px 18px;
  color:rgba(255,255,255,0.9); backdrop-filter:blur(8px);
}
.msg-img { width:100%; border-radius:12px; margin-bottom:10px; max-height:260px; object-fit:cover; border:2px solid rgba(255,255,255,0.1); }

.typing-row { display:flex; align-items:center; gap:10px; margin-bottom:16px; animation:up 0.3s ease both; }
.typing-bub {
  padding:13px 18px; background:rgba(255,255,255,0.07);
  border:1.5px solid rgba(255,255,255,0.1);
  border-radius:4px 18px 18px 18px;
  display:flex; align-items:center; gap:14px;
  font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:rgba(255,255,255,0.4);
}
.dots { display:flex; gap:5px; }
.dots span { width:7px; height:7px; border-radius:50%; animation:bounce 1s ease infinite; }
.dots span:nth-child(1){background:var(--pink);animation-delay:0s}
.dots span:nth-child(2){background:var(--cyan);animation-delay:0.15s}
.dots span:nth-child(3){background:var(--yellow);animation-delay:0.3s}
@keyframes bounce { 0%,80%,100%{transform:scale(0.5);opacity:0.3} 40%{transform:scale(1.2);opacity:1} }

.input-bar {
  position:sticky; bottom:0; z-index:20;
  padding:14px 20px 18px;
  background:rgba(15,12,26,0.92); backdrop-filter:blur(24px);
  border-top:1px solid rgba(255,255,255,0.07);
}
.input-bar::before {
  content:''; position:absolute; top:-44px; left:0; right:0; height:44px;
  background:linear-gradient(to top,rgba(15,12,26,0.85),transparent); pointer-events:none;
}
.input-inner { max-width:800px; margin:0 auto; }
.input-hint { font-size:10px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; color:rgba(255,255,255,0.2); text-align:center; margin-bottom:11px; }
.input-row { display:flex; gap:10px; align-items:flex-end; }

.img-btn {
  width:48px; height:48px; border-radius:14px; cursor:pointer; flex-shrink:0;
  background:linear-gradient(135deg,rgba(255,60,172,0.2),rgba(255,107,53,0.2));
  border:1.5px solid rgba(255,60,172,0.35);
  display:flex; align-items:center; justify-content:center; font-size:20px; transition:all 0.2s;
}
.img-btn:hover { background:linear-gradient(135deg,rgba(255,60,172,0.35),rgba(255,107,53,0.35)); border-color:var(--pink); box-shadow:0 0 20px rgba(255,60,172,0.3); transform:scale(1.05); }

.chat-ta {
  flex:1; padding:12px 16px; background:rgba(255,255,255,0.06);
  border:1.5px solid rgba(255,255,255,0.1); border-radius:14px;
  color:white; font-family:'Nunito',sans-serif; font-size:14px; font-weight:600;
  resize:none; outline:none; line-height:1.55; max-height:120px; overflow-y:auto;
  transition:all 0.2s; scrollbar-width:none;
}
.chat-ta:focus { border-color:rgba(255,60,172,0.5); background:rgba(255,255,255,0.09); box-shadow:0 0 0 3px rgba(255,60,172,0.1); }
.chat-ta::placeholder { color:rgba(255,255,255,0.22); }

.send-btn { width:48px; height:48px; border-radius:14px; border:none; cursor:pointer; flex-shrink:0; display:flex; align-items:center; justify-content:center; font-size:20px; transition:all 0.2s; }
.send-on { background:linear-gradient(135deg,var(--pink),var(--orange)); box-shadow:0 4px 20px rgba(255,60,172,0.45); color:white; }
.send-on:hover { transform:scale(1.08) rotate(5deg); box-shadow:0 6px 30px rgba(255,60,172,0.6); }
.send-off { background:rgba(255,255,255,0.05); border:1.5px solid rgba(255,255,255,0.08); cursor:default; color:rgba(255,255,255,0.15); }
`;

const QUICK = [
  { label: "🎬 Meilleurs films 2024", cls: "p1", q: "Quels sont les meilleurs films de 2024 ?" },
  { label: "🔥 Séries à binge",       cls: "p2", q: "Recommande-moi des séries à binge-watcher !" },
  { label: "👻 Horreur & Thriller",   cls: "p3", q: "Top 5 films d'horreur et thrillers ?" },
  { label: "🌟 Surprise-moi !",       cls: "p4", q: "Recommande-moi quelque chose d'inattendu !" },
];

function Msg({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={`msg-row ${isUser ? "user" : "bot"}`}>
      {!isUser && <div className="avatar">🎬</div>}
      <div className={`bubble ${isUser ? "user" : "bot"}`}>
        {msg.image && <img src={msg.image} alt="" className="msg-img" />}
        {msg.content}
      </div>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [groqKey, setGroqKey]   = useState(() => localStorage.getItem("groq_key") || "");
  const [keyDraft, setKeyDraft] = useState("");
  const [showKey, setShowKey]   = useState(false);
  const bottomRef = useRef(null);
  const taRef     = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  function saveKey() {
    const k = keyDraft.trim();
    if (!k) return;
    setGroqKey(k);
    localStorage.setItem("groq_key", k);
    setKeyDraft("");
    setShowKey(false);
  }

  function resize() {
    const el = taRef.current;
    if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 120) + "px"; }
  }

  // ── GROQ VISION pour les images ───────────────────────────
  async function analyzeImage(base64, mimeType) {
    if (!groqKey) {
      setMessages(prev => [...prev, { role: "assistant", content: "⚠️ Entre ta clé Groq d'abord — elle sert aussi pour analyser les images !" }]);
      setShowKey(true);
      return;
    }
    try {
      setLoading(true);
      const pure = base64.includes(",") ? base64.split(",")[1] : base64;
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
        body: JSON.stringify({
          model: VIS_MODEL,
          max_tokens: 1024,
          messages: [{
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: `data:${mimeType};base64,${pure}` }
              },
              {
                type: "text",
                text: "Tu es CineBot, expert en cinéma, séries et anime. Identifie cette image et réponds en français avec :\n🎬 **Titre** : [nom exact]\n📅 **Année** : [année]\n🎭 **Type** : [Film / Série / Anime]\n⭐ **Note** : [/10 si connue]\n📝 **Synopsis** : [2-3 phrases]\n🔍 **Indices visuels** : [comment tu l'as reconnu]\nSi incertain, dis-le et donne les pistes les plus probables."
              }
            ]
          }]
        })
      });
      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content || "❌ Image non reconnue.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: "assistant", content: "❌ Erreur analyse image : " + err.message }]);
    } finally { setLoading(false); }
  }

  // ── GROQ CHAT ─────────────────────────────────────────────
  async function send(text) {
    const msg = (text || input).trim();
    if (!msg) return;
    if (!groqKey) {
      setShowKey(true);
      setMessages(prev => [...prev,
        { role: "user", content: msg },
        { role: "assistant", content: "⚠️ Entre ta clé Groq en haut — elle sert pour le chat ET les images !" }
      ]);
      setInput("");
      return;
    }
    const userMsg = { role: "user", content: msg };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    if (taRef.current) taRef.current.style.height = "auto";
    try {
      setLoading(true);
      const sys = {
        role: "system",
        content: "Tu es CineBot, un assistant cinéphile ultra-enthousiaste. Réponds en français avec passion et emojis. Tu connais tous les films, séries, anime, acteurs, réalisateurs du monde entier. Tes recommandations sont précises et tu donnes vraiment envie de regarder !"
      };
      const res = await fetch(GROQ_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqKey}` },
        body: JSON.stringify({ model: CHAT_MODEL, messages: [sys, ...history.map(m => ({ role: m.role, content: m.content }))] })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", content: data?.choices?.[0]?.message?.content || "❌ Pas de réponse." }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "❌ Erreur : " + err.message }]);
    } finally { setLoading(false); }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  }

  function handleImg(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const b64 = reader.result;
      setMessages(prev => [...prev, { role: "user", content: "🖼️ Identifie cette image !", image: b64 }]);
      await analyzeImage(b64, file.type);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="root">
        <div className="orb orb1" /><div className="orb orb2" /><div className="orb orb3" />

        {/* HEADER */}
        <div className="header">
          <div className="header-inner">
            <div className="logo-icon">🎬</div>
            <div>
              <div className="logo-text">CineBot AI</div>
              <div className="logo-tag">Ton oracle ciné &amp; séries</div>
            </div>
            <div className="key-zone">
              <span className={`key-status ${groqKey ? "key-ok" : "key-no"}`}>
                {groqKey ? "✓ Clé active" : "! Clé manquante"}
              </span>
              <button
                style={{ background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.6)", borderRadius: 20, padding: "5px 13px", fontSize: 11, fontWeight: 700, cursor: "pointer", letterSpacing: "0.5px" }}
                onClick={() => { setShowKey(!showKey); setKeyDraft(""); }}
              >
                {showKey ? "✕ Fermer" : "⚙ Changer"}
              </button>
            </div>
          </div>
          {showKey && (
            <div className="key-wrap">
              <input
                className="key-input"
                type="password"
                placeholder="Colle ta clé Groq ici (gsk_xxx) — utilisée pour le chat ET les images"
                value={keyDraft}
                onChange={e => setKeyDraft(e.target.value)}
                onKeyDown={e => e.key === "Enter" && saveKey()}
              />
              <button className="key-save" onClick={saveKey}>Sauver</button>
            </div>
          )}
        </div>

        {/* MESSAGES */}
        <div className="messages-area">
          <div className="messages-inner">
            {messages.length === 0 && (
              <div className="welcome">
                <div className="welcome-title">Bienvenue sur CineBot ! 🍿</div>
                <div className="welcome-sub">Pose une question ou envoie une affiche de film — je reconnais tout !</div>
                <div className="pills">
                  {QUICK.map((q, i) => (
                    <button key={i} className={`pill ${q.cls}`} onClick={() => send(q.q)}>{q.label}</button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, i) => <Msg key={i} msg={msg} />)}
            {loading && (
              <div className="typing-row">
                <div className="avatar">🎬</div>
                <div className="typing-bub">
                  <div className="dots"><span /><span /><span /></div>
                  CineBot analyse...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>

        {/* INPUT */}
        <div className="input-bar">
          <div className="input-inner">
            <div className="input-hint">🎞 Image + 💬 Chat — une seule clé Groq suffit pour tout</div>
            <div className="input-row">
              <input type="file" accept="image/*" id="imgUp" style={{ display: "none" }} onChange={handleImg} />
              <label htmlFor="imgUp" className="img-btn">🎞️</label>
              <textarea
                ref={taRef} className="chat-ta" value={input}
                onChange={e => { setInput(e.target.value); resize(); }}
                onKeyDown={handleKey}
                placeholder="Quel film, série ou acteur tu veux connaître ? ✨"
                rows={1}
              />
              <button
                className={`send-btn ${input.trim() && !loading ? "send-on" : "send-off"}`}
                onClick={() => send()} disabled={loading || !input.trim()}
              >🚀</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}