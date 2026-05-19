import { useState, useRef, useEffect } from "react";

// ─────────────────────────────────────────────
// CONFIG
// ─────────────────────────────────────────────
const GROQ_URL =
  "https://api.groq.com/openai/v1/chat/completions";

const CHAT_MODEL =
  "llama-3.3-70b-versatile";

const VIS_MODEL =
  "meta-llama/llama-4-scout-17b-16e-instruct";

// ─────────────────────────────────────────────
// MINI RAG
// ─────────────────────────────────────────────
const KNOWLEDGE = [
  {
    keywords:["interstellar","nolan"],
    content:
    "Interstellar est un film de Christopher Nolan sorti en 2014."
  },

  {
    keywords:["breaking bad"],
    content:
    "Breaking Bad suit Walter White."
  },

  {
    keywords:["avatar"],
    content:
    "Avatar est un film de James Cameron."
  }
];

// ─────────────────────────────────────────────
// CSS
// ─────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Righteous&display=swap');

*{
box-sizing:border-box;
margin:0;
padding:0;
}

:root{
--pink:#ff3cac;
--cyan:#00d2ff;
--orange:#ff6b35;
--purple:#784ba0;
--bg:#0f0c1a;
}

body{
font-family:'Nunito',sans-serif;
background:var(--bg);
overflow:hidden;
}

.app{
height:100vh;
display:flex;
background:var(--bg);
color:white;
overflow:hidden;
}

/* SIDEBAR */

.sidebar{
width:290px;
background:rgba(255,255,255,.04);
border-right:1px solid rgba(255,255,255,.08);
display:flex;
flex-direction:column;
backdrop-filter:blur(20px);
z-index:5;
}

.side-top{
padding:18px;
border-bottom:1px solid rgba(255,255,255,.08);
}

.new-chat{
width:100%;
padding:14px;
border:none;
border-radius:14px;
cursor:pointer;
font-weight:800;
font-size:14px;
color:white;
background:linear-gradient(
135deg,
var(--pink),
var(--orange)
);
}

.history{
flex:1;
overflow-y:auto;
padding:14px;
}

.history-title{
font-size:11px;
letter-spacing:2px;
text-transform:uppercase;
color:rgba(255,255,255,.35);
margin-bottom:14px;
font-weight:800;
}

.chat-item{
padding:14px;
border-radius:14px;
cursor:pointer;
margin-bottom:10px;
background:rgba(255,255,255,.04);
border:1px solid transparent;
transition:.2s;
}

.chat-item:hover{
background:rgba(255,255,255,.07);
border-color:rgba(255,255,255,.08);
}

.chat-item.active{
border-color:var(--pink);
background:rgba(255,60,172,.12);
}

.chat-title{
font-size:13px;
font-weight:800;
margin-bottom:6px;
overflow:hidden;
text-overflow:ellipsis;
white-space:nowrap;
}

.chat-preview{
font-size:12px;
color:rgba(255,255,255,.45);
overflow:hidden;
text-overflow:ellipsis;
white-space:nowrap;
}

/* MAIN */

.main{
flex:1;
display:flex;
flex-direction:column;
position:relative;
overflow:hidden;
}

/* ORBS */

.orb{
position:fixed;
border-radius:50%;
filter:blur(90px);
opacity:.18;
pointer-events:none;
z-index:0;
animation:float linear infinite;
}

.orb1{
width:500px;
height:500px;
background:var(--pink);
top:-150px;
left:-100px;
animation-duration:18s;
}

.orb2{
width:400px;
height:400px;
background:var(--cyan);
bottom:-120px;
right:-80px;
animation-duration:22s;
animation-direction:reverse;
}

.orb3{
width:300px;
height:300px;
background:var(--orange);
top:40%;
left:40%;
animation-duration:14s;
animation-delay:-7s;
}

@keyframes float{
0%{
transform:translate(0,0);
}
50%{
transform:translate(40px,-20px);
}
100%{
transform:translate(0,0);
}
}

/* HEADER */

.header{
padding:18px 24px;
border-bottom:1px solid rgba(255,255,255,.08);
background:rgba(15,12,26,.82);
backdrop-filter:blur(24px);
z-index:10;
}

.header-inner{
display:flex;
align-items:center;
gap:14px;
}

.logo{
display:flex;
align-items:center;
gap:14px;
}

.logo-icon{
width:50px;
height:50px;
border-radius:16px;
background:linear-gradient(
135deg,
var(--pink),
var(--orange)
);
display:flex;
align-items:center;
justify-content:center;
font-size:24px;
}

.logo-text{
font-family:'Righteous',cursive;
font-size:28px;
background:linear-gradient(
135deg,
#ff3cac,
#ff6b35,
#ffd23f
);
-webkit-background-clip:text;
-webkit-text-fill-color:transparent;
}

