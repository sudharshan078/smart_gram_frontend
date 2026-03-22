import React, { useContext, useEffect, useRef, useState } from 'react';
import { ChatContext } from '../context/ChatContext';
import { AuthContext } from '../context/AuthContext';
import InputBox from './InputBox';
import Message from './Message';
import {
    ArrowLeft, Sparkles, Brain, MessageCircle, SmilePlus, Loader2, X,
    ChevronDown, Globe, Clock, FileText, Bell, StickyNote, Bot,
    Users, Send, Info
} from 'lucide-react';

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?background=059669&color=fff&size=128&name=";

const LANGUAGES = [
    { code: 'en', label: '🇬🇧 English' }, { code: 'hi', label: '🇮🇳 Hindi' },
    { code: 'te', label: '🇮🇳 Telugu' }, { code: 'es', label: '🇪🇸 Spanish' },
    { code: 'fr', label: '🇫🇷 French' }, { code: 'de', label: '🇩🇪 German' },
    { code: 'ja', label: '🇯🇵 Japanese' }, { code: 'zh', label: '🇨🇳 Chinese' },
    { code: 'ar', label: '🇸🇦 Arabic' }, { code: 'pt', label: '🇵🇹 Portuguese' },
    { code: 'ru', label: '🇷🇺 Russian' }, { code: 'ko', label: '🇰🇷 Korean' },
];

