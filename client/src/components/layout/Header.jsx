import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, User, LayoutDashboard, MessageCircle, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { chatService } from '../../services/api';
import { Avatar } from '../common/Avatar';

export default function Header() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    if (profileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileMenuOpen]);

  const fetchUnreadCount = async () => {
    try {
      const res = await chatService.getUnreadCount();
      setUnreadCount(res.data.data.unreadCount);
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  };

  const handleLogout = () => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    logout();
    navigate('/');
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const mainNavigation = [
    { name: 'Home', to: '/', showWhen: 'guest' },
    { name: 'Subjects', to: '/subjects', showWhen: 'always' },
    { name: 'Teachers', to: '/teachers', showWhen: 'always' },
    { name: 'Dashboard', to: '/dashboard', showWhen: 'auth' },
    { name: 'Messages', to: '/chat', showWhen: 'auth', icon: MessageCircle, badge: unreadCount },
  ];

  const profileNavigation = [
    { name: 'Profile Settings', to: '/profile', icon: User },
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  ];

  const getVisibleNavigation = () => {
    return mainNavigation.filter(item => {
      if (item.showWhen === 'always') return true;
      if (item.showWhen === 'auth') return isAuthenticated;
      if (item.showWhen === 'guest') return !isAuthenticated;
      return false;
    });
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link to="/" className="flex items-center gap-2">
                <span className="font-bold text-2xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  MathLab
                </span>
              </Link>

              <div className="hidden lg:flex items-center gap-1">
                {getVisibleNavigation().map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.to}
                    className={({ isActive }) =>
                      `px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                        isActive
                          ? 'text-indigo-600 bg-indigo-50'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`
                    }
                  >
                    {item.icon && <item.icon className="w-4 h-4" />}
                    {item.name}
                    {item.badge > 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {item.badge > 9 ? '9+' : item.badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  {user?.role === 'teacher' && user?.verification?.status === 'approved' && (
                    <Link to="/lessons/create" className="hidden lg:inline-flex btn-primary btn-sm">
                      Create Lesson
                    </Link>
                  )}

                  {user?.role === 'admin' && (
                    <Link to="/admin" className="hidden lg:inline-flex btn-secondary btn-sm">
                      <Shield className="w-4 h-4" />
                      Admin
                    </Link>
                  )}

                  <div className="relative" ref={profileMenuRef}>
                    <button
                      onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <Avatar name={user?.name} src={user?.avatar?.url} size="sm" />
                      <span className="hidden sm:block text-sm font-medium text-slate-900">
                        {user?.name?.split(' ')[0]}
                      </span>
                    </button>

                    {profileMenuOpen && (
                      <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-2 animate-fade-in">
                        <div className="px-4 py-3 border-b border-slate-200">
                          <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
                        </div>

                        <div className="py-1">
                          {profileNavigation.map((item) => (
                            <Link
                              key={item.name}
                              to={item.to}
                              onClick={() => setProfileMenuOpen(false)}
                              className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                              <item.icon className="w-4 h-4" />
                              {item.name}
                            </Link>
                          ))}

                          <Link
                            to="/chat"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex lg:hidden items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <MessageCircle className="w-4 h-4" />
                            Messages
                            {unreadCount > 0 && (
                              <span className="ml-auto bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                                {unreadCount}
                              </span>
                            )}
                          </Link>
                        </div>

                        <div className="border-t border-slate-200 mt-1 pt-1">
                          <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="hidden lg:flex items-center gap-2">
                  <Link to="/login" className="btn-ghost btn-sm">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary btn-sm">
                    Get Started
                  </Link>
                </div>
              )}

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6 text-slate-600" />
                ) : (
                  <Menu className="w-6 h-6 text-slate-600" />
                )}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={closeMobileMenu}
          />

          <div className="fixed top-16 left-0 right-0 bottom-0 bg-white z-50 lg:hidden overflow-y-auto">
            <div className="p-4 space-y-2">
              {getVisibleNavigation().map((item) => (
                <NavLink
                  key={item.name}
                  to={item.to}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-lg text-base font-medium transition-colors ${
                      isActive
                        ? 'text-indigo-600 bg-indigo-50'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    {item.icon && <item.icon className="w-5 h-5" />}
                    {item.name}
                  </span>
                  {item.badge > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-1">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </NavLink>
              ))}

              {isAuthenticated ? (
                <div className="pt-4 space-y-2 border-t border-slate-200 mt-4">
                  {user?.role === 'teacher' && user?.verification?.status === 'approved' && (
                    <Link
                      to="/lessons/create"
                      onClick={closeMobileMenu}
                      className="block btn-primary w-full"
                    >
                      Create Lesson
                    </Link>
                  )}

                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={closeMobileMenu}
                      className="flex items-center justify-center gap-2 btn-secondary w-full"
                    >
                      <Shield className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 text-red-600 bg-red-50 rounded-lg font-medium hover:bg-red-100 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="pt-4 space-y-2 border-t border-slate-200 mt-4">
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="block btn-ghost w-full"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="block btn-primary w-full"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}