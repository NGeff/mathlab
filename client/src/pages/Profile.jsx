import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import { Camera, User, Mail, MapPin, Globe, Link as LinkIcon, Plus, Trash2, Save, X, Shield, Bell, Eye, AlertTriangle, Users, Menu, Home, MessageSquare, LayoutDashboard, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

const SOCIAL_PLATFORMS = ['twitter', 'linkedin', 'github', 'youtube', 'instagram', 'facebook'];

export default function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [showMenu, setShowMenu] = useState(false);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',
    socialLinks: user?.socialLinks || [],
    specializations: user?.specializations?.join(', ') || '',
  });

  const [preferences, setPreferences] = useState({
    emailNotifications: user?.preferences?.emailNotifications ?? true,
    publicProfile: user?.preferences?.publicProfile ?? true,
    allowMessages: user?.preferences?.allowMessages ?? true,
    allowFollows: user?.preferences?.allowFollows ?? true,
    messageNotifications: user?.preferences?.messageNotifications ?? true,
    groupAddPermission: user?.preferences?.groupAddPermission || 'everyone',
  });

  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [emailChangeData, setEmailChangeData] = useState({ newEmail: '', password: '', code: '', step: 'request' });
  const [deleteData, setDeleteData] = useState({ password: '', confirmText: '' });
  const [cooldown, setCooldown] = useState(0);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handlePreferenceChange = (key) => setPreferences({ ...preferences, [key]: !preferences[key] });

  const handleGroupAddPermissionChange = (value) => setPreferences({ ...preferences, groupAddPermission: value });

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be less than 2MB'); return; }
    setAvatarLoading(true);
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      await authService.updateAvatar(fd);
      await refreshUser();
      toast.success('Avatar updated!');
    } catch (err) { console.error(err); }
    finally { setAvatarLoading(false); }
  };

  const handleDeleteAvatar = async () => {
    if (!confirm('Remove your profile picture?')) return;
    setAvatarLoading(true);
    try {
      await authService.deleteAvatar();
      await refreshUser();
      toast.success('Avatar removed');
    } catch (err) { console.error(err); }
    finally { setAvatarLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updates = {
        name: formData.name, bio: formData.bio, location: formData.location,
        website: formData.website, socialLinks: formData.socialLinks.filter(l => l.platform && l.url), preferences,
      };
      if (user?.role === 'teacher' && formData.specializations) {
        updates.specializations = formData.specializations.split(',').map(s => s.trim()).filter(Boolean);
      }
      await authService.updateProfile(updates);
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (passwordData.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await authService.updatePassword({ currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated!');
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const startCooldown = (seconds) => {
    setCooldown(seconds);
    const interval = setInterval(() => {
      setCooldown(prev => { if (prev <= 1) { clearInterval(interval); return 0; } return prev - 1; });
    }, 1000);
  };

  const handleRequestEmailChange = async (e) => {
    e.preventDefault();
    if (!emailChangeData.newEmail || !emailChangeData.password) { toast.error('All fields are required'); return; }
    setLoading(true);
    try {
      await authService.requestEmailChange({ newEmail: emailChangeData.newEmail, password: emailChangeData.password });
      setEmailChangeData({ ...emailChangeData, step: 'verify' });
      toast.success('Verification code sent to your new email');
    } catch (err) {
      if (err.response?.status === 429) {
        const match = err.response?.data?.message?.match(/(\d+) seconds/);
        if (match) startCooldown(parseInt(match[1]));
      }
    } finally { setLoading(false); }
  };

  const handleConfirmEmailChange = async (e) => {
    e.preventDefault();
    if (!emailChangeData.code) { toast.error('Verification code is required'); return; }
    setLoading(true);
    try {
      await authService.confirmEmailChange({ code: emailChangeData.code });
      await refreshUser();
      setEmailChangeData({ newEmail: '', password: '', code: '', step: 'request' });
      toast.success('Email changed successfully!');
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (deleteData.confirmText !== 'DELETE') { toast.error('Please type DELETE to confirm'); return; }
    if (!deleteData.password) { toast.error('Password is required'); return; }
    setLoading(true);
    try {
      await authService.deleteAccount({ password: deleteData.password });
      toast.success('Account deleted successfully');
      logout();
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const addSocialLink = () => setFormData({ ...formData, socialLinks: [...formData.socialLinks, { platform: 'twitter', url: '' }] });
  const updateSocialLink = (i, field, value) => { const u = [...formData.socialLinks]; u[i][field] = value; setFormData({ ...formData, socialLinks: u }); };
  const removeSocialLink = (i) => setFormData({ ...formData, socialLinks: formData.socialLinks.filter((_, idx) => idx !== i) });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'password', label: 'Password', icon: Shield },
    { id: 'danger', label: 'Danger Zone', icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-white">Profile Settings</h1>
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </button>
              
              {showMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowMenu(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
                    <button
                      onClick={() => {
                        navigate('/');
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                    >
                      <Home className="w-4 h-4" />
                      Home
                    </button>
                    <button
                      onClick={() => {
                        navigate('/dashboard');
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Dashboard
                    </button>
                    <button
                      onClick={() => {
                        navigate('/chat');
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Messages
                    </button>
                    <button
                      onClick={() => {
                        navigate('/teachers');
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                    >
                      <Users className="w-4 h-4" />
                      Teachers
                    </button>
                    <div className="border-t border-slate-200 my-1" />
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        handleLogout();
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
          <div className="lg:col-span-1 space-y-4 sm:space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 text-center">
              <div className="relative inline-block mb-3 sm:mb-4">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-slate-100 mx-auto shadow-lg">
                  {user?.avatar?.url ? (
                    <img src={user.avatar.url} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-3xl sm:text-4xl font-bold">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-all duration-300 shadow-lg">
                  <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" disabled={avatarLoading} />
                </label>
              </div>
              <h2 className="font-bold text-base sm:text-lg text-slate-900">{user?.name}</h2>
              <p className="text-xs sm:text-sm text-slate-500 font-semibold">{user?.email}</p>
              <span className="badge badge-primary mt-2 capitalize text-xs sm:text-sm">{user?.role}</span>
              {user?.avatar?.url && (
                <button onClick={handleDeleteAvatar} disabled={avatarLoading} className="btn-ghost text-xs sm:text-sm text-red-600 hover:text-red-700 hover:bg-red-50 mt-3 sm:mt-4">
                  <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" /> Remove Photo
                </button>
              )}
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-2">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)} className={`w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-xl transition-all duration-300 font-semibold text-sm sm:text-base ${activeTab === id ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-600 shadow-sm' : id === 'danger' ? 'text-red-600 hover:bg-red-50' : 'text-slate-600 hover:bg-slate-50'}`}>
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" /> <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            {activeTab === 'profile' && (
              <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4 sm:space-y-6">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </div>
                  Personal Information
                </h3>
                <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="label text-xs sm:text-sm">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
                      <input type="text" name="name" value={formData.name} onChange={handleChange} className="input pl-9 sm:pl-10 text-sm sm:text-base" required />
                    </div>
                  </div>
                  <div>
                    <label className="label text-xs sm:text-sm">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
                      <input type="text" name="location" value={formData.location} onChange={handleChange} className="input pl-9 sm:pl-10 text-sm sm:text-base" placeholder="City, Country" />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="label text-xs sm:text-sm">Bio</label>
                  <textarea name="bio" value={formData.bio} onChange={handleChange} className="input text-sm sm:text-base" rows={4} placeholder="Tell us about yourself..." maxLength={1000} />
                  <p className="text-xs text-slate-500 mt-1 font-semibold">{formData.bio.length}/1000</p>
                </div>
                <div>
                  <label className="label text-xs sm:text-sm">Website</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
                    <input type="url" name="website" value={formData.website} onChange={handleChange} className="input pl-9 sm:pl-10 text-sm sm:text-base" placeholder="https://yourwebsite.com" />
                  </div>
                </div>
                {user?.role === 'teacher' && (
                  <div>
                    <label className="label text-xs sm:text-sm">Specializations (comma separated)</label>
                    <input type="text" name="specializations" value={formData.specializations} onChange={handleChange} className="input text-sm sm:text-base" placeholder="Algebra, Calculus, Statistics" />
                  </div>
                )}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="label mb-0 text-xs sm:text-sm">Social Links</label>
                    <button type="button" onClick={addSocialLink} className="btn-ghost btn-sm text-xs sm:text-sm"><Plus className="w-3 h-3 sm:w-4 sm:h-4" /> Add</button>
                  </div>
                  <div className="space-y-2">
                    {formData.socialLinks.map((link, i) => (
                      <div key={i} className="flex gap-2">
                        <select value={link.platform} onChange={(e) => updateSocialLink(i, 'platform', e.target.value)} className="input w-24 sm:w-32 text-xs sm:text-sm">
                          {SOCIAL_PLATFORMS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                        </select>
                        <div className="flex-1 relative">
                          <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3 h-3 sm:w-4 sm:h-4" />
                          <input type="url" value={link.url} onChange={(e) => updateSocialLink(i, 'url', e.target.value)} className="input pl-8 sm:pl-10 text-xs sm:text-sm" placeholder="Profile URL" />
                        </div>
                        <button type="button" onClick={() => removeSocialLink(i)} className="btn-ghost text-red-600 hover:bg-red-50 px-2 sm:px-3"><X className="w-3 h-3 sm:w-4 sm:h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary text-sm sm:text-base"><Save className="w-3 h-3 sm:w-4 sm:h-4" /> {loading ? 'Saving...' : 'Save Changes'}</button>
              </form>
            )}

            {activeTab === 'email' && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4 sm:space-y-6">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </div>
                  Change Email Address
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-semibold">Current email: <strong className="text-slate-900">{user?.email}</strong></p>
                {emailChangeData.step === 'request' ? (
                  <form onSubmit={handleRequestEmailChange} className="space-y-3 sm:space-y-4">
                    <div>
                      <label className="label text-xs sm:text-sm">New Email Address</label>
                      <input type="email" value={emailChangeData.newEmail} onChange={(e) => setEmailChangeData({ ...emailChangeData, newEmail: e.target.value })} className="input text-sm sm:text-base" placeholder="newemail@example.com" />
                    </div>
                    <div>
                      <label className="label text-xs sm:text-sm">Current Password</label>
                      <input type="password" value={emailChangeData.password} onChange={(e) => setEmailChangeData({ ...emailChangeData, password: e.target.value })} className="input text-sm sm:text-base" placeholder="Enter your password" />
                    </div>
                    <button type="submit" disabled={loading || cooldown > 0} className="btn-primary text-sm sm:text-base">
                      {loading ? 'Sending...' : cooldown > 0 ? `Wait ${cooldown}s` : 'Send Verification Code'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleConfirmEmailChange} className="space-y-3 sm:space-y-4">
                    <p className="text-xs sm:text-sm text-slate-600 font-semibold">A verification code was sent to <strong className="text-slate-900">{emailChangeData.newEmail}</strong></p>
                    <div>
                      <label className="label text-xs sm:text-sm">Verification Code</label>
                      <input type="text" value={emailChangeData.code} onChange={(e) => setEmailChangeData({ ...emailChangeData, code: e.target.value })} className="input text-sm sm:text-base" placeholder="Enter 6-digit code" maxLength={6} />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setEmailChangeData({ ...emailChangeData, step: 'request', code: '' })} className="btn-ghost text-sm sm:text-base">Back</button>
                      <button type="submit" disabled={loading} className="btn-primary text-sm sm:text-base">{loading ? 'Verifying...' : 'Confirm Email Change'}</button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4 sm:space-y-6">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </div>
                  Privacy & Notifications
                </h3>
                <div className="space-y-4 sm:space-y-6">
                  {[
                    { key: 'publicProfile', icon: Eye, title: 'Public Profile', desc: 'Allow others to view your profile and activity' },
                    { key: 'allowMessages', icon: Mail, title: 'Allow Messages', desc: 'Let others send you direct messages' },
                    ...(user?.role === 'teacher' ? [{ key: 'allowFollows', icon: User, title: 'Allow Follows', desc: 'Let students follow you to see your updates' }] : []),
                    { key: 'emailNotifications', icon: Bell, title: 'Email Notifications', desc: 'Receive email updates about your account' },
                    { key: 'messageNotifications', icon: Bell, title: 'Message Notifications', desc: 'Get notified about new messages' },
                  ].map(({ key, icon: Icon, title, desc }) => (
                    <div key={key} className="flex items-start justify-between p-3 sm:p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1"><Icon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600 flex-shrink-0" /><h4 className="font-bold text-slate-900 text-sm sm:text-base">{title}</h4></div>
                        <p className="text-xs sm:text-sm text-slate-600">{desc}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                        <input type="checkbox" checked={preferences[key]} onChange={() => handlePreferenceChange(key)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-indigo-600 peer-checked:to-purple-600"></div>
                      </label>
                    </div>
                  ))}
                  
                  <div className="p-3 sm:p-4 bg-slate-50 rounded-xl">
                    <div className="flex items-center gap-2 mb-2 sm:mb-3">
                      <Users className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600 flex-shrink-0" />
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base">Group Add Permission</h4>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mb-2 sm:mb-3">Who can add you to groups</p>
                    <div className="space-y-2">
                      {[
                        { value: 'everyone', label: 'Everyone', desc: 'Anyone can add you to groups' },
                        { value: 'friends', label: 'Friends Only', desc: 'Only your friends can add you to groups' },
                        { value: 'followed_teachers', label: 'Followed Teachers', desc: 'Only teachers you follow can add you to groups' },
                      ].map(({ value, label, desc }) => (
                        <label key={value} className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-white rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
                          <input
                            type="radio"
                            name="groupAddPermission"
                            value={value}
                            checked={preferences.groupAddPermission === value}
                            onChange={(e) => handleGroupAddPermissionChange(e.target.value)}
                            className="mt-1 flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 text-xs sm:text-sm">{label}</div>
                            <div className="text-xs text-slate-600">{desc}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <button onClick={handleSubmit} disabled={loading} className="btn-primary mt-4 sm:mt-6 text-sm sm:text-base"><Save className="w-3 h-3 sm:w-4 sm:h-4" /> Save Preferences</button>
              </div>
            )}

            {activeTab === 'password' && (
              <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4 sm:space-y-6">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </div>
                  Change Password
                </h3>
                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <label className="label text-xs sm:text-sm">Current Password</label>
                    <input type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} className="input text-sm sm:text-base" required />
                  </div>
                  <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="label text-xs sm:text-sm">New Password</label>
                      <input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} className="input text-sm sm:text-base" minLength={8} required />
                    </div>
                    <div>
                      <label className="label text-xs sm:text-sm">Confirm Password</label>
                      <input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} className="input text-sm sm:text-base" required />
                    </div>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary text-sm sm:text-base">Update Password</button>
              </form>
            )}

            {activeTab === 'danger' && (
              <div className="bg-white rounded-2xl shadow-sm border-2 border-red-200 p-4 sm:p-6 space-y-4 sm:space-y-6">
                <h3 className="font-bold text-red-600 text-base sm:text-lg flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" /> 
                  Delete Account
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-semibold">
                  Once you delete your account, there is no going back. All your data, lessons, comments, and messages will be permanently removed.
                </p>
                <form onSubmit={handleDeleteAccount} className="space-y-3 sm:space-y-4">
                  <div>
                    <label className="label text-xs sm:text-sm">Type DELETE to confirm</label>
                    <input type="text" value={deleteData.confirmText} onChange={(e) => setDeleteData({ ...deleteData, confirmText: e.target.value })} className="input text-sm sm:text-base" placeholder="DELETE" />
                  </div>
                  <div>
                    <label className="label text-xs sm:text-sm">Enter your password</label>
                    <input type="password" value={deleteData.password} onChange={(e) => setDeleteData({ ...deleteData, password: e.target.value })} className="input text-sm sm:text-base" placeholder="Your password" />
                  </div>
                  <button type="submit" disabled={loading || deleteData.confirmText !== 'DELETE'} className="btn bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base">
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" /> {loading ? 'Deleting...' : 'Delete My Account'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}