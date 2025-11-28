import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Check, X, ArrowRight, RotateCcw, Trophy, Target } from 'lucide-react';
import { progressApi, quizApi } from '@/lib/api';
import { usePracticeStore } from '@/lib/store';

export default function PracticePage() {
  const [mode, setMode] = useState<'select' | 'practice' | 'results'>('select');
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const { currentIndex, score, setCurrentIndex, incrementScore, reset } = usePracticeStore();

  const { data: practiceData, refetch } = useQuery({
    queryKey: ['practice-quiz'],
    queryFn: () => quizApi.getPractice(10).then((res) => res.data),
    enabled: mode === 'practice',
  });

  const updateProgressMutation = useMutation({
    mutationFn: (data: { vocabularyId: string; isCorrect: boolean }) => progressApi.update(data),
  });

  useEffect(() => {
    if (practiceData?.questions && mode === 'practice') {
      setCurrentQuestion(practiceData.questions[currentIndex]);
    }
  }, [practiceData, currentIndex, mode]);

  const handleStartPractice = () => {
    reset();
    setMode('practice');
  };

  const handleAnswer = (answer: string) => {
    const correct = answer.toLowerCase() === currentQuestion.correctAnswer.toLowerCase();
    setIsCorrect(correct);
    setUserAnswer(answer);
    setShowResult(true);

    if (correct) {
      incrementScore();
    }

    // Update progress
    if (currentQuestion.vocabularyId) {
      updateProgressMutation.mutate({
        vocabularyId: currentQuestion.vocabularyId,
        isCorrect: correct,
      });
    }
  };

  const handleNext = () => {
    setShowResult(false);
    setUserAnswer('');

    if (currentIndex < (practiceData?.questions?.length || 0) - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setMode('results');
    }
  };

  // Mode Selection
  if (mode === 'select') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl 
                       bg-gradient-to-br from-matcha-500 to-matcha-600 mb-6"
          >
            <Brain className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-display font-bold text-ink-100 mb-4">Practice Mode</h1>
          <p className="text-xl text-ink-400 max-w-2xl mx-auto">
            Review vocabulary using spaced repetition. Our algorithm shows you words at optimal
            intervals for maximum retention.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid md:grid-cols-2 gap-6"
        >
          <div className="card-hover" onClick={handleStartPractice}>
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-xl bg-matcha-500/10">
                <Target className="w-8 h-8 text-matcha-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-ink-100 mb-2">Spaced Repetition</h2>
                <p className="text-ink-400">
                  Review words based on your learning progress. Focus on items you're still
                  mastering.
                </p>
              </div>
            </div>
          </div>

          <div className="card-hover opacity-50 cursor-not-allowed">
            <div className="flex items-start space-x-4">
              <div className="p-3 rounded-xl bg-sakura-500/10">
                <Trophy className="w-8 h-8 text-sakura-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-ink-100 mb-2">Timed Challenge</h2>
                <p className="text-ink-400">
                  Coming soon! Race against the clock to test your speed and accuracy.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Results
  if (mode === 'results') {
    const totalQuestions = practiceData?.questions?.length || 0;
    const percentage = Math.round((score / totalQuestions) * 100);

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
            className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center
                     bg-gradient-to-br from-matcha-500 to-matcha-600"
          >
            <Trophy className="w-12 h-12 text-white" />
          </motion.div>

          <h1 className="text-3xl font-display font-bold text-ink-100 mb-2">Practice Complete!</h1>
          <p className="text-ink-400 mb-8">Great job on your review session</p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-xl bg-ink-700/30">
              <p className="text-3xl font-bold text-matcha-400">{score}</p>
              <p className="text-ink-500 text-sm">Correct</p>
            </div>
            <div className="p-4 rounded-xl bg-ink-700/30">
              <p className="text-3xl font-bold text-ink-100">{totalQuestions}</p>
              <p className="text-ink-500 text-sm">Total</p>
            </div>
            <div className="p-4 rounded-xl bg-ink-700/30">
              <p className="text-3xl font-bold gradient-text">{percentage}%</p>
              <p className="text-ink-500 text-sm">Accuracy</p>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => {
                reset();
                refetch();
                setMode('practice');
              }}
              className="flex-1 btn-primary flex items-center justify-center space-x-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Practice Again</span>
            </button>
            <button onClick={() => setMode('select')} className="flex-1 btn-secondary">
              Back to Menu
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Practice Mode
  if (!currentQuestion) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div
            className="w-16 h-16 border-4 border-matcha-500/30 border-t-matcha-500 
                        rounded-full animate-spin mx-auto mb-4"
          />
          <p className="text-ink-400">Loading practice session...</p>
        </div>
      </div>
    );
  }

  const totalQuestions = practiceData?.questions?.length || 0;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-ink-400 mb-2">
          <span>
            Question {currentIndex + 1} of {totalQuestions}
          </span>
          <span>
            Score: {score}/{currentIndex + (showResult ? 1 : 0)}
          </span>
        </div>
        <div className="h-2 bg-ink-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${((currentIndex + (showResult ? 1 : 0)) / totalQuestions) * 100}%`,
            }}
            className="h-full bg-gradient-to-r from-matcha-500 to-matcha-600 rounded-full"
          />
        </div>
      </div>

      {/* Question Card */}
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        className="card p-8"
      >
        <p className="text-ink-400 text-center mb-6">{currentQuestion.question}</p>

        {/* Multiple Choice */}
        {currentQuestion.questionType === 'MULTIPLE_CHOICE' && (
          <div className="space-y-3">
            {currentQuestion.options.map((option: string, index: number) => {
              const isSelected = userAnswer === option;
              const isCorrectOption = option === currentQuestion.correctAnswer;

              let buttonClass = 'w-full p-4 rounded-xl text-left transition-all duration-200 ';

              if (showResult) {
                if (isCorrectOption) {
                  buttonClass += 'bg-matcha-500/20 border-2 border-matcha-500 text-matcha-400';
                } else if (isSelected && !isCorrect) {
                  buttonClass += 'bg-red-500/20 border-2 border-red-500 text-red-400 error-shake';
                } else {
                  buttonClass += 'bg-ink-700/30 border-2 border-ink-600/50 text-ink-400 opacity-50';
                }
              } else {
                buttonClass +=
                  'bg-ink-700/30 border-2 border-ink-600/50 text-ink-200 hover:border-sakura-500/50 hover:bg-ink-700/50';
              }

              return (
                <button
                  key={index}
                  onClick={() => !showResult && handleAnswer(option)}
                  disabled={showResult}
                  className={buttonClass}
                >
                  <div className="flex items-center justify-between">
                    <span>{option}</span>
                    {showResult && isCorrectOption && <Check className="w-5 h-5 text-matcha-400" />}
                    {showResult && isSelected && !isCorrect && (
                      <X className="w-5 h-5 text-red-400" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Typing */}
        {currentQuestion.questionType === 'TYPING' && (
          <div>
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              onKeyDown={(e) =>
                e.key === 'Enter' && !showResult && userAnswer && handleAnswer(userAnswer)
              }
              disabled={showResult}
              placeholder="Type your answer..."
              className={`input text-center text-xl ${
                showResult
                  ? isCorrect
                    ? 'border-matcha-500 bg-matcha-500/10'
                    : 'border-red-500 bg-red-500/10'
                  : ''
              }`}
              autoFocus
            />
            {showResult && !isCorrect && (
              <p className="text-center mt-4 text-ink-400">
                Correct answer:{' '}
                <span className="text-matcha-400 font-medium">{currentQuestion.correctAnswer}</span>
              </p>
            )}
            {!showResult && (
              <button
                onClick={() => handleAnswer(userAnswer)}
                disabled={!userAnswer}
                className="w-full btn-primary mt-4 disabled:opacity-50"
              >
                Submit
              </button>
            )}
          </div>
        )}

        {/* Result Feedback */}
        <AnimatePresence>
          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <div
                className={`p-4 rounded-xl text-center ${
                  isCorrect
                    ? 'bg-matcha-500/10 border border-matcha-500/30'
                    : 'bg-red-500/10 border border-red-500/30'
                }`}
              >
                <p className={`font-medium ${isCorrect ? 'text-matcha-400' : 'text-red-400'}`}>
                  {isCorrect ? '正解！ Correct!' : '残念... Incorrect'}
                </p>
              </div>

              <button
                onClick={handleNext}
                className="w-full btn-primary mt-4 flex items-center justify-center space-x-2"
              >
                <span>{currentIndex < totalQuestions - 1 ? 'Next Question' : 'See Results'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
