import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SocketProvider } from './context/SocketContext';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import GuestRoute from './components/auth/GuestRoute';

import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import SubjectLessons from './pages/SubjectLessons';
import LessonView from './pages/LessonView';
import CreateLesson from './pages/CreateLesson';
import EditLesson from './pages/EditLesson';
import Teachers from './pages/Teachers';
import TeacherProfile from './pages/TeacherProfile';
import StudentProfile from './pages/StudentProfile';
import AdminDashboard from './pages/AdminDashboard';
import Chat from './pages/Chat';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <SocketProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#0f172a',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
            borderRadius: '1rem',
            padding: '1rem',
            fontWeight: '600',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="terms" element={<Terms />} />
          <Route path="privacy" element={<Privacy />} />

          <Route path="login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="verify-email" element={<GuestRoute><VerifyEmail /></GuestRoute>} />
          <Route path="forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
          <Route path="reset-password/:token" element={<GuestRoute><ResetPassword /></GuestRoute>} />

          <Route path="subjects" element={<Subjects />} />
          <Route path="subjects/:slug" element={<SubjectLessons />} />
          <Route path="lessons/:slug" element={<LessonView />} />

          <Route path="teachers" element={<Teachers />} />
          <Route path="teachers/:id" element={<TeacherProfile />} />
          <Route path="profile/:id" element={<ProtectedRoute><StudentProfile /></ProtectedRoute>} />

          <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          
          <Route path="lessons/create" element={<ProtectedRoute><CreateLesson /></ProtectedRoute>} />
          <Route path="lessons/:slug/edit" element={<ProtectedRoute><EditLesson /></ProtectedRoute>} />

          <Route path="admin/*" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </SocketProvider>
  );
}