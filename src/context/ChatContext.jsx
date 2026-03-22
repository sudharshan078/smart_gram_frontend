import React, { createContext, useState, useEffect, useContext, useRef, useCallback } from 'react';
import api from '../services/api';
import { AuthContext } from './AuthContext';
import { connectSocket, disconnectSocket, sendMessage } from '../services/socket';

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [chats, setChats] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [typingUsers, setTypingUsers] = useState({});
    const [smartReplies, setSmartReplies] = useState([]);
    const [chatSummary, setChatSummary] = useState(null);
    const [sentiment, setSentiment] = useState(null);
    const [reminders, setReminders] = useState([]);
    const [notes, setNotes] = useState([]);
    const [aiLoading, setAiLoading] = useState({
        summary: false, replies: false, sentiment: false,
        translate: false, emoji: false, reminder: false,
        rewrite: false, predict: false, assistant: false
    });
    const typingTimeoutRef = useRef(null);
    const processedMsgIds = useRef(new Set());

    useEffect(() => {
        if (user) {
            fetchChats();
            connectSocket(user.id, handleSocketMessage);
        } else {
            disconnectSocket();
            setChats([]);
            setActiveChat(null);
            setMessages([]);
        }
        return () => disconnectSocket();
    }, [user]);

    const handleSocketMessage = useCallback((data) => {
        if (data.type === 'typing_start') {
            setTypingUsers(prev => ({ ...prev, [data.chat_id]: data.user_id }));
            return;
        }
        if (data.type === 'typing_stop') {
            setTypingUsers(prev => { const n = { ...prev }; delete n[data.chat_id]; return n; });
            return;
        }
        if (data.type === 'status_change') {
            setChats(prev => prev.map(c => {
                if (!c.is_group && c.participants?.includes(data.user_id)) return { ...c, chat_status: data.status };
                return c;
            }));
            return;
        }
        if (data.type === 'message_ack') return;

        const msgId = data._id || data.id;
        if (msgId && processedMsgIds.current.has(msgId)) return;
        if (msgId) processedMsgIds.current.add(msgId);

        setActiveChat(prevActiveChat => {
            if (prevActiveChat && prevActiveChat.id === data.chat_id) {
                setMessages(prev => {
                    if (prev.some(m => (m._id === msgId || m.id === msgId))) return prev;
                    return [...prev, data];
                });
            }
            return prevActiveChat;
        });
        fetchChats();
    }, []);

    const fetchChats = async () => {
        try { const res = await api.get('/chats'); setChats(res.data); } catch(e) {}
    };

    const fetchMessages = async (chatId) => {
        try {
            processedMsgIds.current.clear();
            const res = await api.get(`/messages/${chatId}`);
            setMessages(res.data);
            res.data.forEach(m => { const id = m._id || m.id; if (id) processedMsgIds.current.add(id); });
        } catch(e) {}
    };

    const selectChat = (chat) => {
        setActiveChat(chat);
        setSmartReplies([]);
        setChatSummary(null);
        setSentiment(null);
        setNotes([]);
        if (chat) fetchMessages(chat.id);
    };

    const sendTextMessage = (chatId, content) => {
        const optimisticId = 'opt_' + Date.now().toString();
        sendMessage(JSON.stringify({ chat_id: chatId, content, type: "text" }));
        processedMsgIds.current.add(optimisticId);
        setMessages(prev => [...prev, {
            id: optimisticId, chat_id: chatId, content, type: "text",
            sender_id: user.id, timestamp: new Date().toISOString(), status: 'sent'
        }]);
        setSmartReplies([]);
    };

    const sendMediaMessage = async (chatId, file, type) => {
        const formData = new FormData();
        formData.append("chat_id", chatId);
        formData.append("type", type);
        formData.append("file", file);
        try {
            const res = await api.post('/media/upload', formData, { headers: { "Content-Type": "multipart/form-data" } });
            setMessages(prev => [...prev, res.data]);
        } catch(e) {}
    };

    const sendTypingStart = (chatId) => {
        sendMessage(JSON.stringify({ type: 'typing_start', chat_id: chatId }));
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            sendMessage(JSON.stringify({ type: 'typing_stop', chat_id: chatId }));
        }, 3000);
    };

    // ── AI ──────────────────────────────────────
    const fetchSmartReplies = async (chatId) => {
        setAiLoading(p => ({ ...p, replies: true }));
        try { const res = await api.get(`/ai/smart-reply/${chatId}`); setSmartReplies(res.data.replies || []); }
        catch(e) { setSmartReplies([]); }
        finally { setAiLoading(p => ({ ...p, replies: false })); }
    };

    const fetchChatSummary = async (chatId) => {
        setAiLoading(p => ({ ...p, summary: true }));
        try { const res = await api.post(`/ai/summarize/${chatId}`); setChatSummary(res.data.summary || 'No summary.'); }
        catch(e) { setChatSummary('Failed to summarize.'); }
        finally { setAiLoading(p => ({ ...p, summary: false })); }
    };

    const fetchSentiment = async (chatId) => {
        setAiLoading(p => ({ ...p, sentiment: true }));
        try { const res = await api.get(`/ai/sentiment/${chatId}`); setSentiment(res.data); }
        catch(e) { setSentiment({ sentiment: 'neutral', confidence: 0, summary: 'Failed.' }); }
        finally { setAiLoading(p => ({ ...p, sentiment: false })); }
    };

    const translateMessage = async (text, targetLang = 'en') => {
        try { const res = await api.post('/ai/translate-message', { text, target_lang: targetLang }); return res.data.translated; }
        catch(e) { return text; }
    };

    const suggestEmojis = async (text) => {
        try { const res = await api.post('/ai/emoji-suggestions', { text }); return res.data.emojis || ['🙂']; }
        catch(e) { return ['🙂', '👍']; }
    };

    const rewriteMsg = async (text) => {
        setAiLoading(p => ({ ...p, rewrite: true }));
        try { const res = await api.post('/ai/rewrite', { text }); return res.data.rewrites || {}; }
        catch(e) { return {}; }
        finally { setAiLoading(p => ({ ...p, rewrite: false })); }
    };

    const predictText = async (chatId, text) => {
        try { const res = await api.post('/ai/predict-text', { chat_id: chatId, text }); return res.data.suggestion || ''; }
        catch(e) { return ''; }
    };

    const askAssistant = async (chatId, message) => {
        setAiLoading(p => ({ ...p, assistant: true }));
        try { const res = await api.post('/ai/assistant', { user_id: user.id, chat_id: chatId, message }); return res.data; }
        catch(e) { return { type: 'error', data: 'Failed.' }; }
        finally { setAiLoading(p => ({ ...p, assistant: false })); }
    };

    const processMessageAI = async (text) => {
        if (!user || !activeChat) return null;
        try { const res = await api.post('/ai/process-message', { text, user_id: user.id, chat_id: activeChat.id }); return res.data; }
        catch(e) { return null; }
    };

    const fetchReminders = async () => {
        if (!user) return;
        try { const res = await api.get(`/ai/reminders/${user.id}`); setReminders(res.data.reminders || []); }
        catch(e) { setReminders([]); }
    };

    const fetchNotes = async (chatId) => {
        try { const res = await api.get(`/ai/notes/${chatId}`); setNotes(res.data.notes || []); }
        catch(e) { setNotes([]); }
    };

    const createGroup = async (name, participantIds) => {
        try {
            const res = await api.post('/chats/group/create', { name, participants: participantIds });
            await fetchChats();
            selectChat(res.data);
            return res.data;
        } catch(e) { throw e; }
    };

    const deleteGroup = async (chatId) => {
        try {
            await api.delete(`/chats/group/${chatId}`);
            await fetchChats();
            if (activeChat?.id === chatId) {
                setActiveChat(null);
                setMessages([]);
            }
        } catch(e) { throw e; }
    };

    return (
        <ChatContext.Provider value={{
            chats, activeChat, messages, typingUsers, reminders, notes,
            smartReplies, chatSummary, sentiment, aiLoading,
            selectChat, sendTextMessage, sendMediaMessage, fetchChats,
            sendTypingStart, fetchSmartReplies, fetchChatSummary, fetchSentiment,
            translateMessage, suggestEmojis, rewriteMsg, predictText,
            askAssistant, processMessageAI, fetchReminders, fetchNotes,
            createGroup, deleteGroup
        }}>
            {children}
        </ChatContext.Provider>
    );
};
