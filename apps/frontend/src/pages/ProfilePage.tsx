import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Mail, Flame, Trophy, Target, BookOpen, Edit2, Check, X } from 'lucide-react';
import { usersApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');

  const { data: stats } = useQuery({
    queryKey: ['user-stats'],
    queryFn: () => usersApi.getStats().then((res) => res.data),
  });

  const updateMutation = useMutation({
    mutationFn: (data: { displayName: string }) => usersApi.updateProfile(data),
    onSuccess: (response) => {
      updateUser({ displayName: response.data.displayName });
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
    },
  });

  const handleSave = () => {
    updateMutation.mutate({ displayName });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-4xl font-display font-bold text-ink-100">Profile</h1>
        <p className="text-ink-400">Manage your account and view your progress</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-1"
        >
          <div className="card text-center">
            {/* Avatar */}
            <div className="relative inline-block mb-4">
              <div
                className="w-24 h-24 rounded-full bg-gradient-to-br from-sakura-400 to-matcha-400 
                            flex items-center justify-center text-white text-3xl font-bold"
              >
                {user?.displayName?.[0] || user?.username?.[0] || 'U'}
              </div>
              <div
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-matcha-500 
                            flex items-center justify-center border-4 border-ink-800"
              >
                <Flame className="w-4 h-4 text-white" />
              </div>
            </div>

            {/* Name */}
            {isEditing ? (
              <div className="mb-4">
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="input text-center"
                  placeholder="Display name"
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handleSave}
                    disabled={updateMutation.isPending}
                    className="flex-1 btn-matcha py-2 flex items-center justify-center"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setDisplayName(user?.displayName || '');
                    }}
                    className="flex-1 btn-secondary py-2 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-ink-100 flex items-center justify-center gap-2">
                  {user?.displayName || user?.username}
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1 rounded hover:bg-ink-700 transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-ink-500" />
                  </button>
                </h2>
                <p className="text-ink-500">@{user?.username}</p>
              </div>
            )}

            {/* Email */}
            <div className="flex items-center justify-center gap-2 text-ink-400 mb-6">
              <Mail className="w-4 h-4" />
              <span className="text-sm">{user?.email}</span>
            </div>

            {/* Streak Badge */}
            <div
              className="p-4 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 
                          border border-orange-500/30"
            >
              <div className="flex items-center justify-center gap-2 mb-1">
                <Flame className="w-5 h-5 text-orange-400" />
                <span className="text-2xl font-bold text-orange-400">
                  {stats?.currentStreak || 0}
                </span>
              </div>
              <p className="text-sm text-ink-400">Day Streak</p>
              {stats?.longestStreak && stats.longestStreak > 0 && (
                <p className="text-xs text-ink-500 mt-1">Best: {stats.longestStreak} days</p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <h2 className="text-xl font-semibold text-ink-100 mb-4">Your Stats</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-ink-400 text-sm mb-1">Words Learned</p>
                  <p className="text-3xl font-bold text-ink-100">{stats?.vocabularyLearned || 0}</p>
                </div>
                <div className="p-3 rounded-xl bg-matcha-500/10">
                  <BookOpen className="w-6 h-6 text-matcha-400" />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-ink-700/50">
                <p className="text-sm text-ink-500">
                  Average mastery:{' '}
                  <span className="text-matcha-400">{stats?.averageMastery || 0}%</span>
                </p>
              </div>
            </div>

            <div className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-ink-400 text-sm mb-1">Lessons Completed</p>
                  <p className="text-3xl font-bold text-ink-100">{stats?.lessonsCompleted || 0}</p>
                </div>
                <div className="p-3 rounded-xl bg-sakura-500/10">
                  <Trophy className="w-6 h-6 text-sakura-400" />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-ink-400 text-sm mb-1">Quizzes Taken</p>
                  <p className="text-3xl font-bold text-ink-100">{stats?.quizzesTaken || 0}</p>
                </div>
                <div className="p-3 rounded-xl bg-indigo-500/10">
                  <Target className="w-6 h-6 text-indigo-400" />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-ink-700/50">
                <p className="text-sm text-ink-500">
                  Average score:{' '}
                  <span className="text-indigo-400">{stats?.averageQuizScore || 0}%</span>
                </p>
              </div>
            </div>

            <div className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-ink-400 text-sm mb-1">Longest Streak</p>
                  <p className="text-3xl font-bold text-ink-100">
                    {stats?.longestStreak || 0}
                    <span className="text-lg text-ink-500 ml-1">days</span>
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-orange-500/10">
                  <Flame className="w-6 h-6 text-orange-400" />
                </div>
              </div>
            </div>
          </div>

          {/* JLPT Progress */}
          <div className="card mt-6">
            <h3 className="font-semibold text-ink-200 mb-4">JLPT Progress</h3>
            <div className="space-y-4">
              {['N5', 'N4', 'N3', 'N2', 'N1'].map((level) => (
                <div key={level}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-ink-400">{level}</span>
                    <span className="text-ink-500">Coming soon</span>
                  </div>
                  <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sakura-500 to-matcha-500 rounded-full"
                      style={{ width: '0%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
