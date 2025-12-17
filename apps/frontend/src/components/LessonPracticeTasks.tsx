import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ArrowRight, ArrowLeft, Loader2, Trophy } from 'lucide-react';
import { lessonsApi } from '@/lib/api';

interface LessonPracticeTasksProps {
  lessonId: string;
  onComplete?: () => void;
}

interface Task {
  id: string;
  question: string;
  questionType: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export default function LessonPracticeTasks({ lessonId, onComplete }: LessonPracticeTasksProps) {
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submittedTasks, setSubmittedTasks] = useState<Set<string>>(new Set());
  const [taskResults, setTaskResults] = useState<
    Record<string, { isCorrect: boolean; explanation?: string }>
  >({});

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ['lesson-tasks', lessonId],
    queryFn: () => lessonsApi.getTasks(lessonId).then((res) => res.data),
    enabled: !!lessonId,
  });

  const submitMutation = useMutation({
    mutationFn: ({ taskId, answer }: { taskId: string; answer: string }) =>
      lessonsApi.submitTask(lessonId, taskId, answer),
    onSuccess: (response, variables) => {
      const result = response.data;
      setTaskResults((prev) => ({
        ...prev,
        [variables.taskId]: {
          isCorrect: result.isCorrect,
          explanation: result.explanation,
        },
      }));
      setSubmittedTasks((prev) => new Set(prev).add(variables.taskId));
      queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-sakura-400 animate-spin" />
      </div>
    );
  }

  const tasks: Task[] = tasksData?.tasks || [];
  const currentTask = tasks[currentIndex];

  if (!tasks.length) {
    return null;
  }

  const handleAnswer = (answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentTask.id]: answer,
    }));
  };

  const handleSubmit = () => {
    const answer = answers[currentTask.id];
    if (answer) {
      submitMutation.mutate({ taskId: currentTask.id, answer });
    }
  };

  const handleNext = () => {
    if (currentIndex < tasks.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else if (onComplete && allTasksCompleted) {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const allTasksCompleted = tasks.every((task: Task) => submittedTasks.has(task.id));
  const correctCount = tasks.filter((task: Task) => taskResults[task.id]?.isCorrect).length;
  const score = tasks.length > 0 ? Math.round((correctCount / tasks.length) * 100) : 0;
  const hasAnswer = !!answers[currentTask.id];
  const isSubmitted = submittedTasks.has(currentTask.id);
  const currentResult = taskResults[currentTask.id];

  return (
    <div className="mt-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-ink-100 mb-2">Practice Tasks</h2>
            <p className="text-ink-400 text-sm">
              Complete these tasks to practice what you've learned
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-ink-400">
              Task {currentIndex + 1} of {tasks.length}
            </div>
            {allTasksCompleted && (
              <div className="flex items-center gap-2 mt-2 text-matcha-400">
                <Trophy className="w-5 h-5" />
                <span className="font-semibold">Score: {score}%</span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / tasks.length) * 100}%` }}
              className="h-full bg-sakura-500"
            />
          </div>
        </div>

        {/* Task Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTask?.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="mb-6"
          >
            {currentTask && (
              <div>
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-ink-100 mb-4">
                    {currentTask.question}
                  </h3>

                  {/* Multiple Choice */}
                  {currentTask.questionType === 'MULTIPLE_CHOICE' && (
                    <div className="space-y-3">
                      {currentTask.options.map((option: string, idx: number) => (
                        <button
                          key={idx}
                          onClick={() => !isSubmitted && handleAnswer(option)}
                          disabled={isSubmitted}
                          className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                            isSubmitted
                              ? option === currentTask.correctAnswer
                                ? 'border-matcha-500 bg-matcha-500/10'
                                : answers[currentTask.id] === option && !currentResult?.isCorrect
                                  ? 'border-red-500 bg-red-500/10'
                                  : 'border-ink-600 bg-ink-700/50'
                              : answers[currentTask.id] === option
                                ? 'border-sakura-500 bg-sakura-500/10'
                                : 'border-ink-600 bg-ink-700/50 hover:border-ink-500'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-ink-200">{option}</span>
                            {isSubmitted && option === currentTask.correctAnswer && (
                              <Check className="w-5 h-5 text-matcha-400" />
                            )}
                            {isSubmitted &&
                              answers[currentTask.id] === option &&
                              option !== currentTask.correctAnswer && (
                                <X className="w-5 h-5 text-red-400" />
                              )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Fill in the Blank / Typing */}
                  {(currentTask.questionType === 'FILL_BLANK' ||
                    currentTask.questionType === 'TYPING') && (
                    <div>
                      <input
                        type="text"
                        value={answers[currentTask.id] || ''}
                        onChange={(e) => !isSubmitted && handleAnswer(e.target.value)}
                        disabled={isSubmitted}
                        placeholder="Type your answer here..."
                        className="w-full px-4 py-3 bg-ink-700 border-2 border-ink-600 rounded-lg text-ink-100 placeholder-ink-500 focus:outline-none focus:border-sakura-500 disabled:opacity-50"
                      />
                      {isSubmitted && currentResult && (
                        <div
                          className={`mt-3 p-3 rounded-lg ${
                            currentResult.isCorrect
                              ? 'bg-matcha-500/10 border border-matcha-500/30'
                              : 'bg-red-500/10 border border-red-500/30'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            {currentResult.isCorrect ? (
                              <>
                                <Check className="w-5 h-5 text-matcha-400" />
                                <span className="text-matcha-400 font-medium">Correct!</span>
                              </>
                            ) : (
                              <>
                                <X className="w-5 h-5 text-red-400" />
                                <span className="text-red-400 font-medium">Incorrect</span>
                              </>
                            )}
                          </div>
                          <p className="text-ink-300 text-sm">
                            Correct answer:{' '}
                            <span className="font-semibold">{currentTask.correctAnswer}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* True/False */}
                  {currentTask.questionType === 'TRUE_FALSE' && (
                    <div className="grid grid-cols-2 gap-4">
                      {['True', 'False'].map((option) => (
                        <button
                          key={option}
                          onClick={() => !isSubmitted && handleAnswer(option)}
                          disabled={isSubmitted}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            isSubmitted
                              ? option === currentTask.correctAnswer
                                ? 'border-matcha-500 bg-matcha-500/10'
                                : answers[currentTask.id] === option && !currentResult?.isCorrect
                                  ? 'border-red-500 bg-red-500/10'
                                  : 'border-ink-600 bg-ink-700/50'
                              : answers[currentTask.id] === option
                                ? 'border-sakura-500 bg-sakura-500/10'
                                : 'border-ink-600 bg-ink-700/50 hover:border-ink-500'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-ink-200 font-medium">{option}</span>
                            {isSubmitted && option === currentTask.correctAnswer && (
                              <Check className="w-5 h-5 text-matcha-400" />
                            )}
                            {isSubmitted &&
                              answers[currentTask.id] === option &&
                              option !== currentTask.correctAnswer && (
                                <X className="w-5 h-5 text-red-400" />
                              )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Explanation */}
                  {isSubmitted && currentResult?.explanation && (
                    <div className="mt-4 p-4 bg-ink-700/50 rounded-lg border border-ink-600">
                      <p className="text-ink-300 text-sm">{currentResult.explanation}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-ink-700">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-3">
            {!isSubmitted ? (
              <button
                onClick={handleSubmit}
                disabled={!hasAnswer || submitMutation.isPending}
                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Answer
                    <Check className="w-4 h-4" />
                  </>
                )}
              </button>
            ) : (
              <button onClick={handleNext} className="btn-matcha flex items-center gap-2">
                {currentIndex < tasks.length - 1 ? (
                  <>
                    Next Task
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : allTasksCompleted ? (
                  <>
                    Complete Lesson
                    <Trophy className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Next Task
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
