import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Clock, Check, X, ArrowRight, Trophy, ArrowLeft } from 'lucide-react';
import { quizApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [startTime] = useState(Date.now());
  const [results, setResults] = useState<any>(null);

  const { data: quiz, isLoading } = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => quizApi.getById(id!).then((res) => res.data),
    enabled: !!id,
  });

  const submitMutation = useMutation({
    mutationFn: (data: { answers: Record<string, string>; timeTaken: number }) =>
      quizApi.submit(id!, data),
    onSuccess: (response) => {
      setResults(response.data);
      setShowResult(true);
    },
  });

  const currentQuestion = quiz?.questions?.[currentIndex];

  const handleAnswer = (answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answer,
    }));
  };

  const handleNext = () => {
    if (currentIndex < (quiz?.questions?.length || 0) - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = () => {
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    submitMutation.mutate({ answers, timeTaken });
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div
            className="w-16 h-16 border-4 border-sakura-500/30 border-t-sakura-500 
                        rounded-full animate-spin mx-auto mb-4"
          />
          <p className="text-ink-400">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h1 className="text-2xl font-semibold text-ink-300">Quiz not found</h1>
        <button onClick={() => navigate(-1)} className="btn-secondary mt-4">
          Go Back
        </button>
      </div>
    );
  }

  // Results Screen
  if (showResult && results) {
    const percentage = results.percentage;
    const passed = percentage >= 70;

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card text-center p-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
            className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center
                     bg-gradient-to-br ${passed ? 'from-matcha-500 to-matcha-600' : 'from-orange-500 to-red-500'}`}
          >
            <Trophy className="w-12 h-12 text-white" />
          </motion.div>

          <h1 className="text-3xl font-display font-bold text-ink-100 mb-2">
            {passed ? 'Congratulations!' : 'Keep Practicing!'}
          </h1>
          <p className="text-ink-400 mb-8">
            {passed ? 'You passed the quiz!' : 'Review the material and try again.'}
          </p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-xl bg-ink-700/30">
              <p className="text-3xl font-bold text-matcha-400">{results.score}</p>
              <p className="text-ink-500 text-sm">Correct</p>
            </div>
            <div className="p-4 rounded-xl bg-ink-700/30">
              <p className="text-3xl font-bold text-ink-100">{results.totalQuestions}</p>
              <p className="text-ink-500 text-sm">Total</p>
            </div>
            <div className="p-4 rounded-xl bg-ink-700/30">
              <p className={`text-3xl font-bold ${passed ? 'text-matcha-400' : 'text-orange-400'}`}>
                {percentage}%
              </p>
              <p className="text-ink-500 text-sm">Score</p>
            </div>
          </div>

          {/* Answer Review */}
          <div className="text-left mb-8">
            <h2 className="text-lg font-semibold text-ink-200 mb-4">Answer Review</h2>
            <div className="space-y-3">
              {results.results.map((result: any, index: number) => (
                <div
                  key={result.questionId}
                  className={`p-4 rounded-xl ${
                    result.correct
                      ? 'bg-matcha-500/10 border border-matcha-500/30'
                      : 'bg-red-500/10 border border-red-500/30'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-ink-300 text-sm mb-1">Question {index + 1}</p>
                      <p className="text-ink-200">
                        Your answer:{' '}
                        <span className={result.correct ? 'text-matcha-400' : 'text-red-400'}>
                          {result.userAnswer || 'No answer'}
                        </span>
                      </p>
                      {!result.correct && (
                        <p className="text-ink-400 text-sm mt-1">
                          Correct: <span className="text-matcha-400">{result.correctAnswer}</span>
                        </p>
                      )}
                    </div>
                    {result.correct ? (
                      <Check className="w-5 h-5 text-matcha-400" />
                    ) : (
                      <X className="w-5 h-5 text-red-400" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={() => navigate('/lessons')} className="flex-1 btn-secondary">
              Back to Lessons
            </button>
            <button
              onClick={() => {
                setCurrentIndex(0);
                setAnswers({});
                setShowResult(false);
                setResults(null);
              }}
              className="flex-1 btn-primary"
            >
              Try Again
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const totalQuestions = quiz.questions?.length || 0;
  const selectedAnswer = answers[currentQuestion?.id];

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-ink-400 hover:text-ink-200 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Exit Quiz</span>
        </button>
        <div className="flex items-center space-x-2 text-ink-400">
          <Clock className="w-5 h-5" />
          <span>{quiz.title}</span>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-ink-400 mb-2">
          <span>
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          <span>{Object.keys(answers).length} answered</span>
        </div>
        <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
            className="h-full bg-gradient-to-r from-sakura-500 to-sakura-600 rounded-full"
          />
        </div>
      </div>

      {/* Question */}
      {currentQuestion && (
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="card p-8"
        >
          <p className="text-xl text-ink-100 text-center mb-8">{currentQuestion.question}</p>

          {/* Multiple Choice Options */}
          <div className="space-y-3">
            {currentQuestion.options?.map((option: string, index: number) => (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                className={`w-full p-4 rounded-xl text-left transition-all duration-200
                  ${
                    selectedAnswer === option
                      ? 'bg-sakura-500/20 border-2 border-sakura-500 text-sakura-400'
                      : 'bg-ink-700/30 border-2 border-ink-600/50 text-ink-200 hover:border-sakura-500/50'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {selectedAnswer === option && (
                    <div className="w-5 h-5 rounded-full bg-sakura-500 flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Explanation */}
          {currentQuestion.explanation && (
            <p className="text-sm text-ink-500 mt-6 p-4 bg-ink-700/30 rounded-xl">
              💡 {currentQuestion.explanation}
            </p>
          )}
        </motion.div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8">
        <button
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        {currentIndex < totalQuestions - 1 ? (
          <button onClick={handleNext} className="btn-primary flex items-center space-x-2">
            <span>Next</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={Object.keys(answers).length < totalQuestions || submitMutation.isPending}
            className="btn-matcha disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitMutation.isPending ? 'Submitting...' : 'Submit Quiz'}
          </button>
        )}
      </div>

      {/* Question Navigator */}
      <div className="flex flex-wrap justify-center gap-2 mt-8">
        {quiz.questions?.map((_: any, index: number) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors
              ${
                index === currentIndex
                  ? 'bg-sakura-500 text-white'
                  : answers[quiz.questions[index].id]
                    ? 'bg-matcha-500/20 text-matcha-400 border border-matcha-500/30'
                    : 'bg-ink-700/50 text-ink-400 hover:bg-ink-700'
              }`}
          >
            {index + 1}
          </button>
        ))}
      </div>

      {!isAuthenticated && (
        <p className="text-center text-ink-500 mt-8">
          Sign in to save your progress and track your scores!
        </p>
      )}
    </div>
  );
}
