import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { X, Camera, Loader2, Check } from 'lucide-react';

const DEFAULT_AVATAR = "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png";

const ProfilePanel = ({ onClose }) => {
    const { user, updateProfile } = useContext(AuthContext);
    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateProfile({ name, bio });
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch(e) {
            console.error(e);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="h-[72px] flex items-center gap-3 px-4 border-b border-white/20 dark:border-white/5">
                <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/40 dark:hover:bg-white/10 transition text-whatsapp-textSecondary">
                    <X className="w-5 h-5" />
                </button>
                <h3 className="text-lg font-semibold text-whatsapp-textPrimary dark:text-whatsapp-darkTextPrimary">Profile</h3>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
                {/* Avatar */}
                <div className="flex justify-center mb-8">
                    <div className="relative group">
                        <img
                            src={user?.avatar || DEFAULT_AVATAR}
                            alt="avatar"
                            className="w-32 h-32 rounded-full object-cover ring-4 ring-emerald-500/20"
                        />
                        <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                            <Camera className="w-8 h-8 text-white" />
                        </div>
                    </div>
                </div>

                {/* Name */}
                <div className="mb-6">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">Your name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl glass-light dark:text-whatsapp-darkTextPrimary focus:outline-none input-glow transition-all text-[15px]"
                        placeholder="Enter your name"
                    />
                </div>

                {/* Bio */}
                <div className="mb-6">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">About</label>
                    <textarea
                        value={bio}
                        onChange={e => setBio(e.target.value)}
                        rows={3}
                        maxLength={200}
                        className="w-full px-4 py-3 rounded-xl glass-light dark:text-whatsapp-darkTextPrimary focus:outline-none input-glow transition-all text-[15px] resize-none"
                        placeholder="Write something about yourself..."
                    />
                    <p className="text-xs text-whatsapp-textSecondary dark:text-whatsapp-darkTextSecondary mt-1 text-right">{bio.length}/200</p>
                </div>

                {/* Email (read only) */}
                <div className="mb-8">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2">Email</label>
                    <div className="px-4 py-3 rounded-xl glass-light text-[15px] text-whatsapp-textSecondary dark:text-whatsapp-darkTextSecondary">
                        {user?.email}
                    </div>
                </div>

                {/* Save */}
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-600 hover:via-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white py-3.5 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                    {saving ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
                    ) : saved ? (
                        <><Check className="w-5 h-5" /> Saved!</>
                    ) : 'Save Changes'}
                </button>
            </div>
        </div>
    );
};

export default ProfilePanel;
