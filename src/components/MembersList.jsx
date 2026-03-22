import React, { useContext, useState } from 'react';
import { ChatContext } from '../context/ChatContext';
import { AuthContext } from '../context/AuthContext';
import { Search, Plus, Users, X, Check, MessageSquare, Bell } from 'lucide-react';
import api from '../services/api';

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?background=059669&color=fff&size=128&name=";

const MembersList = ({ activeTab }) => {
    const { chats, selectChat, activeChat, fetchChats, createGroup } = useContext(ChatContext);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showNewGroup, setShowNewGroup] = useState(false);
    const [groupName, setGroupName] = useState('');
    const [groupMembers, setGroupMembers] = useState([]);
    const [memberSearch, setMemberSearch] = useState('');
    const [memberResults, setMemberResults] = useState([]);
    const [creatingGroup, setCreatingGroup] = useState(false);

    const handleSearch = async (e) => {
        const val = e.target.value;
        setSearchTerm(val);
        if (val.length > 1) {
            setIsSearching(true);
            try { const res = await api.get(`/users/search?q=${encodeURIComponent(val)}`); setSearchResults(res.data); }
            catch (e) { setSearchResults([]); }
        } else { setIsSearching(false); setSearchResults([]); }
    };

    const handleMemberSearch = async (e) => {
        const val = e.target.value;
        setMemberSearch(val);
        if (val.length > 1) {
            try { const res = await api.get(`/users/search?q=${encodeURIComponent(val)}`); setMemberResults(res.data); }
            catch (e) { setMemberResults([]); }
        } else { setMemberResults([]); }
    };

    const startChat = async (targetUserId) => {
        try {
            const res = await api.post('/chats/create', { user_id: targetUserId });
            await fetchChats();
            selectChat(res.data);
            setIsSearching(false);
            setSearchTerm('');
        } catch (e) {}
    };

    const toggleMember = (u) => {
        if (groupMembers.find(m => m.id === u.id)) setGroupMembers(prev => prev.filter(m => m.id !== u.id));
        else setGroupMembers(prev => [...prev, u]);
    };

    const handleCreateGroup = async () => {
        if (!groupName.trim() || groupMembers.length === 0) return;
        setCreatingGroup(true);
        try {
            await createGroup(groupName.trim(), groupMembers.map(m => m.id));
            setShowNewGroup(false); setGroupName(''); setGroupMembers([]); setMemberSearch('');
        } catch (e) {}
        setCreatingGroup(false);
    };

    const formatTime = (ts) => {
        if (!ts) return '';
        try {
            const d = new Date(ts); const now = new Date(); const diff = now - d;
            if (diff < 86400000) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            if (diff < 604800000) return d.toLocaleDateString([], { weekday: 'short' });
            return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
        } catch { return ''; }
    };

    const getPreview = (chat) => {
        if (!chat.last_message) return 'Say hello 👋';
        const lm = chat.last_message;
        if (lm.type === 'image') return '📷 Photo';
        if (lm.type === 'video') return '🎥 Video';
        if (lm.type === 'audio') return '🎵 Audio';
        if (lm.type === 'file') return '📄 Document';
        const c = lm.content || '';
        return c.length > 38 ? c.slice(0, 38) + '…' : c;
    };

    const getAvatar = (chat) => {
        if (chat.chat_avatar) return chat.chat_avatar;
        return DEFAULT_AVATAR + encodeURIComponent(chat.chat_name || 'Chat');
    };

    const filteredChats = chats.filter(c => activeTab === 'groups' ? c.is_group : true);
    const title = activeTab === 'groups' ? 'Groups' : activeTab === 'notifications' ? 'Notifications' : 'Messages';

    return (
        <div className="w-[300px] xl:w-[320px] flex-shrink-0 flex flex-col h-full border-r border-white/15 dark:border-white/5 bg-white/50 dark:bg-slate-900/50 backdrop-blur-2xl">
            {/* Header */}
            <div className="px-4 pt-5 pb-3 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">{title}</h2>
                {activeTab !== 'notifications' && (
                    <div className="flex items-center gap-1.5">
                        <button onClick={() => setShowNewGroup(true)}
                            className="w-8 h-8 rounded-xl flex items-center justify-center bg-transparent text-slate-400 hover:bg-slate-100 dark:hover:bg-white/8 hover:text-violet-500 transition-all"
                            title="New Group">
                            <Users className="w-4 h-4" />
                        </button>
                        <button className="w-8 h-8 rounded-xl flex items-center justify-center bg-violet-500 text-white hover:bg-violet-600 transition-all shadow-md shadow-violet-500/30 text-sm font-bold" title="New Chat">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>

            {/* Search */}
            {activeTab !== 'notifications' && (
                <div className="px-4 pb-3">
                    <div className="flex items-center gap-2 bg-black/5 dark:bg-white/5 rounded-xl px-3 py-2.5 border border-transparent focus-within:border-violet-400/40 transition-all">
                        <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <input type="text" placeholder="Search" value={searchTerm} onChange={handleSearch}
                            className="flex-1 bg-transparent text-sm focus:outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400" />
                        {searchTerm && <button onClick={() => { setSearchTerm(''); setIsSearching(false); setSearchResults([]); }}><X className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 transition" /></button>}
                    </div>
                </div>
            )}

            {/* Notifications */}
            {activeTab === 'notifications' && (
                <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
                    <div className="w-16 h-16 rounded-2xl bg-violet-500/10 flex items-center justify-center">
                        <Bell className="w-8 h-8 text-violet-400" />
                    </div>
                    <p className="text-slate-500 text-sm font-medium">All caught up!</p>
                    <p className="text-slate-400 text-xs">No new notifications</p>
                </div>
            )}

            {/* Chat list */}
            {activeTab !== 'notifications' && (
                <div className="flex-1 overflow-y-auto">
                    {isSearching ? (
                        <div>
                            <p className="px-4 py-1.5 text-[10px] uppercase tracking-widest text-violet-600 dark:text-violet-400 font-semibold">People</p>
                            {searchResults.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-400">No users found</p>}
                            {searchResults.map(u => (
                                <div key={u.id} onClick={() => startChat(u.id)} className="flex items-center px-4 py-3 hover:bg-violet-500/5 cursor-pointer transition-colors gap-3">
                                    <img src={u.avatar || DEFAULT_AVATAR + encodeURIComponent(u.name || 'U')} className="w-11 h-11 rounded-full object-cover flex-shrink-0" alt="" />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm text-slate-800 dark:text-white truncate">{u.name}</p>
                                        <p className="text-xs text-slate-400 truncate">{u.email}</p>
                                    </div>
                                    <Plus className="w-4 h-4 text-violet-500 flex-shrink-0" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div>
                            {filteredChats.length === 0 && (
                                <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                                    <div className="w-14 h-14 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-3">
                                        <MessageSquare className="w-7 h-7 text-violet-400/50" />
                                    </div>
                                    <p className="text-sm font-medium text-slate-500">No chats yet</p>
                                    <p className="text-xs text-slate-400 mt-1">Search to start chatting</p>
                                </div>
                            )}
                            {filteredChats.map(chat => {
                                const isActive = activeChat?.id === chat.id;
                                const isOnline = chat.chat_status === 'online';
                                return (
                                    <div key={chat.id} onClick={() => selectChat(chat)}
                                        className={`flex items-center px-4 py-3 cursor-pointer transition-all duration-150 gap-3 ${isActive ? 'bg-violet-500/10 dark:bg-violet-500/8' : 'hover:bg-black/4 dark:hover:bg-white/4'}`}>
                                        <div className="relative flex-shrink-0">
                                            <img src={getAvatar(chat)} className="w-[50px] h-[50px] rounded-full object-cover" alt="" />
                                            {isOnline && <div className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />}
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
            )}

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
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-violet-400/50 text-sm dark:text-white" />
                            <input type="text" placeholder="Search members to add…" value={memberSearch} onChange={handleMemberSearch}
                                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-violet-400/50 text-sm dark:text-white" />
                            {memberResults.length > 0 && (
                                <div className="max-h-40 overflow-y-auto border border-slate-100 dark:border-white/8 rounded-xl">
                                    {memberResults.map(u => {
                                        const selected = groupMembers.some(m => m.id === u.id);
                                        return (
                                            <div key={u.id} onClick={() => toggleMember(u)}
                                                className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${selected ? 'bg-violet-500/10' : 'hover:bg-slate-50 dark:hover:bg-white/4'}`}>
                                                <img src={u.avatar || DEFAULT_AVATAR + encodeURIComponent(u.name || 'U')} className="w-8 h-8 rounded-full" alt="" />
                                                <span className="flex-1 text-sm text-slate-700 dark:text-slate-200">{u.name}</span>
                                                {selected && <Check className="w-4 h-4 text-violet-500" />}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {groupMembers.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {groupMembers.map(m => (
                                        <span key={m.id} className="flex items-center gap-1.5 bg-violet-500/10 text-violet-700 dark:text-violet-300 text-xs px-3 py-1.5 rounded-full font-medium">
                                            {m.name}
                                            <button onClick={() => toggleMember(m)}><X className="w-3 h-3" /></button>
                                        </span>
                                    ))}
                                </div>
                            )}
                            <button onClick={handleCreateGroup} disabled={!groupName.trim() || groupMembers.length === 0 || creatingGroup}
                                className="w-full py-3 bg-gradient-to-r from-violet-500 to-indigo-600 text-white rounded-xl font-medium text-sm disabled:opacity-40 hover:shadow-lg hover:shadow-violet-500/25 transition-all">
                                {creatingGroup ? 'Creating…' : `Create Group (${groupMembers.length} members)`}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MembersList;
