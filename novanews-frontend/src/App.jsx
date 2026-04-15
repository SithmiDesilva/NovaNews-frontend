import { useState } from "react";

const TOPICS = ["AI", "Technology", "Business", "Science", "World", "Finance"];

const TOPIC_COLORS = {
  AI:          { bg: "#EEEDFE", text: "#3C3489", border: "#AFA9EC", dot: "#7F77DD" },
  Technology:  { bg: "#E6F1FB", text: "#185FA5", border: "#85B7EB", dot: "#378ADD" },
  Business:    { bg: "#EAF3DE", text: "#3B6D11", border: "#97C459", dot: "#639922" },
  Science:     { bg: "#E1F5EE", text: "#0F6E56", border: "#5DCAA5", dot: "#1D9E75" },
  World:       { bg: "#FAEEDA", text: "#854F0B", border: "#EF9F27", dot: "#BA7517" },
  Finance:     { bg: "#FAECE7", text: "#993C1D", border: "#F0997B", dot: "#D85A30" },
};

function getColors(topic) {
  return TOPIC_COLORS[topic] || { bg: "#F1EFE8", text: "#444441", border: "#B4B2A9", dot: "#888780" };
}

// ── Expandable Topic Summary Box ──────────────────────────────────────────────
function TopicSummaryBox({ topic, summary, isExpanded, onToggle }) {
  const c = getColors(topic);
  const bullets = summary
    ? summary.split(/\n|(?<=\.)\s+/).map(s => s.trim()).filter(s => s.length > 20)
    : [];

  return (
    <div className="topic-summary-box" style={{ borderColor: c.border }}>
      <button
        className="topic-summary-header"
        onClick={onToggle}
        style={{ background: c.bg }}
        aria-expanded={isExpanded}
      >
        <div className="topic-summary-title">
          <span className="topic-dot" style={{ background: c.dot }} />
          <span style={{ color: c.text, fontWeight: 600, fontSize: "13px" }}>{topic}</span>
          <span className="topic-count" style={{ background: "rgba(0,0,0,0.06)", color: c.text }}>
            {bullets.length || "—"} points
          </span>
        </div>
        <span className={`chevron${isExpanded ? " open" : ""}`} style={{ color: c.text }}>▾</span>
      </button>

      {isExpanded && (
        <div className="topic-summary-body">
          {bullets.length === 0 ? (
            <p className="no-content">No summary available for this topic yet.</p>
          ) : (
            <ul className="bullet-list">
              {bullets.map((b, i) => (
                <li key={i} style={{ "--dot": c.dot }}>{b}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

// ── Headline Item ─────────────────────────────────────────────────────────────
function HeadlineItem({ article, topic }) {
  const c = getColors(topic);
  return (
    <a className="headline-item" href={article.url || "#"} target="_blank" rel="noreferrer">
      <div className="headline-meta">
        <span className="hl-badge" style={{ background: c.bg, color: c.text }}>{article.source || topic}</span>
        {article.date && <span className="hl-date">{article.date}</span>}
      </div>
      <p className="headline-title">{article.title}</p>
      {article.summary && <p className="headline-desc">{article.summary}</p>}
    </a>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [inputValue, setInputValue] = useState("");
  const [activeTopics, setActiveTopics] = useState([]);
  const [topicData, setTopicData] = useState({});
  const [expandedTopics, setExpandedTopics] = useState({});
  const [selectedHeadlineTopic, setSelectedHeadlineTopic] = useState(null);

  const fetchTopic = async (topic) => {
    setTopicData(prev => ({ ...prev, [topic]: { summary: "", articles: [], loading: true, error: "" } }));
    setExpandedTopics(prev => ({ ...prev, [topic]: true }));
    if (!selectedHeadlineTopic) setSelectedHeadlineTopic(topic);

    try {
      const res = await fetch(`http://127.0.0.1:8000/news?topic=${encodeURIComponent(topic)}`);
      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setTopicData(prev => ({
        ...prev,
        [topic]: { summary: data.summary || "", articles: data.articles || [], loading: false, error: "" }
      }));
    } catch {
      setTopicData(prev => ({
        ...prev,
        [topic]: { summary: "", articles: [], loading: false, error: "Failed to load. Check your backend." }
      }));
    }
  };

  const handleTagClick = (tag) => {
    if (activeTopics.includes(tag)) {
      const remaining = activeTopics.filter(t => t !== tag);
      setActiveTopics(remaining);
      if (selectedHeadlineTopic === tag) setSelectedHeadlineTopic(remaining[0] || null);
    } else {
      setActiveTopics(prev => [...prev, tag]);
      fetchTopic(tag);
      setSelectedHeadlineTopic(tag);
    }
  };

  const handleSearch = () => {
    const t = inputValue.trim();
    if (!t) return;
    if (!activeTopics.includes(t)) setActiveTopics(prev => [...prev, t]);
    fetchTopic(t);
    setSelectedHeadlineTopic(t);
  };

  const headlineData = selectedHeadlineTopic ? topicData[selectedHeadlineTopic] : null;
  const headlineArticles = headlineData?.articles || [];

  return (
    <div className="dashboard">

      {/* ── Header ── */}
      <div className="header">
        <div className="logo-icon">📰</div>
        <h1>NovaNews Dashboard</h1>
      </div>

      {/* ── Search ── */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search any topic…"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSearch()}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {/* ── Topic Tags ── */}
      <div className="tags">
        {TOPICS.map(tag => {
          const active = activeTopics.includes(tag);
          const c = getColors(tag);
          return (
            <span
              key={tag}
              className={`tag${active ? " active" : ""}`}
              style={active ? { background: c.bg, color: c.text, borderColor: c.border } : {}}
              onClick={() => handleTagClick(tag)}
            >
              {active && <span style={{ width: 6, height: 6, borderRadius: "50%", background: c.dot, display: "inline-block", marginRight: 6 }} />}
              {tag}
            </span>
          );
        })}
      </div>

      {/* ── Empty State ── */}
      {activeTopics.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📡</div>
          <p className="empty-title">Select topics to get started</p>
          <p className="empty-sub">Pick tags above or search a keyword to load topic summaries and headlines side by side.</p>
        </div>
      )}

      {/* ── Two-Panel Layout ── */}
      {activeTopics.length > 0 && (
        <div className="main-layout">

          {/* Left: Summaries */}
          <div className="summaries-panel">
            <div className="panel-header">
              <span className="panel-title">Topic Summaries</span>
              <span className="panel-count">{activeTopics.length} topic{activeTopics.length > 1 ? "s" : ""}</span>
            </div>
            <div className="summaries-list">
              {activeTopics.map(topic => {
                const data = topicData[topic];
                const c = getColors(topic);
                if (data?.loading) {
                  return (
                    <div key={topic} className="topic-summary-box skeleton" style={{ borderColor: c.border }}>
                      <div className="topic-summary-header" style={{ background: c.bg }}>
                        <div className="topic-summary-title">
                          <span className="topic-dot" style={{ background: c.dot }} />
                          <span style={{ color: c.text, fontWeight: 600, fontSize: "13px" }}>{topic}</span>
                        </div>
                        <span className="loading-dots"><span /><span /><span /></span>
                      </div>
                    </div>
                  );
                }
                return (
                  <TopicSummaryBox
                    key={topic}
                    topic={topic}
                    summary={data?.summary || ""}
                    isExpanded={!!expandedTopics[topic]}
                    onToggle={() => setExpandedTopics(prev => ({ ...prev, [topic]: !prev[topic] }))}
                  />
                );
              })}
            </div>
          </div>

          {/* Right: Headlines */}
          <div className="headlines-panel">
            <div className="panel-header">
              <span className="panel-title">Headlines</span>
              <div className="headline-tabs">
                {activeTopics.map(topic => {
                  const c = getColors(topic);
                  const active = selectedHeadlineTopic === topic;
                  return (
                    <button
                      key={topic}
                      className={`hl-tab${active ? " active" : ""}`}
                      style={active ? { background: c.bg, color: c.text, borderColor: c.border } : {}}
                      onClick={() => setSelectedHeadlineTopic(topic)}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="headlines-list">
              {headlineData?.loading && (
                <div className="panel-loading">
                  <div className="loading-dots large"><span /><span /><span /></div>
                  <p>Loading headlines…</p>
                </div>
              )}
              {headlineData?.error && <div className="error-box">{headlineData.error}</div>}
              {!headlineData?.loading && !headlineData?.error && headlineArticles.length === 0 && (
                <div className="panel-empty">No headlines found for <strong>{selectedHeadlineTopic}</strong>.</div>
              )}
              {headlineArticles.map((article, i) => (
                <HeadlineItem key={i} article={article} topic={selectedHeadlineTopic} />
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
