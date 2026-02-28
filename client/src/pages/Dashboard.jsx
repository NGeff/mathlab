import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Eye, Users, Plus, Clock, CheckCircle, AlertCircle, Edit, TrendingUp, Home, MessageSquare, UserCircle, LogOut, Menu } from 'lucide-react';
import { userService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, isTeacher, isVerifiedTeacher, isPendingTeacher, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await userService.getDashboard();
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6 sm:space-y-8">
            <div className="h-8 sm:h-10 bg-slate-200 rounded w-1/2 sm:w-1/3 mb-6 sm:mb-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-200 rounded-2xl mb-3 sm:mb-4" />
                  <div className="h-6 sm:h-8 bg-slate-200 rounded w-1/2 mb-2" />
                  <div className="h-3 sm:h-4 bg-slate-200 rounded w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const userName = user?.name?.split(' ')[0] || 'User';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-white">Dashboard</h1>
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
                    <button
                      onClick={() => {
                        navigate('/profile');
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3"
                    >
                      <UserCircle className="w-4 h-4" />
                      Profile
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
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 sm:gap-6 mb-6 sm:mb-10">
          <div className="w-full lg:w-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-2">
              Welcome back, {userName}! 👋
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              {isTeacher ? 'Manage your lessons and track your impact' : 'Continue your learning journey'}
            </p>
          </div>
          {isVerifiedTeacher && (
            <Link to="/lessons/create" className="btn-primary w-full lg:w-auto flex-shrink-0 justify-center">
              <Plus className="w-5 h-5" />
              <span className="whitespace-nowrap">Create New Lesson</span>
            </Link>
          )}
        </div>

        {isTeacher ? (
          <TeacherDashboard data={data} isPending={isPendingTeacher} />
        ) : (
          <StudentDashboard data={data} />
        )}
      </div>
    </div>
  );
}

function TeacherDashboard({ data, isPending }) {
  const lessons = data?.lessons || [];
  const stats = data?.stats || {};
  const verification = data?.verification || {};
  const verificationStatus = verification.status || 'pending';

  return (
    <div className="space-y-6 sm:space-y-8">
      {verificationStatus !== 'approved' && (
        <div className={`relative overflow-hidden rounded-2xl p-4 sm:p-6 ${
          verificationStatus === 'rejected' 
            ? 'bg-gradient-to-br from-red-50 to-rose-50 border-2 border-red-200' 
            : 'bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200'
        }`}>
          <div className="flex items-start gap-3 sm:gap-4">
            {verificationStatus === 'rejected' ? (
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-500 rounded-2xl flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
            ) : (
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-500 rounded-2xl flex items-center justify-center flex-shrink-0 animate-pulse">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-1">
                {verificationStatus === 'pending' ? 'Verification In Progress' : 'Verification Not Approved'}
              </h3>
              <p className="text-sm text-slate-700">
                {verificationStatus === 'pending'
                  ? 'Your teacher account is under review. You can create lessons once verified by our team.'
                  : verification.rejectionReason || 'Your application was not approved. Please contact support for details.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard 
          icon={BookOpen} 
          label="Total Lessons" 
          value={stats.totalLessons || 0} 
          gradient="from-blue-500 to-cyan-500" 
        />
        <StatCard 
          icon={CheckCircle} 
          label="Published" 
          value={stats.publishedLessons || 0} 
          gradient="from-emerald-500 to-teal-500" 
        />
        <StatCard 
          icon={Eye} 
          label="Total Views" 
          value={stats.totalViews || 0} 
          gradient="from-purple-500 to-pink-500" 
        />
        <StatCard 
          icon={Users} 
          label="Students" 
          value={stats.totalEnrollments || 0} 
          gradient="from-orange-500 to-red-500" 
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Your Lessons</h2>
          {lessons.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <TrendingUp className="w-4 h-4 flex-shrink-0" />
              <span className="font-medium whitespace-nowrap">{lessons.length} total</span>
            </div>
          )}
        </div>
        
        {lessons.length === 0 ? (
          <div className="text-center py-12 sm:py-16">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">No lessons yet</h3>
            <p className="text-sm sm:text-base text-slate-600 mb-4 sm:mb-6 max-w-md mx-auto px-4">
              {verificationStatus === 'approved' 
                ? 'Start creating engaging lessons to share your mathematical expertise with students worldwide.' 
                : 'You can create lessons once your teacher account is verified.'}
            </p>
            {verificationStatus === 'approved' && (
              <Link to="/lessons/create" className="btn-primary inline-flex">
                <Plus className="w-5 h-5" />
                Create Your First Lesson
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {lessons.map((lesson) => (
              <div key={lesson._id} className="bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-center gap-3 sm:gap-4 group transition-all duration-200 hover:shadow-md">
                <div className="w-16 h-12 sm:w-20 sm:h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-slate-100 to-slate-200">
                  {lesson.thumbnail?.url ? (
                    <img src={lesson.thumbnail.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <Link to={`/lessons/${lesson.slug}`} className="font-bold text-sm sm:text-base text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1 mb-1 sm:mb-2 block">
                    {lesson.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className={`badge ${lesson.status === 'published' ? 'badge-success' : 'badge-warning'} text-xs flex-shrink-0`}>
                      {lesson.status}
                    </span>
                    <span className="text-xs text-slate-500 font-medium truncate">{lesson.subject?.name || 'No subject'}</span>
                    <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Eye className="w-3 h-3 flex-shrink-0" /> {lesson.views || 0}
                      </span>
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        <Users className="w-3 h-3 flex-shrink-0" /> {lesson.enrolledStudents?.length || 0}
                      </span>
                    </div>
                  </div>
                </div>
                
                <Link to={`/lessons/${lesson.slug}/edit`} className="btn-secondary btn-sm flex-shrink-0 whitespace-nowrap">
                  <Edit className="w-4 h-4" />
                  <span className="hidden sm:inline">Edit</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StudentDashboard({ data }) {
  const enrolled = data?.enrolled || [];
  const completedCount = data?.completedCount || 0;
  const following = data?.following || [];
  const progress = data?.progress || 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <StatCard 
          icon={BookOpen} 
          label="Enrolled" 
          value={enrolled.length} 
          gradient="from-blue-500 to-cyan-500" 
        />
        <StatCard 
          icon={CheckCircle} 
          label="Completed" 
          value={completedCount} 
          gradient="from-emerald-500 to-teal-500" 
        />
        <StatCard 
          icon={Users} 
          label="Following" 
          value={following.length} 
          gradient="from-purple-500 to-pink-500" 
        />
      </div>

      {enrolled.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="font-bold text-sm sm:text-base text-slate-900">Overall Progress</span>
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent flex-shrink-0">
              {progress}%
            </span>
          </div>
          <div className="h-2.5 sm:h-3 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4 sm:mb-6">Continue Learning</h2>
        {enrolled.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-16 text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
              <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">Start Your Journey</h3>
            <p className="text-sm sm:text-base text-slate-600 mb-4 sm:mb-6 max-w-md mx-auto px-4">
              Explore our subjects and enroll in lessons to begin mastering mathematics.
            </p>
            <Link to="/subjects" className="btn-primary inline-flex">
              Browse Subjects
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {enrolled.map((lesson) => (
              <Link 
                key={lesson._id} 
                to={`/lessons/${lesson.slug}`} 
                className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all duration-200 group"
              >
                <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                  {lesson.thumbnail?.url ? (
                    <img 
                      src={lesson.thumbnail.url} 
                      alt="" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
                      <BookOpen className="w-10 h-10 sm:w-12 sm:h-12 text-indigo-300" />
                    </div>
                  )}
                </div>
                <div className="p-4 sm:p-5">
                  <span className="badge badge-primary text-xs mb-2 sm:mb-3 inline-block">{lesson.subject?.name || 'No subject'}</span>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-indigo-600 line-clamp-2 transition-colors">
                    {lesson.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {following.length > 0 && (
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4 sm:mb-6">Teachers You Follow</h2>
          <div className="flex flex-wrap gap-3 sm:gap-4">
            {following.map((teacher) => (
              <Link 
                key={teacher._id} 
                to={`/teachers/${teacher._id}`} 
                className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-slate-200 p-3 sm:p-4 hover:shadow-md transition-all duration-200 group"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold shadow-lg group-hover:scale-110 transition-transform flex-shrink-0 overflow-hidden">
                  {teacher.avatar?.url ? (
                    <img src={teacher.avatar.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    teacher.name?.charAt(0) || 'T'
                  )}
                </div>
                <span className="font-semibold text-sm sm:text-base text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                  {teacher.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, gradient }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 hover:shadow-md transition-all duration-200 group">
      <div className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center mb-3 sm:mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}>
        <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
      </div>
      <p className="text-2xl sm:text-3xl font-bold text-slate-900 mb-1">{value}</p>
      <p className="text-xs sm:text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}