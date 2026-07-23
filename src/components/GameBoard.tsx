'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGame, GameMode, Difficulty } from '@/context/GameContext';
import { playSound } from '@/utils/audio';
import { Heart, Timer, Zap, Volume2, VolumeX, ArrowLeft, RotateCcw, Home, Save, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GameBoardProps {
  mode: GameMode;
  difficulty: Difficulty;
  onExit: () => void;
}

// Helper functions for difficulty settings
const getStartingLives = (mode: GameMode, difficulty: Difficulty): number => {
  if (mode === 'zen') return 1;
  switch (difficulty) {
    case 'easy': return 5;
    case 'medium': return 4;
    case 'hard': return 3;
    case 'insane': return 1;
  }
};

const getMaxTime = (mode: GameMode, difficulty: Difficulty): number => {
  if (mode === 'zen') return 45;
  if (mode === 'survival') {
    switch (difficulty) {
      case 'easy': return 45;
      case 'medium': return 30;
      case 'hard': return 20;
      case 'insane': return 10;
    }
  } else { // classic
    switch (difficulty) {
      case 'easy': return 60;
      case 'medium': return 45;
      case 'hard': return 30;
      case 'insane': return 15;
    }
  }
};

export default function GameBoard({ mode, difficulty, onExit }: GameBoardProps) {
  const { soundEnabled, toggleSound, saveScore, updateStats } = useGame();
  
  // Game states
  const [imageUrl, setImageUrl] = useState<string>('');
  const [correctSolution, setCorrectSolution] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  
  const [score, setScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(getStartingLives(mode, difficulty));
  const [timeLeft, setTimeLeft] = useState<number>(getMaxTime(mode, difficulty));
  const [streak, setStreak] = useState<number>(0);
  const [userAnswer, setUserAnswer] = useState<string>('');
  
  const [gameState, setGameState] = useState<'playing' | 'gameover'>('playing');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | 'shake' | 'timeup' | null>(null);
  
  // Statistics tracking
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [timeSpent, setTimeSpent] = useState<number>(0);
  const [hasSaved, setHasSaved] = useState<boolean>(false);

  // References
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const totalTimeRef = useRef<NodeJS.Timeout | null>(null);
  const maxTime = getMaxTime(mode, difficulty);

  // Track cumulative time spent
  useEffect(() => {
    totalTimeRef.current = setInterval(() => {
      if (gameState === 'playing') {
        setTimeSpent((prev) => prev + 1);
      }
    }, 1000);

    return () => {
      if (totalTimeRef.current) clearInterval(totalTimeRef.current);
    };
  }, [gameState]);

  // Load first question
  useEffect(() => {
    fetchQuestion();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Timer loop for classic/survival
  useEffect(() => {
    if (mode === 'zen' || gameState !== 'playing' || loading) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time's Up!
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }

        // Warning tick on low time
        if (prev <= 6) {
          playSound.tick(soundEnabled, true);
        } else if (prev <= 11) {
          playSound.tick(soundEnabled, false);
        }

        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [mode, gameState, loading, imageUrl]);

  // Fetch question from CORS proxy API
  const fetchQuestion = async () => {
    setLoading(true);
    setError('');
    setUserAnswer('');
    setFeedback(null);

    try {
      const res = await fetch('/api/quiz');
      if (!res.ok) {
        throw new Error('Could not fetch quiz question');
      }
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setImageUrl(data.imageUrl);
      setCorrectSolution(data.solution);
      
      // Reset timer for Classic
      if (mode === 'classic') {
        setTimeLeft(maxTime);
      }
      
      setLoading(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error fetching question');
      // Retry in 3 seconds
      setTimeout(fetchQuestion, 3000);
    }
  };

  const handleTimeOut = () => {
    playSound.error(soundEnabled);
    setFeedback('timeup');
    setStreak(0);
    
    if (mode === 'classic') {
      setLives((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          triggerGameOver();
        } else {
          setTimeout(fetchQuestion, 1500);
        }
        return next;
      });
    } else if (mode === 'survival') {
      setLives((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          triggerGameOver();
        } else {
          setTimeout(fetchQuestion, 1500);
        }
        return next;
      });
    }
  };

  const checkAnswer = () => {
    if (userAnswer.trim() === '' || loading || gameState !== 'playing') return;

    const parsedAnswer = parseInt(userAnswer, 10);
    const isCorrect = parsedAnswer === correctSolution;

    if (isCorrect) {
      // Confetti celebration
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 }
      });

      // Stats tracking
      setCorrectAnswersCount((prev) => prev + 1);

      // Score logic based on mode, difficulty, response time
      let pointsGained = 20;

      // Speed bonus
      const timeTaken = maxTime - timeLeft;
      let speedMultiplier = 1;
      if (timeTaken <= 5) {
        speedMultiplier = 3;
      } else if (timeTaken <= 15) {
        speedMultiplier = 2;
      }

      // Combo/Streak multiplier
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const streakMultiplier = Math.min(1 + Math.floor(nextStreak / 3) * 0.5, 3); // Max 3x

      // Difficulty bonus
      let diffMultiplier = 1;
      if (difficulty === 'medium') diffMultiplier = 1.5;
      if (difficulty === 'hard') diffMultiplier = 2;
      if (difficulty === 'insane') diffMultiplier = 3;

      pointsGained = Math.round(pointsGained * speedMultiplier * streakMultiplier * diffMultiplier);
      setScore((prev) => prev + pointsGained);

      // Audio feedback
      if (nextStreak > 0 && nextStreak % 3 === 0) {
        playSound.combo(soundEnabled, Math.floor(nextStreak / 3));
      } else {
        playSound.success(soundEnabled);
      }

      // In Survival mode, correct answers add time based on difficulty
      if (mode === 'survival') {
        let timeAdded = 5;
        if (difficulty === 'easy') timeAdded = 8;
        else if (difficulty === 'hard') timeAdded = 3;
        else if (difficulty === 'insane') timeAdded = 2;
        setTimeLeft((prev) => Math.min(prev + timeAdded, maxTime));
      }

      setFeedback('correct');
      setTimeout(fetchQuestion, 1200);

    } else {
      // Wrong answer
      playSound.error(soundEnabled);
      setFeedback('shake');
      setStreak(0);

      // In Survival mode, incorrect answers deduct time based on difficulty
      if (mode === 'survival') {
        let timeDeducted = 8;
        if (difficulty === 'easy') timeDeducted = 5;
        else if (difficulty === 'hard') timeDeducted = 10;
        else if (difficulty === 'insane') timeDeducted = 15;
        setTimeLeft((prev) => Math.max(prev - timeDeducted, 0));
      }

      // Zen mode has infinite lives
      if (mode !== 'zen') {
        setLives((prev) => {
          const next = prev - 1;
          if (next <= 0) {
            triggerGameOver();
          } else {
            // Keep going but clear answer
            setTimeout(() => {
              setFeedback(null);
              setUserAnswer('');
            }, 600);
          }
          return next;
        });
      } else {
        // Zen mode continues
        setTimeout(() => {
          setFeedback(null);
          setUserAnswer('');
        }, 600);
      }
    }
  };

  const triggerGameOver = () => {
    playSound.gameOver(soundEnabled);
    setGameState('gameover');
    if (timerRef.current) clearInterval(timerRef.current);
    if (totalTimeRef.current) clearInterval(totalTimeRef.current);
    
    // Save to statistics dashboard automatically
    updateStats(score, correctAnswersCount, timeSpent, streak);
  };

  const handleSaveScore = () => {
    if (hasSaved) return;
    saveScore(score, mode, difficulty);
    setHasSaved(true);
  };

  const handleRestart = () => {
    setScore(0);
    setLives(getStartingLives(mode, difficulty));
    setTimeLeft(maxTime);
    setStreak(0);
    setCorrectAnswersCount(0);
    setTimeSpent(0);
    setHasSaved(false);
    setGameState('playing');
    fetchQuestion();
  };

  // Keyboard navigation/keypad click handler
  const handleKeypadPress = (val: string) => {
    if (gameState !== 'playing' || loading) return;
    
    if (val === 'back') {
      setUserAnswer((prev) => prev.slice(0, -1));
    } else if (val === 'clear') {
      setUserAnswer('');
    } else {
      // Banana api outputs answers between 0 and 9 inclusive
      setUserAnswer(val);
    }
  };

  // Listen to physical keyboard key presses
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing' || loading) return;

      if (e.key >= '0' && e.key <= '9') {
        setUserAnswer(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        setUserAnswer('');
      } else if (e.key === 'Enter') {
        checkAnswer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [userAnswer, loading, gameState, correctSolution]);

  // Auto-submit when user type single digit (since solutions are single digit 0-9)
  useEffect(() => {
    if (userAnswer.length === 1) {
      checkAnswer();
    }
  }, [userAnswer]);

  // Timer color mapping
  const getTimerColor = () => {
    const percentage = (timeLeft / maxTime) * 100;
    if (percentage > 50) return 'bg-emerald-500';
    if (percentage > 20) return 'bg-amber-500';
    return 'bg-rose-500 animate-pulse';
  };

  if (gameState === 'gameover') {
    return (
      <div className="max-w-md w-full mx-auto bg-card/40 backdrop-blur-md rounded-3xl border border-white/10 p-8 shadow-2xl text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center border border-rose-500/20 mb-6 text-rose-500 animate-bounce">
          <Heart className="w-10 h-10 fill-current" />
        </div>
        
        <h2 className="text-4xl font-extrabold mb-2 tracking-tight text-white">Game Over</h2>
        <p className="text-muted-foreground text-sm mb-6">Excellent effort! You solved the math puzzles.</p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 w-full mb-8 grid grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-muted-foreground block font-bold mb-1 uppercase tracking-wider">Final Score</span>
            <span className="text-3xl font-extrabold text-primary">{score}</span>
          </div>
          <div>
            <span className="text-xs text-muted-foreground block font-bold mb-1 uppercase tracking-wider">Solved</span>
            <span className="text-3xl font-extrabold text-white">{correctAnswersCount}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          {score > 0 && (
            <button
              onClick={handleSaveScore}
              disabled={hasSaved}
              className={`w-full py-3.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                hasSaved
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-black border-transparent shadow-lg shadow-emerald-500/25 active:scale-[0.98]'
              }`}
            >
              <Save size={18} />
              {hasSaved ? 'Score Saved to Leaderboard!' : 'Save Score'}
            </button>
          )}

          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              onClick={handleRestart}
              className="py-3.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <RotateCcw size={16} />
              Play Again
            </button>

            <button
              onClick={onExit}
              className="py-3.5 px-4 bg-primary text-black rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98]"
            >
              <Home size={16} />
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl w-full mx-auto bg-card/30 backdrop-blur-md rounded-3xl border border-white/5 p-6 md:p-8 shadow-2xl flex flex-col gap-6">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <button
          onClick={onExit}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors"
        >
          <ArrowLeft size={16} /> Exit
        </button>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider">
            <Zap size={14} className="fill-current" />
            Streak: {streak}
          </div>

          <button
            onClick={toggleSound}
            className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all"
            aria-label="Toggle Sound"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </div>

      {/* Game metrics banner */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4">
          <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground block mb-0.5">Score</span>
          <span className="text-2xl font-extrabold text-primary">{score}</span>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground block mb-0.5">Lives</span>
          {mode === 'zen' ? (
            <span className="text-lg font-bold text-emerald-400">🧘 Infinite</span>
          ) : (
            <div className="flex gap-1 mt-1">
              {[...Array(getStartingLives(mode, difficulty))].map((_, i) => (
                <Heart
                  key={i}
                  size={16}
                  className={`transition-all duration-300 ${
                    i < lives
                      ? 'fill-rose-500 text-rose-500 scale-100'
                      : 'text-white/20 fill-transparent scale-90'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4">
          <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground block mb-0.5">Time Limit</span>
          {mode === 'zen' ? (
            <span className="text-lg font-bold text-emerald-400">∞</span>
          ) : (
            <span className={`text-2xl font-extrabold tracking-tight flex items-center justify-center gap-1 ${timeLeft <= 10 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
              <Timer size={18} /> {timeLeft}s
            </span>
          )}
        </div>
      </div>

      {/* Game Mode Timer Line */}
      {mode !== 'zen' && (
        <div className="w-full bg-white/5 border border-white/10 h-2.5 rounded-full p-0.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${getTimerColor()}`}
            style={{ width: `${(timeLeft / maxTime) * 100}%` }}
          ></div>
        </div>
      )}

      {/* Main math puzzle image viewport */}
      <div className={`relative aspect-video w-full rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center bg-black/40 min-h-[220px] md:min-h-[280px] shadow-inner transition-all duration-300 ${
        feedback === 'correct' ? 'border-emerald-500 shadow-emerald-500/10 scale-[1.01]' :
        feedback === 'shake' ? 'border-rose-500 animate-shake shadow-rose-500/10' :
        feedback === 'timeup' ? 'border-rose-500 brightness-50' :
        'hover:border-white/20'
      }`}>
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground font-semibold">Generating random equation...</p>
          </div>
        ) : error ? (
          <div className="text-center p-4">
            <p className="text-rose-400 text-sm font-semibold mb-2">{error}</p>
            <p className="text-xs text-muted-foreground">Retrying automatically...</p>
          </div>
        ) : (
          <>
            <img
              src={imageUrl}
              alt="Fruit math puzzle"
              className="w-full h-full object-contain p-2 max-h-[300px]"
            />
            {/* Answer banner overlays */}
            {feedback === 'correct' && (
              <div className="absolute inset-0 bg-emerald-500/20 backdrop-blur-sm flex items-center justify-center animate-fade-in">
                <span className="text-5xl font-extrabold text-emerald-400 drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">CORRECT! 🎉</span>
              </div>
            )}
            {feedback === 'shake' && (
              <div className="absolute inset-0 bg-rose-500/15 backdrop-blur-[2px] flex items-center justify-center">
                <span className="text-5xl font-extrabold text-rose-400 drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">WRONG ❌</span>
              </div>
            )}
            {feedback === 'timeup' && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="text-5xl font-extrabold text-rose-500 animate-pulse">TIME'S UP! ⏰</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Answer typing and numerical keyboard controls */}
      <div className="flex flex-col gap-4">
        {/* On-screen input view */}
        <div className="flex justify-center items-center">
          <div className="w-24 h-16 rounded-2xl bg-white/5 border-2 border-white/10 flex items-center justify-center text-4xl font-extrabold shadow-inner text-primary">
            {userAnswer || <span className="text-white/20 text-2xl font-normal">?</span>}
          </div>
        </div>

        {/* Numpad input grid */}
        <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto w-full">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              onClick={() => handleKeypadPress(String(num))}
              className="h-12 bg-white/5 hover:bg-white/10 border border-white/10 active:scale-95 text-xl font-bold rounded-xl transition-all text-white hover:border-primary/30"
            >
              {num}
            </button>
          ))}
          {[6, 7, 8, 9, 0].map((num) => (
            <button
              key={num}
              onClick={() => handleKeypadPress(String(num))}
              className="h-12 bg-white/5 hover:bg-white/10 border border-white/10 active:scale-95 text-xl font-bold rounded-xl transition-all text-white hover:border-primary/30"
            >
              {num}
            </button>
          ))}
        </div>
        
        <div className="flex justify-center gap-2 max-w-xs mx-auto w-full">
          <button
            onClick={() => handleKeypadPress('clear')}
            className="flex-1 h-10 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 font-bold rounded-xl text-xs uppercase tracking-wider transition-all"
          >
            Clear
          </button>
          <button
            onClick={() => handleKeypadPress('back')}
            className="flex-1 h-10 bg-white/5 hover:bg-white/10 border border-white/10 text-muted-foreground hover:text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-all"
          >
            Backspace
          </button>
        </div>

        <p className="text-center text-[10px] text-muted-foreground font-semibold">
          💡 Pro-tip: Press number keys [0-9] on your keyboard. Single digits auto-submit!
        </p>
      </div>
    </div>
  );
}
