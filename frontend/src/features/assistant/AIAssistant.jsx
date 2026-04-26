import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { assistantAPI } from '../../utils/api';
import { Link } from 'react-router-dom';
import {
  MdSend,
  MdAutoAwesome,
  MdLocationOn,
  MdWarning,
  MdFireplace,
  MdDeleteSweep,
  MdOutlineWaves,
  MdRefresh,
  MdContentCopy,
  MdDone,
  MdExpandMore,
  MdExpandLess,
  MdOutlineHistory,
  MdDeleteOutline,
  MdClose,
  MdEdit,
} from 'react-icons/md';
import { FiAlertTriangle, FiSearch, FiFileText } from 'react-icons/fi';

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_HISTORY_ITEMS = 50;

const ALERT_COLORS = {
  fire: 'bg-red-100 text-red-700 border-red-200',
  deforestation: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  mining: 'bg-amber-100 text-amber-700 border-amber-200',
  pollution: 'bg-purple-100 text-purple-700 border-purple-200',
  inland_fishing_risk: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  coastal_fishing: 'bg-blue-100 text-blue-700 border-blue-200',
};

const ALERT_DOT_CLR = {
  fire: 'bg-red-500',
  deforestation: 'bg-emerald-500',
  mining: 'bg-amber-500',
  pollution: 'bg-purple-500',
  inland_fishing_risk: 'bg-cyan-500',
  coastal_fishing: 'bg-blue-500',
};

