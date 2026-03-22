import React, { useContext, useState, useRef, useEffect } from 'react';
import { ChatContext } from '../context/ChatContext';
import { AuthContext } from '../context/AuthContext';
import { MessageSquare, Search, Users, Sun, Moon, LogOut, Plus, UserPlus, Settings, X, Check, ChevronDown } from 'lucide-react';
import api from '../services/api';

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?background=059669&color=fff&size=128&name=";

const Sidebar = ({ onLogout, onShowProfile }) => {
    const { chats, selectChat, activeChat, fetchChats, createGroup } = useContext(ChatContext);
    const { user, darkMode, toggleDarkMode } = useContext(AuthContext);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [showNewGroup, setShowNewGroup] = useState(false);
    const [groupName, setGroupName] = useState('');
    const [groupMembers, setGroupMembers] = useState([]);
    const [memberSearch, setMemberSearch] = useState('');
    const [memberResults, setMemberResults] = useState([]);
    const [creatingGroup, setCreatingGroup] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleSearch = async (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        if (val.length > 1) {
            setIsSearching(true);
            try { const res = await api.get(`/users/search?q=${encodeURIComponent(val)}`); setSearchResults(res.data); }
            catch(e) { setSearchResults([]); }
        } else {
            setIsSearching(false);
            setSearchResults([]);
        }
    };

    const handleMemberSearch = async (e) => {
        const val = e.target.value;
        setMemberSearch(val);
        if (val.length > 1) {
            try { const res = await api.get(`/users/search?q=${encodeURIComponent(val)}`); setMemberResults(res.data); }
            catch(e) { setMemberResults([]); }
        } else {
            setMemberResults([]);
        }
    };

    const startChat = async (targetUserId) => {
        try {
            const res = await api.post('/chats/create', { user_id: targetUserId });
            await fetchChats();
            selectChat(res.data);
            setIsSearching(false);
            setSearchTerm('');
        } catch(e) {}
    };

    const toggleGroupMember = (u) => {
        if (groupMembers.find(m => m.id === u.id)) {
            setGroupMembers(prev => prev.filter(m => m.id !== u.id));
        } else {
            setGroupMembers(prev => [...prev, u]);
        }
    };

    const handleCreateGroup = async () => {
        if (!groupName.trim() || groupMembers.length === 0) return;
        setCreatingGroup(true);
        try {
            await createGroup(groupName.trim(), groupMembers.map(m => m.id));
            setShowNewGroup(false);
            setGroupName('');
            setGroupMembers([]);
            setMemberSearch('');
        } catch(e) {}
        setCreatingGroup(false);
    };

    const formatTime = (ts) => {
        if (!ts) return '';
        try {
            const d = new Date(ts);
            const now = new Date();
            const diff = now - d;
            if (diff < 86400000) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            if (diff < 604800000) return d.toLocaleDateString([], { weekday: 'short' });
            return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        } catch { return ''; }
    };

    const getPreview = (chat) => {
        if (!chat.last_message) return 'Start chatting…';
        const lm = chat.last_message;
        if (lm.type === 'image') return '📷 Photo';
        if (lm.type === 'video') return '🎥 Video';
        if (lm.type === 'audio') return '🎵 Audio';
        if (lm.type === 'file') return '📄 Document';
        if (lm.type === 'auto_reply') return '🤖 ' + (lm.content || '');
        const c = lm.content || '';
        return c.length > 42 ? c.slice(0, 42) + '…' : c;
    };

    const getAvatar = (chat) => {
        if (chat.chat_avatar) return chat.chat_avatar;
        const name = chat.chat_name || 'Chat';
        return DEFAULT_AVATAR + encodeURIComponent(name);
    };

    return (
        <div className={`w-full xl:w-[340px] md:w-[320px] flex-shrink-0 flex flex-col h-full border-r border-white/15 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl transition-all ${activeChat ? 'hidden md:flex' : 'flex'}`}>
            {/* Header */}
            <div className="h-[68px] flex items-center justify-between px-4 border-b border-white/20 dark:border-white/5">
                <div className="flex items-center gap-2.5 cursor-pointer group" onClick={onShowProfile}>
                    <div className="relative">
                        <img src={user?.avatar || DEFAULT_AVATAR + encodeURIComponent(user?.name || 'U')} className="w-9 h-9 rounded-full object-cover ring-2 ring-emerald-500/25 group-hover:ring-emerald-500/50 transition-all" alt="" />
                        <div className="online-dot" style={{ width: 8, height: 8 }}></div>
                    </div>
                    <div>
                        <p className="text-[9px] tracking-[0.3em] uppercase text-emerald-600 dark:text-emerald-400 font-semibold leading-none mb-0.5">Smart Gram</p>
                        <h2 className="font-semibold text-sm text-slate-800 dark:text-white leading-none">{user?.name || 'Messages'}</h2>
                    </div>
                </div>
                <div className="flex items-center gap-0.5">
                    <button onClick={toggleDarkMode} className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/8 text-slate-500 dark:text-slate-400 transition-all">
                        {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    </button>
                    <button onClick={() => setShowNewGroup(true)} className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/8 text-slate-500 dark:text-slate-400 transition-all" title="New Group">
                        <Users className="w-4 h-4" />
                    </button>
                    <div className="relative" ref={menuRef}>
                        <button onClick={() => setShowMenu(!showMenu)} className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/8 text-slate-500 dark:text-slate-400 transition-all">
                            <Settings className="w-4 h-4" />
                        </button>
                        {showMenu && (
                            <div className="absolute right-0 top-full mt-1.5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border border-white/50 dark:border-white/10 rounded-2xl shadow-2xl min-w-[170px] z-50 animate-scaleIn overflow-hidden py-1">
                                <button onClick={() => { onShowProfile(); setShowMenu(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-emerald-500/8 flex items-center gap-2.5 transition-colors text-slate-700 dark:text-slate-200">
                                    <UserPlus className="w-3.5 h-3.5 text-emerald-500" /> Edit Profile
                                </button>
                                <div className="border-t border-slate-100 dark:border-white/5 my-1"></div>
                                <button onClick={() => { onLogout(); setShowMenu(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-red-500/8 flex items-center gap-2.5 transition-colors text-red-500">
                                    <LogOut className="w-3.5 h-3.5" /> Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Search bar */}
            <div className="px-3 py-2.5">
                <div className="flex items-center gap-2 bg-black/5 dark:bg-white/5 rounded-2xl px-3 py-2 border border-transparent focus-within:border-emerald-500/30 transition-all">
                    <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <input type="text" placeholder="Search or start new chat" value={searchTerm} onChange={handleSearch}
                        className="flex-1 bg-transparent text-sm focus:outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400" />
                    {searchTerm && <button onClick={() => { setSearchTerm(''); setIsSearching(false); setSearchResults([]); }}><X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 transition" /></button>}
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
                {isSearching ? (
                    <div>
                        <p className="px-4 py-1.5 text-[10px] uppercase tracking-widest text-emerald-600 dark:text-emerald-400 font-semibold">People</p>
                        {searchResults.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-400">No users found</p>}
                        {searchResults.map(u => (
                            <div key={u.id} onClick={() => startChat(u.id)} className="flex items-center px-4 py-3 hover:bg-emerald-500/5 cursor-pointer transition-colors gap-3">
                                <img src={u.avatar || DEFAULT_AVATAR + encodeURIComponent(u.name || 'U')} className="w-11 h-11 rounded-full object-cover flex-shrink-0" alt="" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-[14px] text-slate-800 dark:text-white truncate">{u.name}</p>
                                    <p className="text-xs text-slate-400 truncate">{u.email}</p>
                                </div>
                                <Plus className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div>
                        {chats.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-3">
                                    <MessageSquare className="w-7 h-7 text-emerald-500/50" />
                                </div>
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">No chats yet</p>
                                <p className="text-xs text-slate-400 mt-1">Search to start chatting</p>
                            </div>
                        )}
                        {chats.map(chat => {
                            const isActive = activeChat?.id === chat.id;
                            const isOnline = chat.chat_status === 'online';
                            return (
                                <div key={chat.id} onClick={() => selectChat(chat)}
                                    className={`flex items-center px-4 py-3 cursor-pointer transition-all duration-150 ${isActive ? 'bg-emerald-500/10 dark:bg-emerald-500/8' : 'hover:bg-black/4 dark:hover:bg-white/4'}`}>
                                    <div className="relative mr-3 flex-shrink-0">
                                        <img src={getAvatar(chat)} className="w-[50px] h-[50px] rounded-full object-cover" alt="" />
                                        {isOnline && <div className="online-dot"></div>}
                                        {chat.is_group && (
                                            <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                                                <Users className="w-3 h-3 text-white" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-0.5">
                                            <h4 className="font-semibold text-[14px] text-slate-800 dark:text-white truncate">{chat.chat_name}</h4>
                                            <span className="text-[11px] text-slate-400 flex-shrink-0 ml-2">{formatTime(chat.last_message?.timestamp)}</span>
                                        </div>
                                        <p className="text-[12.5px] text-slate-400 dark:text-slate-500 truncate">{getPreview(chat)}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* New Group Modal */}
            {showNewGroup && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md animate-scaleIn overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/5">
                            <h3 className="font-semibold text-slate-800 dark:text-white">New Group</h3>
                            <button onClick={() => setShowNewGroup(false)} className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/8 transition text-slate-500"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <input type="text" placeholder="Group name" value={groupName} onChange={e => setGroupName(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-emerald-500/50 text-sm dark:text-white" />
                            <input type="text" placeholder="Search members to add…" value={memberSearch} onChange={handleMemberSearch}
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-emerald-500/50 text-sm dark:text-white" />
                            {memberResults.length > 0 && (
                                <div className="max-h-40 overflow-y-auto border border-slate-100 dark:border-white/8 rounded-xl">
                                    {memberResults.map(u => {
                                        const selected = groupMembers.some(m => m.id === u.id);
                                        return (
                                            <div key={u.id} onClick={() => toggleGroupMember(u)}
                                                className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${selected ? 'bg-emerald-500/10' : 'hover:bg-slate-50 dark:hover:bg-white/4'}`}>
                                                <img src={u.avatar || DEFAULT_AVATAR + encodeURIComponent(u.name || 'U')} className="w-8 h-8 rounded-full" alt="" />
                                                <span className="flex-1 text-sm text-slate-700 dark:text-slate-200">{u.name}</span>
                                                {selected && <Check className="w-4 h-4 text-emerald-500" />}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {groupMembers.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {groupMembers.map(m => (
                                        <span key={m.id} className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs px-3 py-1.5 rounded-full font-medium">
                                            {m.name}
                                            <button onClick={() => toggleGroupMember(m)}><X className="w-3 h-3" /></button>
                                        </span>
                                    ))}
                                </div>
                            )}
                            <button onClick={handleCreateGroup} disabled={!groupName.trim() || groupMembers.length === 0 || creatingGroup}
                                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-medium text-sm disabled:opacity-40 hover:shadow-lg hover:shadow-emerald-500/25 transition-all">
                                {creatingGroup ? 'Creating…' : `Create Group (${groupMembers.length} members)`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sidebar;
