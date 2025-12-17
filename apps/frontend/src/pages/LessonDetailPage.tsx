import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, GraduationCap, Play, CheckCircle2, BookOpen } from 'lucide-react';
import { lessonsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import LessonPracticeTasks from '@/components/LessonPracticeTasks';

export default function LessonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', id],
    queryFn: () => lessonsApi.getById(id!).then((res) => res.data),
    enabled: !!id,
  });

  const startMutation = useMutation({
    mutationFn: () => lessonsApi.start(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lesson', id] });
    },
  });

  const completeMutation = useMutation({
    mutationFn: () => lessonsApi.complete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lesson', id] });
      queryClient.invalidateQueries({ queryKey: ['lesson-tasks', id] });
      queryClient.invalidateQueries({ queryKey: ['user-stats'] });
    },
  });

  const handlePracticeComplete = () => {
    // Auto-complete lesson when all practice tasks are done
    if (isAuthenticated && isInProgress) {
      completeMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div
            className="w-16 h-16 border-4 border-sakura-500/30 border-t-sakura-500 
                        rounded-full animate-spin mx-auto mb-4"
          />
          <p className="text-ink-400">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-semibold text-ink-300">Lesson not found</h1>
        <Link to="/lessons" className="btn-secondary mt-4 inline-block">
          Back to Lessons
        </Link>
      </div>
    );
  }

  const isCompleted = lesson.userProgress?.status === 'COMPLETED';
  const isInProgress = lesson.userProgress?.status === 'IN_PROGRESS';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Back Button */}
      <Link
        to="/lessons"
        className="inline-flex items-center space-x-2 text-ink-400 hover:text-ink-200 
                 transition-colors mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Lessons</span>
      </Link>

      {/* Lesson Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium 
                          bg-matcha-500/20 text-matcha-400 border border-matcha-500/30`}
            >
              {lesson.jlptLevel}
            </span>
            <span
              className="px-3 py-1 rounded-full text-sm font-medium 
                          bg-ink-700/50 text-ink-300 border border-ink-600/50"
            >
              {lesson.category}
            </span>
          </div>
          {isCompleted && (
            <div className="flex items-center space-x-2 text-matcha-400">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm font-medium">Completed</span>
            </div>
          )}
        </div>

        <h1 className="text-4xl font-display font-bold text-ink-100 mb-4">{lesson.title}</h1>
        <p className="text-xl text-ink-400 mb-6">{lesson.description}</p>

        <div className="flex flex-wrap gap-4 text-ink-400">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>{lesson.duration} minutes</span>
          </div>
          <div className="flex items-center space-x-2">
            <GraduationCap className="w-5 h-5" />
            <span>{lesson.vocabulary?.length || 0} vocabulary words</span>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      {isAuthenticated && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex gap-4 mb-12"
        >
          {!isCompleted && !isInProgress && (
            <button
              onClick={() => startMutation.mutate()}
              disabled={startMutation.isPending}
              className="btn-primary flex items-center space-x-2"
            >
              <Play className="w-5 h-5" />
              <span>Start Lesson</span>
            </button>
          )}
          {isInProgress && lesson.tasks && lesson.tasks.length > 0 && (
            <div className="text-sm text-ink-400">
              Complete the practice tasks below to finish this lesson
            </div>
          )}
          {isInProgress && (!lesson.tasks || lesson.tasks.length === 0) && (
            <button
              onClick={() => completeMutation.mutate()}
              disabled={completeMutation.isPending}
              className="btn-matcha flex items-center space-x-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Mark as Complete</span>
            </button>
          )}
          {isCompleted && (
            <button
              onClick={() => startMutation.mutate()}
              className="btn-secondary flex items-center space-x-2"
            >
              <Play className="w-5 h-5" />
              <span>Review Again</span>
            </button>
          )}
        </motion.div>
      )}

      {/* Lesson Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <div className="prose prose-invert max-w-none">
          <div
            className="text-ink-200 leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: lesson.content
                .replace(
                  /^# (.*$)/gim,
                  '<h1 class="text-3xl font-display font-bold text-ink-100 mb-4 mt-8 first:mt-0">$1</h1>'
                )
                .replace(
                  /^## (.*$)/gim,
                  '<h2 class="text-2xl font-semibold text-ink-100 mb-3 mt-6">$1</h2>'
                )
                .replace(
                  /^### (.*$)/gim,
                  '<h3 class="text-xl font-semibold text-ink-200 mb-2 mt-4">$1</h3>'
                )
                .replace(/\n\n/g, '</p><p class="mb-4">')
                .replace(/\*\*(.*?)\*\*/g, '<strong class="text-ink-100">$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/^- (.*$)/gim, '<li class="ml-4 mb-1">$1</li>')
                .replace(/^\d+\. (.*$)/gim, '<li class="ml-4 mb-1 list-decimal">$1</li>')
                .replace(/\|(.+)\|/g, (match: string) => {
                  return `<div class="overflow-x-auto my-4"><table class="w-full border-collapse">${match}</table></div>`;
                }),
            }}
          />
        </div>
      </motion.div>

      {/* Vocabulary Section */}
      {lesson.vocabulary && lesson.vocabulary.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <h2 className="text-2xl font-semibold text-ink-100 mb-4 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-sakura-400" />
            Vocabulary in This Lesson
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lesson.vocabulary.map((item: any) => (
              <div key={item.id} className="card p-4">
                <div className="text-center">
                  <span className="text-3xl font-japanese">{item.vocabulary.japanese}</span>
                  <p className="text-matcha-400 mt-1">{item.vocabulary.hiragana}</p>
                  <p className="text-ink-400 text-sm">{item.vocabulary.romaji}</p>
                  <p className="text-ink-200 mt-2 font-medium">{item.vocabulary.english}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Practice Tasks Section */}
      {isInProgress && lesson.tasks && lesson.tasks.length > 0 && (
        <LessonPracticeTasks lessonId={id!} onComplete={handlePracticeComplete} />
      )}

      {/* Show practice score if completed */}
      {isCompleted &&
        lesson.userProgress?.practiceScore !== null &&
        lesson.userProgress?.practiceScore !== undefined && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8"
          >
            <div className="card p-6 bg-matcha-500/10 border border-matcha-500/30">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-matcha-400" />
                <div>
                  <h3 className="text-lg font-semibold text-ink-100">Practice Score</h3>
                  <p className="text-ink-400 text-sm">
                    You scored {lesson.userProgress.practiceScore}% on the practice tasks
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
    </div>
  );
}
