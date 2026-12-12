import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const API = import.meta.env.VITE_API_BASE_URL || "http://10.0.2.2:3000";
async function call(path, options={}) {
  const r = await fetch(`${API}${path}`, { ...options, headers: { "Content-Type":"application/json", ...(options.headers||{}) } });
  const data = await r.json().catch(()=>({}));
  if (!r.ok) throw new Error(data.error || `Request failed (${r.status})`);
  return data;
}
function App() {
  const [accounts,setAccounts]=useState([]), [account,setAccount]=useState("");
  const [conversations,setConversations]=useState([]), [selected,setSelected]=useState(null);
  const [messages,setMessages]=useState([]), [draft,setDraft]=useState(""), [selfId,setSelfId]=useState("");
  const [busy,setBusy]=useState(false), [error,setError]=useState(""), [status,setStatus]=useState("Checking backend…");
  async function loadAccounts(){setBusy(true);setError("");try{const d=await call("/api/integrations");const a=d.integrations||[];setAccounts(a);if(!account&&a[0])setAccount(a[0].id);setStatus("Connected to PostPeer");}catch(e){setError(e.message);setStatus("Connection problem");}finally{setBusy(false);}}
  async function connect(){setError("");try{const d=await call("/api/connect/instagram");const url=d.url||d.oauthUrl||d.authorizationUrl;if(!url)throw new Error("OAuth URL missing in response. Check PostPeer integration setup.");window.open(url,"_blank");}catch(e){setError(e.message);}}
  async function loadConversations(id=account){if(!id)return;setBusy(true);setError("");try{const d=await call(`/api/conversations?accountId=${encodeURIComponent(id)}`);setConversations(d.conversations||[]);setSelfId(d.selfId||"");}catch(e){setError(e.message);}finally{setBusy(false);}}
  async function openConversation(c){setSelected(c);setError("");try{const d=await call(`/api/conversations/${encodeURIComponent(c.id)}?accountId=${encodeURIComponent(account)}`);setMessages(d.messages||[]);}catch(e){setMessages([]);setError(e.message);}}
  async function send(){if(!selected||!draft.trim())return;const other=(selected.participants||[]).find(p=>p.id && p.id!==selfId);if(!other){setError("Recipient ID is not available in this conversation.");return;}setBusy(true);try{await call("/api/messages",{method:"POST",body:JSON.stringify({accountId:account,recipientId:other.id,text:draft})});setDraft("");await openConversation(selected);}catch(e){setError(e.message);}finally{setBusy(false);}}
  useEffect(()=>{loadAccounts();},[]);
  useEffect(()=>{if(account)loadConversations(account);},[account]);
  return <main><header><div className="logo">P</div><div><h1>Instagram Inbox</h1><p>{status}</p></div><button className="outline" onClick={loadAccounts}>Refresh</button></header>
    <section className="toolbar"><div><b>Instagram Business account</b><select value={account} onChange={e=>setAccount(e.target.value)}><option value="">Select account</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.username||a.displayName||a.id} {a.authStatus==="reconnect_required"?"(Reconnect required)":""}</option>)}</select></div><button onClick={connect}>Connect Instagram</button></section>
    {error&&<div className="error">{error}</div>}
    <section className="layout"><aside><div className="listhead"><b>Conversations</b><button className="small outline" onClick={()=>loadConversations()}>↻</button></div>{conversations.map(c=>{const p=(c.participants||[]).find(x=>x.id);return <button className={`conversation ${selected?.id===c.id?"active":""}`} key={c.id} onClick={()=>openConversation(c)}><b>{p?.username||p?.name||"Instagram user"}</b><span>{c.lastMessage?.text||"No message preview"}</span></button>})}{!conversations.length&&<p className="muted">No conversations loaded. Connect an eligible account and refresh.</p>}</aside>
    <article>{selected?<><div className="chathead"><b>{(selected.participants||[]).map(p=>p.username||p.name).filter(Boolean).join(", ")||"Conversation"}</b></div><div className="messages">{messages.map((m,i)=><div className="bubble" key={m.id||i}>{m.text||"(Media or empty message)"}<small>{m.timestamp||""}</small></div>)}</div><div className="composer"><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Write a reply…" onKeyDown={e=>e.key==="Enter"&&send()}/><button disabled={busy||!draft.trim()} onClick={send}>Send</button></div></>:<div className="empty">Choose a conversation to view messages.</div>}</article></section>
    <footer>Use only accounts you own or are authorized to manage. Instagram permissions and messaging eligibility are controlled by Meta.</footer>
  </main>;
}
createRoot(document.getElementById("root")).render(<App/>);
