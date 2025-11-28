import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Volume2, BookOpen, ChevronDown } from 'lucide-react';
import { vocabularyApi } from '@/lib/api';

const categories = [
  { value: '', label: 'All Categories' },
  { value: 'HIRAGANA', label: 'Hiragana' },
  { value: 'KATAKANA', label: 'Katakana' },
  { value: 'KANJI', label: 'Kanji' },
  { value: 'WORD', label: 'Words' },
  { value: 'PHRASE', label: 'Phrases' },
  { value: 'GRAMMAR', label: 'Grammar' },
];

const jlptLevels = [
  { value: '', label: 'All Levels' },
  { value: 'N5', label: 'N5 (Beginner)' },
  { value: 'N4', label: 'N4' },
  { value: 'N3', label: 'N3' },
  { value: 'N2', label: 'N2' },
  { value: 'N1', label: 'N1 (Advanced)' },
];

export default function VocabularyPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [jlptLevel, setJlptLevel] = useState('');
  const [selectedWord, setSelectedWord] = useState<any>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['vocabulary', { search, category, jlptLevel }],
    queryFn: () =>
      vocabularyApi
        .getAll({
          search: search || undefined,
          category: category || undefined,
          jlptLevel: jlptLevel || undefined,
          take: 50,
        })
        .then((res) => res.data),
  });

  const playAudio = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-matcha-500/10">
            <BookOpen className="w-8 h-8 text-matcha-400" />
          </div>
          <div>
            <h1 className="text-4xl font-display font-bold text-ink-100">Vocabulary</h1>
            <p className="text-ink-400">Explore and learn Japanese words</p>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card mb-8"
      >
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vocabulary..."
              className="input pl-12"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input appearance-none pr-10 cursor-pointer"
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-500 pointer-events-none" />
          </div>

          {/* JLPT Filter */}
          <div className="relative">
            <select
              value={jlptLevel}
              onChange={(e) => setJlptLevel(e.target.value)}
              className="input appearance-none pr-10 cursor-pointer"
            >
              {jlptLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-500 pointer-events-none" />
          </div>
        </div>
      </motion.div>

      {/* Results Count */}
      {data && (
        <p className="text-ink-400 mb-4">
          Showing {data.items?.length || 0} of {data.total || 0} results
        </p>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-20">
          <div
            className="w-16 h-16 border-4 border-sakura-500/30 border-t-sakura-500 
                        rounded-full animate-spin mx-auto mb-4"
          />
          <p className="text-ink-400">Loading vocabulary...</p>
        </div>
      )}

      {/* Vocabulary Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        {data?.items?.map((word: any, index: number) => (
          <motion.div
            key={word.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.02 }}
            onClick={() => setSelectedWord(word)}
            className="card-hover cursor-pointer text-center group"
          >
            <div className="mb-3">
              <span className="text-4xl font-japanese">{word.japanese}</span>
            </div>
            <p className="text-matcha-400 text-lg">{word.hiragana}</p>
            <p className="text-ink-500 text-sm mb-2">{word.romaji}</p>
            <p className="text-ink-200 font-medium">{word.english}</p>

            <div className="flex items-center justify-center gap-2 mt-3">
              <span
                className={`px-2 py-0.5 rounded text-xs font-medium
                ${
                  word.jlptLevel === 'N5'
                    ? 'bg-matcha-500/20 text-matcha-400'
                    : word.jlptLevel === 'N4'
                      ? 'bg-blue-500/20 text-blue-400'
                      : word.jlptLevel === 'N3'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : word.jlptLevel === 'N2'
                          ? 'bg-orange-500/20 text-orange-400'
                          : 'bg-red-500/20 text-red-400'
                }`}
              >
                {word.jlptLevel}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  playAudio(word.japanese);
                }}
                className="p-1.5 rounded-lg bg-ink-700/50 text-ink-400 
                         hover:text-sakura-400 hover:bg-ink-700 transition-colors"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Empty State */}
      {data?.items?.length === 0 && (
        <div className="text-center py-20">
          <Filter className="w-16 h-16 text-ink-600 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-ink-300 mb-2">No vocabulary found</h2>
          <p className="text-ink-500">Try adjusting your search or filters</p>
        </div>
      )}

      {/* Word Detail Modal */}
      <AnimatePresence>
        {selectedWord && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedWord(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 
                     flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="card max-w-md w-full p-8"
            >
              <div className="text-center mb-6">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-7xl font-japanese mb-4"
                >
                  {selectedWord.japanese}
                </motion.div>
                <p className="text-2xl text-matcha-400 font-medium">{selectedWord.hiragana}</p>
                <p className="text-ink-400">{selectedWord.romaji}</p>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between p-4 rounded-xl bg-ink-700/30">
                  <span className="text-ink-400">Meaning</span>
                  <span className="text-ink-100 font-medium">{selectedWord.english}</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-ink-700/30">
                  <span className="text-ink-400">Category</span>
                  <span className="text-ink-100">{selectedWord.category}</span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-ink-700/30">
                  <span className="text-ink-400">JLPT Level</span>
                  <span
                    className={`px-2 py-1 rounded text-sm font-medium
                    ${
                      selectedWord.jlptLevel === 'N5'
                        ? 'bg-matcha-500/20 text-matcha-400'
                        : selectedWord.jlptLevel === 'N4'
                          ? 'bg-blue-500/20 text-blue-400'
                          : selectedWord.jlptLevel === 'N3'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : selectedWord.jlptLevel === 'N2'
                              ? 'bg-orange-500/20 text-orange-400'
                              : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {selectedWord.jlptLevel}
                  </span>
                </div>
              </div>

              {selectedWord.exampleSentence && (
                <div className="p-4 rounded-xl bg-ink-700/30 mb-6">
                  <p className="text-sm text-ink-400 mb-1">Example</p>
                  <p className="text-ink-100 font-japanese text-lg mb-1">
                    {selectedWord.exampleSentence}
                  </p>
                  <p className="text-ink-400 text-sm">{selectedWord.exampleTranslation}</p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => playAudio(selectedWord.japanese)}
                  className="flex-1 btn-secondary flex items-center justify-center space-x-2"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>Listen</span>
                </button>
                <button onClick={() => setSelectedWord(null)} className="flex-1 btn-primary">
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