const ChatWindow = ({ onShowChatInfo }) => {
    const {
        activeChat, messages, selectChat, typingUsers,
        smartReplies, chatSummary, sentiment, aiLoading, reminders, notes,
        fetchSmartReplies, fetchChatSummary, fetchSentiment, sendTextMessage,
        fetchReminders, fetchNotes, askAssistant
    } = useContext(ChatContext);
    const { user } = useContext(AuthContext);

    const endRef = useRef(null);
    const containerRef = useRef(null);
    const [showScrollBtn, setShowScrollBtn] = useState(false);
    const [showAiPanel, setShowAiPanel] = useState(false);
    const [aiTab, setAiTab] = useState('features');
    const [selectedLang, setSelectedLang] = useState('en');
    const [showLangDrop, setShowLangDrop] = useState(false);
    const [assistantInput, setAssistantInput] = useState('');
    const [assistantResult, setAssistantResult] = useState(null);
    const [sendingAssistant, setSendingAssistant] = useState(false);

    useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    useEffect(() => {
        const c = containerRef.current;
        if (!c) return;
        const fn = () => setShowScrollBtn(c.scrollHeight - c.scrollTop - c.clientHeight > 200);
        c.addEventListener('scroll', fn);
        return () => c.removeEventListener('scroll', fn);
    }, [activeChat]);

    useEffect(() => {
        if (aiTab === 'reminders') fetchReminders();
        if (aiTab === 'notes' && activeChat) fetchNotes(activeChat.id);
    }, [aiTab]);

    const getDateLabel = (ts) => {
        try {
            const d = new Date(ts);
            const diff = new Date().setHours(0,0,0,0) - new Date(d).setHours(0,0,0,0);
            if (diff === 0) return 'Today';
            if (diff === 86400000) return 'Yesterday';
            return d.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
        } catch { return ''; }
    };

    const sendToAssistant = async () => {
        if (!assistantInput.trim() || !activeChat) return;
        setSendingAssistant(true);
        const r = await askAssistant(activeChat.id, assistantInput);
        setAssistantResult(r);
        setAssistantInput('');
        setSendingAssistant(false);
    };

    const isTyping = activeChat && typingUsers[activeChat.id];
    const chatName = activeChat?.chat_name || 'Chat';
    const isOnline = activeChat?.chat_status === 'online';
    const chatAvatar = activeChat?.chat_avatar || DEFAULT_AVATAR + encodeURIComponent(chatName);

    if (!activeChat) {
        return (
            <div className="hidden md:flex flex-1 flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-slate-50 to-emerald-50/30 dark:from-slate-900 dark:to-emerald-900/10">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-emerald-400/8 rounded-full blur-3xl animate-float"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-400/8 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
                </div>
                <div className="text-center animate-fadeInUp relative z-10 max-w-md px-8">
                    <div className="mx-auto mb-6 w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-2xl shadow-emerald-500/20 animate-float">
                        <Sparkles className="w-10 h-10 text-white" />
                    </div>
                    <h2 className="text-2xl font-light text-slate-700 dark:text-slate-200 mb-2">Smart Gram</h2>
                    <p className="text-sm text-slate-400 mb-8 leading-relaxed">AI-powered messaging — right-click any message to access smart features</p>
                    <div className="grid grid-cols-3 gap-2">
                        {[['🤖','AI Replies'],['🌐','Translation'],['⏰','Reminders'],['😊','Emoji AI'],['📝','Summary'],['🔮','Sentiment'],['✍️','Rewriter'],['👥','Groups'],['🎙️','Assistant']].map(([icon, label]) => (
                            <div key={label} className="flex items-center gap-1.5 px-3 py-2 bg-white/60 dark:bg-white/4 border border-white/80 dark:border-white/8 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/8 transition-colors cursor-default">
                                <span>{icon}</span>{label}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    let lastDate = null;

    return (
        <div className={`flex-1 flex flex-col w-full h-full relative ${activeChat ? 'flex' : 'hidden md:flex'}`}>
            {/* ── Header ── */}
            <div className="h-[68px] flex items-center justify-between px-4 border-b border-white/15 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl z-20 flex-shrink-0">
                <div className="flex items-center gap-3 cursor-pointer flex-1 min-w-0" onClick={onShowChatInfo}>
                    <button className="md:hidden p-1.5 text-slate-500" onClick={(e) => { e.stopPropagation(); selectChat(null); }}>
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="relative flex-shrink-0">
                        <img src={chatAvatar} className="w-10 h-10 rounded-full object-cover ring-2 ring-white/50 dark:ring-white/10" alt="" />
                        {isOnline && <div className="online-dot" style={{ width: 9, height: 9, bottom: 0, right: 0 }}></div>}
                        {activeChat.is_group && (
                            <div className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-indigo-500 flex items-center justify-center"><Users className="w-2.5 h-2.5 text-white" /></div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-[15px] font-semibold text-slate-800 dark:text-white truncate">{chatName}</h3>
                        <p className="text-[12px] text-slate-400">
                            {isTyping ? (
                                <span className="text-emerald-500 font-medium flex items-center gap-1">
                                    typing
                                    <span className="flex gap-0.5 items-center">
                                        <span className="typing-dot w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block"></span>
                                        <span className="typing-dot w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block"></span>
                                        <span className="typing-dot w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block"></span>
                                    </span>
                                </span>
                            ) : isOnline ? 'online' : activeChat.is_group ? `${(activeChat.participants || []).length} members` : 'tap for info'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                    {/* Language selector */}
                    <div className="relative">
                        <button onClick={() => setShowLangDrop(!showLangDrop)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-black/4 dark:bg-white/8 hover:bg-emerald-500/8 text-xs font-medium text-slate-500 dark:text-slate-400 transition-all">
                            <Globe className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{LANGUAGES.find(l => l.code === selectedLang)?.label.split(' ')[1] || 'EN'}</span>
                            <ChevronDown className="w-3 h-3" />
                        </button>
                        {showLangDrop && (
                            <div className="absolute right-0 top-full mt-1.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-white/10 rounded-2xl shadow-2xl p-1.5 z-50 animate-scaleIn w-44 max-h-64 overflow-y-auto">
                                {LANGUAGES.map(l => (
                                    <button key={l.code} onClick={() => { setSelectedLang(l.code); setShowLangDrop(false); }}
                                        className={`w-full text-left px-3 py-2 text-xs rounded-xl transition-colors ${selectedLang === l.code ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'}`}>
                                        {l.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button onClick={onShowChatInfo} className="p-2 rounded-xl text-slate-400 hover:bg-black/5 dark:hover:bg-white/8 transition" title="Chat info">
                        <Info className="w-[18px] h-[18px]" />
                    </button>

                    <button onClick={() => setShowAiPanel(!showAiPanel)}
                        className={`p-2 rounded-xl transition-all ${showAiPanel ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' : 'text-slate-400 hover:bg-black/5 dark:hover:bg-white/8'}`} title="AI Tools">
                        <Brain className="w-[18px] h-[18px]" />
                    </button>
                </div>
            </div>

            {/* ── AI Panel ── */}
            {showAiPanel && (
                <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border-b border-white/15 dark:border-white/5 z-10 animate-scaleIn flex-shrink-0">
                    <div className="px-4 pt-3 pb-1">
                        {/* Tab Bar */}
                        <div className="flex items-center gap-1 mb-3">
                            {[
                                { id: 'features', icon: Sparkles, label: 'AI', color: 'emerald' },
                                { id: 'assistant', icon: Bot, label: 'Assistant', color: 'violet' },
                                { id: 'reminders', icon: Bell, label: 'Reminders', color: 'amber' },
                                { id: 'notes', icon: StickyNote, label: 'Notes', color: 'blue' },
                            ].map(tab => (
                                <button key={tab.id} onClick={() => setAiTab(tab.id)}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${aiTab === tab.id ? `bg-${tab.color}-500/15 text-${tab.color}-600 dark:text-${tab.color}-400` : 'text-slate-400 hover:bg-black/4 dark:hover:bg-white/5'}`}>
                                    <tab.icon className="w-3 h-3" />{tab.label}
                                </button>
                            ))}
                            <button onClick={() => setShowAiPanel(false)} className="ml-auto p-1 text-slate-400 hover:text-slate-600 transition"><X className="w-3.5 h-3.5" /></button>
                        </div>

                        {/* Features Tab */}
                        {aiTab === 'features' && (
                            <div className="pb-3 space-y-3">
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { label: '📝 Summarize', cb: () => fetchChatSummary(activeChat.id), loading: aiLoading.summary },
                                        { label: '💬 Smart Replies', cb: () => fetchSmartReplies(activeChat.id), loading: aiLoading.replies },
                                        { label: '😊 Sentiment', cb: () => fetchSentiment(activeChat.id), loading: aiLoading.sentiment },
                                    ].map(btn => (
                                        <button key={btn.label} onClick={btn.cb} disabled={btn.loading}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-white/5 border border-slate-100 dark:border-white/8 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-500/8 hover:border-emerald-200 dark:hover:border-emerald-500/20 hover:text-emerald-700 dark:hover:text-emerald-400 transition-all disabled:opacity-40 shadow-sm">
                                            {btn.loading && <Loader2 className="w-3 h-3 animate-spin" />}{btn.label}
                                        </button>
                                    ))}
                                </div>
                                {chatSummary && (
                                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/15 border border-emerald-100 dark:border-emerald-500/15 rounded-xl animate-fadeIn">
                                        <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1.5">📝 Chat Summary</p>
                                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{chatSummary}</p>
                                    </div>
                                )}
                                {sentiment && (
                                    <div className={`p-3 rounded-xl border animate-fadeIn sentiment-${sentiment.sentiment}`}>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-semibold">
                                                {sentiment.sentiment === 'positive' ? '😊 Positive' : sentiment.sentiment === 'negative' ? '😔 Negative' : sentiment.sentiment === 'mixed' ? '😐 Mixed' : '😐 Neutral'}
                                            </span>
                                            <span className="text-[10px] text-slate-400 ml-auto">{Math.round(sentiment.confidence * 100)}% confidence</span>
                                        </div>
                                        <p className="text-xs leading-relaxed">{sentiment.summary}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Assistant Tab */}
                        {aiTab === 'assistant' && (
                            <div className="pb-3 space-y-3">
                                <div className="flex gap-2">
                                    <input type="text" value={assistantInput} onChange={e => setAssistantInput(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter') sendToAssistant(); }}
                                        placeholder="Ask AI about this chat…"
                                        className="flex-1 px-3 py-2 bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 rounded-xl text-xs focus:outline-none focus:border-violet-400 dark:focus:border-violet-500/50 text-slate-700 dark:text-slate-200 placeholder-slate-400 transition" />
                                    <button onClick={sendToAssistant} disabled={!assistantInput.trim() || sendingAssistant}
                                        className="px-3 py-2 bg-violet-500 hover:bg-violet-600 text-white rounded-xl text-xs font-medium disabled:opacity-40 transition flex items-center gap-1">
                                        {sendingAssistant ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {['Summarize this chat', 'Any action items?', 'What\'s the mood?', 'Extract reminders'].map(q => (
                                        <button key={q} onClick={() => { setAssistantInput(q); }} className="text-[10px] px-2.5 py-1 bg-violet-50 dark:bg-violet-900/15 text-violet-600 dark:text-violet-300 rounded-full border border-violet-100 dark:border-violet-500/15 hover:bg-violet-100 transition">
                                            {q}
                                        </button>
                                    ))}
                                </div>
                                {assistantResult && (
                                    <div className="p-3 bg-violet-50 dark:bg-violet-900/15 border border-violet-100 dark:border-violet-500/15 rounded-xl animate-fadeIn">
                                        <p className="text-[10px] font-semibold text-violet-500 uppercase tracking-wider mb-1.5">🤖 {assistantResult.type?.toUpperCase()}</p>
                                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                                            {typeof assistantResult.data === 'string' ? assistantResult.data : JSON.stringify(assistantResult.data, null, 2)}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Reminders Tab */}
                        {aiTab === 'reminders' && (
                            <div className="pb-3">
                                {reminders.length === 0 ? (
                                    <div className="text-center py-5">
                                        <Clock className="w-8 h-8 mx-auto mb-2 text-amber-300/50" />
                                        <p className="text-xs text-slate-400">No reminders yet</p>
                                        <p className="text-[10px] text-slate-300 mt-1">Right-click → Set Reminder</p>
                                    </div>
                                ) : (
                                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                                        {reminders.map((r, i) => (
                                            <div key={r.id || i} className="flex items-start gap-2 p-2.5 bg-white dark:bg-white/4 border border-slate-100 dark:border-white/8 rounded-xl">
                                                <span className="text-amber-500 mt-0.5">⏰</span>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{r.task}</p>
                                                    <p className="text-[10px] text-slate-400">{r.date} {r.time}</p>
                                                </div>
                                                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${r.status === 'completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                                    {r.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Notes Tab */}
                        {aiTab === 'notes' && (
                            <div className="pb-3">
                                {notes.length === 0 ? (
                                    <div className="text-center py-5">
                                        <StickyNote className="w-8 h-8 mx-auto mb-2 text-blue-300/50" />
                                        <p className="text-xs text-slate-400">No notes extracted yet</p>
                                        <p className="text-[10px] text-slate-300 mt-1">Type messages with tasks for AI to extract</p>
                                    </div>
                                ) : (
                                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                                        {notes.map((n, i) => (
                                            <div key={n.id || i} className="flex items-start gap-2 p-2.5 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-500/15 rounded-xl">
                                                <span className="mt-0.5">📌</span>
                                                <div>
                                                    <p className="text-xs text-slate-700 dark:text-slate-200">{n.note}</p>
                                                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400`}>{n.status}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Messages ── */}
            <div ref={containerRef} className="flex-1 overflow-y-auto px-4 md:px-8 py-4 flex flex-col gap-0.5 bg-gradient-to-b from-slate-50/50 to-transparent dark:from-transparent dark:to-transparent relative">
                {messages.map((m, idx) => {
                    const msgDate = getDateLabel(m.timestamp);
                    let showDate = false;
                    if (msgDate !== lastDate) { showDate = true; lastDate = msgDate; }
                    return (
                        <React.Fragment key={m.id || m._id || idx}>
                            {showDate && (
                                <div className="flex justify-center my-3">
                                    <span className="px-4 py-1 bg-white/70 dark:bg-slate-800/70 border border-slate-200/60 dark:border-white/8 rounded-full text-[11px] text-slate-400 font-medium shadow-sm">
                                        {msgDate}
                                    </span>
                                </div>
                            )}
                            <Message message={m} isOwn={m.sender_id === user.id} isGroup={activeChat.is_group} />
                        </React.Fragment>
                    );
                })}
                {isTyping && (
                    <div className="flex justify-start mb-1 animate-fadeIn">
                        <div className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-white/8 shadow-sm" style={{ borderRadius: '4px 18px 18px 18px' }}>
                            <div className="flex gap-1 items-center">
                                {[0,1,2].map(i => <span key={i} className="typing-dot w-2 h-2 bg-emerald-500 rounded-full inline-block" style={{ animationDelay: `${i * 0.15}s` }}></span>)}
                            </div>
                        </div>
                    </div>
                )}
                <div ref={endRef} />
            </div>

            {/* Scroll Button */}
            {showScrollBtn && (
                <button onClick={() => endRef.current?.scrollIntoView({ behavior: 'smooth' })}
                    className="absolute bottom-24 right-5 z-20 w-9 h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/12 shadow-lg flex items-center justify-center text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/8 hover:text-emerald-600 transition-all animate-bounceIn">
                    <ChevronDown className="w-4 h-4" />
                </button>
            )}

            {/* Smart Replies */}
            {smartReplies.length > 0 && (
                <div className="px-4 py-2 border-t border-white/15 dark:border-white/5 bg-white/30 dark:bg-slate-900/20 flex flex-wrap gap-2 animate-fadeInUp flex-shrink-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-500 self-center mr-1">🤖 AI</span>
                    {smartReplies.map((r, i) => (
                        <button key={i} onClick={() => sendTextMessage(activeChat.id, r)}
                            className="px-3 py-1.5 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 rounded-full text-xs font-medium hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:border-emerald-200 hover:text-emerald-700 transition-all shadow-sm">
                            {r}
                        </button>
                    ))}
                </div>
            )}

            {/* Input */}
            <div className="flex-shrink-0 z-10">
                <InputBox chatId={activeChat.id} selectedLang={selectedLang} />
            </div>
        </div>
    );
};

export default ChatWindow;
