import React, { useState, useContext, useRef, useEffect, useCallback } from 'react';
import { ChatContext } from '../context/ChatContext';
import { Smile, Paperclip, Mic, Send, Image, Film, FileText, X, Globe, Clock, Loader2, Sparkles } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';

const REMINDER_KEYWORDS = ['tomorrow', 'today', 'meeting', 'submit', 'call', 'reminder', 'deadline', 'pm', 'am', 'schedule', 'remind'];

const InputBox = ({ chatId, selectedLang }) => {
    const [text, setText] = useState('');
    const [showEmoji, setShowEmoji] = useState(false);
    const [showAttach, setShowAttach] = useState(false);
    const [suggestion, setSuggestion] = useState('');
    const [showReminderBar, setShowReminderBar] = useState(false);
    const [processingAI, setProcessingAI] = useState(false);
    const [fetchingSuggestion, setFetchingSuggestion] = useState(false);
    const { sendTextMessage, sendMediaMessage, sendTypingStart, translateMessage, processMessageAI, predictText } = useContext(ChatContext);
    const fileInputRef = useRef();
    const inputRef = useRef();
    const predictTimerRef = useRef(null);

    // Auto-detect reminder keywords & debounced text prediction
    useEffect(() => {
        if (!text.trim()) { setShowReminderBar(false); setSuggestion(''); return; }
        const lower = text.toLowerCase();
        setShowReminderBar(REMINDER_KEYWORDS.some(k => lower.includes(k)));

        if (predictTimerRef.current) clearTimeout(predictTimerRef.current);
        if (text.trim().length > 5) {
            predictTimerRef.current = setTimeout(async () => {
                setFetchingSuggestion(true);
                const sugg = await predictText(chatId, text);
                setSuggestion(sugg || '');
                setFetchingSuggestion(false);
            }, 600);
        } else {
            setSuggestion('');
        }
        return () => clearTimeout(predictTimerRef.current);
    }, [text]);

    const acceptSuggestion = () => {
        if (suggestion) { setText(prev => prev + suggestion); setSuggestion(''); inputRef.current?.focus(); }
    };

    const handleSend = (e) => {
        e?.preventDefault();
        if (text.trim()) {
            sendTextMessage(chatId, text.trim());
            setText(''); setSuggestion(''); setShowEmoji(false); setShowReminderBar(false);
        }
    };

    const handleEmojiClick = (emojiObj) => {
        setText(prev => prev + emojiObj.emoji);
        inputRef.current?.focus();
    };

    const handleTextChange = (e) => {
        setText(e.target.value);
        sendTypingStart(chatId);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        let type = "file";
        if (file.type.startsWith("image/")) type = "image";
        else if (file.type.startsWith("video/")) type = "video";
        else if (file.type.startsWith("audio/")) type = "audio";
        sendMediaMessage(chatId, file, type);
        setShowAttach(false);
    };

    const triggerFile = (accept) => {
        if (fileInputRef.current) { fileInputRef.current.accept = accept; fileInputRef.current.click(); }
        setShowAttach(false);
    };

    const handleTranslateSend = async () => {
        if (!text.trim()) return;
        setProcessingAI(true);
        const t = await translateMessage(text, selectedLang || 'en');
        setText(t);
        setProcessingAI(false);
        inputRef.current?.focus();
    };

    const handleReminderAndSend = async () => {
        setProcessingAI(true);
        await processMessageAI(text);
        setShowReminderBar(false);
        setProcessingAI(false);
        handleSend();
    };

    return (
        <div className="relative w-full">
            {/* ── LIVE TYPING PREVIEW ── */}
            {text.trim() && (
                <div className="px-4 pt-2 pb-0 flex justify-end animate-fadeIn">
                    <div className="max-w-[75%] relative">
                        <div
                            className="px-4 py-2.5 text-sm text-white leading-relaxed break-words"
                            style={{
                                background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                                borderRadius: '18px 18px 4px 18px',
                                boxShadow: '0 2px 12px rgba(124,58,237,0.20)',
                                opacity: 0.7,
                            }}
                        >
                            {text}
                            {/* cursor blinking effect */}
                            <span className="inline-block w-0.5 h-3.5 bg-white/80 ml-0.5 animate-pulse" />
                        </div>
                        <p className="text-[10px] text-slate-400 text-right mt-1 mr-1">Typing preview</p>
                    </div>
                </div>
            )}

            {/* Reminder suggestion bar */}
            {showReminderBar && text.trim() && (
                <div className="flex items-center gap-2 px-4 py-2 border-t border-white/15 dark:border-white/5 bg-amber-50/50 dark:bg-amber-900/10 animate-fadeInUp">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                    <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">AI Detected Reminder</span>
                    <button onClick={handleReminderAndSend} disabled={processingAI}
                        className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 rounded-full text-xs font-medium transition-all disabled:opacity-50">
                        {processingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Clock className="w-3 h-3" />} Set Reminder & Send
                    </button>
                    <button onClick={() => setShowReminderBar(false)} className="ml-auto text-slate-400 hover:text-slate-600 transition"><X className="w-3.5 h-3.5" /></button>
                </div>
            )}

            <div className="flex items-center gap-2 px-3 py-2.5 border-t border-white/15 dark:border-white/5 bg-white/30 dark:bg-slate-900/30 backdrop-blur-xl">
                {/* Emoji picker popup */}
                {showEmoji && (
                    <div className="absolute bottom-16 left-3 z-50 shadow-2xl rounded-2xl overflow-hidden animate-scaleIn">
                        <EmojiPicker onEmojiClick={handleEmojiClick} theme="auto" width={320} height={400} />
                    </div>
                )}
                {/* Attach menu popup */}
                {showAttach && (
                    <div className="absolute bottom-16 left-12 z-50 bg-white dark:bg-slate-800 border border-slate-100 dark:border-white/10 rounded-2xl shadow-2xl p-2 animate-scaleIn min-w-[160px]">
                        <button onClick={() => triggerFile('image/*')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-violet-50 dark:hover:bg-violet-500/8 transition-colors text-sm text-slate-700 dark:text-slate-200">
                            <div className="w-8 h-8 rounded-full bg-violet-500/12 flex items-center justify-center"><Image className="w-4 h-4 text-violet-500" /></div>Photo
                        </button>
                        <button onClick={() => triggerFile('video/*')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-500/8 transition-colors text-sm text-slate-700 dark:text-slate-200">
                            <div className="w-8 h-8 rounded-full bg-blue-500/12 flex items-center justify-center"><Film className="w-4 h-4 text-blue-500" /></div>Video
                        </button>
                        <button onClick={() => triggerFile('*/*')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-500/8 transition-colors text-sm text-slate-700 dark:text-slate-200">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/12 flex items-center justify-center"><FileText className="w-4 h-4 text-emerald-500" /></div>Document
                        </button>
                    </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />

                <button onClick={() => { setShowEmoji(!showEmoji); setShowAttach(false); }}
                    className={`p-2.5 rounded-xl flex-shrink-0 transition-all ${showEmoji ? 'bg-violet-500/12 text-violet-600' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-black/5 dark:hover:bg-white/8'}`}>
                    {showEmoji ? <X className="w-5 h-5" /> : <Smile className="w-5 h-5" />}
                </button>
                <button onClick={() => { setShowAttach(!showAttach); setShowEmoji(false); }}
                    className={`p-2.5 rounded-xl flex-shrink-0 transition-all ${showAttach ? 'bg-violet-500/12 text-violet-600' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-black/5 dark:hover:bg-white/8'}`}>
                    {showAttach ? <X className="w-5 h-5" /> : <Paperclip className="w-5 h-5" />}
                </button>

                {/* Input with ghost text overlay */}
                <div className="flex-1 relative">
                    <form onSubmit={handleSend}>
                        <input
                            ref={inputRef}
                            type="text"
                            value={text}
                            onChange={handleTextChange}
                            onKeyDown={(e) => { if (e.key === 'Tab' && suggestion) { e.preventDefault(); acceptSuggestion(); } }}
                            placeholder="Type a message…"
                            className="w-full bg-black/5 dark:bg-white/8 border border-transparent focus:border-violet-400/30 hover:border-slate-300/50 dark:hover:border-white/10 rounded-2xl px-4 py-2.5 focus:outline-none text-[14.5px] text-slate-800 dark:text-white placeholder-slate-400 transition-all duration-200"
                        />
                    </form>
                    {/* Ghost text suggestion */}
                    {suggestion && (
                        <div className="absolute left-4 top-[11px] pointer-events-none text-[14.5px] leading-normal" style={{ left: `${16 + text.length * 8.5}px` }}>
                            <span className="text-slate-300 dark:text-slate-600">{suggestion}</span>
                        </div>
                    )}
                    {/* TAB hint */}
                    {suggestion && (
                        <div className="absolute right-3 top-[9px] pointer-events-none">
                            <span className="text-[10px] text-slate-300 dark:text-slate-600 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded-md font-mono">Tab</span>
                        </div>
                    )}
                    {fetchingSuggestion && !suggestion && (
                        <div className="absolute right-3 top-[11px]"><Loader2 className="w-3.5 h-3.5 animate-spin text-slate-300" /></div>
                    )}
                </div>

                {/* Translate before send */}
                <button onClick={handleTranslateSend} disabled={!text.trim() || processingAI} title="Translate before send"
                    className="p-2.5 rounded-xl flex-shrink-0 text-slate-400 hover:text-violet-600 hover:bg-violet-500/8 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
                    {processingAI ? <Loader2 className="w-5 h-5 animate-spin" /> : <Globe className="w-5 h-5" />}
                </button>

                <button onClick={text.trim() ? handleSend : undefined}
                    className={`p-2.5 rounded-xl flex-shrink-0 transition-all ${text.trim() ? 'text-white bg-gradient-to-r from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:-translate-y-0.5 active:translate-y-0' : 'text-slate-400 hover:bg-black/5 dark:hover:bg-white/8'}`}>
                    {text.trim() ? <Send className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
            </div>
        </div>
    );
};

export default InputBox;
