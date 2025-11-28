import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, TrendingUp, CheckCircle2, XCircle } from 'lucide-react';
import { kanjiApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

const jlptLevels = [
  { value: 'N5', label: 'N5 (Beginner)', color: 'matcha' },
  { value: 'N4', label: 'N4', color: 'blue' },
  { value: 'N3', label: 'N3', color: 'yellow' },
];

export default function KanjiPage() {
  const [selectedLevel, setSelectedLevel] = useState('N5');
  const { user } = useAuthStore();

  const { data: kanjiData, isLoading } = useQuery({
    queryKey: ['kanji', selectedLevel],
    queryFn: () => kanjiApi.getByLevel(selectedLevel, { take: 100 }).then((res) => res.data),
  });

  const { data: coverage } = useQuery({
    queryKey: ['kanji-coverage', selectedLevel, user?.id],
    queryFn: () =>
      kanjiApi
        .getLevelCoverage(selectedLevel, user?.id)
        .then((res) => res.data)
        .catch(() => null),
    enabled: !!user?.id,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-matcha-500/10">
            <BookOpen className="w-8 h-8 text-matcha-400" />
          </div>
          <div>
            <h1 className="text-4xl font-display font-bold text-ink-100">Kanji Streams</h1>
            <p className="text-ink-400">Learn kanji systematically by JLPT level</p>
          </div>
        </div>
      </motion.div>

      {/* Level Selector */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card mb-8"
      >
        <div className="flex flex-wrap gap-3">
          {jlptLevels.map((level) => (
            <button
              key={level.value}
              onClick={() => setSelectedLevel(level.value)}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                selectedLevel === level.value
                  ? `bg-${level.color}-500/20 text-${level.color}-400 border border-${level.color}-500/30`
                  : 'bg-ink-700/30 text-ink-400 hover:bg-ink-700/50'
              }`}
            >
              {level.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Coverage Stats */}
      {coverage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <div className="card text-center">
            <div className="text-3xl font-bold text-ink-100 mb-1">{coverage.total}</div>
            <div className="text-sm text-ink-400">Total Kanji</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-matcha-400 mb-1">
              {coverage.masteryPercentage.toFixed(0)}%
            </div>
            <div className="text-sm text-ink-400">Mastered</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-blue-400 mb-1">
              {coverage.meaningPercentage.toFixed(0)}%
            </div>
            <div className="text-sm text-ink-400">Meaning Known</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-yellow-400 mb-1">
              {coverage.readingPercentage.toFixed(0)}%
            </div>
            <div className="text-sm text-ink-400">Reading Known</div>
          </div>
        </motion.div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-20">
          <div className="w-16 h-16 border-4 border-sakura-500/30 border-t-sakura-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-ink-400">Loading kanji...</p>
        </div>
      )}

      {/* Kanji Grid */}
      {kanjiData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {kanjiData.items?.map((kanji: any, index: number) => (
            <motion.div
              key={kanji.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.02 }}
            >
              <Link
                to={`/kanji/${kanji.id}`}
                className="card-hover block p-6 text-center group"
              >
                <div className="mb-3">
                  <span className="text-5xl font-japanese">{kanji.character}</span>
                </div>
                <div className="space-y-1 mb-3">
                  <p className="text-ink-200 font-medium text-sm">
                    {kanji.meanings?.join(', ') || 'No meanings'}
                  </p>
                  {kanji.onyomi && kanji.onyomi.length > 0 && (
                    <p className="text-matcha-400 text-xs">
                      音: {kanji.onyomi.join(', ')}
                    </p>
                  )}
                  {kanji.kunyomi && kanji.kunyomi.length > 0 && (
                    <p className="text-blue-400 text-xs">
                      訓: {kanji.kunyomi.join(', ')}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-center gap-2 text-xs text-ink-500">
                  <span>{kanji.strokeCount} strokes</span>
                  {kanji.vocab && kanji.vocab.length > 0 && (
                    <span>• {kanji.vocab.length} vocab</span>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Empty State */}
      {kanjiData?.items?.length === 0 && (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 text-ink-600 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-ink-300 mb-2">No kanji found</h2>
          <p className="text-ink-500">Kanji data will be available after import</p>
        </div>
      )}
    </div>
  );
}
