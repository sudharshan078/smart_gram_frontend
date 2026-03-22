import React, { useState, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { X, User, Lock, Bell, Shield, Camera, Loader2, Check, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';

const DEFAULT_AVATAR = "https://ui-avatars.com/api/?background=059669&color=fff&size=128&name=";

const AccountSettings = ({ onClose }) => {
    const { user, setUser } = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('profile');
    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [avatarLoading, setAvatarLoading] = useState(false);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [pwError, setPwError] = useState('');
    const [pwSuccess, setPwSuccess] = useState('');
    const fileRef = useRef();

    const tabs = [
        { id: 'profile', icon: User, label: 'Profile' },
        { id: 'security', icon: Lock, label: 'Security' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'privacy', icon: Shield, label: 'Privacy' },
    ];

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            const res = await api.put('/users/me', { name, bio });
            if (setUser) setUser(prev => ({ ...prev, name, bio }));
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (e) {}
        setSaving(false);
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setAvatarLoading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const res = await api.post('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            if (setUser) setUser(prev => ({ ...prev, avatar: res.data.avatar_url }));
        } catch (e) {}
        setAvatarLoading(false);
    };

    const handleChangePassword = async () => {
        setPwError(''); setPwSuccess('');
        if (newPassword !== confirmPassword) { setPwError("Passwords don't match"); return; }
        if (newPassword.length < 6) { setPwError("Password must be at least 6 characters"); return; }
        try {
            await api.post('/users/change-password', { old_password: oldPassword, new_password: newPassword });
            setPwSuccess('Password changed successfully!');
            setOldPassword(''); setNewPassword(''); setConfirmPassword('');
        } catch (e) {
            setPwError(e.response?.data?.detail || 'Failed to change password');
        }
    };

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex overflow-hidden animate-scaleIn">
                {/* Left sidebar */}
                <div className="w-[200px] flex-shrink-0 border-r border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-slate-800/50 flex flex-col p-4">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="font-semibold text-slate-800 dark:text-white text-sm">Settings</h2>
                        <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-white/10 text-slate-400 transition">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <nav className="flex flex-col gap-1">
                        {tabs.map(tab => (
                            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${activeTab === tab.id
                                    ? 'bg-violet-500/12 text-violet-600 dark:text-violet-400 font-medium'
                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/8'}`}>
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Right content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'profile' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Profile Settings</h3>
                            {/* Avatar */}
                            <div className="flex items-center gap-5">
                                <div className="relative">
                                    <img
                                        src={user?.avatar || DEFAULT_AVATAR + encodeURIComponent(user?.name || 'U')}
                                        className="w-20 h-20 rounded-full object-cover ring-4 ring-violet-500/20"
                                        alt=""
                                    />
                                    <button onClick={() => fileRef.current?.click()}
                                        className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                        {avatarLoading ? <Loader2 className="w-5 h-5 text-white animate-spin" /> : <Camera className="w-5 h-5 text-white" />}
                                    </button>
                                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-800 dark:text-white">{user?.name}</p>
                                    <p className="text-sm text-slate-400">{user?.email}</p>
                                    <button onClick={() => fileRef.current?.click()} className="mt-2 text-xs text-violet-500 hover:text-violet-600 transition">
                                        Change photo
                                    </button>
                                </div>
                            </div>
                            {/* Name */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Display Name</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-violet-400 text-slate-800 dark:text-white text-sm transition" />
                            </div>
                            {/* Bio */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Bio / Status</label>
                                <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
                                    placeholder="What's on your mind?"
                                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-violet-400 text-slate-800 dark:text-white text-sm transition resize-none" />
                            </div>
                            <button onClick={handleSaveProfile} disabled={saving}
                                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-violet-500 to-indigo-600 text-white rounded-xl text-sm font-medium hover:opacity-90 transition disabled:opacity-50">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : null}
                                {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Change Password</h3>
                            {pwError && <div className="px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 text-sm rounded-xl">{pwError}</div>}
                            {pwSuccess && <div className="px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 text-emerald-600 text-sm rounded-xl">{pwSuccess}</div>}
                            <div className="space-y-4">
                                {[
                                    { label: 'Current Password', val: oldPassword, set: setOldPassword, show: showOld, toggle: () => setShowOld(!showOld) },
                                    { label: 'New Password', val: newPassword, set: setNewPassword, show: showNew, toggle: () => setShowNew(!showNew) },
                                    { label: 'Confirm New Password', val: confirmPassword, set: setConfirmPassword, show: showNew, toggle: () => setShowNew(!showNew) },
                                ].map(({ label, val, set, show, toggle }) => (
                                    <div key={label}>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{label}</label>
                                        <div className="relative">
                                            <input type={show ? 'text' : 'password'} value={val} onChange={e => set(e.target.value)}
                                                className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-violet-400 text-slate-800 dark:text-white text-sm transition" />
                                            <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button onClick={handleChangePassword}
                                className="px-6 py-2.5 bg-gradient-to-r from-violet-500 to-indigo-600 text-white rounded-xl text-sm font-medium hover:opacity-90 transition">
                                Update Password
                            </button>
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Notifications</h3>
                            {[
                                { label: 'Message notifications', desc: 'Get notified for new messages', defaultOn: true },
                                { label: 'Group notifications', desc: 'Notifications for group activity', defaultOn: true },
                                { label: 'Sound alerts', desc: 'Play sound for incoming messages', defaultOn: false },
                                { label: 'Desktop notifications', desc: 'Browser push notifications', defaultOn: true },
                            ].map(item => (
                                <div key={item.label} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-white/5">
                                    <div>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">{item.label}</p>
                                        <p className="text-xs text-slate-400">{item.desc}</p>
                                    </div>
                                    <Toggle defaultOn={item.defaultOn} />
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'privacy' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-white">Privacy</h3>
                            {[
                                { label: 'Show online status', desc: 'Let others see when you\'re online', defaultOn: true },
                                { label: 'Read receipts', desc: 'Let others know when you\'ve read messages', defaultOn: true },
                                { label: 'Show profile picture', desc: 'Who can see your profile picture', defaultOn: true },
                            ].map(item => (
                                <div key={item.label} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-white/5">
                                    <div>
                                        <p className="text-sm font-medium text-slate-800 dark:text-white">{item.label}</p>
                                        <p className="text-xs text-slate-400">{item.desc}</p>
                                    </div>
                                    <Toggle defaultOn={item.defaultOn} />
                                </div>
                            ))}
                            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-500/15 rounded-xl">
                                <p className="text-sm font-semibold text-red-600 mb-1">Danger Zone</p>
                                <p className="text-xs text-slate-500 mb-3">This action cannot be undone.</p>
                                <button className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition">
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Toggle = ({ defaultOn }) => {
    const [on, setOn] = React.useState(defaultOn);
    return (
        <button onClick={() => setOn(!on)}
            className={`relative w-11 h-6 rounded-full transition-colors ${on ? 'bg-violet-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    );
};

export default AccountSettings;