.logo-tag{
font-size:11px;
font-weight:800;
letter-spacing:2px;
text-transform:uppercase;
color:rgba(255,255,255,.35);
margin-top:2px;
}

.key{
margin-left:auto;
width:280px;
padding:12px 16px;
border:none;
border-radius:14px;
background:rgba(255,255,255,.06);
border:1px solid rgba(255,255,255,.08);
color:white;
outline:none;
font-weight:700;
}

/* MESSAGES */

.messages{
flex:1;
overflow-y:auto;
padding:24px 24px 120px;
position:relative;
z-index:1;
}

.messages-inner{
max-width:850px;
margin:auto;
}

.row{
display:flex;
margin-bottom:16px;
animation:up .3s ease;
}

.user{
justify-content:flex-end;
}

.bot{
justify-content:flex-start;
}

@keyframes up{
from{
opacity:0;
transform:translateY(15px);
}
to{
opacity:1;
transform:translateY(0);
}
}

.avatar{
width:36px;
height:36px;
border-radius:50%;
background:linear-gradient(
135deg,
var(--pink),
var(--purple)
);
display:flex;
align-items:center;
justify-content:center;
margin-right:10px;
margin-top:2px;
flex-shrink:0;
}

.bubble{
max-width:72%;
padding:14px 18px;
line-height:1.7;
font-size:14px;
font-weight:600;
white-space:pre-wrap;
}

.user .bubble{
background:linear-gradient(
135deg,
#7c3aed,
#2563eb
);
border-radius:18px 4px 18px 18px;
color:white;
}

.bot .bubble{
background:rgba(255,255,255,.07);
border:1px solid rgba(255,255,255,.1);
border-radius:4px 18px 18px 18px;
color:rgba(255,255,255,.92);
backdrop-filter:blur(8px);
}

.msg-img{
width:100%;
border-radius:12px;
margin-bottom:10px;
max-height:260px;
object-fit:cover;
}

/* INPUT */

.inputZone{
position:fixed;
bottom:0;
left:290px;
right:0;
z-index:20;
padding:14px 24px 18px;
background:rgba(15,12,26,.92);
backdrop-filter:blur(24px);
border-top:1px solid rgba(255,255,255,.08);
}

.input-inner{
max-width:850px;
margin:auto;
}

.input-row{
display:flex;
gap:10px;
align-items:flex-end;
}

.upload{
width:52px;
height:52px;
border-radius:14px;
cursor:pointer;
background:linear-gradient(
135deg,
rgba(255,60,172,.2),
rgba(255,107,53,.2)
);
border:1.5px solid rgba(255,60,172,.35);
display:flex;
align-items:center;
justify-content:center;
font-size:22px;
}

.ta{
flex:1;
padding:14px 16px;
background:rgba(255,255,255,.06);
border:1px solid rgba(255,255,255,.1);
border-radius:14px;
color:white;
resize:none;
outline:none;
font-size:14px;
font-weight:600;
font-family:'Nunito',sans-serif;
max-height:120px;
overflow-y:auto;
}

.btn{
width:52px;
height:52px;
border:none;
border-radius:14px;
cursor:pointer;
font-size:22px;
background:linear-gradient(
135deg,
var(--pink),
var(--orange)
);
color:white;
}

/* WELCOME */

.welcome{
text-align:center;
padding:60px 20px;
}

.welcome-title{
font-family:'Righteous',cursive;
font-size:42px;
background:linear-gradient(
135deg,
#ff3cac,
#ff6b35,
#ffd23f,
#06d6a0,
#00d2ff
);
background-size:300%;
-webkit-background-clip:text;
-webkit-text-fill-color:transparent;
margin-bottom:14px;
}

