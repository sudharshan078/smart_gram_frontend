import React, { useContext, useState } from 'react';
import NavigationRail from '../components/NavigationRail';
import MembersList from '../components/MembersList';
import ChatWindow from '../components/ChatWindow';
import ChatInfoPanel from '../components/ChatInfoPanel';
import ProfilePanel from '../components/ProfilePanel';
import AccountSettings from '../components/AccountSettings';
import { AuthContext } from '../context/AuthContext';
import { ChatContext } from '../context/ChatContext';

const ChatDashboard = () => {
    const { logout } = useContext(AuthContext);
    const { activeChat } = useContext(ChatContext);
    const [showProfile, setShowProfile] = useState(false);
    const [showChatInfo, setShowChatInfo] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [activeTab, setActiveTab] = useState('chats');

    return (
        <div className="h-screen w-full flex px-2 py-2 md:px-4 md:py-4 xl:px-8">
            {/* Modals */}
            {showProfile && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-md animate-scaleIn overflow-hidden relative">
                        <ProfilePanel onClose={() => setShowProfile(false)} />
                    </div>
                </div>
            )}
            {showSettings && <AccountSettings onClose={() => setShowSettings(false)} />}

            <div className="w-full h-full max-w-[1800px] mx-auto flex overflow-hidden rounded-2xl glass shadow-2xl">
                {/* Panel 1: Navigation Rail (leftmost icon strip) */}
                <NavigationRail
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    onLogout={logout}
                    onShowProfile={() => setShowProfile(true)}
                    onShowSettings={() => setShowSettings(true)}
                />

                {/* Panel 2: Members / Chat List */}
                <MembersList activeTab={activeTab} />

                {/* Panel 3: Chat Window */}
                <ChatWindow onShowChatInfo={() => setShowChatInfo(!showChatInfo)} />

                {/* Panel 4: Right Info Panel (inline, not overlay) */}
                {showChatInfo && activeChat && (
                    <ChatInfoPanel onClose={() => setShowChatInfo(false)} />
                )}
            </div>
        </div>
    );
};

export default ChatDashboard;
