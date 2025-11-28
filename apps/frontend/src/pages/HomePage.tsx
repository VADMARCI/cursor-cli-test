import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Brain, Target, Flame, ChevronRight, Sparkles, Trophy } from 'lucide-react';
import { useAuthStore } from '@/lib/store';

const features = [
  {
    icon: BookOpen,
    title: 'Structured Lessons',
    description: 'Learn Japanese systematically from hiragana to advanced kanji',
    color: 'from-sakura-500 to-sakura-600',
  },
  {
    icon: Brain,
    title: 'Spaced Repetition',
    description: 'Our algorithm ensures you remember what you learn forever',
    color: 'from-matcha-500 to-matcha-600',
  },
  {
    icon: Target,
    title: 'Interactive Quizzes',
    description: 'Test your knowledge with engaging exercises and games',
    color: 'from-indigo-500 to-indigo-600',
  },
  {
    icon: Flame,
    title: 'Daily Streaks',
    description: 'Build habits and track your learning consistency',
    color: 'from-orange-500 to-red-500',
  },
];

const stats = [
  { value: '2000+', label: 'Vocabulary Words' },
  { value: '50+', label: 'Interactive Lessons' },
  { value: 'N5-N1', label: 'JLPT Coverage' },
];

export default function HomePage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-20 left-10 text-8xl opacity-10 select-none font-japanese"
          >
            あ
          </motion.div>
          <motion.div
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-40 right-20 text-9xl opacity-10 select-none font-japanese"
          >
            日
          </motion.div>
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-40 left-1/4 text-7xl opacity-10 select-none font-japanese"
          >
            本
          </motion.div>
          <motion.div
            animate={{ y: [0, 25, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-20 right-1/4 text-8xl opacity-10 select-none font-japanese"
          >
            語
          </motion.div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-full 
                         bg-sakura-500/10 border border-sakura-500/20 text-sakura-400 
                         text-sm font-medium mb-6"
              >
                <Sparkles className="w-4 h-4" />
                <span>Start your Japanese journey today</span>
              </motion.div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold mb-6 leading-tight">
                <span className="gradient-text">日本語</span>
                <br />
                <span className="text-ink-100">Mastery</span>
              </h1>

              <p className="text-xl text-ink-300 mb-8 max-w-lg">
                The most effective way to learn Japanese. Interactive lessons, spaced repetition,
                and progress tracking — all in one beautiful app.
              </p>

              <div className="flex flex-wrap gap-4">
                {isAuthenticated ? (
                  <Link to="/dashboard" className="btn-primary inline-flex items-center space-x-2">
                    <span>Go to Dashboard</span>
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn-primary inline-flex items-center space-x-2">
                      <span>Start Learning Free</span>
                      <ChevronRight className="w-5 h-5" />
                    </Link>
                    <Link
                      to="/lessons"
                      className="btn-secondary inline-flex items-center space-x-2"
                    >
                      <BookOpen className="w-5 h-5" />
                      <span>Browse Lessons</span>
                    </Link>
                  </>
                )}
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-8 mt-12 pt-8 border-t border-ink-700/50">
                {stats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                  >
                    <div className="text-3xl font-bold gradient-text">{stat.value}</div>
                    <div className="text-sm text-ink-400">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right content - Interactive demo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative"
            >
              <div className="card p-8 backdrop-blur-xl">
                <div className="text-center mb-8">
                  <p className="text-ink-400 text-sm mb-2">Today's Word</p>
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-7xl font-japanese mb-4"
                  >
                    桜
                  </motion.div>
                  <p className="text-2xl text-matcha-400 font-medium">さくら</p>
                  <p className="text-ink-300 mt-2">sakura • cherry blossom</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-ink-700/30">
                    <span className="text-ink-300">Meaning</span>
                    <span className="text-ink-100">cherry blossom</span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-ink-700/30">
                    <span className="text-ink-300">JLPT Level</span>
                    <span className="px-2 py-1 bg-sakura-500/20 text-sakura-400 rounded text-sm">
                      N5
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-xl bg-ink-700/30">
                    <span className="text-ink-300">Category</span>
                    <span className="text-ink-100">Nature</span>
                  </div>
                </div>

                <Link to="/vocabulary" className="block w-full mt-6 btn-matcha text-center">
                  Explore Vocabulary
                </Link>
              </div>

              {/* Floating elements */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -top-4 -right-4 p-4 rounded-2xl glass border border-matcha-500/20"
              >
                <Trophy className="w-8 h-8 text-matcha-400" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-display font-bold mb-4">
              Everything you need to <span className="gradient-text">master Japanese</span>
            </h2>
            <p className="text-xl text-ink-400 max-w-2xl mx-auto">
              Our comprehensive platform combines proven learning techniques with modern technology
              for the most effective Japanese learning experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="card-hover group"
              >
                <div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color} 
                              flex items-center justify-center mb-4 
                              group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-ink-100">{feature.title}</h3>
                <p className="text-ink-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sakura-600 to-sakura-700 p-12 text-center"
          >
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 text-9xl font-japanese">学</div>
              <div className="absolute bottom-0 left-0 text-9xl font-japanese">習</div>
            </div>

            <div className="relative">
              <h2 className="text-4xl font-display font-bold text-white mb-4">
                Ready to start your journey?
              </h2>
              <p className="text-xl text-sakura-100 mb-8 max-w-2xl mx-auto">
                Join thousands of learners mastering Japanese with our proven method. Start for free
                today — no credit card required.
              </p>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="inline-flex items-center space-x-2 px-8 py-4 bg-white text-sakura-600 
                           font-semibold rounded-xl hover:bg-sakura-50 transition-colors
                           shadow-lg shadow-sakura-900/30"
                >
                  <span>Create Free Account</span>
                  <ChevronRight className="w-5 h-5" />
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
