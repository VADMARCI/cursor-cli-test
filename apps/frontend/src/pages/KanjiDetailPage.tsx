import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BookOpen, Layers, PenTool } from 'lucide-react';
import { kanjiApi } from '@/lib/api';
import StrokeOrderAnimation from '@/components/StrokeOrderAnimation';

export default function KanjiDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [showOriginalKanji, setShowOriginalKanji] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const { data: kanji, isLoading } = useQuery({
    queryKey: ['kanji', id],
    queryFn: () => kanjiApi.getById(id!).then((res) => res.data),
    enabled: !!id,
  });

  // Reset animation state when kanji changes
  useEffect(() => {
    if (kanji) {
      setShowOriginalKanji(false);
      setAnimationKey((prev) => prev + 1);
    }
  }, [kanji]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-20">
          <div className="w-16 h-16 border-4 border-sakura-500/30 border-t-sakura-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-ink-400">Loading kanji...</p>
        </div>
      </div>
    );
  }

  if (!kanji) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold text-ink-300 mb-2">Kanji not found</h2>
          <Link to="/kanji" className="text-matcha-400 hover:text-matcha-300">
            Back to Kanji List
          </Link>
        </div>
      </div>
    );
  }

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

      {/* Kanji Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mb-8"
      >
        <div className="text-center mb-6">
          {/* Kanji Display Area - Shows stroke order animation first, then original kanji */}
          <div
            className="relative mb-4"
            style={{
              minHeight: '280px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AnimatePresence mode="wait">
              {kanji.strokeOrder &&
              Array.isArray(kanji.strokeOrder) &&
              kanji.strokeOrder.length > 0 &&
              !showOriginalKanji ? (
                <motion.div
                  key="stroke-order"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center"
                >
                  <StrokeOrderAnimation
                    key={animationKey}
                    strokeOrder={kanji.strokeOrder}
                    character={kanji.character}
                    size={280}
                    autoPlay={true}
                    strokeDelay={600}
                    showControls={false}
                    onAnimationComplete={() => {
                      // Show original kanji after animation completes
                      setTimeout(() => setShowOriginalKanji(true), 500);
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="original-kanji"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col items-center"
                >
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-9xl font-japanese"
                  >
                    {kanji.character}
                  </motion.div>
                  {kanji.strokeOrder &&
                    Array.isArray(kanji.strokeOrder) &&
                    kanji.strokeOrder.length > 0 && (
                      <button
                        onClick={() => {
                          setShowOriginalKanji(false);
                          setAnimationKey((prev) => prev + 1);
                        }}
                        className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-ink-700/50 hover:bg-ink-700 border border-ink-600/50 rounded-lg transition-colors text-ink-200 text-sm"
                      >
                        <PenTool className="w-4 h-4" />
                        <span>Replay Stroke Order</span>
                      </button>
                    )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-center gap-2 mb-4">
            {kanji.levels?.map((level: any) => (
              <span
                key={level.id}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  level.level === 'N5'
                    ? 'bg-matcha-500/20 text-matcha-400'
                    : level.level === 'N4'
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'bg-yellow-500/20 text-yellow-400'
                }`}
              >
                {level.level}
              </span>
            ))}
          </div>
          <p className="text-2xl text-ink-200 font-medium">
            {kanji.meanings?.join(', ') || 'No meanings'}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Onyomi */}
          {kanji.onyomi && kanji.onyomi.length > 0 && (
            <div className="p-4 rounded-xl bg-ink-700/30">
              <div className="text-sm text-ink-400 mb-2">音読み (On-yomi)</div>
              <div className="text-lg text-matcha-400 font-medium">{kanji.onyomi.join(', ')}</div>
            </div>
          )}

          {/* Kunyomi */}
          {kanji.kunyomi && kanji.kunyomi.length > 0 && (
            <div className="p-4 rounded-xl bg-ink-700/30">
              <div className="text-sm text-ink-400 mb-2">訓読み (Kun-yomi)</div>
              <div className="text-lg text-blue-400 font-medium">{kanji.kunyomi.join(', ')}</div>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-6 text-sm text-ink-400">
          <span>{kanji.strokeCount} strokes</span>
          {kanji.frequency && <span>Frequency: {kanji.frequency}</span>}
        </div>
      </motion.div>

      {/* Radicals */}
      {kanji.radicals && kanji.radicals.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card mb-8"
        >
          <div className="flex items-center space-x-2 mb-4">
            <Layers className="w-5 h-5 text-matcha-400" />
            <h2 className="text-xl font-semibold text-ink-100">Radicals</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {kanji.radicals.map((kr: any) => (
              <Link
                key={kr.id}
                to={`/radical/${kr.radical.id}`}
                className="card-hover p-4 text-center rounded-xl"
              >
                <div className="text-4xl font-japanese mb-2">{kr.radical.character}</div>
                <div className="text-sm text-ink-300 font-medium">{kr.radical.name}</div>
                <div className="text-xs text-ink-500">{kr.radical.meaning}</div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Vocabulary */}
      {kanji.vocab && kanji.vocab.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="flex items-center space-x-2 mb-4">
            <BookOpen className="w-5 h-5 text-matcha-400" />
            <h2 className="text-xl font-semibold text-ink-100">Example Vocabulary</h2>
          </div>
          <div className="space-y-3">
            {kanji.vocab.map((vocab: any) => (
              <div
                key={vocab.id}
                className="p-4 rounded-xl bg-ink-700/30 flex items-center justify-between"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xl font-japanese">{vocab.word}</span>
                    <span className="text-matcha-400">{vocab.reading}</span>
                  </div>
                  <div className="text-sm text-ink-300">{vocab.meaning}</div>
                </div>
                {vocab.level && (
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      vocab.level === 'N5'
                        ? 'bg-matcha-500/20 text-matcha-400'
                        : vocab.level === 'N4'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                    }`}
                  >
                    {vocab.level}
                  </span>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Mnemonic */}
      {kanji.mnemonic && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card mt-8"
        >
          <h2 className="text-xl font-semibold text-ink-100 mb-4">Mnemonic</h2>
          <p className="text-ink-300 leading-relaxed">{kanji.mnemonic}</p>
        </motion.div>
      )}

      {/* Etymology */}
      {kanji.etymology && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card mt-8"
        >
          <h2 className="text-xl font-semibold text-ink-100 mb-4">Etymology</h2>
          <p className="text-ink-300 leading-relaxed">{kanji.etymology}</p>
        </motion.div>
      )}
    </div>
  );
}