const SEV_CLR = {
  low: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  medium: 'bg-amber-50 text-amber-700 border border-amber-200',
  high: 'bg-red-50 text-red-700 border border-red-200',
  critical: 'bg-red-100 text-red-800 border border-red-300 font-black',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Lightweight markdown-ish renderer (bold, headings, bullets) */
const renderMessage = (text) => {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    if (line.startsWith('## ')) {
      return (
        <h2 key={i} className="text-base font-black text-foreground font-display uppercase tracking-tight mt-3 mb-1">
          {line.slice(3)}
        </h2>
      );
    }
    if (line.startsWith('### ')) {
      return (
        <h3 key={i} className="text-sm font-black text-foreground/80 font-display uppercase tracking-tight mt-2 mb-0.5">
          {line.slice(4)}
        </h3>
      );
    }
    if (line.startsWith('  • ')) {
      const inner = line.slice(4).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      return (
        <div key={i} className="flex items-start gap-2 my-0.5">
          <span className="text-primary mt-0.5 flex-shrink-0">•</span>
          <span className="text-sm" dangerouslySetInnerHTML={{ __html: inner }} />
        </div>
      );
    }
    if (line.trim() === '') {
      return <div key={i} className="h-2" />;
    }
    // Bold inline
    const html = line.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-bold text-foreground">$1</strong>');
    return (
      <p key={i} className="text-sm leading-relaxed my-0.5" dangerouslySetInnerHTML={{ __html: html }} />
    );
  });
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function AIAssistant() {
  const { t, i18n } = useTranslation();
  const { currentUser } = useAuth();
  const lang = i18n.language?.split('-')[0] === 'fr' ? 'fr' : 'en';

  // ── State ──────────────────────────────────────────────────────────────────
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [collapsedAlerts, setCollapsedAlerts] = useState({});
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);   // [{id, title, messages, date}]
  const [activeSessionId, setActiveSessionId] = useState(null);

  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);

  // ── Load history from backend on mount ────────────────────────────────
  const fetchHistory = useCallback(async () => {
    try {
      const res = await assistantAPI.getHistory();
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // ── Fetch suggestions ──────────────────────────────────────────────────────
  useEffect(() => {
    assistantAPI.getSuggestions()
      .then(r => setSuggestions(r.data.suggestions || []))
      .catch(() => { });
  }, []);

  // ── Auto-scroll ────────────────────────────────────────────────────────────
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // ── Session persistence handled by backend ───────────────────────────────
  // (We removed the persistSession useEffect and function as backend does it)

  // ── Textarea auto-resize ─────────────────────────────────────────────────
  const handleInputChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  };

  // ── Send a message ────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text) => {
    const query = (text || input).trim();
    if (!query || loading) return;

    // Start a new session if needed
    const sessionId = activeSessionId || `session_${Date.now()}`;
    if (!activeSessionId) setActiveSessionId(sessionId);

    const userMsg = { id: `u_${Date.now()}`, role: 'user', content: query };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setLoading(true);

    try {
      const res = await assistantAPI.query({
        message: query,
        lang,
        conversation_id: (typeof activeSessionId === 'number') ? activeSessionId : null
      });
      const data = res.data;
      if (data.conversation_id) setActiveSessionId(data.conversation_id);
      const aiMsg = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        mode: data.mode,
        message: data.message,
        alertCount: data.alert_count,
        alerts: data.alerts || [],
        mapHints: data.map_hints,
        sources: data.data_sources || [],
        error: data.error,
      };
      setMessages(prev => [...prev, aiMsg]);
    } finally {
      setLoading(false);
      fetchHistory();
    }
  }, [input, loading, activeSessionId, lang, t, fetchHistory]);

  // ── Keyboard shortcut ──────────────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Clear current chat (start fresh) ──────────────────────────────────────
  const clearChat = () => {
    setMessages([]);
    setActiveSessionId(null);
    setCollapsedAlerts({});
  };

  // ── Load a past session ───────────────────────────────────────────────────
  const loadSession = async (session) => {
    setLoading(true);
    try {
      const res = await assistantAPI.getConversation(session.id);
      const data = res.data;

      // Convert backend message format to frontend format
      const mappedMessages = data.messages.map(m => {
        if (m.role === 'user') return m;
        return {
          id: m.id,
          role: 'assistant',
          mode: m.mode,
          message: m.content,
          alertCount: m.data?.alert_count || 0,
          alerts: m.data?.alerts || [],
          mapHints: m.data?.map_hints,
          sources: m.data?.data_sources || [],
          error: m.data?.error
        };
      });

      setMessages(mappedMessages);
      setActiveSessionId(session.id);
      setShowHistory(false);
      setCollapsedAlerts({});
    } catch (err) {
      console.error('Failed to load session', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Delete a session from history ─────────────────────────────────────────
  const deleteSession = async (e, sessionId) => {
    e.stopPropagation();
    try {
      await assistantAPI.deleteConversation(sessionId);
      setHistory(prev => prev.filter(h => h.id !== sessionId));
      if (activeSessionId === sessionId) clearChat();
    } catch (err) {
      console.error('Failed to delete session', err);
    }
  };

  // ── Clear all history ─────────────────────────────────────────────────────
  const clearAllHistory = async () => {
    if (!window.confirm(t('assistant.confirm_clear_all', 'Are you sure you want to delete all conversations?'))) return;

    setLoading(true);
    try {
      for (const session of history) {
        await assistantAPI.deleteConversation(session.id);
      }
      setHistory([]);
      clearChat();
    } catch (err) {
      console.error('Failed to clear history', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Copy message to clipboard ─────────────────────────────────────────────
  const copyMessage = async (id, text) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // ── Toggle alert list ─────────────────────────────────────────────────────
  const toggleAlerts = (id) =>
    setCollapsedAlerts(prev => ({ ...prev, [id]: !prev[id] }));

  // ── Mode badge info ───────────────────────────────────────────────────────
  const modeConfig = {
    query: { label: t('assistant.mode_query', 'Query'), icon: <FiSearch />, cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
    investigation: { label: t('assistant.mode_investigation', 'Investigation'), icon: <FiAlertTriangle />, cls: 'bg-amber-50 text-amber-700 border border-amber-200' },
    report: { label: t('assistant.mode_report', 'Report'), icon: <FiFileText />, cls: 'bg-indigo-50 text-indigo-700 border border-indigo-200' },
  };

  // ── Translation helper ─────────────────────────────────────────────────────
  const getTranslated = (val, langCode = window?.localStorage?.getItem('i18nextLng')?.split('-')[0] || 'en') => {
    if (!val || val === 'null' || val === 'undefined') return '';
    if (typeof val === 'string') {
      if (val === '{"en": "", "fr": ""}' || val === '{"en":"","fr":""}') return '';
      try {
        const parsed = JSON.parse(val);
        if (!parsed) return '';
        if (typeof parsed === 'object') {
          const translated = parsed[langCode] || parsed['en'] || Object.values(parsed)[0];
          return (translated && translated.trim && translated.trim() !== '') ? translated : '';
        }
        return parsed;
      } catch (e) {
        return val.trim() !== '' ? val : '';
      }
    }
    if (typeof val === 'object') {
      const translated = val[langCode] || val['en'] || Object.values(val)[0];
      return (translated && translated.trim && translated.trim() !== '') ? translated : '';
    }
    return val;
  };


  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] lg:h-[calc(100vh-2.5rem)] overflow-hidden animate-visible">

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 glass-card rounded-none lg:rounded-[2rem] border-b border-border/30 px-5 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl flex-shrink-0">
            <MdAutoAwesome />
          </div>
          <div>
            <h1 className="text-lg font-black font-display text-foreground uppercase tracking-tight m-0 leading-none">
              {t('assistant.title', 'AI Assistant')}
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-0.5">
              {t('assistant.real_data', 'Real data · Zero fiction')}
              {currentUser?.country_name && (
                <span className="ml-2 text-primary">{getTranslated(currentUser.country_name)}</span>
              )}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {/* Mode pills (desktop only) */}
          <div className="hidden lg:flex items-center gap-2">
            {Object.entries(modeConfig).map(([key, cfg]) => (
              <span key={key} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${cfg.cls}`}>
                <span className="text-[10px]">{cfg.icon}</span>{cfg.label}
              </span>
            ))}
          </div>

          {/* History button */}
          <button
            onClick={() => setShowHistory(!showHistory)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border ${showHistory ? 'bg-primary text-white border-primary' : 'bg-muted/50 text-muted-foreground border-border hover:border-primary/30 hover:text-primary'}`}
            title={t('assistant.history', 'History')}
          >
            <MdOutlineHistory className="text-base" />
            <span className="hidden sm:inline">{t('assistant.history', 'History')}</span>
            {history.length > 0 && (
              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${showHistory ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary'}`}>
                {history.length}
              </span>
            )}
          </button>

          {/* Clear current chat */}
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-widest bg-muted/50 text-muted-foreground border border-border hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all"
              title={t('assistant.clear', 'Clear chat')}
            >
              <MdDeleteSweep className="text-base" />
              <span className="hidden sm:inline">{t('assistant.clear', 'Clear')}</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Body: History panel + Chat ────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* ── Conversation History Panel ─────────────────────────────────── */}
        {showHistory && (
          <div className="w-72 flex-shrink-0 border-r border-border/30 flex flex-col bg-background/50 backdrop-blur-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/30">
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                {t('assistant.past_conversations', 'Conversations')}
              </span>
              <div className="flex items-center gap-2">
                {history.length > 0 && (
                  <button
                    onClick={clearAllHistory}
                    className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-600 transition-colors"
                    title={t('assistant.clear_all', 'Clear all')}
                  >
                    {t('assistant.clear_all', 'Clear all')}
                  </button>
                )}
                <button onClick={() => setShowHistory(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <MdClose className="text-base" />
                </button>
              </div>
            </div>

            {/* New chat button */}
            <button
              onClick={clearChat}
              className="m-3 py-2.5 px-4 btn-premium rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <MdAutoAwesome className="text-sm" />
              {t('assistant.new_conversation', 'New Chat')}
            </button>

            {/* History list */}
            <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-2">
              {history.length === 0 ? (
                <div className="text-center py-10">
                  <MdOutlineHistory className="text-4xl text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground font-medium">
                    {t('assistant.no_history', 'No past conversations yet')}
                  </p>
                </div>
              ) : (
                history.map(session => (
                  <button
                    key={session.id}
                    onClick={() => loadSession(session)}
                    className={`w-full text-left p-3 rounded-2xl border transition-all group relative ${activeSessionId === session.id
                      ? 'bg-primary/5 border-primary/30 text-primary'
                      : 'bg-white border-border/30 text-foreground hover:border-primary/20 hover:bg-muted/30'
                      }`}
                  >
                    <p className="text-xs font-bold leading-snug line-clamp-2 pr-5">{session.title}</p>
                    <p className="text-[9px] text-muted-foreground mt-1 font-medium">
                      {new Date(session.updated_at).toLocaleDateString()}
                    </p>
                    <button
                      onClick={(e) => deleteSession(e, session.id)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 transition-all"
                    >
                      <MdDeleteOutline className="text-sm" />
                    </button>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── Chat area ──────────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-4 lg:px-6 py-4 space-y-4">

            {/* Welcome screen */}
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-full py-12 gap-6 text-center">
                <div className="w-20 h-20 rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary text-4xl animate-float shadow-lg shadow-primary/10">
                  <MdAutoAwesome />
                </div>
                <div>
                  <h2 className="text-2xl font-black font-display text-foreground uppercase tracking-tight m-0">
                    {t('assistant.welcome_title', 'Environmental Intelligence Ready')}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
                    {t('assistant.welcome_desc', 'Ask about alerts, request investigations, or generate reports. All answers come from verified database records.')}
                  </p>
                </div>

                {/* Mode cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-xl mt-2">
                  {Object.entries(modeConfig).map(([key, cfg]) => (
                    <button
                      key={key}
                      onClick={() => suggestions.length > 0 && sendMessage(
                        key === 'query' ? suggestions[0] :
                          key === 'investigation' ? (suggestions.find(s => s.toLowerCase().includes('invest')) || suggestions[1] || suggestions[0]) :
                            (suggestions.find(s => s.toLowerCase().includes('report')) || suggestions[suggestions.length - 1] || suggestions[0])
                      )}
                      className="glass-card p-4 text-center hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base mx-auto mb-2 ${cfg.cls}`}>
                        {cfg.icon}
                      </div>
                      <p className="text-xs font-black uppercase tracking-widest text-foreground">{cfg.label}</p>
                      <p className="text-[9px] text-muted-foreground mt-1 font-medium">
                        {key === 'query' && t('assistant.mode_query_desc', 'Search alerts')}
                        {key === 'investigation' && t('assistant.mode_investigation_desc', 'Deep analysis')}
                        {key === 'report' && t('assistant.mode_report_desc', 'Regional summary')}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Suggestions */}
                {suggestions.length > 0 && (
                  <div className="w-full">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                      {t('assistant.try_asking', 'Try asking')}
                    </p>
                    <div className="w-full flex flex-wrap gap-2 justify-center">
                      {suggestions.slice(0, 5).map((s, i) => (
                        <button
                          key={i}
                          onClick={() => sendMessage(s)}
                          className="glass px-4 py-2 rounded-2xl text-xs font-semibold text-foreground hover:text-primary hover:border-primary/30 transition-all duration-200"
                        >
                          {s.length > 45 ? s.slice(0, 45) + '…' : s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Messages */}
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-visible`}
              >
                {msg.role === 'user' ? (
                  /* User bubble */
                  <div className="group flex flex-col items-end gap-1 max-w-[75%]">
                    <div className="bg-nature-gradient-solid text-white rounded-3xl rounded-br-sm px-5 py-3 text-sm leading-relaxed shadow-lg shadow-primary/20">
                      {msg.content}
                    </div>
                    <button
                      onClick={() => {
                        setInput(msg.content);
                        if (textareaRef.current) {
                          textareaRef.current.focus();
                          textareaRef.current.style.height = 'auto';
                          textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
                        }
                      }}
                      className="opacity-0 group-hover:opacity-100 flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-all"
                      title={t('assistant.edit_reask', 'Edit & Re-ask')}
                    >
                      <MdEdit className="text-xs" />
                      {t('assistant.edit', 'Edit')}
                    </button>
                  </div>
                ) : (
                  /* AI bubble */
                  <div className="max-w-[90%] lg:max-w-[80%] glass-card rounded-3xl rounded-bl-sm p-4 lg:p-5 space-y-3">
                    {/* Mode badge + copy */}
                    <div className="flex items-center justify-between gap-2">
                      {modeConfig[msg.mode] && (
                        <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${modeConfig[msg.mode].cls}`}>
                          <span className="text-[10px]">{modeConfig[msg.mode].icon}</span>
                          {modeConfig[msg.mode].label}
                        </span>
                      )}
                      <button
                        onClick={() => copyMessage(msg.id, msg.message)}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
                      >
                        {copiedId === msg.id
                          ? <><MdDone className="text-sm text-emerald-500" />{t('assistant.copied', 'Copied')}</>
                          : <><MdContentCopy className="text-sm" />{t('assistant.copy', 'Copy')}</>
                        }
                      </button>
                    </div>

                    {/* Message body */}
                    <div className={`space-y-0.5 ${msg.error ? 'text-red-600' : 'text-foreground/90'}`}>
                      {renderMessage(msg.message)}
                    </div>

                    {/* Alert count chip */}
                    {msg.alertCount > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-muted/60 border border-border/30 text-xs font-bold">
                          <MdWarning className="text-amber-500" />
                          <strong>{msg.alertCount}</strong>
                          <span className="text-muted-foreground">
                            {msg.alertCount === 1 ? t('assistant.alert_singular', 'alert') : t('assistant.alerts_found', 'alerts')}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Alert list (collapsible) */}
                    {msg.alerts && msg.alerts.length > 0 && (
                      <div className="border border-border/40 rounded-2xl overflow-hidden">
                        <button
                          className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-muted/30 transition-colors"
                          onClick={() => toggleAlerts(msg.id)}
                        >
                          <span className="text-xs font-bold text-muted-foreground">
                            📍 {msg.alerts.length} {t('assistant.locations_detected', 'locations detected')}
                          </span>
                          {collapsedAlerts[msg.id]
                            ? <MdExpandMore className="text-muted-foreground" />
                            : <MdExpandLess className="text-muted-foreground" />
                          }
                        </button>

                        {!collapsedAlerts[msg.id] && (
                          <div className="divide-y divide-border/30 max-h-52 overflow-y-auto">
                            {msg.alerts.slice(0, 10).map(a => (
                              <div key={a.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/20 transition-colors">
                                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${ALERT_DOT_CLR[a.type] || 'bg-muted-foreground'}`} />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-foreground truncate">
                                    {a.location_name || a.type?.replace(/_/g, ' ')}
                                  </p>
                                  <p className="text-[10px] text-muted-foreground">
                                    {a.country && <span>{a.country} · </span>}
                                    {a.timestamp ? new Date(a.timestamp).toLocaleDateString() : ''}
                                  </p>
                                </div>
                                {a.severity && (
                                  <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${SEV_CLR[a.severity] || 'bg-muted text-muted-foreground'}`}>
                                    {a.severity}
                                  </span>
                                )}
                                <Link
                                  to={`/alerts/${a.id}`}
                                  className="text-[10px] font-black text-primary hover:underline flex-shrink-0"
                                >
                                  →
                                </Link>
                              </div>
                            ))}
                            {msg.alerts.length > 10 && (
                              <div className="px-4 py-2 text-center text-[10px] text-muted-foreground font-medium">
                                + {msg.alerts.length - 10} {t('assistant.more_alerts', 'more alerts')} ·{' '}
                                <Link to="/alerts" className="text-primary font-bold hover:underline">
                                  {t('assistant.view_all_alerts', 'View all')}
                                </Link>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Map hint */}
                    {msg.mapHints && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-primary/5 border border-primary/20 text-xs text-primary font-medium">
                        <MdLocationOn className="text-base flex-shrink-0" />
                        <span>
                          {t('assistant.alerts_centered', 'Alerts centered at')}{' '}
                          <strong>{msg.mapHints.center_lat}°, {msg.mapHints.center_lon}°</strong>
                          {' '}·{' '}
                          <Link to="/map" className="font-black hover:underline">
                            {t('assistant.view_on_map', 'View on Map →')}
                          </Link>
                        </span>
                      </div>
                    )}

                    {/* Data sources */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {msg.sources.slice(0, 4).map((s, i) => (
                          <span key={i} className="text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-muted/60 border border-border/30 text-muted-foreground">
                            📡 {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Thinking indicator */}
            {loading && (
              <div className="flex justify-start animate-visible">
                <div className="glass-card rounded-3xl rounded-bl-sm px-5 py-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                    {t('assistant.thinking', 'Querying satellite data...')}
                  </p>
                  <div className="flex gap-1.5">
                    {[0, 1, 2].map(i => (
                      <div
                        key={i}
                        className="w-2 h-2 rounded-full bg-primary animate-bounce"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* ── Input area ─────────────────────────────────────────────────── */}
          <div className="flex-shrink-0 border-t border-border/30 p-4 glass">

            {/* Inline suggestion chips (shown only when no messages) */}
            {/* {messages.length === 0 && suggestions.length > 0 && (
              <div className="flex gap-2 flex-wrap mb-3">
                {suggestions.slice(0, 4).map((s, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(s)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold border border-border/40 bg-white text-muted-foreground hover:text-primary hover:border-primary/30 transition-all shadow-sm"
                  >
                    <span className="text-primary text-[10px]">⚡</span>
                    {s.length > 38 ? s.slice(0, 38) + '…' : s}
                  </button>
                ))}
              </div>
            )} */}

            {/* Text input row */}
            <div className="flex items-center gap-3 bg-white border border-border/40 rounded-3xl px-4 py-3 shadow-sm focus-within:border-primary/30 focus-within:ring-2 focus-within:ring-primary/10 transition-all">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={t('assistant.placeholder', 'Ask about alerts, investigate threats, or generate reports…')}
                rows={1}
                disabled={loading}
                className="flex-1 bg-transparent border-none outline-none resize-none text-sm text-foreground placeholder:text-muted-foreground/60 font-medium max-h-28 overflow-y-auto"
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all bg-primary disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
                title={t('assistant.send', 'Send')}
              >
                {loading
                  ? <MdRefresh className="text-white text-lg animate-spin" />
                  : <MdSend className="text-white text-base" />
                }
              </button>
            </div>

            <p className="text-center text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest mt-2.5">
              {t('assistant.footer_note', 'TevaGuard Database · Country-scoped · Role-restricted')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
