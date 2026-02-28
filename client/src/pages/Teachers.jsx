import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, Users, Award, MapPin, ChevronRight, Menu, Home, LayoutDashboard, MessageSquare, UserCircle, LogOut } from 'lucide-react';
import { userService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Teachers() {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const fetchTeachers = async () => {
      setLoading(true);
      try {
        const res = await userService.getTeachers({ search: search || undefined });
        setTeachers(res.data.data);
      } catch (err) {
        console.error('Failed to fetch teachers:', err);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchTeachers, 300);
    return () => clearTimeout(debounce);
  }, [search]);

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-white">Teachers</h1>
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
                    {isAuthenticated && (
                      <>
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
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <p className="text-sm sm:text-base text-slate-600 animate-fade-in">
            Learn from verified educators worldwide
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 mb-6 sm:mb-8 animate-slide-up">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search by name or specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10 sm:pl-12 text-center text-sm sm:text-base w-full"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 animate-pulse">
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-200 rounded-full mb-3 sm:mb-4 flex-shrink-0" />
                  <div className="h-5 sm:h-6 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-slate-200 rounded w-1/2 mb-3 sm:mb-4" />
                  <div className="h-4 bg-slate-200 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : teachers.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 sm:p-12 lg:p-16 text-center">
            <Users className="w-12 h-12 sm:w-16 sm:h-16 text-slate-300 mx-auto mb-3 sm:mb-4 flex-shrink-0" />
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">No teachers found</h3>
            <p className="text-sm sm:text-base text-slate-600 mb-4 sm:mb-6">
              {search ? 'Try a different search term' : 'No verified teachers available yet'}
            </p>
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="btn-primary w-full sm:w-auto"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {teachers.map((teacher, index) => (
              <button 
                key={teacher._id} 
                onClick={() => navigate(`/teachers/${teacher._id}`)}
                className="bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all duration-200 group text-left"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="p-4 sm:p-6 text-center">
                  <div className="relative inline-block mb-3 sm:mb-4">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-2xl sm:text-3xl font-bold shadow-lg group-hover:shadow-glow transition-all duration-300 group-hover:scale-110 ring-2 sm:ring-4 ring-white flex-shrink-0">
                      {teacher.avatar?.url ? (
                        <img src={teacher.avatar.url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        teacher.name?.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center shadow-lg ring-2 sm:ring-4 ring-white flex-shrink-0">
                      <Award className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                  </div>

                  <h3 className="font-bold text-base sm:text-lg text-slate-900 group-hover:text-indigo-600 transition-colors mb-1 truncate px-2">
                    {teacher.name}
                  </h3>

                  {teacher.location && (
                    <p className="text-xs sm:text-sm text-slate-500 mb-2 sm:mb-3 flex items-center justify-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{teacher.location}</span>
                    </p>
                  )}

                  {teacher.specializations?.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                      {teacher.specializations.slice(0, 3).map((spec) => (
                        <span key={spec} className="badge badge-primary text-xs flex-shrink-0 whitespace-nowrap">
                          {spec}
                        </span>
                      ))}
                      {teacher.specializations.length > 3 && (
                        <span className="badge badge-gray text-xs flex-shrink-0 whitespace-nowrap">
                          +{teacher.specializations.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {teacher.bio && (
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 mb-3 sm:mb-4 px-2 leading-relaxed">
                      {teacher.bio}
                    </p>
                  )}

                  <div className="flex items-center justify-center gap-4 sm:gap-6 pt-3 sm:pt-4 border-t border-slate-100">
                    <div className="text-center min-w-0">
                      <div className="flex items-center justify-center gap-1 text-slate-900 font-bold text-sm sm:text-base">
                        <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 flex-shrink-0" />
                        <span>{teacher.lessonCount || 0}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 whitespace-nowrap">Lessons</p>
                    </div>
                    <div className="w-px h-6 sm:h-8 bg-slate-200 flex-shrink-0" />
                    <div className="text-center min-w-0">
                      <div className="flex items-center justify-center gap-1 text-slate-900 font-bold text-sm sm:text-base">
                        <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-600 flex-shrink-0" />
                        <span>{teacher.followerCount || 0}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 whitespace-nowrap">Followers</p>
                    </div>
                  </div>
                </div>

                <div className="px-4 sm:px-6 pb-4 sm:pb-6">
                  <div className="btn-outline w-full group-hover:bg-indigo-50 transition-colors text-sm sm:text-base">
                    <span>View Profile</span>
                    <ChevronRight className="w-4 h-4 flex-shrink-0 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}