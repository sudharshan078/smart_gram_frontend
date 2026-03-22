import React, { useState, useRef, useEffect, useContext } from 'react';
import { format } from 'date-fns';
import { Copy, Globe, Clock, SmilePlus, Brain, X, Loader2, Pencil } from 'lucide-react';
import { ChatContext } from '../context/ChatContext';

const LANGUAGES = [
    { code: 'en', label: 'English', flag: '🇬🇧' }, { code: 'hi', label: 'Hindi', flag: '🇮🇳' },
    { code: 'te', label: 'Telugu', flag: '🇮🇳' }, { code: 'es', label: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', label: 'French', flag: '🇫🇷' }, { code: 'de', label: 'German', flag: '🇩🇪' },
    { code: 'ja', label: 'Japanese', flag: '🇯🇵' }, { code: 'zh', label: 'Chinese', flag: '🇨🇳' },
    { code: 'ar', label: 'Arabic', flag: '🇸🇦' }, { code: 'pt', label: 'Portuguese', flag: '🇵🇹' },
    { code: 'ru', label: 'Russian', flag: '🇷🇺' }, { code: 'ko', label: 'Korean', flag: '🇰🇷' },
];

const REWRITE_ICONS = { polite: '🤝', friendly: '😄', funny: '😂', professional: '💼', emotional: '❤️' };

const Message = ({ message, isOwn, isGroup }) => {
    const { translateMessage, suggestEmojis, processMessageAI, rewriteMsg, aiLoading } = useContext(ChatContext);
    const [showCtx, setShowCtx] = useState(false);
    const [ctxPos, setCtxPos] = useState({ x: 0, y: 0 });
    const [showLangMenu, setShowLangMenu] = useState(false);
    const [showLightbox, setShowLightbox] = useState(false);
    const [showHover, setShowHover] = useState(false);
    const [showHoverLang, setShowHoverLang] = useState(false);

    const [translation, setTranslation] = useState(null);
    const [translating, setTranslating] = useState(false);
    const [emojiList, setEmojiList] = useState([]);
    const [loadingEmoji, setLoadingEmoji] = useState(false);
    const [reminderInfo, setReminderInfo] = useState(null);
    const [reminderSaving, setReminderSaving] = useState(false);
    const [rewrites, setRewrites] = useState(null);
    const [loadingRewrite, setLoadingRewrite] = useState(false);
    const [showRewritePanel, setShowRewritePanel] = useState(false);

    let timeStr = '';
    try { timeStr = message.timestamp ? format(new Date(message.timestamp), 'HH:mm') : ''; } catch(e) {}

    useEffect(() => {
        const close = () => { setShowCtx(false); setShowLangMenu(false); };
        if (showCtx) { document.addEventListener('click', close); return () => document.removeEventListener('click', close); }
    }, [showCtx]);

    const onRightClick = (e) => {
        e.preventDefault();
        if (message.type !== 'text') return;
        setCtxPos({ x: Math.min(e.clientX, window.innerWidth - 230), y: Math.min(e.clientY, window.innerHeight - 350) });
        setShowCtx(true);
    };

    const doTranslate = async (lang) => {
        setShowCtx(false); setShowLangMenu(false); setShowHoverLang(false);
        setTranslating(true);
        const t = await translateMessage(message.content, lang);
        setTranslation({ text: t, lang });
        setTranslating(false);
    };

    const doEmojis = async () => {
        setShowCtx(false);
        setLoadingEmoji(true);
        const e = await suggestEmojis(message.content);
        setEmojiList(e);
        setLoadingEmoji(false);
    };

    const doReminder = async () => {
        setShowCtx(false);
        setReminderSaving(true);
        const r = await processMessageAI(message.content);
        if (r?.reminder) setReminderInfo(r.reminder);
        setReminderSaving(false);
    };

    const doRewrite = async () => {
        setShowCtx(false);
        setLoadingRewrite(true);
        const r = await rewriteMsg(message.content);
        setRewrites(Object.keys(r).length > 0 ? r : null);
        setShowRewritePanel(true);
        setLoadingRewrite(false);
    };

    const renderStatus = () => {
        if (!isOwn) return null;
        if (message.status === 'read') return <span className="text-[#53bdeb]">✓✓</span>;
        if (message.status === 'delivered') return <span className="text-slate-400">✓✓</span>;
        return <span className="text-slate-400">✓</span>;
    };

    const isAutoReply = message.type === 'auto_reply';

    const renderContent = () => {
        switch (message.type) {
            case 'image': return (
                <img src={`http://localhost:8000${message.content}`} alt="img"
                    className="max-w-[260px] rounded-xl cursor-pointer hover:opacity-90 transition-opacity" onClick={() => setShowLightbox(true)} />
            );
            case 'video': return <video src={`http://localhost:8000${message.content}`} controls className="max-w-[260px] rounded-xl" />;
            case 'audio': return <audio src={`http://localhost:8000${message.content}`} controls className="max-w-[240px]" />;
            case 'file': return <a href={`http://localhost:8000${message.content}`} target="_blank" rel="noreferrer" className="text-emerald-600 dark:text-emerald-400 hover:underline text-sm flex items-center gap-1.5">📄 Download File</a>;
            case 'auto_reply': return (
                <div className="flex items-start gap-2">
                    <span className="text-base mt-0.5">🤖</span>
                    <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-relaxed italic">{message.content}</p>
                </div>
            );
            default: return <p className="text-[14.5px] text-slate-800 dark:text-slate-100 leading-relaxed break-words whitespace-pre-wrap">{message.content}</p>;
        }
    };

    const bubbleBg = isOwn
        ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-400/20'
        : isAutoReply
            ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200/50 dark:border-indigo-500/20'
            : 'bg-white dark:bg-slate-800 border-slate-200/60 dark:border-white/8';

    return (
        <>
            <div className={`flex w-full ${isOwn ? 'justify-end' : 'justify-start'} mb-0.5 animate-fadeIn`}
                onContextMenu={onRightClick}
                onMouseEnter={() => setShowHover(true)}
                onMouseLeave={() => { setShowHover(false); setShowHoverLang(false); }}>

                <div className={`relative border shadow-sm transition-all duration-150 hover:shadow-md ${bubbleBg}`} style={{ borderRadius: isOwn ? '18px 4px 18px 18px' : '4px 18px 18px 18px', padding: '10px 14px', maxWidth: 'min(68%, 520px)' }}>
                    {/* Hover Actions */}
                    {showHover && message.type === 'text' && (
                        <div className={`absolute ${isOwn ? '-left-[108px]' : '-right-[108px]'} top-0 flex items-center gap-0.5 z-20 animate-fadeIn`}>
                            <button onClick={() => setShowHoverLang(!showHoverLang)} className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-white/10 hover:bg-emerald-50 transition-colors" title="Translate">
                                <Globe className="w-3.5 h-3.5 text-emerald-500" />
                            </button>
                            <button onClick={doReminder} className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-white/10 hover:bg-amber-50 transition-colors" title="Set Reminder">
                                {reminderSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" /> : <Clock className="w-3.5 h-3.5 text-amber-500" />}
                            </button>
                            <button onClick={doRewrite} className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-white/10 hover:bg-violet-50 transition-colors" title="Rewrite">
                                {loadingRewrite ? <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-500" /> : <Pencil className="w-3.5 h-3.5 text-violet-500" />}
                            </button>
                            <button onClick={doEmojis} className="p-1.5 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-white/10 hover:bg-pink-50 transition-colors" title="Suggest Emojis">
                                {loadingEmoji ? <Loader2 className="w-3.5 h-3.5 animate-spin text-pink-500" /> : <SmilePlus className="w-3.5 h-3.5 text-pink-500" />}
                            </button>
                        </div>
                    )}
                    {/* Hover Language Picker */}
                    {showHoverLang && (
                        <div className={`absolute ${isOwn ? '-left-44' : '-right-44'} top-9 bg-white dark:bg-slate-800 border border-slate-100 dark:border-white/10 rounded-xl shadow-xl p-1.5 z-30 animate-scaleIn w-36 max-h-56 overflow-y-auto`}>
                            {LANGUAGES.map(l => (
                                <button key={l.code} onClick={() => doTranslate(l.code)} className="w-full text-left px-3 py-1.5 text-xs rounded-lg hover:bg-emerald-500/8 transition-colors text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                                    <span>{l.flag}</span>{l.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Content */}
                    <div className="flex flex-col gap-0.5">
                        {isGroup && !isOwn && !isAutoReply && (
                            <span className="text-[11px] font-semibold text-emerald-500 mb-0.5">{message.sender_name || message.sender_id?.slice(-6)}</span>
                        )}
                        {isAutoReply && <span className="text-[10px] text-indigo-400 font-semibold mb-0.5 uppercase tracking-wider">AI Auto-Reply</span>}
                        {renderContent()}

                        {/* Inline: Translation */}
                        {translating && <div className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-400 animate-fadeIn"><Loader2 className="w-3 h-3 animate-spin" />Translating…</div>}
                        {translation && (
                            <div className="mt-1.5 pt-1.5 border-t border-emerald-200/30 dark:border-white/10 animate-fadeIn">
                                <div className="flex items-center justify-between mb-0.5">
                                    <span className="text-[10px] text-emerald-400 font-medium">{LANGUAGES.find(l => l.code === translation.lang)?.flag} {LANGUAGES.find(l => l.code === translation.lang)?.label}</span>
                                    <button onClick={() => setTranslation(null)}><X className="w-3 h-3 text-slate-400 hover:text-slate-600 transition" /></button>
                                </div>
                                <p className="text-[13px] text-emerald-200 dark:text-emerald-300 italic leading-relaxed">{translation.text}</p>
                            </div>
                        )}

                        {/* Inline: Emoji Suggestions */}
                        {emojiList.length > 0 && (
                            <div className="mt-1.5 pt-1.5 border-t border-pink-200/30 dark:border-white/10 animate-fadeIn">
                                <div className="flex items-center justify-between mb-1"><span className="text-[10px] text-pink-400 font-medium">AI Emojis</span><button onClick={() => setEmojiList([])}><X className="w-3 h-3 text-slate-400" /></button></div>
                                <div className="flex gap-1">{emojiList.map((e, i) => <button key={i} onClick={() => navigator.clipboard.writeText(e)} className="text-lg hover:scale-125 transition-transform" title="Copy">{e}</button>)}</div>
                            </div>
                        )}

                        {/* Inline: Reminder saved */}
                        {reminderInfo && (
                            <div className="mt-1.5 pt-1.5 border-t border-amber-200/30 dark:border-white/10 animate-bounceIn text-[11px] text-amber-300 flex items-center gap-1">
                                ⏰ Reminder: {reminderInfo.task} · {reminderInfo.date} {reminderInfo.time}
                            </div>
                        )}

                        {/* Timestamp + status */}
                        <div className="flex items-center justify-end gap-1 mt-0.5">
                            <span className={`text-[10.5px] ${isOwn ? 'text-white/60' : 'text-slate-400'}`}>{timeStr}</span>
                            {renderStatus()}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right-click Context Menu */}
            {showCtx && (
                <div className="fixed z-[999] bg-white dark:bg-slate-800 border border-slate-100 dark:border-white/10 rounded-2xl shadow-2xl min-w-[200px] py-1.5 animate-scaleIn overflow-hidden"
                    style={{ left: ctxPos.x, top: ctxPos.y }} onClick={e => e.stopPropagation()}>
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors" onClick={() => { navigator.clipboard.writeText(message.content); setShowCtx(false); }}>
                        <Copy className="w-4 h-4 text-blue-500" /> Copy Text
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors" onClick={() => setShowLangMenu(!showLangMenu)}>
                        <Globe className="w-4 h-4 text-emerald-500" /> Translate <span className="ml-auto text-slate-400 text-xs">▸</span>
                    </button>
                    {showLangMenu && (
                        <div className="border-t border-slate-100 dark:border-white/5 max-h-44 overflow-y-auto">
                            {LANGUAGES.map(l => (
                                <button key={l.code} className="w-full flex items-center gap-2 px-6 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-500/8 transition-colors" onClick={() => doTranslate(l.code)}>
                                    {l.flag} {l.label}
                                </button>
                            ))}
                        </div>
                    )}
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors" onClick={doReminder}>
                        <Clock className="w-4 h-4 text-amber-500" /> Set Reminder {reminderSaving && <Loader2 className="w-3 h-3 animate-spin ml-auto text-amber-500" />}
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors" onClick={doRewrite}>
                        <Pencil className="w-4 h-4 text-violet-500" /> Rewrite Message {loadingRewrite && <Loader2 className="w-3 h-3 animate-spin ml-auto text-violet-500" />}
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors" onClick={doEmojis}>
                        <SmilePlus className="w-4 h-4 text-pink-500" /> Suggest Emojis {loadingEmoji && <Loader2 className="w-3 h-3 animate-spin ml-auto text-pink-500" />}
                    </button>
                </div>
            )}

            {/* Rewrite Panel */}
            {showRewritePanel && (
                <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} w-full mb-2 animate-fadeInUp`}>
                    <div className="max-w-[80%] bg-white dark:bg-slate-800 border border-slate-100 dark:border-white/10 rounded-2xl shadow-lg overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 dark:border-white/5">
                            <span className="text-xs font-semibold text-violet-500 uppercase tracking-wider">✍️ Rewrite Suggestions</span>
                            <button onClick={() => setShowRewritePanel(false)}><X className="w-3.5 h-3.5 text-slate-400" /></button>
                        </div>
                        {loadingRewrite && <div className="px-4 py-4 flex items-center gap-2 text-sm text-slate-400"><Loader2 className="w-4 h-4 animate-spin" />Rewriting…</div>}
                        {rewrites && Object.entries(rewrites).map(([style, text]) => (
                            <button key={style} onClick={() => { navigator.clipboard.writeText(text); setShowRewritePanel(false); }}
                                className="w-full text-left px-4 py-3 hover:bg-violet-50 dark:hover:bg-violet-500/8 transition-colors border-b border-slate-50 dark:border-white/4 last:border-0 group">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-sm">{REWRITE_ICONS[style] || '✨'}</span>
                                    <span className="text-[11px] font-semibold text-violet-500 capitalize">{style}</span>
                                    <span className="ml-auto text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition">Click to copy</span>
                                </div>
                                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{text}</p>
                            </button>
                        ))}
                        {!loadingRewrite && !rewrites && <p className="px-4 py-3 text-sm text-slate-400">Failed to rewrite.</p>}
                    </div>
                </div>
            )}

            {/* Lightbox */}
            {showLightbox && message.type === 'image' && (
                <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fadeIn" onClick={() => setShowLightbox(false)}>
                    <button className="absolute top-5 right-5 text-white/70 hover:text-white transition"><X className="w-8 h-8" /></button>
                    <img src={`http://localhost:8000${message.content}`} alt="full" className="max-w-full max-h-[90vh] rounded-2xl object-contain animate-scaleIn" onClick={e => e.stopPropagation()} />
                </div>
            )}
        </>
    );
};

export default Message;
