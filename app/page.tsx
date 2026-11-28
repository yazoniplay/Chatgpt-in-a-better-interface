"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ChangeEvent } from "react";
import { Activity, ArrowUp, AudioLines, BookOpen, Check, ChevronDown, Code2, Compass, Copy, Download, FileText, FolderKanban, Globe2, ImagePlus, Menu, MessageSquare, Pin, Plus, Search, Settings2, Sparkles, Trash2, Upload, X, Zap } from "lucide-react";

type Message = { id: string; role: "user" | "assistant"; content: string };
type Chat = { id: string; title: string; messages: Message[]; updatedAt: number; pinned?: boolean };
const KEY = "better.chats.v1";
const uid = () => crypto.randomUUID();
const titleFor = (s: string) => s.trim().slice(0, 42) || "New conversation";
type IconComponent = typeof MessageSquare;
const navItems: { label: string; icon: IconComponent }[] = [
  { label: "Chats", icon: MessageSquare }, { label: "Search", icon: Search },
  { label: "Projects", icon: FolderKanban }, { label: "Explore tools", icon: Compass },
];
const projectCards: { icon: IconComponent; title: string; desc: string }[] = [
  { icon: FolderKanban, title: "Project folders", desc: "Group chats, files, and project instructions." },
];
const integrationCards: { icon: IconComponent; title: string; desc: string }[] = [
  { icon: Globe2, title: "Web search", desc: "Search and cite current information." },
  { icon: Code2, title: "GitHub", desc: "Connect repositories and review code." },
  { icon: FileText, title: "Documents", desc: "Read and analyze supported files." },
  { icon: Activity, title: "Data analysis", desc: "Analyze datasets and create charts." },
  { icon: ImagePlus, title: "Image tools", desc: "Image understanding and generation." },
  { icon: AudioLines, title: "Voice", desc: "Speech input and audio conversations." },
];
const suggestions: { icon: IconComponent; title: string; desc: string }[] = [
  { icon: Code2, title: "Write and debug code", desc: "Build something or investigate a bug." },
  { icon: Globe2, title: "Research a topic", desc: "Explore a subject and organize what matters." },
  { icon: FileText, title: "Work with documents", desc: "Summarize and extract key information." },
  { icon: ImagePlus, title: "Understand an image", desc: "Image support is on the roadmap." },
];

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("");
  const [runtimeAvailable, setRuntimeAvailable] = useState(false);
  const [session, setSession] = useState<BetterDesktopSession>({ status: "disconnected", sharing: false });
  const [models, setModels] = useState<BetterDesktopModel[]>([]);
  const streamingMessageId = useRef("");
  const [view, setView] = useState("Chats");
  const [search, setSearch] = useState("");
  const [sidebar, setSidebar] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [attachment, setAttachment] = useState("");
  const [copied, setCopied] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const active = chats.find(c => c.id === activeId);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      window.setTimeout(() => {
        if (saved) {
          try { setChats(JSON.parse(saved) as Chat[]); } catch { setToast("Saved conversations could not be read."); }
        }
        setHydrated(true);
      }, 0);
    } catch {
      window.setTimeout(() => { setToast("Could not load saved conversations."); setHydrated(true); }, 0);
    }
    const bridge = window.betterDesktop;
    if (!bridge) {
      setRuntimeAvailable(false);
      return;
    }
    setRuntimeAvailable(true);
    bridge.getState().then(value => {
      setSession(value.session);
      setModels(value.models);
      if (value.models.length) setModel(current => value.models.some(item => item.slug === current) ? current : value.models[0].slug);
    }).catch(() => notify("Could not read the local ChatGPT connection."));
    const stopSession = bridge.onSession(value => setSession(value));
    const stopDelta = bridge.onDelta(delta => {
      const target = streamingMessageId.current;
      if (!target) return;
      setChats(old => old.map(chat => ({
        ...chat,
        messages: chat.messages.map(message => message.id === target ? { ...message, content: message.content + delta } : message),
        updatedAt: Date.now(),
      })));
    });
    return () => { stopSession(); stopDelta(); };
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(KEY, JSON.stringify(chats)); }
    catch { console.warn("Better could not save chat history: browser storage is full."); }
  }, [chats, hydrated]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [activeId, chats]);
  useEffect(() => { const fn = (e: Event) => { const msg = (e as CustomEvent<string>).detail; setToast(msg); window.setTimeout(() => setToast(""), 2600); }; window.addEventListener("better-toast", fn); return () => window.removeEventListener("better-toast", fn); }, []);

  const ordered = chats.filter(c => !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.messages.some(m => m.content.toLowerCase().includes(search.toLowerCase()))).sort((a,b) => Number(Boolean(b.pinned))-Number(Boolean(a.pinned)) || b.updatedAt-a.updatedAt);
  function notify(s: string) { setToast(s); window.setTimeout(() => setToast(""), 2600); }
  function patch(id: string, fn: (c: Chat) => Chat) { setChats(old => old.map(c => c.id === id ? fn(c) : c)); }
  function newChat() { setActiveId(""); setPrompt(""); setAttachment(""); setView("Chats"); setSidebar(false); }
  function exportChats() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, chats }, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "better-chats.json"; a.click(); URL.revokeObjectURL(url);
  }
  async function importChats(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    try { const data = JSON.parse(await f.text()); const list = Array.isArray(data) ? data : data.chats; if (!Array.isArray(list)) throw Error(); setChats(old => [...list, ...old.filter(c => !list.some((x: Chat) => x.id === c.id))]); notify("Conversations imported."); } catch { notify("Invalid Better export file."); }
    e.target.value = "";
  }
  async function attach(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).filter(f => f.type.startsWith("text/") || /\.(txt|md|json|csv|ts|tsx|js|jsx|py|html|css|yml|yaml)$/i.test(f.name));
    if (!files.length) { notify("This release supports text and code files. PDF and image support is planned."); return; }
    const parts = await Promise.all(files.map(async f => "File: " + f.name + "\n" + (await f.text()).slice(0, 40000)));
    setAttachment(parts.join("\n\n")); notify(files.length + " file(s) attached."); e.target.value = "";
  }
  async function connectChatGPT() {
    const bridge = window.betterDesktop;
    if (!bridge) { notify("Open Better in the local desktop app to connect ChatGPT."); return; }
    try {
      const value = session.status === "connected" ? await bridge.enablePlanUsage() : await bridge.signIn();
      setSession(value.session);
      setModels(value.models);
      if (value.models.length) setModel(value.models[0].slug);
    } catch (error) {
      notify(error instanceof Error ? error.message : "ChatGPT sign-in failed.");
    }
  }
  async function disconnectChatGPT() {
    const bridge = window.betterDesktop;
    if (!bridge) return;
    try {
      const value = await bridge.disconnect();
      setSession(value.session);
      setModels(value.models);
      setModel("");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not disconnect ChatGPT.");
    }
  }
  async function send() {
    const text = prompt.trim(); if ((!text && !attachment) || busy) return;
    const id = activeId || uid(); const msg: Message = { id: uid(), role: "user", content: text + (attachment ? "\n\n[Attached files]\n" + attachment : "") };
    const assistant: Message = { id: uid(), role: "assistant", content: "" };
    const existing = chats.find(c => c.id === id);
    if (!existing) { setChats(old => [{ id, title: titleFor(text || "Attached files"), messages: [msg, assistant], updatedAt: Date.now() }, ...old]); setActiveId(id); }
    else patch(id, c => ({ ...c, messages: [...c.messages, msg, assistant], updatedAt: Date.now() }));
    setPrompt(""); setAttachment(""); setBusy(true);
    try {
      if (!window.betterDesktop) throw Error("ChatGPT plan usage requires the Better local desktop app. No API key is needed.");
      if (session.status !== "connected" || !session.sharing) throw Error("Connect ChatGPT and approve plan usage in Settings first.");
      if (!model) throw Error("No models are available for this ChatGPT connection.");
      const history = [...(existing?.messages || []), msg].map(m => ({ role: m.role, content: m.content }));
      streamingMessageId.current = assistant.id;
      const result = await window.betterDesktop.send({ model, messages: history });
      patch(id, c => ({ ...c, messages: c.messages.map(m => m.id === assistant.id ? { ...m, content: result.text } : m), updatedAt: Date.now() }));
      streamingMessageId.current = "";
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Unknown error";
      patch(id, c => ({ ...c, messages: c.messages.map(m => m.id === assistant.id ? { ...m, content: "Connection error: " + reason } : m) }));
    } finally { streamingMessageId.current = ""; setBusy(false); }
  }
  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }
  async function copy(s: Message) { await navigator.clipboard.writeText(s.content); setCopied(s.id); window.setTimeout(() => setCopied(""), 1200); }

  return <div className="app-shell">
    {sidebar && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setSidebar(false)} />}
    <aside className={sidebar ? "sidebar open" : "sidebar"}>
      <div className="brand-row"><div className="brand"><span className="brand-mark"><Sparkles size={16}/></span>better<span className="brand-period">.</span></div><button className="icon-button mobile-close" onClick={() => setSidebar(false)}><X size={17}/></button></div>
      <button className="new-chat" onClick={newChat}><Plus size={16}/> New chat</button>
      <div className="sidebar-section nav-list">
        {navItems.map(({ icon: Icon, label }) => <button key={label} className={view === label ? "nav-button active" : "nav-button"} onClick={() => { setView(label); setSidebar(false); }}><Icon size={16}/>{label}</button>)}
      </div>
      <div className="sidebar-section">
        <div className="section-heading"><span className="section-label">Recent chats</span><button className="tiny-icon" onClick={exportChats} title="Export chats"><Download size={13}/></button></div>
        <div className="nav-list">{ordered.slice(0,30).map(c => <div className="chat-row" key={c.id}><button className="chat-link" onClick={() => { setActiveId(c.id); setView("Chats"); setSidebar(false); }}>{c.pinned ? "◆ " : ""}{c.title}</button><button className="chat-pin" title={c.pinned ? "Unpin chat" : "Pin chat"} onClick={() => patch(c.id, chat => ({ ...chat, pinned: !chat.pinned }))}><Pin size={12}/></button><button className="chat-more" title="Delete chat" onClick={() => { setChats(old => old.filter(x => x.id !== c.id)); if (activeId === c.id) setActiveId(""); }}><Trash2 size={13}/></button></div>)}</div>
      </div>
      <div className="sidebar-spacer"/>
      <div className="nav-list sidebar-bottom">
        <button className="nav-button" onClick={() => { setView("Settings"); setSidebar(false); }}><Settings2 size={16}/>Settings</button>
        <button className="nav-button" onClick={() => notify("Help documentation is coming soon.")}><BookOpen size={16}/>Help</button>
      </div>
      <div className="profile-button"><span className="avatar">B</span><span className="profile-meta"><span className="profile-name">Better workspace</span><span className="profile-plan">{session.sharing ? "ChatGPT plan connected" : runtimeAvailable ? "Connect ChatGPT" : "Desktop runtime required"}</span></span></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setSidebar(true)}><Menu size={19}/></button><span className="workspace-label">{view === "Chats" ? "Workspace" : view}</span>{view === "Chats" && <div className="model-wrap"><select value={model} onChange={e => setModel(e.target.value)} aria-label="Model" disabled={!models.length}>{models.map(m => <option key={m.slug} value={m.slug}>{m.displayName}</option>)}</select><ChevronDown size={13}/></div>}</div><div className="topbar-right"><button className="icon-button" onClick={() => setView("Settings")}><Settings2 size={17}/></button></div></header>
      {view === "Settings" ? <section className="page-panel"><div className="page-heading"><span className="eyebrow"><Settings2 size={14}/>Workspace</span><h1>Settings</h1><p>Manage your local workspace and provider configuration.</p></div>
        <div className="settings-card"><div><strong>ChatGPT account</strong><p>{!runtimeAvailable ? "Open Better in its local desktop app to connect your ChatGPT account. The browser-only version does not handle OAuth credentials." : session.sharing ? "Your ChatGPT account is connected and has granted plan usage to Better." : session.status === "connected" ? "Signed in, but ChatGPT plan usage has not been approved. Enable the separate plan permission to send messages." : "Use your existing ChatGPT account. No API key or separate API billing is required for eligible plan usage."}</p>{session.identity?.email && <p>Connected as {session.identity.email}</p>}</div><span className={session.sharing ? "state-pill good" : "state-pill"}>{session.sharing ? "Plan connected" : session.status === "connected" ? "Permission needed" : runtimeAvailable ? "Not connected" : "Desktop required"}</span></div>
        <div className="settings-card"><div><strong>ChatGPT plan access</strong><p>Plan usage is authorized separately from sign-in. Better stores credentials locally using your operating system's secure credential storage.</p></div><div className="settings-actions">{runtimeAvailable && session.sharing ? <><button className="secondary-button" onClick={() => void window.betterDesktop?.openUsage()}>Manage usage</button><button className="secondary-button" onClick={() => void disconnectChatGPT()}>Disconnect</button></> : <button className="secondary-button" disabled={!runtimeAvailable} onClick={() => void connectChatGPT()}>{session.status === "connected" ? "Enable plan usage" : "Continue with ChatGPT"}</button>}</div></div>
        <div className="settings-card"><div><strong>Model</strong><p>Models are discovered from your connected ChatGPT account.</p></div><select className="settings-select" value={model} onChange={e => setModel(e.target.value)} disabled={!models.length}>{models.map(m => <option key={m.slug} value={m.slug}>{m.displayName}</option>)}</select></div>
        <div className="settings-card"><div><strong>Conversation data</strong><p>Stored in this browser only. Export it to back up or move it.</p></div><div className="settings-actions"><button className="secondary-button" onClick={exportChats}><Download size={14}/>Export</button><button className="secondary-button" onClick={() => fileInput.current?.click()}><Upload size={14}/>Import</button></div></div>
        <input ref={fileInput} hidden type="file" accept=".json,application/json" onChange={importChats}/>
      </section> : view === "Search" ? <section className="page-panel"><div className="page-heading"><span className="eyebrow"><Search size={14}/>Find anything</span><h1>Search chats</h1><p>Search saved titles and message content.</p></div><div className="search-box"><Search size={17}/><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search conversations…"/></div><div className="search-results">{ordered.map(c => <button className="result-row" key={c.id} onClick={() => { setActiveId(c.id); setView("Chats"); }}><MessageSquare size={16}/><span><strong>{c.title}</strong><small>{c.messages.length} messages</small></span></button>)}</div></section> : view === "Projects" || view === "Explore tools" ? <section className="page-panel"><div className="page-heading"><span className="eyebrow"><Compass size={14}/>Extend Better</span><h1>{view}</h1><p>{view === "Projects" ? "Project folders and shared project instructions are planned." : "Integrations will use permissioned providers and MCP servers."}</p></div><div className="tool-grid">{(view === "Projects" ? projectCards : integrationCards).map(({ icon: Icon, title, desc }) => <div className="feature-card" key={title}><Icon size={20}/><strong>{title}</strong><span>{desc}</span><span className="state-pill">Not connected</span></div>)}</div></section> : active ? <section className="conversation-view"><div className="messages">{active.messages.map(m => <article className={"message " + m.role} key={m.id}><div className="message-avatar">{m.role === "user" ? "Y" : <Sparkles size={15}/>}</div><div className="message-body"><div className="message-author">{m.role === "user" ? "You" : "Better"}</div><div className="message-content">{m.content || (busy ? <span className="typing"><i/><i/><i/></span> : "")}</div>{m.content && <button className="copy-button" onClick={() => void copy(m)}>{copied === m.id ? <Check size={13}/> : <Copy size={13}/>} {copied === m.id ? "Copied" : "Copy"}</button>}</div></article>)}<div ref={bottom}/></div>
        <div className="composer">{attachment && <div className="attachment-chip"><FileText size={14}/>Text files attached<button onClick={() => setAttachment("")}><X size={13}/></button></div>}<textarea rows={2} value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={onKey} placeholder="Message Better…"/><div className="composer-bottom"><div className="composer-tools"><button className="tool-button" onClick={() => document.getElementById("chat-files")?.click()}><Plus size={16}/><span>Attach</span></button><button className="tool-button" onClick={() => notify("Tool integrations are not connected yet.")}><Zap size={15}/><span>Tools</span></button><button className="tool-button" onClick={() => notify("Voice input is planned.")}><AudioLines size={16}/><span>Voice</span></button></div><button className="send-button" disabled={(!prompt.trim() && !attachment) || busy} onClick={() => void send()}>{busy ? "…" : <ArrowUp size={18}/>}</button></div></div><input id="chat-files" hidden type="file" multiple onChange={attach}/><p className="chat-footnote">Better can make mistakes. Verify important information.</p></section> : <section className="content"><div className="welcome"><div className="eyebrow"><Sparkles size={14}/>A clearer space to think</div><h1 className="headline">Good to have you here.<br/><span>What are we working on?</span></h1><p className="subheadline">One workspace for ideas, research, code, and everything in between.</p><div className="composer">{attachment && <div className="attachment-chip"><FileText size={14}/>Text files attached<button onClick={() => setAttachment("")}><X size={13}/></button></div>}<textarea rows={2} value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={onKey} placeholder="Message Better…"/><div className="composer-bottom"><div className="composer-tools"><button className="tool-button" onClick={() => document.getElementById("home-files")?.click()}><Plus size={16}/><span>Attach</span></button><button className="tool-button" onClick={() => notify("Tool integrations are not connected yet.")}><Zap size={15}/><span>Tools</span></button><button className="tool-button" onClick={() => notify("Voice input is planned.")}><AudioLines size={16}/><span>Voice</span></button></div><button className="send-button" disabled={(!prompt.trim() && !attachment) || busy} onClick={() => void send()}><ArrowUp size={18}/></button></div></div><input id="home-files" hidden type="file" multiple onChange={attach}/><div className="suggestion-grid">{suggestions.map(({ icon: Icon, title, desc }) => <button className="suggestion" key={title} onClick={() => setPrompt(title + ": ")}><Icon size={17}/><span><strong>{title}</strong><span>{desc}</span></span></button>)}</div><p className="disclaimer">{session.sharing ? "Using your ChatGPT plan · Chats saved in this browser." : "Chats are saved in this browser · Connect ChatGPT in the local desktop app to reply."}</p></div></section>}
    </main>{toast && <div role="status" className="toast">{toast}</div>}
  </div>;
}
