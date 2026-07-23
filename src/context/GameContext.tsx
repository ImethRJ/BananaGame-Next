'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type GameMode = 'classic' | 'survival' | 'zen';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'insane';

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  mode: GameMode;
  difficulty: Difficulty;
  date: string;
}

export interface PlayerStats {
  gamesPlayed: number;
  totalScore: number;
  highestScore: number;
  highestStreak: number;
  totalQuestionsAnswered: number;
  correctAnswers: number;
  totalTimeSpent: number; // in seconds
}

interface GameContextType {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  playerName: string;
  leaderboard: LeaderboardEntry[];
  stats: PlayerStats;
  toggleTheme: () => void;
  toggleSound: () => void;
  setPlayerName: (name: string) => void;
  saveScore: (score: number, mode: GameMode, difficulty: Difficulty) => void;
  updateStats: (score: number, correctCount: number, timeSpent: number, streak: number) => void;
  clearLeaderboard: () => void;
}

const defaultStats: PlayerStats = {
  gamesPlayed: 0,
  totalScore: 0,
  highestScore: 0,
  highestStreak: 0,
  totalQuestionsAnswered: 0,
  correctAnswers: 0,
  totalTimeSpent: 0,
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [playerName, setPlayerNameState] = useState<string>('Player');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [stats, setStats] = useState<PlayerStats>(defaultStats);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Load from local storage
    const savedTheme = localStorage.getItem('banana_theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }

    const savedSound = localStorage.getItem('banana_sound');
    if (savedSound !== null) {
      setSoundEnabled(savedSound === 'true');
    }

    const savedName = localStorage.getItem('banana_player_name');
    if (savedName) {
      setPlayerNameState(savedName);
    }

    const savedLeaderboard = localStorage.getItem('banana_leaderboard');
    if (savedLeaderboard) {
      try {
        setLeaderboard(JSON.parse(savedLeaderboard));
      } catch (e) {
        console.error(e);
      }
    }

    const savedStats = localStorage.getItem('banana_stats');
    if (savedStats) {
      try {
        setStats(JSON.parse(savedStats));
      } catch (e) {
        console.error(e);
      }
    }

    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('banana_theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  const toggleSound = () => {
    const nextSound = !soundEnabled;
    setSoundEnabled(nextSound);
    localStorage.setItem('banana_sound', String(nextSound));
  };

  const setPlayerName = (name: string) => {
    const trimmed = name.trim() || 'Player';
    setPlayerNameState(trimmed);
    localStorage.setItem('banana_player_name', trimmed);
  };

  const saveScore = (score: number, mode: GameMode, difficulty: Difficulty) => {
    const newEntry: LeaderboardEntry = {
      id: Math.random().toString(36).substring(2, 9),
      name: playerName,
      score,
      mode,
      difficulty,
      date: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    const updatedLeaderboard = [...leaderboard, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 50); // Keep top 50 scores

    setLeaderboard(updatedLeaderboard);
    localStorage.setItem('banana_leaderboard', JSON.stringify(updatedLeaderboard));
  };

  const updateStats = (
    score: number,
    correctCount: number,
    timeSpent: number,
    streak: number
  ) => {
    const updated = {
      gamesPlayed: stats.gamesPlayed + 1,
      totalScore: stats.totalScore + score,
      highestScore: Math.max(stats.highestScore, score),
      highestStreak: Math.max(stats.highestStreak, streak),
      totalQuestionsAnswered: stats.totalQuestionsAnswered + correctCount + (score === 0 ? 0 : 1), // estimation of attempts
      correctAnswers: stats.correctAnswers + correctCount,
      totalTimeSpent: stats.totalTimeSpent + timeSpent,
    };

    setStats(updated);
    localStorage.setItem('banana_stats', JSON.stringify(updated));
  };

  const clearLeaderboard = () => {
    setLeaderboard([]);
    localStorage.removeItem('banana_leaderboard');
  };

  if (!mounted) {
    // Avoid hydration mismatch by rendering a shell context during ssr loading
    return null;
  }

  return (
    <GameContext.Provider
      value={{
        theme,
        soundEnabled,
        playerName,
        leaderboard,
        stats,
        toggleTheme,
        toggleSound,
        setPlayerName,
        saveScore,
        updateStats,
        clearLeaderboard,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