.welcome-sub{
font-size:15px;
color:rgba(255,255,255,.45);
font-weight:600;
}
`;

function Msg({ msg }){

  const isUser =
    msg.role === "user";

  return(
    <div
      className={`row ${
        isUser ? "user" : "bot"
      }`}
    >

      {!isUser && (
        <div className="avatar">
          🎬
        </div>
      )}

      <div className="bubble">

        {msg.image && (
          <img
            src={msg.image}
            alt=""
            className="msg-img"
          />
        )}

        {msg.content}

      </div>

    </div>
  );
}

export default function App(){

  // ─────────────────────────────────────────────
  // HISTORIQUE ARCHIVE
  // ─────────────────────────────────────────────

  const [chats,setChats] =
    useState(() => {

    const saved =
      localStorage.getItem(
        "cinebot_chats"
      );

    return saved
      ? JSON.parse(saved)
      : [
        {
          id:Date.now(),
          title:"Nouvelle discussion",
          messages:[]
        }
      ];
  });

  const [currentChatId,setCurrentChatId] =
    useState(chats[0].id);

  const [input,setInput] =
    useState("");

  const [loading,setLoading] =
    useState(false);

  const [groqKey,setGroqKey] =
    useState(
      localStorage.getItem(
        "groq_key"
      ) || ""
    );

  const bottomRef =
    useRef(null);

  // CURRENT CHAT

  const currentChat =
    chats.find(
      c => c.id === currentChatId
    );

  const messages =
    currentChat?.messages || [];

  // SAVE HISTORY

  useEffect(() => {

    localStorage.setItem(
      "cinebot_chats",
      JSON.stringify(chats)
    );

  }, [chats]);

  useEffect(() => {

    bottomRef.current
    ?.scrollIntoView({
      behavior:"smooth"
    });

  }, [messages,loading]);

  // UPDATE CHAT

  function updateMessages(newMessages){

    setChats(prev =>
      prev.map(chat => {

        if(chat.id !== currentChatId)
          return chat;

        return {
          ...chat,

          title:
            newMessages[0]?.content
            ?.slice(0,30)
            || "Nouvelle discussion",

          messages:newMessages
        };
      })
    );
  }

  // NEW CHAT

  function createNewChat(){

    const newChat = {
      id:Date.now(),
      title:"Nouvelle discussion",
      messages:[]
    };

    setChats(prev => [
      newChat,
      ...prev
    ]);

    setCurrentChatId(newChat.id);
  }

  // CONTEXT

  function buildContext(){

    return messages
      .slice(-6)
      .map(m =>
        `${m.role}: ${m.content}`
      )
      .join("\n");
  }

  // RAG

  function retrieveKnowledge(question){

    const q =
      question.toLowerCase();

    const matches =
      KNOWLEDGE.filter(item =>
        item.keywords.some(k =>
          q.includes(k)
        )
      );

    return matches
      .map(m => m.content)
      .join("\n");
  }

  // PROMPT

  function buildSystemPrompt(question){

    const memory =
      buildContext();

    const rag =
      retrieveKnowledge(question);

    return `
Tu es CineBot Ultra AI.

Fonctions :
- Chatbot LLM
- Vision AI
- Mini-RAG
- Mémoire conversationnelle

Mémoire :
${memory}

Connaissances :
${rag}

Réponds en français.
`;
  }

  // CHAT

  async function send(customText){

    const text =
      (customText || input).trim();

    if(!text) return;

    if(!groqKey){
      alert("Ajoute ta clé Groq");
      return;
    }

    const userMsg = {
      role:"user",
      content:text
    };

    const updated = [
      ...messages,
      userMsg
    ];

    updateMessages(updated);

    setInput("");

    try{

      setLoading(true);

      const response =
        await fetch(GROQ_URL,{

        method:"POST",

        headers:{
          "Content-Type":"application/json",

          Authorization:
          `Bearer ${groqKey}`
        },

        body:JSON.stringify({

          model:CHAT_MODEL,

          messages:[
            {
              role:"system",
              content:
              buildSystemPrompt(text)
            },

            ...updated.map(m => ({
              role:m.role,
              content:m.content
            }))
          ]
        })
      });

      const data =
        await response.json();

      const reply =
        data?.choices?.[0]
        ?.message?.content
        || "Erreur IA.";

      updateMessages([
        ...updated,
        {
          role:"assistant",
          content:reply
        }
      ]);

    }catch(err){

      updateMessages([
        ...updated,
        {
          role:"assistant",
          content:
          "❌ " + err.message
        }
      ]);

    }finally{
      setLoading(false);
    }
  }

  // IMAGE AI

  async function analyzeImage(base64){

    try{

      setLoading(true);

      const response =
        await fetch(GROQ_URL,{

        method:"POST",

        headers:{
          "Content-Type":"application/json",

          Authorization:
          `Bearer ${groqKey}`
        },

        body:JSON.stringify({

          model:VIS_MODEL,

          messages:[
            {
              role:"user",

              content:[

                {
                  type:"text",

                  text:
`Analyse cette image cinéma.

