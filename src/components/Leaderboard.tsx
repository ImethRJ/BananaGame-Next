'use client';

import React, { useState } from 'react';
import { useGame, GameMode, Difficulty } from '@/context/GameContext';
import { Trash2, Search, Trophy, Medal, Flame } from 'lucide-react';

export default function Leaderboard() {
  const { leaderboard, clearLeaderboard } = useGame();
  const [search, setSearch] = useState('');
  const [selectedMode, setSelectedMode] = useState<GameMode | 'all'>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = leaderboard.filter((entry) => {
    const matchesSearch = entry.name.toLowerCase().includes(search.toLowerCase());
    const matchesMode = selectedMode === 'all' || entry.mode === selectedMode;
    return matchesSearch && matchesMode;
  });

  const handleClear = () => {
    if (confirmClear) {
      clearLeaderboard();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000); // Reset after 3 seconds
    }
  };

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case 'easy':
        return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
      case 'medium':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'hard':
        return 'bg-orange-500/10 text-orange-500 border border-orange-500/20';
      case 'insane':
        return 'bg-rose-500/10 text-rose-500 border border-rose-500/20 animate-pulse';
    }
  };

  const getModeLabel = (mode: GameMode) => {
    switch (mode) {
      case 'classic':
        return '🏆 Classic';
      case 'survival':
        return '⚡ Survival';
      case 'zen':
        return '🧘 Zen';
    }
  };

  return (
    <div className="w-full bg-card/40 backdrop-blur-md rounded-2xl border border-white/5 p-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2 text-primary">
          <Trophy className="text-yellow-400 w-7 h-7" />
          Leaderboard
        </h2>
        
        {leaderboard.length > 0 && (
          <button
            onClick={handleClear}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              confirmClear
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 hover:bg-rose-500/30'
                : 'bg-white/5 text-muted-foreground border-white/10 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20'
            }`}
          >
            <Trash2 size={14} />
            {confirmClear ? 'Confirm Clear?' : 'Clear Scores'}
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search players..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 focus:border-primary/50 focus:outline-none transition-all text-sm"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 bg-white/5 p-1 rounded-xl border border-white/10 self-start">
          {(['all', 'classic', 'survival', 'zen'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setSelectedMode(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                selectedMode === mode
                  ? 'bg-primary text-black shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border border-dashed border-white/5 rounded-xl">
            <Medal size={40} className="mx-auto mb-3 opacity-30 text-white" />
            <p className="text-sm">No scores found. Go play a game!</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filtered.map((entry, index) => {
                const isTop3 = index < 3;
                const medalColors = ['text-yellow-400', 'text-slate-300', 'text-amber-600'];

                return (
                  <tr key={entry.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-bold">
                      {isTop3 ? (
                        <span className="flex items-center gap-1">
                          <Medal size={18} className={medalColors[index]} />
                          {index + 1}
                        </span>
                      ) : (
                        `#${index + 1}`
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-medium max-w-[120px] truncate">{entry.name}</td>
                    <td className="py-3.5 px-4 font-extrabold text-primary">{entry.score}</td>
                    <td className="py-3.5 px-4 text-xs font-semibold">{getModeLabel(entry.mode)}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getDifficultyColor(entry.difficulty)}`}>
                        {entry.difficulty}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right text-xs text-muted-foreground">{entry.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
