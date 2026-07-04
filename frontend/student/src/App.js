import React, { useContext, useReducer, useRef, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './contexts/AuthContext';
import { ThemeContext } from './contexts/ThemeContext';

// Layout
import Sidebar from './components/layout/Sidebar';
import TopNav from './components/layout/TopNav';

// Auth Pages
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import Profile from './components/auth/Profile';

// Landing & Info Pages
import Landing from './components/landing/Landing';
import Pricing from './components/landing/Pricing';
import Contact from './components/landing/Contact';
import About from './components/landing/About';

// Dashboard
import Dashboard from './components/dashboard/Dashboard';

// Feature Pages
import AIChat from './components/chat/AIChat';
import StudyNotes from './components/notes/StudyNotes';
import QuizGenerator from './components/quiz/QuizGenerator';
import Flashcards from './components/flashcards/Flashcards';
import StudyPlan from './components/studyplan/StudyPlan';

// Settings & Info
import Settings from './components/common/Settings';
import NotFound from './components/common/NotFound';

/**
 * Protected Route wrapper - demonstrates conditional rendering
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="auth-container"><div className="skeleton" style={{ width: 400, height: 400 }} /></div>;
  return user ? children : <Navigate to="/login" />;
};

/**
 * App Reducer for global state management - demonstrates useReducer
 */
const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, globalLoading: action.payload };
    case 'SET_NOTIFICATION': return { ...state, notification: action.payload };
    case 'CLEAR_NOTIFICATION': return { ...state, notification: null };
    case 'SET_SIDEBAR': return { ...state, sidebarOpen: action.payload };
    case 'TOGGLE_SIDEBAR': return { ...state, sidebarOpen: !state.sidebarOpen };
    default: return state;
  }
};

const initialState = {
  globalLoading: false,
  notification: null,
  sidebarOpen: false
};

const App = () => {
  const { user } = useContext(AuthContext);
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const [state, dispatch] = useReducer(appReducer, initialState);
  const mainRef = useRef(null);

  // Scroll to top on route change
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, []);

  return (
    <Routes>
      {/* Public Landing Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/about" element={<About />} />

      {/* Auth Routes */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected Student Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout>
            <Dashboard />
          </AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/chat" element={
        <ProtectedRoute>
          <AppLayout><AIChat /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/chat/:chatId" element={
        <ProtectedRoute>
          <AppLayout><AIChat /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/notes" element={
        <ProtectedRoute>
          <AppLayout><StudyNotes /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/quiz" element={
        <ProtectedRoute>
          <AppLayout><QuizGenerator /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/quiz/:quizId" element={
        <ProtectedRoute>
          <AppLayout><QuizGenerator /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/flashcards" element={
        <ProtectedRoute>
          <AppLayout><Flashcards /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/flashcards/:setId" element={
        <ProtectedRoute>
          <AppLayout><Flashcards /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/study-plan" element={
        <ProtectedRoute>
          <AppLayout><StudyPlan /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <AppLayout><Profile /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute>
          <AppLayout><Settings isDark={isDark} toggleTheme={toggleTheme} /></AppLayout>
        </ProtectedRoute>
      } />

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

/**
 * App Layout with Sidebar - demonstrates component composition
 */
const AppLayout = ({ children }) => {
  const { sidebarOpen } = useReducer(appReducer, initialState)[0];
  // Using context api for theme
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} />
      <div className="main-content" ref={null}>
        <TopNav user={user} onLogout={logout} isDark={isDark} toggleTheme={toggleTheme} />
        {children}
      </div>
    </div>
  );
};

export default App;
