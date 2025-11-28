import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Flame,
  BookOpen,
  Brain,
  Target,
  ChevronRight,
  Sparkles,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { usersApi, progressApi, lessonsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  const { data: stats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: () => usersApi.getStats().then((res) => res.data),
  });

  const { data: progressStats } = useQuery({
    queryKey: ['progress-stats'],
    queryFn: () => progressApi.getStats().then((res) => res.data),
  });

  const { data: reviewQueue } = useQuery({
    queryKey: ['review-queue'],
    queryFn: () => progressApi.getReviewQueue(5).then((res) => res.data),
  });

  const { data: lessons } = useQuery({
    queryKey: ['lessons'],
    queryFn: () => lessonsApi.getAll().then((res) => res.data),
  });

  const quickActions = [
    {
      icon: Brain,
      label: 'Practice',
      description: 'Review vocabulary',
      path: '/practice',
      color: 'from-matcha-500 to-matcha-600',
    },
    {
      icon: BookOpen,
      label: 'Continue Lesson',
      description: 'Pick up where you left off',
      path: '/lessons',
      color: 'from-sakura-500 to-sakura-600',
    },
    {
      icon: Target,
      label: 'Take a Quiz',
      description: 'Test your knowledge',
      path: '/vocabulary',
      color: 'from-indigo-500 to-indigo-600',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Welcome Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
        <h1 className="text-4xl font-display font-bold mb-2">
          <span className="gradient-text">おはよう</span>
          <span className="text-ink-100">, {user?.displayName || user?.username}!</span>
        </h1>
        <p className="text-ink-400 text-lg">Let's continue your Japanese learning journey.</p>
      </motion.div>

      {/* Stats Overview */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-ink-400 text-sm mb-1">Current Streak</p>
              <p className="text-3xl font-bold text-ink-100">
                {stats?.currentStreak || 0}
                <span className="text-lg text-ink-500 ml-1">days</span>
              </p>
            </div>
            <div className="p-3 rounded-xl bg-orange-500/10">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
          </div>
          {stats?.longestStreak && stats.longestStreak > 0 && (
            <p className="text-sm text-ink-500 mt-3">Best: {stats.longestStreak} days</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-ink-400 text-sm mb-1">Words Learned</p>
              <p className="text-3xl font-bold text-ink-100">{progressStats?.totalLearned || 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-matcha-500/10">
              <Brain className="w-6 h-6 text-matcha-500" />
            </div>
          </div>
          <div className="flex items-center mt-3 text-sm">
            <span className="text-matcha-400">{progressStats?.mastered || 0} mastered</span>
            <span className="text-ink-600 mx-2">•</span>
            <span className="text-ink-500">{progressStats?.learning || 0} learning</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-ink-400 text-sm mb-1">Lessons Completed</p>
              <p className="text-3xl font-bold text-ink-100">{stats?.lessonsCompleted || 0}</p>
            </div>
            <div className="p-3 rounded-xl bg-sakura-500/10">
              <BookOpen className="w-6 h-6 text-sakura-500" />
            </div>
          </div>
          <p className="text-sm text-ink-500 mt-3">of {lessons?.length || 0} available</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-ink-400 text-sm mb-1">Quiz Accuracy</p>
              <p className="text-3xl font-bold text-ink-100">{progressStats?.accuracy || 0}%</p>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/10">
              <Target className="w-6 h-6 text-indigo-500" />
            </div>
          </div>
          <p className="text-sm text-ink-500 mt-3">{stats?.quizzesTaken || 0} quizzes taken</p>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2"
        >
          <h2 className="text-xl font-semibold text-ink-100 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sakura-400" />
            Quick Actions
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {quickActions.map((action) => (
              <Link key={action.path} to={action.path} className="card-hover group">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color}
                            flex items-center justify-center mb-4
                            group-hover:scale-110 transition-transform duration-300`}
                >
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-ink-100 mb-1">{action.label}</h3>
                <p className="text-sm text-ink-400">{action.description}</p>
              </Link>
            ))}
          </div>

          {/* Due for Review */}
          {reviewQueue && (reviewQueue.totalDue > 0 || reviewQueue.totalNew > 0) && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold text-ink-100 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-matcha-400" />
                Due for Review
              </h2>
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-ink-300">
                      <span className="text-2xl font-bold text-matcha-400">
                        {reviewQueue.totalDue}
                      </span>{' '}
                      items due
                    </p>
                    {reviewQueue.totalNew > 0 && (
                      <p className="text-sm text-ink-500">
                        + {reviewQueue.totalNew} new items to learn
                      </p>
                    )}
                  </div>
                  <Link to="/practice" className="btn-matcha text-sm py-2">
                    Start Review
                  </Link>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {reviewQueue.reviewItems?.slice(0, 5).map((item: any) => (
                    <div
                      key={item.vocabulary.id}
                      className="p-3 rounded-xl bg-ink-700/50 text-center"
                    >
                      <span className="text-2xl font-japanese">{item.vocabulary.japanese}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-xl font-semibold text-ink-100 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-sakura-400" />
            Your Progress
          </h2>
          <div className="card">
            {/* Mastery Distribution */}
            <div className="mb-6">
              <p className="text-sm text-ink-400 mb-3">Vocabulary Mastery</p>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-matcha-400">Mastered (80%+)</span>
                    <span className="text-ink-300">{progressStats?.mastered || 0}</span>
                  </div>
                  <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-matcha-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          progressStats?.totalLearned
                            ? (progressStats.mastered / progressStats.totalLearned) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-sakura-400">Learning (30-80%)</span>
                    <span className="text-ink-300">{progressStats?.learning || 0}</span>
                  </div>
                  <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sakura-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          progressStats?.totalLearned
                            ? (progressStats.learning / progressStats.totalLearned) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-ink-400">Beginner (&lt;30%)</span>
                    <span className="text-ink-300">{progressStats?.beginner || 0}</span>
                  </div>
                  <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-ink-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          progressStats?.totalLearned
                            ? (progressStats.beginner / progressStats.totalLearned) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Average Mastery */}
            <div className="pt-4 border-t border-ink-700/50">
              <div className="flex items-center justify-between">
                <span className="text-ink-400">Average Mastery</span>
                <span className="text-2xl font-bold gradient-text">
                  {progressStats?.averageMastery || 0}%
                </span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card mt-4">
            <h3 className="font-medium text-ink-200 mb-4">Keep Going!</h3>
            <div className="space-y-3">
              <Link
                to="/lessons"
                className="flex items-center justify-between p-3 rounded-xl 
                         bg-ink-700/30 hover:bg-ink-700/50 transition-colors group"
              >
                <div className="flex items-center space-x-3">
                  <BookOpen className="w-5 h-5 text-sakura-400" />
                  <span className="text-ink-200">Continue Learning</span>
                </div>
                <ChevronRight
                  className="w-5 h-5 text-ink-500 group-hover:text-ink-300 
                                       group-hover:translate-x-1 transition-all"
                />
              </Link>
              <Link
                to="/vocabulary"
                className="flex items-center justify-between p-3 rounded-xl 
                         bg-ink-700/30 hover:bg-ink-700/50 transition-colors group"
              >
                <div className="flex items-center space-x-3">
                  <Brain className="w-5 h-5 text-matcha-400" />
                  <span className="text-ink-200">Explore Vocabulary</span>
                </div>
                <ChevronRight
                  className="w-5 h-5 text-ink-500 group-hover:text-ink-300 
                                       group-hover:translate-x-1 transition-all"
                />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
