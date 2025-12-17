import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';

interface StrokeOrderAnimationProps {
  strokeOrder: any; // Array of SVG path strings
  character?: string;
  size?: number; // Canvas size in pixels
  strokeColor?: string;
  completedStrokeColor?: string;
  strokeWidth?: number;
  strokeDelay?: number; // Delay between strokes in ms
  autoPlay?: boolean; // Auto-play on mount
  onAnimationComplete?: () => void; // Callback when animation completes
  showControls?: boolean; // Show play/pause/replay controls (default: true)
}

export default function StrokeOrderAnimation({
  strokeOrder,
  character: _character,
  size = 280,
  strokeColor = '#f07d91', // sakura-500
  completedStrokeColor = '#55965b', // matcha-500
  strokeWidth = 3,
  strokeDelay = 600,
  autoPlay = false,
  onAnimationComplete,
  showControls = true,
}: StrokeOrderAnimationProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentStroke, setCurrentStroke] = useState(0);
  const [completedStrokes, setCompletedStrokes] = useState<Set<number>>(new Set());
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentStrokeRef = useRef(0);

  // Parse stroke order - expect array of SVG path strings
  const strokes: string[] = Array.isArray(strokeOrder)
    ? strokeOrder.filter((s) => s && typeof s === 'string' && s.trim().length > 0)
    : [];

  // Sync ref with state
  useEffect(() => {
    currentStrokeRef.current = currentStroke;
  }, [currentStroke]);

  // Reset animation
  const reset = () => {
    currentStrokeRef.current = 0;
    setCurrentStroke(0);
    setCompletedStrokes(new Set());
    setIsPlaying(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  // Play animation - similar to kanji-companion.com
  useEffect(() => {
    if (!isPlaying || strokes.length === 0) {
      return;
    }

    const animateStroke = () => {
      const strokeIndex = currentStrokeRef.current;

      if (strokeIndex >= strokes.length) {
        setIsPlaying(false);
        // Mark the last stroke as completed
        setCompletedStrokes((prev) => {
          const newSet = new Set(prev);
          newSet.add(strokeIndex - 1);
          return newSet;
        });
        // Call completion callback
        if (onAnimationComplete) {
          onAnimationComplete();
        }
        return;
      }

      setCurrentStroke(strokeIndex);

      // Mark previous stroke as completed
      if (strokeIndex > 0) {
        setCompletedStrokes((prev) => {
          const newSet = new Set(prev);
          newSet.add(strokeIndex - 1);
          return newSet;
        });
      }

      // Move to next stroke after delay
      currentStrokeRef.current++;
      timeoutRef.current = setTimeout(() => {
        animateStroke();
      }, strokeDelay);
    };

    animateStroke();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [isPlaying, strokeDelay, strokes.length, onAnimationComplete]);

  const handlePlay = () => {
    if (currentStrokeRef.current >= strokes.length) {
      reset();
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleReplay = () => {
    reset();
    setTimeout(() => setIsPlaying(true), 100);
  };

  if (strokes.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-ink-400 text-sm">Stroke order data not available for this kanji</p>
        <p className="text-ink-500 text-xs mt-2">
          The stroke order visualization requires stroke path data in the database.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* SVG Canvas - similar to kanji-companion.com */}
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 109 109"
          width={size}
          height={size}
          className="border border-ink-700/50 rounded-xl bg-ink-900/50"
          style={{ maxWidth: '100%', height: 'auto' }}
        >
          {/* Render strokes - show completed strokes and current stroke */}
          {strokes.map((path, index) => {
            const isCompleted = completedStrokes.has(index);
            const isCurrent = index === currentStroke && isPlaying;
            const shouldShow = isCompleted || isCurrent || index < currentStroke;

            if (!shouldShow) return null;

            const color = isCompleted ? completedStrokeColor : strokeColor;

            return (
              <motion.path
                key={index}
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={isCurrent ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 1 }}
                animate={
                  isCurrent
                    ? {
                        pathLength: 1,
                        opacity: 1,
                      }
                    : {
                        pathLength: 1,
                        opacity: 1,
                      }
                }
                transition={
                  isCurrent
                    ? {
                        pathLength: {
                          duration: strokeDelay / 1000,
                          ease: 'easeInOut',
                        },
                        opacity: { duration: 0.1 },
                      }
                    : { duration: 0 }
                }
              />
            );
          })}
        </svg>
      </div>

      {/* Controls */}
      {showControls && (
        <>
          <div className="flex items-center gap-3">
            <button
              onClick={isPlaying ? handlePause : handlePlay}
              className="flex items-center gap-2 px-4 py-2 bg-ink-700/50 hover:bg-ink-700 border border-ink-600/50 rounded-lg transition-colors"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 text-ink-200" />
                  <span className="text-sm text-ink-200">Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-ink-200" />
                  <span className="text-sm text-ink-200">Play</span>
                </>
              )}
            </button>

            <button
              onClick={handleReplay}
              className="flex items-center gap-2 px-4 py-2 bg-ink-700/50 hover:bg-ink-700 border border-ink-600/50 rounded-lg transition-colors"
              aria-label="Replay"
            >
              <RotateCcw className="w-4 h-4 text-ink-200" />
              <span className="text-sm text-ink-200">Replay</span>
            </button>
          </div>

          {/* Progress indicator */}
          <div className="w-full max-w-xs">
            <div className="flex justify-between text-xs text-ink-400 mb-1">
              <span>
                Stroke {Math.min(currentStroke + 1, strokes.length)} of {strokes.length}
              </span>
              <span>
                {Math.round((Math.min(currentStroke + 1, strokes.length) / strokes.length) * 100)}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-ink-700/50 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-sakura-500 to-matcha-500"
                initial={{ width: 0 }}
                animate={{
                  width: `${(Math.min(currentStroke + 1, strokes.length) / strokes.length) * 100}%`,
                }}
                transition={{ duration: strokeDelay / 1000 }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