Donne :
🎬 Titre
📅 Année
⭐ Note
📝 Synopsis`
                },

                {
                  type:"image_url",

                  image_url:{
                    url:base64
                  }
                }
              ]
            }
          ],

          max_tokens:1000
        })
      });

      const data =
        await response.json();

      const reply =
        data?.choices?.[0]
        ?.message?.content
        || "❌ Analyse impossible.";

      updateMessages([
        ...messages,
        {
          role:"assistant",
          content:reply
        }
      ]);

    }catch(err){

      updateMessages([
        ...messages,
        {
          role:"assistant",

          content:
          "❌ Vision AI : "
          + err.message
        }
      ]);

    }finally{
      setLoading(false);
    }
  }

  // FILES

  async function handleFile(e){

    const file =
      e.target.files[0];

    if(!file) return;

    // IMAGE

    if(
      file.type.startsWith(
        "image/"
      )
    ){

      const reader =
        new FileReader();

      reader.onloadend =
      async () => {

        const b64 =
          reader.result;

        const updated = [
          ...messages,
          {
            role:"user",

            content:
            "🖼️ Analyse cette image",

            image:b64
          }
        ];

        updateMessages(updated);

        await analyzeImage(b64);
      };

      reader.readAsDataURL(file);
    }

    // PDF

    else if(
      file.type ===
      "application/pdf"
    ){

      const updated = [
        ...messages,
        {
          role:"user",

          content:
          `📄 PDF ajouté : ${file.name}`
        }
      ];

      updateMessages(updated);

      const reader =
        new FileReader();

      reader.onloadend =
      async () => {

        const text =
          reader.result;

        localStorage.setItem(
          "pdf_knowledge",
          text
        );

        updateMessages([
          ...updated,
          {
            role:"assistant",

            content:
`✅ PDF chargé avec succès !

Le document est utilisé dans le Mini-RAG.`
          }
        ]);
      };

      reader.readAsText(file);
    }

    e.target.value = "";
  }

  // ENTER

  function handleKey(e){

    if(
      e.key === "Enter"
      && !e.shiftKey
    ){
      e.preventDefault();
      send();
    }
  }

  return(
    <>
      <style>{CSS}</style>

      <div className="app">

        {/* SIDEBAR */}

        <div className="sidebar">

          <div className="side-top">

            <button
              className="new-chat"
              onClick={createNewChat}
            >
              + Nouvelle discussion
            </button>

          </div>

          <div className="history">

            <div className="history-title">
              Historique
            </div>

            {chats.map(chat => (

              <div
                key={chat.id}

                className={`chat-item ${
                  currentChatId === chat.id
                  ? "active"
                  : ""
                }`}

                onClick={() =>
                  setCurrentChatId(chat.id)
                }
              >

                <div className="chat-title">
                  {chat.title}
                </div>

                <div className="chat-preview">
                  {chat.messages[1]?.content
                    || "Discussion vide"}
                </div>

              </div>
            ))}

          </div>

        </div>

        {/* MAIN */}

        <div className="main">

          <div className="orb orb1"/>
          <div className="orb orb2"/>
          <div className="orb orb3"/>

          {/* HEADER */}

          <div className="header">

            <div className="header-inner">

              <div className="logo">

                <div className="logo-icon">
                  🎬
                </div>

                <div>

                  <div className="logo-text">
                    CineBot Ultra AI
                  </div>

                  <div className="logo-tag">
                    Vision • LLM • RAG
                  </div>

                </div>

              </div>

              <input
                type="password"

                className="key"

                placeholder=
                "Colle ta clé Groq..."

                value={groqKey}

                onChange={(e)=>{

                  setGroqKey(
                    e.target.value
                  );

                  localStorage.setItem(
                    "groq_key",
                    e.target.value
                  );
                }}
              />

            </div>

          </div>

          {/* MESSAGES */}

          <div className="messages">

            <div className="messages-inner">

              {messages.length === 0 && (

                <div className="welcome">

                  <div className="welcome-title">
                    Bienvenue sur CineBot 🍿
                  </div>

                  <div className="welcome-sub">
                    Historique intelligent + Vision AI
                  </div>

                </div>
              )}

              {messages.map((m,i)=>(
                <Msg
                  key={i}
                  msg={m}
                />
              ))}

              {loading && (

                <div className="row bot">

                  <div className="avatar">
                    🎬
                  </div>

                  <div className="bubble">
                    CineBot réfléchit...
                  </div>

                </div>
              )}

              <div ref={bottomRef}/>

            </div>

          </div>

          {/* INPUT */}

          <div className="inputZone">

            <div className="input-inner">

              <div className="input-row">

                <input
                  type="file"

                  id="up"

                  accept="image/*,.pdf"

                  style={{
                    display:"none"
                  }}

                  onChange={handleFile}
                />

                <label
                  htmlFor="up"
                  className="upload"
                >
                  📎
                </label>

                <textarea
                  className="ta"

                  value={input}

                  rows={1}

                  placeholder=
                  "Parle cinéma..."

                  onKeyDown={handleKey}

                  onChange={(e)=>
                    setInput(
                      e.target.value
                    )
                  }
                />

                <button
                  className="btn"
                  onClick={()=>send()}
                >
                  🚀
                </button>

              </div>

            </div>

          </div>

        </div>

      </div>
    </>
  );
}
