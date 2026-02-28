import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, UserCheck, Edit2, Trash2, X, AlertTriangle, Check, XCircle, Image as ImageIcon, MessageSquare, BookOpen, CheckCircle, Clock, Home, LogOut, Menu } from 'lucide-react';
import { adminService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/common/Avatar';
import { Badge } from '../components/common/Badge';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: 'Overview', end: true },
    { to: '/admin/pending', icon: UserCheck, label: 'Pending Teachers' },
    { to: '/admin/pending-lessons', icon: BookOpen, label: 'Pending Lessons' },
    { to: '/admin/users', icon: Users, label: 'All Users' },
    { to: '/admin/flagged', icon: AlertTriangle, label: 'Flagged Content' },
  ];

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
            <h1 className="text-xl sm:text-2xl font-bold text-white">Admin Dashboard</h1>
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
                      User Dashboard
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
        <div className="mb-6 sm:mb-8">
          <p className="text-sm sm:text-base text-slate-600 mt-1">Manage users, content, and platform settings</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          <nav className="lg:w-56 flex-shrink-0">
            <div className="bg-white rounded-lg border border-slate-200 p-2 space-y-1">
              {navItems.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      isActive 
                        ? 'bg-indigo-50 text-indigo-700' 
                        : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>
          </nav>

          <div className="flex-1 min-w-0">
            <Routes>
              <Route index element={<AdminOverview />} />
              <Route path="pending" element={<PendingTeachers />} />
              <Route path="pending-lessons" element={<PendingLessons />} />
              <Route path="users" element={<AllUsers />} />
              <Route path="flagged" element={<FlaggedContent />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await adminService.getStats();
      setStats(res.data.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-300 border-t-indigo-600"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 text-center text-slate-600">
        Failed to load statistics
      </div>
    );
  }

  const totalUsers = stats.totalUsers || 0;
  const studentCount = stats.users?.student || 0;
  const teacherCount = stats.users?.teacher || 0;
  const pendingCount = stats.pendingTeachers || 0;
  const lessonsCount = stats.lessons || 0;
  const subjectsCount = stats.subjects || 0;
  const flaggedCount = stats.flaggedContent || 0;
  const pendingLessonsCount = stats.pendingLessons || 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total Users" value={totalUsers} />
        <StatCard label="Students" value={studentCount} />
        <StatCard label="Teachers" value={teacherCount} />
        <StatCard label="Pending Teachers" value={pendingCount} highlight />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <StatCard label="Total Lessons" value={lessonsCount} />
        <StatCard label="Pending Lessons" value={pendingLessonsCount} highlight={pendingLessonsCount > 0} />
        <StatCard label="Subjects" value={subjectsCount} />
        <StatCard label="Flagged Content" value={flaggedCount} highlight={flaggedCount > 0} warning />
      </div>
    </div>
  );
}

function PendingTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const res = await adminService.getPendingTeachers();
      setTeachers(res.data.data);
    } catch (err) {
      console.error('Error:', err);
      toast.error('Failed to load pending teachers');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, status, rejectionReason = '') => {
    try {
      await adminService.verifyTeacher(id, { status, rejectionReason });
      toast.success(`Teacher ${status === 'approved' ? 'approved' : 'rejected'}`);
      fetchPending();
    } catch (err) {
      console.error('Verification error:', err);
      toast.error('Failed to verify teacher');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-300 border-t-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-semibold text-slate-900">Pending Verifications</h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">Review and approve teacher applications</p>
      </div>
      
      {teachers.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 sm:p-12 text-center">
          <UserCheck className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto mb-3 flex-shrink-0" />
          <p className="text-sm sm:text-base text-slate-600">No pending teacher verifications</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {teachers.map((teacher) => (
            <TeacherVerificationCard
              key={teacher._id}
              teacher={teacher}
              onVerify={handleVerify}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TeacherVerificationCard({ teacher, onVerify }) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [showReject, setShowReject] = useState(false);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-6 hover:border-slate-300 transition-colors">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        <div className="flex-shrink-0 mx-auto sm:mx-0">
          <Avatar name={teacher.name} src={teacher.avatar?.url} size="lg" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-base sm:text-lg truncate">{teacher.name}</h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 truncate">{teacher.email}</p>

          {teacher.specializations?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {teacher.specializations.map((spec) => (
                <Badge key={spec} variant="primary" className="text-xs px-2.5 py-1 flex-shrink-0">
                  {spec}
                </Badge>
              ))}
            </div>
          )}

          {teacher.verification?.credentials && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
              <p className="text-xs font-medium text-slate-600 mb-1.5">Credentials</p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{teacher.verification.credentials}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 mt-4 sm:mt-5 pt-4 sm:pt-5 border-t border-slate-200">
        <button 
          onClick={() => onVerify(teacher._id, 'approved')} 
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors w-full sm:w-auto"
        >
          <UserCheck className="w-4 h-4 flex-shrink-0" />
          <span>Approve</span>
        </button>
        <button 
          onClick={() => setShowReject(!showReject)} 
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg border border-slate-300 transition-colors w-full sm:w-auto"
        >
          <X className="w-4 h-4 flex-shrink-0" />
          <span>Reject</span>
        </button>
      </div>

      {showReject && (
        <div className="mt-4 space-y-3 pt-4 border-t border-slate-200">
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Reason for rejection (optional)"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            rows={2}
          />
          <button
            onClick={() => onVerify(teacher._id, 'rejected', rejectionReason)}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Confirm Rejection
          </button>
        </div>
      )}
    </div>
  );
}

function PendingLessons() {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const res = await adminService.getPendingLessons();
      setLessons(res.data.data);
    } catch (err) {
      console.error('Error:', err);
      toast.error('Failed to load pending lessons');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, status, rejectionReason = '', notes = '') => {
    try {
      await adminService.verifyLesson(id, { status, rejectionReason, notes });
      toast.success(`Lesson ${status === 'approved' ? 'approved' : 'rejected'}`);
      fetchPending();
    } catch (err) {
      console.error('Verification error:', err);
      toast.error('Failed to verify lesson');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-300 border-t-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-semibold text-slate-900">Pending Lesson Verifications</h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">Review and approve lesson submissions</p>
      </div>
      
      {lessons.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 sm:p-12 text-center">
          <BookOpen className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto mb-3 flex-shrink-0" />
          <p className="text-sm sm:text-base text-slate-600">No pending lesson verifications</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {lessons.map((lesson) => (
            <LessonVerificationCard
              key={lesson._id}
              lesson={lesson}
              onVerify={handleVerify}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function LessonVerificationCard({ lesson, onVerify }) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [notes, setNotes] = useState('');
  const [showReject, setShowReject] = useState(false);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-6 hover:border-slate-300 transition-colors">
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-5">
        <div className="w-full lg:w-64 aspect-video lg:h-40 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
          {lesson.thumbnail?.url ? (
            <img 
              src={lesson.thumbnail.url} 
              alt={lesson.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 flex-shrink-0" />
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0 w-full sm:w-auto">
              <h3 className="font-bold text-slate-900 text-base sm:text-lg mb-1 line-clamp-2">{lesson.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">{lesson.description}</p>
            </div>
            {lesson.subject && (
              <span 
                className="px-3 py-1 rounded-lg text-xs font-bold flex-shrink-0 whitespace-nowrap"
                style={{ 
                  backgroundColor: `${lesson.subject.color}20`, 
                  color: lesson.subject.color 
                }}
              >
                {lesson.subject.name}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-slate-600 mb-4">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex-shrink-0">
                <Avatar name={lesson.teacher?.name} src={lesson.teacher?.avatar?.url} size="sm" />
              </div>
              <span className="font-medium truncate">{lesson.teacher?.name}</span>
            </div>
            <span className="flex-shrink-0">•</span>
            <span className="capitalize flex-shrink-0">{lesson.difficulty}</span>
            <span className="hidden sm:inline flex-shrink-0">•</span>
            <span className="flex items-center gap-1 flex-shrink-0">
              <Clock className="w-3 h-3 flex-shrink-0" />
              <span className="whitespace-nowrap">{new Date(lesson.verification?.submittedAt).toLocaleDateString()}</span>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 sm:gap-3">
            <button 
              onClick={() => onVerify(lesson._id, 'approved', '', notes)} 
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              <span>Approve</span>
            </button>
            <button 
              onClick={() => setShowReject(!showReject)} 
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg border border-slate-300 transition-colors"
            >
              <XCircle className="w-4 h-4 flex-shrink-0" />
              <span>Reject</span>
            </button>
            <a 
              href={`/lessons/${lesson.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <BookOpen className="w-4 h-4 flex-shrink-0" />
              <span>Preview</span>
            </a>
          </div>
        </div>
      </div>

      {showReject && (
        <div className="mt-4 sm:mt-5 pt-4 sm:pt-5 border-t border-slate-200 space-y-3">
          <textarea
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Reason for rejection (will be sent to teacher)"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
            rows={3}
          />
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <button
              onClick={() => onVerify(lesson._id, 'rejected', rejectionReason, notes)}
              className="px-4 py-2.5 sm:py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Confirm Rejection
            </button>
            <button
              onClick={() => setShowReject(false)}
              className="px-4 py-2.5 sm:py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
function StatCard({ label, value, highlight = false, warning = false }) {
  return (
    <div className={`bg-white rounded-lg border p-4 sm:p-5 transition-all hover:shadow-md ${
      highlight && warning 
        ? 'border-red-200 bg-red-50' 
        : highlight 
        ? 'border-amber-200 bg-amber-50' 
        : 'border-slate-200'
    }`}>
      <p className="text-xs sm:text-sm text-slate-600 font-medium mb-1 truncate">{label}</p>
      <p className={`text-2xl sm:text-3xl font-semibold ${
        highlight && warning 
          ? 'text-red-600' 
          : highlight 
          ? 'text-amber-600' 
          : 'text-slate-900'
      }`}>
        {value}
      </p>
    </div>
  );
}

function AllUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', status: '' });
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [filters]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.getUsers(filters);
      setUsers(res.data.data);
    } catch (err) {
      console.error('Error:', err);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await adminService.toggleUserStatus(id);
      toast.success('User status updated');
      fetchUsers();
    } catch (err) {
      console.error('Toggle status error:', err);
      toast.error('Failed to update user status');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await adminService.deleteUser(id);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete user');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-300 border-t-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900">All Users</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">{users.length} total users</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="w-full sm:w-auto px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="w-full sm:w-auto px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 sm:px-5 py-3 text-xs font-medium text-slate-600 uppercase tracking-wider">User</th>
                <th className="text-left px-4 sm:px-5 py-3 text-xs font-medium text-slate-600 uppercase tracking-wider">Role</th>
                <th className="text-left px-4 sm:px-5 py-3 text-xs font-medium text-slate-600 uppercase tracking-wider">Status</th>
                <th className="text-right px-4 sm:px-5 py-3 text-xs font-medium text-slate-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 sm:px-5 py-3 sm:py-4">
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <div className="flex-shrink-0">
                        <Avatar name={user.name} src={user.avatar?.url} size="sm" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm text-slate-900 truncate">{user.name}</p>
                        <p className="text-xs sm:text-sm text-slate-500 truncate">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-5 py-3 sm:py-4">
                    <Badge 
                      variant={user.role === 'admin' ? 'danger' : user.role === 'teacher' ? 'primary' : 'default'} 
                      className="capitalize text-xs px-2.5 py-1 flex-shrink-0 whitespace-nowrap"
                    >
                      {user.role}
                    </Badge>
                  </td>
                  <td className="px-4 sm:px-5 py-3 sm:py-4">
                    <Badge 
                      variant={user.isActive ? 'success' : 'danger'} 
                      className="text-xs px-2.5 py-1 flex-shrink-0 whitespace-nowrap"
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-4 sm:px-5 py-3 sm:py-4">
                    <div className="flex items-center justify-end gap-2 sm:gap-3">
                      {user.role !== 'admin' && (
                        <>
                          <button
                            onClick={() => setEditingUser(user)}
                            className="text-indigo-600 hover:text-indigo-800 transition-colors p-1 flex-shrink-0"
                            title="Edit user"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(user._id)}
                            className="text-xs sm:text-sm text-slate-600 hover:text-slate-900 font-medium whitespace-nowrap"
                          >
                            {user.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user._id)}
                            className="text-red-600 hover:text-red-800 transition-colors p-1 flex-shrink-0"
                            title="Delete user"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSuccess={() => {
            setEditingUser(null);
            fetchUsers();
          }}
        />
      )}
    </div>
  );
}

function FlaggedContent() {
  const [flagged, setFlagged] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    fetchFlagged();
  }, [filter]);

  const fetchFlagged = async () => {
    setLoading(true);
    try {
      const res = await adminService.getFlaggedContent({ status: filter });
      setFlagged(res.data.data);
    } catch (err) {
      console.error('Error:', err);
      toast.error('Failed to load flagged content');
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id, status, actionTaken, reviewNotes = '') => {
    try {
      await adminService.reviewFlaggedContent(id, { status, actionTaken, reviewNotes });
      toast.success('Content reviewed');
      fetchFlagged();
    } catch (err) {
      console.error('Review error:', err);
      toast.error('Failed to review content');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-slate-300 border-t-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900">Flagged Content</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">Review content flagged by moderation system</p>
        </div>
        
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-full sm:w-auto"
        >
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {flagged.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 sm:p-12 text-center">
          <AlertTriangle className="w-10 h-10 sm:w-12 sm:h-12 text-slate-300 mx-auto mb-3 flex-shrink-0" />
          <p className="text-sm sm:text-base text-slate-600">No flagged content to review</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {flagged.map((item) => (
            <FlaggedContentCard key={item._id} item={item} onReview={handleReview} />
          ))}
        </div>
      )}
    </div>
  );
}

function FlaggedContentCard({ item, onReview }) {
  const [showActions, setShowActions] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');

  const getScoreColor = (score) => {
    if (score > 0.7) return 'text-red-600';
    if (score > 0.5) return 'text-amber-600';
    return 'text-slate-600';
  };

  const getContentTypeLabel = (type) => {
    const labels = {
      'lesson_thumbnail': 'Lesson Thumbnail',
      'lesson_resource': 'Lesson Resource',
      'avatar': 'User Avatar',
      'chat_image': 'Chat Image'
    };
    return labels[type] || type;
  };

  const getContentTypeIcon = (type) => {
    if (type === 'chat_image') return <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />;
    if (type === 'avatar') return <Users className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />;
    return <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />;
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 hover:border-slate-300 transition-colors">
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-5">
        <div className="w-full lg:w-48 aspect-square lg:h-48 flex-shrink-0 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
          {item.contentUrl !== 'blocked_before_upload' ? (
            <img 
              src={item.contentUrl} 
              alt="Flagged content" 
              className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => window.open(item.contentUrl, '_blank')}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
              <AlertTriangle className="w-8 h-8 sm:w-10 sm:h-10 mb-2 flex-shrink-0" />
              <p className="text-xs font-medium px-2 text-center">Blocked before upload</p>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                {getContentTypeIcon(item.contentType)}
                <h3 className="font-semibold text-sm sm:text-base text-slate-900 truncate">{getContentTypeLabel(item.contentType)}</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 truncate">by {item.user?.name || 'Unknown User'}</p>
              {item.relatedLesson && (
                <p className="text-xs text-indigo-600 mt-1.5 truncate">Related to lesson: {item.relatedLesson.title}</p>
              )}
              {item.relatedConversation && (
                <p className="text-xs text-purple-600 mt-1.5 truncate">From conversation ID: {item.relatedConversation}</p>
              )}
            </div>
            <Badge 
              variant={item.status === 'pending' ? 'warning' : item.status === 'approved' ? 'success' : 'danger'} 
              className="capitalize text-xs px-2.5 py-1 flex-shrink-0 whitespace-nowrap"
            >
              {item.status}
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-4">
            <div>
              <p className="text-xs text-slate-500 font-medium mb-1 truncate">Porn Score</p>
              <p className={`text-sm sm:text-base font-semibold ${getScoreColor(item.nsfwScores.porn)}`}>
                {(item.nsfwScores.porn * 100).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium mb-1 truncate">Sexy Score</p>
              <p className={`text-sm sm:text-base font-semibold ${getScoreColor(item.nsfwScores.sexy)}`}>
                {(item.nsfwScores.sexy * 100).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium mb-1 truncate">Hentai Score</p>
              <p className={`text-sm sm:text-base font-semibold ${getScoreColor(item.nsfwScores.hentai || 0)}`}>
                {((item.nsfwScores.hentai || 0) * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed line-clamp-2 sm:line-clamp-none">{item.reason}</p>

          {item.status === 'pending' && (
            <>
              <div className="flex flex-col sm:flex-row flex-wrap gap-2 mb-4">
                <button 
                  onClick={() => setShowActions(!showActions)} 
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <span>Review</span>
                </button>
                <button 
                  onClick={() => onReview(item._id, 'approved', 'none')} 
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <Check className="w-4 h-4 flex-shrink-0" /> 
                  <span>Approve</span>
                </button>
                <button 
                  onClick={() => onReview(item._id, 'rejected', 'user_suspended')} 
                  className="inline-flex items-center justify-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <XCircle className="w-4 h-4 flex-shrink-0" /> 
                  <span className="whitespace-nowrap">Suspend User</span>
                </button>
              </div>

              {showActions && (
                <div className="mt-4 p-3 sm:p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                  <textarea
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Add review notes..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                    rows={2}
                  />
                  <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                    <button 
                      onClick={() => onReview(item._id, 'rejected', 'content_removed', reviewNotes)} 
                      className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg border border-slate-300 transition-colors whitespace-nowrap"
                    >
                      Remove Content
                    </button>
                    <button 
                      onClick={() => onReview(item._id, 'rejected', 'user_warned', reviewNotes)} 
                      className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg border border-slate-300 transition-colors whitespace-nowrap"
                    >
                      Warn User
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {item.status !== 'pending' && item.reviewNotes && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
              <p className="text-xs font-medium text-slate-600 mb-1">Review Notes</p>
              <p className="text-xs sm:text-sm text-slate-700">{item.reviewNotes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EditUserModal({ user, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    bio: user.bio || '',
    location: user.location || '',
    role: user.role,
    specializations: user.specializations?.join(', ') || '',
    isActive: user.isActive,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const updates = { ...formData };
      if (formData.specializations) {
        updates.specializations = formData.specializations.split(',').map(s => s.trim()).filter(Boolean);
      }

      await adminService.updateUser(user._id, updates);
      toast.success('User updated successfully');
      onSuccess();
    } catch (err) {
      console.error('Update error:', err);
      toast.error('Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] flex flex-col my-auto">
        <div className="flex-shrink-0 bg-white border-b border-slate-200 p-4 sm:p-5 flex items-center justify-between sticky top-0 rounded-t-lg">
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900">Edit User</h2>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>

          {formData.role === 'teacher' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Specializations (comma separated)</label>
              <input
                type="text"
                value={formData.specializations}
                onChange={(e) => setFormData({ ...formData, specializations: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Algebra, Calculus, Statistics"
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 flex-shrink-0"
            />
            <label htmlFor="isActive" className="text-sm text-slate-700 font-medium">Active Account</label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200 sticky bottom-0 bg-white -mx-4 sm:-mx-5 px-4 sm:px-5 pb-0">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 px-4 py-2.5 sm:py-2 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg border border-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={saving} 
              className="flex-1 px-4 py-2.5 sm:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}