import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// User Pages
import Programs from './pages/user/Programs';
import ProgramDetails from './pages/user/ProgramDetails';
import ApplyPage from './pages/user/ApplyPage';
import MyApplications from './pages/user/MyApplications';
import UserDashboard from './pages/user/UserDashboard';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AddProgram from './pages/admin/AddProgram';
import ManagePrograms from './pages/admin/ManagePrograms';
import ApplicationsReview from './pages/admin/ApplicationsReview';
import Announcements from './pages/admin/Announcements';
import ManageUsers from './pages/admin/ManageUsers';
import ActivityTracker from './pages/admin/ActivityTracker';

// Global Components
import AIChatWidget from './components/AIChatWidget';

import './index.css';

const ProtectedRoute = ({ children, adminOnly }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!isAuthenticated()) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin()) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (isAuthenticated()) return <Navigate to={isAdmin() ? '/admin' : '/dashboard'} replace />;
  return children;
};

function AppRoutes() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/programs/:id" element={<ProgramDetails />} />

        {/* Auth Routes */}
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* User Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/programs" element={<ProtectedRoute><Programs /></ProtectedRoute>} />
        <Route path="/dashboard/programs/:id" element={<ProtectedRoute><ProgramDetails /></ProtectedRoute>} />
        <Route path="/dashboard/apply/:id" element={<ProtectedRoute><ApplyPage /></ProtectedRoute>} />
        <Route path="/dashboard/my-applications" element={<ProtectedRoute><MyApplications /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/programs/add" element={<ProtectedRoute adminOnly><AddProgram /></ProtectedRoute>} />
        <Route path="/admin/programs" element={<ProtectedRoute adminOnly><ManagePrograms /></ProtectedRoute>} />
        <Route path="/admin/applications" element={<ProtectedRoute adminOnly><ApplicationsReview /></ProtectedRoute>} />
        <Route path="/admin/announcements" element={<ProtectedRoute adminOnly><Announcements /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute adminOnly><ManageUsers /></ProtectedRoute>} />
        <Route path="/admin/activity" element={<ProtectedRoute adminOnly><ActivityTracker /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global AI Chat Widget — appears on every page */}
      <AIChatWidget />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { fontFamily: "'DM Sans', sans-serif", fontSize: '14px' }
          }}
        />
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
