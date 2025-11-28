import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Layers } from 'lucide-react';
import { kanjiApi } from '@/lib/api';

export default function RadicalPage() {
  const { id } = useParams<{ id: string }>();

  const { data: radical, isLoading } = useQuery({
    queryKey: ['radical', id],
    queryFn: () => kanjiApi.getRadicalById(id!).then((res) => res.data),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-20">
          <div className="w-16 h-16 border-4 border-sakura-500/30 border-t-sakura-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-ink-400">Loading radical...</p>
        </div>
      </div>
    );
  }

  if (!radical) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold text-ink-300 mb-2">Radical not found</h2>
          <Link to="/kanji" className="text-matcha-400 hover:text-matcha-300">
            Back to Kanji List
          </Link>
        </div>
      </div>
    );
  }

  // Group kanji by level
  const kanjiByLevel: Record<string, any[]> = {};
  radical.kanji?.forEach((kr: any) => {
    kr.kanji.levels?.forEach((level: any) => {
      if (!kanjiByLevel[level.level]) {
        kanjiByLevel[level.level] = [];
      }
      if (!kanjiByLevel[level.level].find((k) => k.id === kr.kanji.id)) {
        kanjiByLevel[level.level].push(kr.kanji);
      }
    });
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back Button */}
      <Link
        to="/kanji"
        className="inline-flex items-center space-x-2 text-ink-400 hover:text-ink-200 mb-8 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Kanji List</span>
      </Link>

      {/* Radical Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mb-8"
      >
        <div className="text-center mb-6">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-9xl font-japanese mb-4"
          >
            {radical.character}
          </motion.div>
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold text-ink-100">{radical.name}</h1>
            <p className="text-xl text-ink-300">{radical.meaning}</p>
            <div className="flex items-center justify-center gap-4 text-sm text-ink-400 mt-4">
              <span>{radical.strokeCount} strokes</span>
              {radical.code && <span>Code: {radical.code}</span>}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Associated Kanji */}
      {Object.keys(kanjiByLevel).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <div className="flex items-center space-x-2 mb-6">
            <Layers className="w-5 h-5 text-matcha-400" />
            <h2 className="text-xl font-semibold text-ink-100">
              Kanji containing this radical ({radical.kanji?.length || 0})
            </h2>
          </div>

          {Object.entries(kanjiByLevel).map(([level, kanjiList]) => (
            <div key={level} className="mb-6 last:mb-0">
              <h3
                className={`text-lg font-medium mb-3 ${
                  level === 'N5'
                    ? 'text-matcha-400'
                    : level === 'N4'
                      ? 'text-blue-400'
                      : 'text-yellow-400'
                }`}
              >
                {level} ({kanjiList.length} kanji)
              </h3>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                {kanjiList.map((kanji: any) => (
                  <Link
                    key={kanji.id}
                    to={`/kanji/${kanji.id}`}
                    className="card-hover p-3 text-center rounded-xl"
                  >
                    <div className="text-3xl font-japanese mb-1">{kanji.character}</div>
                    <div className="text-xs text-ink-500 truncate">
                      {kanji.meanings?.[0] || ''}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
