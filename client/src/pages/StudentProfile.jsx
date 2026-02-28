import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, BookOpen, Globe, Twitter, Linkedin, Github, Youtube, Instagram, Facebook, MessageCircle, MapPin, Calendar } from 'lucide-react';
import { userService, chatService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const socialIcons = { 
  twitter: Twitter, 
  linkedin: Linkedin, 
  github: Github, 
  youtube: Youtube, 
  instagram: Instagram, 
  facebook: Facebook, 
  website: Globe 
};

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startingChat, setStartingChat] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await userService.getUserProfile(id);
        setProfile(res.data.data);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        if (err.response?.status === 403) {
          toast.error('This profile is private');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleStartChat = async () => {
    if (!isAuthenticated) { 
      toast.error('Please login to send messages'); 
      return; 
    }
    if (user?.id === id) { 
      toast.error('You cannot message yourself'); 
      return; 
    }
    setStartingChat(true);
    try {
      const res = await chatService.getOrCreateConversation(id);
      navigate('/chat', { state: { conversationId: res.data.data._id } });
    } catch (err) {
      console.error('Start chat error:', err);
      toast.error('Failed to start conversation');
    } finally {
      setStartingChat(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="h-8 bg-slate-200 rounded w-20 mb-6" />
          <div className="bg-white rounded-lg p-8 shadow-sm">
            <div className="flex gap-6">
              <div className="w-24 h-24 bg-slate-200 rounded-full" />
              <div className="flex-1 space-y-3">
                <div className="h-7 bg-slate-200 rounded w-48" />
                <div className="h-4 bg-slate-200 rounded w-32" />
                <div className="h-4 bg-slate-200 rounded w-40" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="max-w-4xl mx-auto text-center py-20">
          <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">Profile not found</h2>
          <p className="text-slate-500 mb-4">The profile you're looking for doesn't exist</p>
          <Link to="/" className="text-indigo-600 hover:text-indigo-700 font-medium">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = user?.id === id;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <button 
          onClick={() => navigate(-1)} 
          className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="font-medium">Back</span>
        </button>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {/* Header Section */}
          <div className="p-8 border-b border-slate-100">
            <div className="flex items-start gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-indigo-600 flex items-center justify-center text-white text-2xl font-semibold">
                  {profile.avatar?.url ? (
                    <img 
                      src={profile.avatar.url} 
                      alt={profile.name} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    profile.name?.charAt(0).toUpperCase()
                  )}
                </div>
                {profile.isOnline && (
                  <span 
                    className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 border-4 border-white rounded-full"
                    title="Online"
                  />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <h1 className="text-2xl font-semibold text-slate-900">
                    {profile.name}
                  </h1>
                  
                  {!isOwnProfile && isAuthenticated && (
                    <button 
                      onClick={handleStartChat} 
                      disabled={startingChat}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                    >
                      <MessageCircle className="w-4 h-4" />
                      {startingChat ? 'Starting...' : 'Message'}
                    </button>
                  )}
                </div>

                <div className="space-y-1 text-sm text-slate-600">
                  {profile.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          {profile.bio && (
            <div className="p-8 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">About</h2>
              <p className="text-slate-700 leading-relaxed">{profile.bio}</p>
            </div>
          )}

          {/* Links Section */}
          {(profile.website || profile.socialLinks?.length > 0) && (
            <div className="p-8 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">Links</h2>
              <div className="flex flex-wrap gap-2">
                {profile.website && (
                  <a 
                    href={profile.website} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors text-sm"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Website</span>
                  </a>
                )}
                {profile.socialLinks?.map((link) => {
                  const Icon = socialIcons[link.platform] || Globe;
                  return (
                    <a 
                      key={link.platform}
                      href={link.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors text-sm capitalize"
                      title={link.platform}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{link.platform}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stats Section */}
          {profile.stats && (
            <div className="p-8">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-4">Activity</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="text-center sm:text-left">
                  <div className="flex items-center gap-2 text-slate-600 mb-1">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-sm">Enrolled Lessons</span>
                  </div>
                  <p className="text-3xl font-semibold text-slate-900">
                    {profile.stats.enrolledLessons || 0}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}