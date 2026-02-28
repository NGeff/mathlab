import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, BookOpen, Eye, UserPlus, UserCheck, Users, Globe, Twitter, Linkedin, Github, Youtube, Instagram, Facebook, MessageCircle } from 'lucide-react';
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

export default function TeacherProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [teacher, setTeacher] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [startingChat, setStartingChat] = useState(false);

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const res = await userService.getTeacherProfile(id);
        setTeacher(res.data.data.teacher);
        setLessons(res.data.data.lessons);
        setStats(res.data.data.stats);
        setFollowerCount(res.data.data.stats.followerCount || 0);
        setFollowing(user?.followingTeachers?.includes(id));
      } catch (err) {
        console.error('Failed to fetch teacher:', err);
        toast.error('Failed to load teacher profile');
      } finally {
        setLoading(false);
      }
    };
    fetchTeacher();
  }, [id, user?.followingTeachers]);

  const handleFollow = async () => {
    if (!isAuthenticated) { 
      toast.error('Please login to follow teachers'); 
      return; 
    }
    if (user?.role !== 'student') { 
      toast.error('Only students can follow teachers'); 
      return; 
    }
    try {
      const res = await userService.followTeacher(id);
      setFollowing(res.data.following);
      setFollowerCount(res.data.followerCount);
      toast.success(res.data.following ? 'Now following!' : 'Unfollowed');
    } catch (err) {
      console.error('Follow error:', err);
      toast.error('Failed to update follow status');
    }
  };

  const handleStartChat = async () => {
    if (!isAuthenticated) { 
      toast.error('Please login to send messages'); 
      return; 
    }
    if (user?.id === id) { 
      toast.error('You cannot message yourself'); 
      return; 
    }
    if (!teacher?.preferences?.allowMessages) { 
      toast.error('This teacher is not accepting messages'); 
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
        <div className="max-w-6xl mx-auto">
          <div className="h-8 bg-slate-200 rounded w-32 mb-6" />
          <div className="bg-white rounded-lg p-8 shadow-sm mb-8">
            <div className="flex gap-6">
              <div className="w-24 h-24 bg-slate-200 rounded-full" />
              <div className="flex-1 space-y-3">
                <div className="h-7 bg-slate-200 rounded w-48" />
                <div className="h-4 bg-slate-200 rounded w-32" />
                <div className="h-4 bg-slate-200 rounded w-40" />
              </div>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-lg overflow-hidden shadow-sm">
                <div className="aspect-video bg-slate-200" />
                <div className="p-6 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="max-w-6xl mx-auto text-center py-20">
          <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">Teacher not found</h2>
          <p className="text-slate-500 mb-4">The teacher you're looking for doesn't exist</p>
          <Link to="/teachers" className="text-indigo-600 hover:text-indigo-700 font-medium">
            Browse teachers
          </Link>
        </div>
      </div>
    );
  }

  const canMessage = teacher?.preferences?.allowMessages ?? true;
  const isOwnProfile = user?.id === id;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <Link 
          to="/teachers" 
          className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 mb-6 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="font-medium">Back to Teachers</span>
        </Link>

        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-8">
          <div className="p-8 border-b border-slate-100">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-indigo-600 flex items-center justify-center text-white text-2xl font-semibold shrink-0">
                {teacher.avatar?.url ? (
                  <img 
                    src={teacher.avatar.url} 
                    alt={teacher.name} 
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  teacher.name?.charAt(0).toUpperCase()
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <h1 className="text-2xl font-semibold text-slate-900 mb-1">
                      {teacher.name}
                    </h1>
                    {teacher.location && (
                      <p className="text-slate-600">{teacher.location}</p>
                    )}
                  </div>
                  
                  {!isOwnProfile && (
                    <div className="flex gap-2">
                      {user?.role === 'student' && (
                        <button 
                          onClick={handleFollow}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                            following 
                              ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' 
                              : 'bg-indigo-600 text-white hover:bg-indigo-700'
                          }`}
                        >
                          {following ? (
                            <UserCheck className="w-4 h-4" />
                          ) : (
                            <UserPlus className="w-4 h-4" />
                          )}
                          {following ? 'Following' : 'Follow'}
                        </button>
                      )}
                      {canMessage && isAuthenticated && (
                        <button 
                          onClick={handleStartChat} 
                          disabled={startingChat}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                        >
                          <MessageCircle className="w-4 h-4" />
                          {startingChat ? 'Starting...' : 'Message'}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {teacher.specializations?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {teacher.specializations.map((spec) => (
                      <span 
                        key={spec}
                        className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 rounded-md text-sm font-medium"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bio */}
          {teacher.bio && (
            <div className="p-8 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">
                About
              </h2>
              <p className="text-slate-700 leading-relaxed">{teacher.bio}</p>
            </div>
          )}

          {/* Links */}
          {(teacher.website || teacher.socialLinks?.length > 0) && (
            <div className="p-8 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">
                Links
              </h2>
              <div className="flex flex-wrap gap-2">
                {teacher.website && (
                  <a 
                    href={teacher.website} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors text-sm"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Website</span>
                  </a>
                )}
                {teacher.socialLinks?.map((link) => {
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

          {/* Stats */}
          <div className="p-8">
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-4">
              Statistics
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              <div>
                <div className="flex items-center gap-2 text-slate-600 mb-1">
                  <BookOpen className="w-4 h-4" />
                  <span className="text-sm">Lessons</span>
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {stats?.totalLessons || 0}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-slate-600 mb-1">
                  <Eye className="w-4 h-4" />
                  <span className="text-sm">Total Views</span>
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {stats?.totalViews || 0}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-slate-600 mb-1">
                  <Users className="w-4 h-4" />
                  <span className="text-sm">Followers</span>
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {followerCount}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-slate-600 mb-1">
                  <BookOpen className="w-4 h-4" />
                  <span className="text-sm">Subjects</span>
                </div>
                <p className="text-2xl font-semibold text-slate-900">
                  {stats?.subjects?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lessons Section */}
        <div>
          <h2 className="text-xl font-semibold text-slate-900 mb-6">
            Lessons by {teacher.name}
          </h2>
          
          {lessons.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center shadow-sm">
              <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600">No lessons published yet</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lessons.map((lesson) => (
                <Link 
                  key={lesson._id} 
                  to={`/lessons/${lesson.slug}`}
                  className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow group"
                >
                  <div className="aspect-video bg-slate-100 overflow-hidden">
                    {lesson.thumbnail?.url ? (
                      <img 
                        src={lesson.thumbnail.url} 
                        alt={lesson.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100">
                        <BookOpen className="w-12 h-12 text-slate-300" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex gap-2 mb-3">
                      {lesson.subject?.name && (
                        <span className="inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-medium">
                          {lesson.subject.name}
                        </span>
                      )}
                      {lesson.difficulty && (
                        <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs font-medium capitalize">
                          {lesson.difficulty}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-3">
                      {lesson.title}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-slate-500">
                      <Eye className="w-4 h-4" />
                      <span>{lesson.views || 0} views</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}