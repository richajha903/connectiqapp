import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Avatar from "../components/Avatar";
import Icon from "../components/Icon";
import { fetchChats, openChat, sendMessage, closeChat } from "../store/chatSlice";
import { fetchSmartReplies, summarizeChat, clearSummary } from "../store/aiSlice";
import { formatTime, timeAgo } from "../utils/format";

const tones = ["Friendly", "Funny", "Professional"];

export default function Chat() {
  const dispatch = useDispatch();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const { chats, activeUser, messages, onlineUsers } = useSelector((state) => state.chat);
  const { replies, summary, loading: loadingAI, chatError: aiError } = useSelector((state) => state.ai);
  const isOnline = (id) => onlineUsers.includes(id);

  // Inputs
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [tone, setTone] = useState("Friendly");
  const bottomRef = useRef(null);

  const filteredChats = chats.filter((c) => c.user.name.toLowerCase().includes(search.toLowerCase()));

  // On page load: get chats. Came from a profile "Message" button? Open that chat.
  useEffect(() => {
    dispatch(fetchChats());
    if (location.state?.chatUser) dispatch(openChat(location.state.chatUser));
  }, [dispatch, location.state]);

  // Always scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, summary]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    dispatch(sendMessage({ userId: activeUser._id, text }));
    setText("");
  };

  return (
    <div className="chat-page">
      {/* ---------- Conversation list (on mobile: hidden while a chat is open) ---------- */}
      <aside className={`conversation-panel ${activeUser ? "is-hidden-on-mobile" : ""}`}>
        <div className="conversation-panel-header">
          <h1 className="page-title">Messages</h1>
          <label className="input chat-search">
            <Icon name="search" className="icon-xs search-icon" />
            <input placeholder="Search chats" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>

        <ul className="conversation-list">
          {chats.length === 0 && (
            <li className="helper-text chat-list-empty">No chats yet. Open someone's profile and tap "Message" 💬</li>
          )}
          {filteredChats.map((c) => (
            <li key={c._id}>
              <button
                onClick={() => dispatch(openChat(c.user))}
                className={`conversation-item ${c.user._id === activeUser?._id ? "is-active" : ""}`}
              >
                <Avatar src={c.user.avatar} size="md" online={isOnline(c.user._id)} />
                <div className="conversation-info">
                  <div className="conversation-top-row">
                    <p className="user-name">{c.user.name}</p>
                    <span className="conversation-time">{timeAgo(c.updatedAt)}</span>
                  </div>
                  <div className="conversation-bottom-row">
                    <p className="last-message">
                      {c.lastMessage?.sender === user._id && "You: "}
                      {c.lastMessage?.text}
                    </p>
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* ---------- Chat window ---------- */}
      {activeUser ? (
        <section className="chat-window">
          {/* Header */}
          <div className="chat-header">
            <button onClick={() => dispatch(closeChat())} className="btn btn-ghost btn-sm btn-circle chat-back-button">
              <Icon name="back" className="icon-sm" />
            </button>
            <Avatar src={activeUser.avatar} online={isOnline(activeUser._id)} />
            <div className="chat-contact">
              <p className="user-name">{activeUser.name}</p>
              <p className={`contact-status ${isOnline(activeUser._id) ? "is-online" : ""}`}>
                {isOnline(activeUser._id) ? "● Online" : "Offline"}
              </p>
            </div>
            <button
              onClick={() => dispatch(summarizeChat(activeUser._id))}
              className="btn btn-sm btn-soft btn-primary summarize-button"
              disabled={loadingAI === "summary"}
            >
              {loadingAI === "summary" ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Icon name="sparkles" className="icon-xs" />
              )}
              <span className="summarize-label">Summarize</span>
            </button>
          </div>

          {/* Messages */}
          <div className="message-list">
            {messages.map((m) => (
              <div key={m._id} className={`chat ${m.sender === user._id ? "chat-end" : "chat-start"}`}>
                <div className="chat-image">
                  <Avatar src={m.sender === user._id ? user.avatar : activeUser.avatar} size="xs" />
                </div>
                <div className={`chat-bubble ${m.sender === user._id ? "chat-bubble-primary" : "message-bubble-received"}`}>
                  {m.text}
                </div>
                <div className="chat-footer message-time">{formatTime(m.createdAt)}</div>
              </div>
            ))}

            {/* AI Summary card */}
            {summary.length > 0 && (
              <div className="ai-summary-card">
                <div className="ai-summary-header">
                  <p className="ai-label">
                    <Icon name="sparkles" className="icon-sm" /> AI Chat Summary
                  </p>
                  <button onClick={() => dispatch(clearSummary())} className="btn btn-ghost btn-xs btn-circle">✕</button>
                </div>
                <ul className="ai-summary-list">
                  {summary.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* AI Smart Replies */}
          <div className="smart-reply-bar">
            <div className="smart-reply-controls">
              <span className="ai-label">
                <Icon name="sparkles" className="icon-xs" /> Smart Reply
              </span>
              <div className="join">
                {tones.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTone(t)}
                    className={`btn btn-xs join-item ${tone === t ? "btn-primary" : ""}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button onClick={() => dispatch(fetchSmartReplies({ userId: activeUser._id, tone }))} className="btn btn-xs btn-secondary" disabled={loadingAI === "replies"}>
                {loadingAI === "replies" ? <span className="loading loading-dots loading-xs" /> : "Suggest"}
              </button>
            </div>
            {aiError && <p className="form-error">{aiError}</p>}

            {replies.length > 0 && (
              <div className="smart-reply-list">
                {replies.map((r) => (
                  <button key={r} onClick={() => setText(r)} className="btn btn-sm btn-outline btn-primary smart-reply-chip">
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="message-form">
            <input
              className="input message-input"
              placeholder="Type a message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button className="btn btn-primary btn-circle" disabled={!text.trim()}>
              <Icon name="send" className="icon-sm" />
            </button>
          </form>
        </section>
      ) : (
        /* Empty state (desktop, when no chat is selected) */
        <section className="chat-empty-state">
          <div className="chat-empty-icon">
            <Icon name="chat" className="icon-xl" />
          </div>
          <h2 className="chat-empty-title">Your messages</h2>
          <p className="helper-text">Select a conversation to start chatting</p>
        </section>
      )}
    </div>
  );
}
