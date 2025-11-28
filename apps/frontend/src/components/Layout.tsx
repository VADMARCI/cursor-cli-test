import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  BookOpen,
  GraduationCap,
  Dumbbell,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
  FileText,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/lib/store';

const navItems = [
  { path: '/', label: 'Home', icon: Home, authRequired: false },
  { path: '/lessons', label: 'Lessons', icon: BookOpen, authRequired: false },
  { path: '/vocabulary', label: 'Vocabulary', icon: GraduationCap, authRequired: false },
  { path: '/kanji', label: 'Kanji', icon: FileText, authRequired: false },
  { path: '/practice', label: 'Practice', icon: Dumbbell, authRequired: true },
  { path: '/dashboard', label: 'Dashboard', icon: Sparkles, authRequired: true },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const filteredNavItems = navItems.filter((item) => !item.authRequired || isAuthenticated);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Background gradient */}
      <div className="fixed inset-0 bg-gradient-to-br from-ink-900 via-ink-900 to-indigo-900/30 -z-10" />
      <div className="fixed inset-0 bg-sakura-pattern opacity-5 -z-10" />

      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
                className="w-10 h-10"
              >
                <img src="/sakura.svg" alt="Nihongo Mastery" className="w-full h-full" />
              </motion.div>
              <span className="font-display text-xl font-bold gradient-text hidden sm:block">
                日本語マスタリー
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {filteredNavItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      ${isActive ? 'text-sakura-400' : 'text-ink-300 hover:text-ink-100'}`}
                  >
                    <span className="flex items-center space-x-2">
                      <item.icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                    {isActive && (
                      <motion.div
                        layoutId="activeNav"
                        className="absolute inset-0 bg-sakura-500/10 rounded-lg border border-sakura-500/20"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Auth Buttons / User Menu */}
            <div className="hidden md:flex items-center space-x-3">
              {isAuthenticated ? (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/profile"
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg
                             hover:bg-ink-700/50 transition-colors"
                  >
                    <div
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-sakura-400 to-matcha-400 
                                  flex items-center justify-center text-white font-medium text-sm"
                    >
                      {user?.displayName?.[0] || user?.username?.[0] || 'U'}
                    </div>
                    <span className="text-sm text-ink-200">
                      {user?.displayName || user?.username}
                    </span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg text-ink-400 hover:text-ink-200 
                             hover:bg-ink-700/50 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary text-sm py-2">
                    Log in
                  </Link>
                  <Link to="/register" className="btn-primary text-sm py-2">
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-ink-300 hover:text-ink-100 
                       hover:bg-ink-700/50 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-ink-700/50"
            >
              <div className="px-4 py-4 space-y-2">
                {filteredNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors
                      ${
                        location.pathname === item.path
                          ? 'bg-sakura-500/10 text-sakura-400 border border-sakura-500/20'
                          : 'text-ink-300 hover:bg-ink-700/50'
                      }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                ))}

                {isAuthenticated ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center space-x-3 px-4 py-3 rounded-xl text-ink-300 
                               hover:bg-ink-700/50 transition-colors"
                    >
                      <User className="w-5 h-5" />
                      <span className="font-medium">Profile</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl 
                               text-sakura-400 hover:bg-sakura-500/10 transition-colors"
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="font-medium">Log out</span>
                    </button>
                  </>
                ) : (
                  <div className="pt-4 space-y-2 border-t border-ink-700/50">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full text-center btn-secondary"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full text-center btn-primary"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-800/50 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2 text-ink-400">
              <img src="/sakura.svg" alt="" className="w-6 h-6" />
              <span className="text-sm">© 2024 Nihongo Mastery</span>
            </div>
            <p className="text-sm text-ink-500 japanese-text">日本語を楽しく学ぼう！</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
