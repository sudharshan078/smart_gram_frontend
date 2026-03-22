import React, { useContext, useState } from 'react';
import { ChatContext } from '../context/ChatContext';
import { AuthContext } from '../context/AuthContext';
import { X, Users, Mail, Shield, Phone, Video, Link, Trash2, Settings, UserPlus, Edit3, Check, Loader2 } from 'lucide-react';
import api from '../services/api';

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?background=7c3aed&color=fff&size=128&name=";

const ChatInfoPanel = ({ onClose }) => {
    const { activeChat, selectChat, fetchChats } = useContext(ChatContext);
    const { user } = useContext(AuthContext);
    const [showGroupSettings, setShowGroupSettings] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [deletingGroup, setDeletingGroup] = useState(false);
    const [editingName, setEditingName] = useState(false);
    const [savingName, setSavingName] = useState(false);

    if (!activeChat) return null;

    const isGroup = activeChat.is_group;
    const chatName = activeChat.chat_name || (isGroup ? activeChat.group_name : 'Chat');
    const isAdmin = isGroup && activeChat.group_admin === user?.id;

    const handleDeleteGroup = async () => {
        if (!window.confirm(`Are you sure you want to delete "${chatName}"? This cannot be undone.`)) return;
        setDeletingGroup(true);
        try {
            await api.delete(`/chats/group/${activeChat.id}`);
            await fetchChats();
            selectChat(null);
            onClose();
        } catch (e) {
            alert('Failed to delete group. ' + (e.response?.data?.detail || ''));
        }
        setDeletingGroup(false);
    };

    const handleRenameGroup = async () => {
        if (!newGroupName.trim()) return;
        setSavingName(true);
        try {
            await api.put(`/chats/group/${activeChat.id}`, { name: newGroupName.trim() });
            await fetchChats();
            setEditingName(false);
        } catch (e) {}
        setSavingName(false);
    };

    return (
        <div className="w-[280px] xl:w-[300px] flex-shrink-0 flex flex-col h-full border-l border-white/15 dark:border-white/5 bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl animate-slideInRight overflow-y-auto">
            {/* Header */}
            <div className="h-[68px] flex items-center gap-3 px-4 border-b border-white/20 dark:border-white/5 flex-shrink-0">
                <h3 className="font-semibold text-slate-800 dark:text-white flex-1">
                    {isGroup ? 'Group Info' : 'Contact Info'}
                </h3>
                <button onClick={onClose} className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 transition text-slate-400">
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Avatar + Name */}
            <div className="flex flex-col items-center py-6 px-4 border-b border-white/20 dark:border-white/5">
                <div className="relative mb-3">
                    <img
                        src={activeChat.chat_avatar || DEFAULT_AVATAR + encodeURIComponent(chatName)}
                        alt="avatar"
                        className="w-24 h-24 rounded-full object-cover ring-4 ring-violet-500/20"
                    />
                    {!isGroup && activeChat.chat_status === 'online' && (
                        <div className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
                    )}
                </div>

                {/* Editable group name */}
                {isGroup && editingName ? (
                    <div className="flex items-center gap-2 w-full">
                        <input type="text" value={newGroupName} onChange={e => setNewGroupName(e.target.value)}
                            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white text-sm focus:outline-none border border-violet-400/40"
                            autoFocus onKeyDown={e => e.key === 'Enter' && handleRenameGroup()} />
                        <button onClick={handleRenameGroup} disabled={savingName} className="p-1.5 rounded-lg bg-violet-500 text-white hover:bg-violet-600 transition">
                            {savingName ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        </button>
                        <button onClick={() => setEditingName(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 transition">
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <h2 className="text-lg font-semibold text-slate-800 dark:text-white text-center">{chatName}</h2>
                        {isGroup && isAdmin && (
                            <button onClick={() => { setNewGroupName(chatName); setEditingName(true); }}
                                className="p-1 rounded-lg text-slate-400 hover:text-violet-500 hover:bg-violet-500/10 transition">
                                <Edit3 className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                )}

                {!isGroup && activeChat.chat_email && (
                    <p className="text-sm text-slate-400 mt-1 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" /> {activeChat.chat_email}
                    </p>
                )}
                {!isGroup && (
                    <span className={`mt-2 px-3 py-1 rounded-full text-xs font-medium ${activeChat.chat_status === 'online' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                        {activeChat.chat_status === 'online' ? '🟢 Online' : '⚪ Offline'}
                    </span>
                )}

                {/* Quick actions */}
                {!isGroup && (
                    <div className="flex items-center gap-3 mt-4">
                        {[
                            { icon: Phone, label: 'Call', color: 'emerald' },
                            { icon: Video, label: 'Video', color: 'blue' },
                            { icon: Link, label: 'Link', color: 'violet' },
                        ].map(({ icon: Icon, label, color }) => (
                            <button key={label} className={`flex flex-col items-center gap-1.5 group`}>
                                <div className={`w-10 h-10 rounded-xl bg-${color}-500/10 flex items-center justify-center group-hover:bg-${color}-500/20 transition`}>
                                    <Icon className={`w-4 h-4 text-${color}-500`} />
                                </div>
                                <span className="text-[10px] text-slate-400 font-medium">{label}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Social links section (contact) */}
            {!isGroup && (
                <div className="p-4 border-b border-white/20 dark:border-white/5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-3">Connected</p>
                    <div className="space-y-2">
                        {['@' + (activeChat.chat_name || 'user').toLowerCase().replace(/\s/g, ''), activeChat.chat_name].filter(Boolean).map((link, i) => (
                            <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-white/5">
                                <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white text-[10px] font-bold">
                                    {i === 0 ? 'G' : 'T'}
                                </div>
                                <span className="text-sm text-slate-600 dark:text-slate-300">{link}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Group Members */}
            {isGroup && (
                <div className="p-4 border-b border-white/20 dark:border-white/5">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400 flex items-center gap-2">
                            <Users className="w-3.5 h-3.5" /> {activeChat.participants?.length || 0} Members
                        </h4>
                        {isAdmin && (
                            <button className="flex items-center gap-1 text-[10px] text-violet-500 hover:text-violet-600 font-medium transition">
                                <UserPlus className="w-3 h-3" /> Add
                            </button>
                        )}
                    </div>
                    <div className="space-y-1">
                        {(activeChat.participants || []).map((pid, i) => (
                            <div key={i} className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/30 dark:hover:bg-white/5 transition">
                                <img src={DEFAULT_AVATAR + encodeURIComponent(pid.slice(-6) || 'U')} className="w-8 h-8 rounded-full" alt="" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-slate-700 dark:text-slate-200 truncate">
                                        {pid === user?.id ? 'You' : pid.slice(-8)}
                                    </p>
                                </div>
                                {pid === activeChat.group_admin && (
                                    <span className="text-[9px] bg-violet-500/15 text-violet-600 dark:text-violet-400 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                                        <Shield className="w-2.5 h-2.5" /> Admin
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Media section */}
            <div className="p-4 border-b border-white/20 dark:border-white/5">
                <div className="flex items-center justify-between mb-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Media</p>
                    <button className="text-[10px] text-violet-500 hover:text-violet-600 font-medium transition">See all</button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="aspect-square rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
                            <span className="text-slate-300 text-xs">📁</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Encryption notice */}
            <div className="p-4">
                <div className="flex items-center gap-3 bg-emerald-50/60 dark:bg-emerald-900/10 rounded-xl p-3 border border-emerald-100 dark:border-emerald-500/15">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0 text-sm">🔒</div>
                    <div>
                        <p className="text-xs font-medium text-slate-700 dark:text-slate-200">End-to-end encrypted</p>
                        <p className="text-[10px] text-slate-400">Messages are fully private</p>
                    </div>
                </div>
            </div>

            {/* Group admin actions */}
            {isGroup && isAdmin && (
                <div className="p-4 mt-auto border-t border-white/20 dark:border-white/5">
                    <button onClick={handleDeleteGroup} disabled={deletingGroup}
                        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 text-red-600 text-sm font-medium border border-red-100 dark:border-red-500/20 transition disabled:opacity-50">
                        {deletingGroup ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                        {deletingGroup ? 'Deleting…' : 'Delete Group'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default ChatInfoPanel;
