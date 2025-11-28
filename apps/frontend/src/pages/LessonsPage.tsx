import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Clock, ChevronRight, GraduationCap, CheckCircle2 } from 'lucide-react';
import { lessonsApi } from '@/lib/api';

const categoryIcons: Record<string, string> = {
  ALPHABET: '🔤',
  VOCABULARY: '📝',
  GRAMMAR: '📚',
  READING: '📖',
  LISTENING: '🎧',
  CULTURE: '🎌',
};

const jlptColors: Record<string, string> = {
  N5: 'bg-matcha-500/20 text-matcha-400 border-matcha-500/30',
  N4: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  N3: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  N2: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  N1: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function LessonsPage() {
  const { data: lessons, isLoading } = useQuery({
    queryKey: ['lessons'],
    queryFn: () => lessonsApi.getAll().then((res) => res.data),
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div
            className="w-16 h-16 border-4 border-sakura-500/30 border-t-sakura-500 
                        rounded-full animate-spin mx-auto mb-4"
          />
          <p className="text-ink-400">Loading lessons...</p>
        </div>
      </div>
    );
  }

  // Group lessons by category
  const groupedLessons = lessons?.reduce((acc: any, lesson: any) => {
    const category = lesson.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(lesson);
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 rounded-xl bg-sakura-500/10">
            <BookOpen className="w-8 h-8 text-sakura-400" />
          </div>
          <div>
            <h1 className="text-4xl font-display font-bold text-ink-100">Lessons</h1>
            <p className="text-ink-400">Structured learning paths for every level</p>
          </div>
        </div>
      </motion.div>

      {/* JLPT Level Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-2 mb-8"
      >
        <span className="text-ink-400 py-2">Filter by JLPT:</span>
        {['N5', 'N4', 'N3', 'N2', 'N1'].map((level) => (
          <button
            key={level}
            className={`px-4 py-2 rounded-lg border text-sm font-medium 
                      transition-colors ${jlptColors[level]}`}
          >
            {level}
          </button>
        ))}
      </motion.div>

      {/* Lessons Grid */}
      {groupedLessons &&
        Object.entries(groupedLessons).map(
          ([category, categoryLessons]: [string, any], categoryIndex) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + categoryIndex * 0.1 }}
              className="mb-12"
            >
              <h2 className="text-xl font-semibold text-ink-100 mb-4 flex items-center gap-2">
                <span className="text-2xl">{categoryIcons[category] || '📝'}</span>
                {category.charAt(0) + category.slice(1).toLowerCase()}
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryLessons.map((lesson: any) => (
                  <Link key={lesson.id} to={`/lessons/${lesson.id}`} className="card-hover group">
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${jlptColors[lesson.jlptLevel]}`}
                      >
                        {lesson.jlptLevel}
                      </div>
                      {lesson.userProgress?.status === 'COMPLETED' && (
                        <CheckCircle2 className="w-5 h-5 text-matcha-400" />
                      )}
                    </div>

                    <h3 className="text-lg font-semibold text-ink-100 mb-2 group-hover:text-sakura-400 transition-colors">
                      {lesson.title}
                    </h3>
                    <p className="text-ink-400 text-sm mb-4 line-clamp-2">{lesson.description}</p>

                    <div className="flex items-center justify-between text-sm text-ink-500">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{lesson.duration} min</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <GraduationCap className="w-4 h-4" />
                          <span>{lesson.vocabularyCount || 0} words</span>
                        </span>
                      </div>
                      <ChevronRight
                        className="w-5 h-5 text-ink-600 group-hover:text-sakura-400 
                                         group-hover:translate-x-1 transition-all"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </motion.div>
          )
        )}

      {/* Empty State */}
      {(!lessons || lessons.length === 0) && (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 text-ink-600 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-ink-300 mb-2">No lessons available yet</h2>
          <p className="text-ink-500">Check back soon for new content!</p>
        </div>
      )}
    </div>
  );
}
