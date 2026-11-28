"use client";

import { useState } from "react";
import {
  AudioLines, BookOpen, Check, ChevronDown, Code2, Compass, FileText,
  FolderKanban, Globe2, ImagePlus, Menu, MessageSquare, MoreHorizontal,
  PanelLeftClose, Plus, Search, Settings2, Sparkles, ArrowUp, X,
} from "lucide-react";

const recentChats = [
  "Building my AI application",
  "Nour 1 phone development",
  "Swedish geography revision",
  "Vitreous browser settings",
];

const suggestions = [
  { icon: Code2, title: "Write and debug code", text: "Build something, investigate a bug, or review code." },
  { icon: Globe2, title: "Research a topic", text: "Explore a subject and organize what matters." },
  { icon: FileText, title: "Work with documents", text: "Summarize, compare, and extract information." },
  { icon: ImagePlus, title: "Understand an image", text: "Ask questions about an image or visual idea." },
];

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [toast, setToast] = useState("");
  const [activeNav, setActiveNav] = useState("Chats");

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  function startNewChat() {
    setPrompt("");
    setActiveNav("Chats");
    setSidebarOpen(false);
    notify("New conversation ready. AI connection is the next milestone.");
  }

  function sendMessage() {
    if (!prompt.trim()) return;
    notify("The chat interface is ready; the AI engine has not been connected yet.");
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 19, border: 0, background: "rgba(0,0,0,.48)" }} />}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="brand-row">
          <div className="brand"><span className="brand-mark"><Sparkles size={16} /></span>better<span style={{ color: "var(--accent)" }}>.</span></div>
          <button className="icon-button" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}><PanelLeftClose size={17} /></button>
        </div>
        <button className="new-chat" onClick={startNewChat}><Plus size={16} /> New chat</button>

        <div className="sidebar-section">
          <div className="nav-list">
            {[
              { label: "Chats", icon: MessageSquare },
              { label: "Search", icon: Search },
              { label: "Projects", icon: FolderKanban },
              { label: "Explore tools", icon: Compass },
            ].map(({ label, icon: Icon }) => (
              <button key={label} className={`nav-button ${activeNav === label ? "active" : ""}`} onClick={() => { setActiveNav(label); setSidebarOpen(false); if (label !== "Chats") notify(`${label} will be added in a later milestone.`); }}>
                <Icon size={16} strokeWidth={1.8} /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-section">
          <div className="section-label">Recent</div>
          <div className="nav-list">
            {recentChats.map((chat) => <button key={chat} className="chat-link" onClick={() => notify("Conversation history is not connected yet.")}>{chat}</button>)}
          </div>
        </div>

        <div className="sidebar-spacer" />
        <div className="nav-list" style={{ marginBottom: 9 }}>
          <button className="nav-button" onClick={() => notify("Settings are coming in a later milestone.")}><Settings2 size={16} /> Settings</button>
          <button className="nav-button" onClick={() => notify("Help centre is coming soon.")}><BookOpen size={16} /> Help</button>
        </div>
        <button className="profile-button" onClick={() => notify("Account connection is not configured yet.")}>
          <span className="avatar">Y</span>
          <span className="profile-meta"><span className="profile-name">Your workspace</span><span className="profile-plan">Account not connected</span></span>
          <MoreHorizontal size={17} color="var(--muted)" />
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={19} /></button>
            <span className="workspace-label">Workspace</span>
            <button className="model-button" onClick={() => notify("Model selection will appear after the AI connection is implemented.")}>
              <span className="status-dot" /> Model selection <ChevronDown size={14} />
            </button>
          </div>
          <div className="topbar-right">
            <button className="icon-button" aria-label="More options" onClick={() => notify("More workspace options coming soon.")}><MoreHorizontal size={19} /></button>
          </div>
        </header>

        <section className="content">
          <div className="welcome">
            <div className="eyebrow"><Sparkles size={14} /> A clearer space to think</div>
            <h1 className="headline">Good to have you here.<br /><span>What are we working on?</span></h1>
            <p className="subheadline">One workspace for ideas, research, code, and everything in between.</p>

            <div className="composer">
              <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Message Better..." aria-label="Write a message" />
              <div className="composer-bottom">
                <div className="composer-tools">
                  <button className="tool-button" onClick={() => notify("File attachments are not connected yet.")}><Plus size={16} /><span>Attach</span></button>
                  <button className="tool-button" onClick={() => notify("Tool integrations are coming in a later milestone.")}><Sparkles size={15} /><span>Tools</span></button>
                  <button className="tool-button" onClick={() => notify("Voice input is coming in a later milestone.")}><AudioLines size={16} /><span>Voice</span></button>
                </div>
                <button className="send-button" aria-label="Send message" disabled={!prompt.trim()} onClick={sendMessage}><ArrowUp size={18} /></button>
              </div>
            </div>

            <div className="suggestion-grid">
              {suggestions.map(({ icon: Icon, title, text }) => (
                <button className="suggestion" key={title} onClick={() => setPrompt(title + ": ")}>
                  <Icon size={17} />
                  <span><strong>{title}</strong><span>{text}</span></span>
                </button>
              ))}
            </div>
            <p className="disclaimer">Early preview · AI, accounts, history, and integrations are not connected yet.</p>
          </div>
        </section>
      </main>
      {toast && <div role="status" className="toast">{toast}</div>}
    </div>
  );
}
