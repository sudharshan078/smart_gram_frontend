import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { MessageSquare, Users, Bell, Settings, Sun, Moon, LogOut, Sparkles } from 'lucide-react';

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?background=059669&color=fff&size=128&name=";

const NavigationRail = ({ activeTab, setActiveTab, onLogout, onShowProfile, onShowSettings }) => {
    const { user, darkMode, toggleDarkMode } = useContext(AuthContext);

    const navItems = [
        { id: 'chats', icon: MessageSquare, label: 'Chats' },
        { id: 'groups', icon: Users, label: 'Groups' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
    ];

    return (
        <div className="w-[68px] flex-shrink-0 flex flex-col items-center py-4 h-full border-r border-white/15 dark:border-white/5 bg-white/60 dark:bg-slate-900/60 backdrop-blur-2xl">
            {/* Logo */}
            <div className="mb-6 w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Sparkles className="w-5 h-5 text-white" />
            </div>

            {/* Nav Items */}
            <div className="flex flex-col gap-1 flex-1">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        title={item.label}
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 relative group
                            ${activeTab === item.id
                                ? 'bg-violet-500/15 text-violet-600 dark:text-violet-400'
                                : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-white/8 hover:text-slate-600 dark:hover:text-slate-200'
                            }`}
                    >
                        <item.icon className="w-5 h-5" />
                        {/* Active indicator */}
                        {activeTab === item.id && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full bg-violet-500" />
                        )}
                        {/* Tooltip */}
                        <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                            {item.label}
                        </div>
                    </button>
                ))}
            </div>

            {/* Bottom actions */}
            <div className="flex flex-col items-center gap-1">
                <button onClick={toggleDarkMode} title={darkMode ? 'Light mode' : 'Dark mode'}
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-white/8 hover:text-slate-600 dark:hover:text-slate-200 transition-all">
                    {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
                <button onClick={onShowSettings} title="Account Settings"
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-white/8 hover:text-slate-600 dark:hover:text-slate-200 transition-all">
                    <Settings className="w-5 h-5" />
                </button>
                <button onClick={onLogout} title="Logout"
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 transition-all">
                    <LogOut className="w-5 h-5" />
                </button>
                {/* Avatar */}
                <button onClick={onShowProfile} className="mt-2 relative group" title="Profile">
                    <img
                        src={user?.avatar || DEFAULT_AVATAR + encodeURIComponent(user?.name || 'U')}
                        className="w-9 h-9 rounded-full object-cover ring-2 ring-violet-500/30 group-hover:ring-violet-500/60 transition-all"
                        alt=""
                    />
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900" />
                </button>
            </div>
        </div>
    );
};

export default NavigationRail;
