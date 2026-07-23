'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '@/context/GameContext';
import { playSound } from '@/utils/audio';
import { Heart, Timer, Zap, Volume2, VolumeX, ArrowLeft, RotateCcw, Home, Sparkles, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

interface MiniGameProps {
  onExit: () => void;
}

interface Puzzle {
  equations: string[];
  questionText: string;
  solution: number;
  values: { banana: number; apple: number; cherry: number };
}

const generatePuzzle = (): Puzzle => {
  while (true) {
    const banana = Math.floor(Math.random() * 9) + 2; // 2 to 10
    const apple = Math.floor(Math.random() * 9) + 2;  // 2 to 10
    const cherry = Math.floor(Math.random() * 9) + 2; // 2 to 10
    
    const format = Math.floor(Math.random() * 4);
    let equations: string[] = [];
    let questionText = '';
    let solution = 0;
    
    if (format === 0) {
      equations = [
        `🍌 + 🍌 = ${banana + banana}`,
        `🍌 + 🍎 = ${banana + apple}`,
        `🍎 + 🍒 = ${apple + cherry}`
      ];
      questionText = '🍌 + 🍎 + 🍒 = ?';
      solution = banana + apple + cherry;
    } else if (format === 1) {
      equations = [
        `🍎 + 🍎 = ${apple + apple}`,
        `🍎 + 🍌 = ${apple + banana}`,
        `🍌 - 🍒 = ${banana - cherry}`
      ];
      questionText = '🍎 + 🍌 - 🍒 = ?';
      solution = apple + banana - cherry;
    } else if (format === 2) {
      equations = [
        `🍒 + 🍒 = ${cherry + cherry}`,
        `🍒 * 🍎 = ${cherry * apple}`,
        `🍎 - 🍌 = ${apple - banana}`
      ];
      questionText = '🍒 + 🍎 * 🍌 = ?';
      solution = cherry + (apple * banana);
    } else {
      equations = [
        `🍌 + 🍌 = ${banana + banana}`,
        `🍌 * 🍒 = ${banana * cherry}`,
        `🍒 + 🍎 = ${cherry + apple}`
      ];
      questionText = '🍌 * 🍒 - 🍎 = ?';
      solution = (banana * cherry) - apple;
    }
    
    // Ensure positive solution to keep puzzle clean
    if (solution >= 0) {
      return {
        equations,
        questionText,
        solution,
        values: { banana, apple, cherry }
      };
    }
  }
};

export default function MiniGame({ onExit }: MiniGameProps) {
  const { soundEnabled, toggleSound } = useGame();
  
  // Game states
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [gameState, setGameState] = useState<'playing' | 'gameover'>('playing');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | 'shake' | 'timeup' | null>(null);
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  
  // Refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const maxTime = 30;

  // Load high score from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('banana_minigame_highscore');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
    // Generate first puzzle
    setPuzzle(generatePuzzle());
  }, []);

  // Timer loop
  useEffect(() => {
    if (gameState !== 'playing' || !puzzle) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }

        // Alarm ticks when time is low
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
  }, [gameState, puzzle, soundEnabled]);

  const handleTimeOut = () => {
    playSound.error(soundEnabled);
    setFeedback('timeup');
    
    setLives((prev) => {
      const next = prev - 1;
      if (next <= 0) {
        triggerGameOver();
      } else {
        setTimeout(nextPuzzle, 1500);
      }
      return next;
    });
  };

  const nextPuzzle = () => {
    setPuzzle(generatePuzzle());
    setUserAnswer('');
    setFeedback(null);
    setTimeLeft(30);
  };

  const checkAnswer = () => {
    if (userAnswer.trim() === '' || !puzzle || gameState !== 'playing') return;

    const parsedAnswer = parseInt(userAnswer, 10);
    const isCorrect = parsedAnswer === puzzle.solution;

    if (isCorrect) {
      confetti({
        particleCount: 60,
        spread: 50,
        origin: { y: 0.8 }
      });

      // Update statistics
      setCorrectAnswersCount((prev) => prev + 1);
      
      // Calculate score points (base 10 + speed bonus)
      const speedBonus = Math.max(0, Math.floor(timeLeft / 3));
      const points = 10 + speedBonus;
      const newScore = score + points;
      
      setScore(newScore);
      
      if (newScore > highScore) {
        setHighScore(newScore);
        localStorage.setItem('banana_minigame_highscore', String(newScore));
      }

      playSound.success(soundEnabled);
      
      // Correct answer adds time
      setTimeLeft((prev) => Math.min(prev + 3, maxTime));
      setFeedback('correct');
      setTimeout(nextPuzzle, 1200);

    } else {
      playSound.error(soundEnabled);
      setFeedback('shake');
      
      // Incorrect answer deducts time
      setTimeLeft((prev) => Math.max(prev - 5, 0));

      setLives((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          triggerGameOver();
        } else {
          setTimeout(() => {
            setFeedback(null);
            setUserAnswer('');
          }, 600);
        }
        return next;
      });
    }
  };

  const triggerGameOver = () => {
    playSound.gameOver(soundEnabled);
    setGameState('gameover');
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleRestart = () => {
    setScore(0);
    setLives(3);
    setTimeLeft(30);
    setUserAnswer('');
    setCorrectAnswersCount(0);
    setGameState('playing');
    setFeedback(null);
    setPuzzle(generatePuzzle());
  };

  const handleKeypadPress = (val: string) => {
    if (gameState !== 'playing' || !puzzle) return;
    
    if (val === 'back') {
      setUserAnswer((prev) => prev.slice(0, -1));
    } else if (val === 'clear') {
      setUserAnswer('');
    } else {
      // Prevent long inputs (cap at 4 digits)
      if (userAnswer.length < 4) {
        setUserAnswer((prev) => prev + val);
      }
    }
  };

  // Physical keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing' || !puzzle) return;

      if (e.key >= '0' && e.key <= '9') {
        if (userAnswer.length < 4) {
          setUserAnswer((prev) => prev + e.key);
        }
      } else if (e.key === 'Backspace') {
        setUserAnswer((prev) => prev.slice(0, -1));
      } else if (e.key === 'Escape') {
        setUserAnswer('');
      } else if (e.key === 'Enter') {
        checkAnswer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [userAnswer, gameState, puzzle]);

  // Color mapping for dynamic timer bar
  const getTimerColor = () => {
    const percentage = (timeLeft / maxTime) * 100;
    if (percentage > 50) return 'bg-emerald-500';
    if (percentage > 20) return 'bg-amber-500';
    return 'bg-rose-500 animate-pulse';
  };

  if (gameState === 'gameover') {
    return (
      <div className="max-w-md w-full mx-auto bg-card/40 backdrop-blur-md rounded-3xl border border-white/10 p-8 shadow-2xl text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-20 h-20 bg-purple-500/10 rounded-full flex items-center justify-center border border-purple-500/20 mb-6 text-purple-400 animate-bounce">
          <Sparkles className="w-10 h-10 fill-current" />
        </div>
        
        <h2 className="text-4xl font-extrabold mb-2 tracking-tight text-white">Mini Game Over</h2>
        <p className="text-muted-foreground text-sm mb-6">Great try! Offline fruit equations solved.</p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 w-full mb-8 grid grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-muted-foreground block font-bold mb-1 uppercase tracking-wider">Score</span>
            <span className="text-3xl font-extrabold text-purple-400">{score}</span>
          </div>
          <div>
            <span className="text-xs text-muted-foreground block font-bold mb-1 uppercase tracking-wider">High Score</span>
            <span className="text-3xl font-extrabold text-white">{highScore}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={handleRestart}
            className="py-3.5 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 active:scale-[0.98] shadow-lg shadow-purple-600/20"
          >
            <RotateCcw size={16} />
            Play Again
          </button>

          <button
            onClick={onExit}
            className="py-3.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Home size={16} />
            Main Menu
          </button>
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
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/20 px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider">
            ⚡ Offline Mini Game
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

      {/* Metrics Banner */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4">
          <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground block mb-0.5">Score</span>
          <span className="text-2xl font-extrabold text-purple-400">{score}</span>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground block mb-0.5">Lives</span>
          <div className="flex gap-1 mt-1">
            {[...Array(3)].map((_, i) => (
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
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl py-3 px-4">
          <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground block mb-0.5">Time</span>
          <span className={`text-2xl font-extrabold tracking-tight flex items-center justify-center gap-1 ${timeLeft <= 6 ? 'text-rose-500 animate-pulse' : 'text-white'}`}>
            <Timer size={18} /> {timeLeft}s
          </span>
        </div>
      </div>

      {/* Timer Line */}
      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 ${getTimerColor()}`}
          style={{ width: `${(timeLeft / maxTime) * 100}%` }}
        />
      </div>

      {/* Equations Workspace Card */}
      {puzzle && (
        <div className="flex flex-col gap-5 items-center">
          {/* Equation Sheets */}
          <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 flex flex-col gap-3 font-semibold text-lg text-indigo-100 shadow-inner">
            {puzzle.equations.map((eq, i) => (
              <div key={i} className="flex justify-center items-center gap-2 tracking-wide font-mono bg-white/5 py-2.5 rounded-xl">
                {eq}
              </div>
            ))}
          </div>

          {/* Prompt Solver Equation */}
          <div className={`w-full text-center py-4 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/20 rounded-2xl ${
            feedback === 'correct' ? 'shadow-lg shadow-emerald-500/10 border-emerald-500/40 bg-emerald-500/5' :
            feedback === 'shake' ? 'shadow-lg shadow-rose-500/10 border-rose-500/40 bg-rose-500/5 animate-[shake_0.4s_ease-in-out]' :
            feedback === 'timeup' ? 'border-amber-500/40 bg-amber-500/5' : ''
          }`}>
            <span className="text-[10px] uppercase font-extrabold tracking-wider text-purple-400 block mb-1">
              Solve the target expression:
            </span>
            <span className="text-3xl font-extrabold tracking-wide font-mono text-white">
              {puzzle.questionText}
            </span>
          </div>

          {/* PEMDAS Warning Tip */}
          <div className="flex items-center gap-1.5 text-slate-400 text-xs mt-1">
            <HelpCircle size={13} className="text-purple-400" />
            <span>Multiply before adding or subtracting (PEMDAS)</span>
          </div>
        </div>
      )}

      {/* Input Display Area */}
      <div className="flex flex-col gap-4">
        <div className="relative">
          <input
            type="text"
            readOnly
            value={userAnswer}
            placeholder="Type answer or use keypad..."
            className="w-full bg-black/20 border border-white/10 text-white font-extrabold text-2xl text-center py-3 rounded-2xl focus:outline-none placeholder:text-muted-foreground/30 font-mono tracking-widest"
          />
        </div>

        {/* Digital Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleKeypadPress(num)}
              className="py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold font-mono text-lg transition-all active:scale-95 border border-white/5"
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => handleKeypadPress('clear')}
            className="py-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl font-bold text-sm transition-all active:scale-95 border border-rose-500/10"
          >
            Clear
          </button>
          <button
            onClick={() => handleKeypadPress('0')}
            className="py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold font-mono text-lg transition-all active:scale-95 border border-white/5"
          >
            0
          </button>
          <button
            onClick={() => handleKeypadPress('back')}
            className="py-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-xl font-bold text-sm transition-all active:scale-95 border border-amber-500/10"
          >
            Backspace
          </button>
        </div>

        <button
          onClick={checkAnswer}
          disabled={userAnswer.trim() === ''}
          className="w-full py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-950 disabled:opacity-40 disabled:pointer-events-none text-white rounded-2xl font-extrabold tracking-wide transition-all shadow-lg shadow-purple-600/15 active:scale-[0.99] mt-2 flex items-center justify-center gap-2"
        >
          Submit Answer (Enter)
        </button>
      </div>
    </div>
  );
}
