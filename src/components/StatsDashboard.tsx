'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';
import { BarChart2, Zap, Hourglass, Target, Award, Play } from 'lucide-react';

export default function StatsDashboard() {
  const { stats } = useGame();

  const accuracy = stats.totalQuestionsAnswered > 0
    ? Math.round((stats.correctAnswers / stats.totalQuestionsAnswered) * 100)
    : 0;

  const formatTime = (secs: number) => {
    if (secs < 60) return `${secs}s`;
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}m ${remainingSecs}s`;
  };

  const statCards = [
    {
      label: 'Games Played',
      value: stats.gamesPlayed,
      icon: <Play className="w-5 h-5 text-indigo-400" />,
      color: 'from-indigo-500/10 to-indigo-500/5 border-indigo-500/20',
    },
    {
      label: 'Highest Score',
      value: stats.highestScore,
      icon: <Award className="w-5 h-5 text-amber-400" />,
      color: 'from-amber-500/10 to-amber-500/5 border-amber-500/20',
    },
    {
      label: 'Highest Streak',
      value: `${stats.highestStreak}🔥`,
      icon: <Zap className="w-5 h-5 text-orange-400" />,
      color: 'from-orange-500/10 to-orange-500/5 border-orange-500/20',
    },
    {
      label: 'Accuracy Rate',
      value: `${accuracy}%`,
      icon: <Target className="w-5 h-5 text-emerald-400" />,
      color: 'from-emerald-500/10 to-emerald-500/5 border-emerald-500/20',
    },
    {
      label: 'Total Time Spent',
      value: formatTime(stats.totalTimeSpent),
      icon: <Hourglass className="w-5 h-5 text-rose-400" />,
      color: 'from-rose-500/10 to-rose-500/5 border-rose-500/20',
    },
    {
      label: 'Total Accumulation',
      value: stats.totalScore,
      icon: <BarChart2 className="w-5 h-5 text-cyan-400" />,
      color: 'from-cyan-500/10 to-cyan-500/5 border-cyan-500/20',
    },
  ];

  return (
    <div className="w-full bg-card/40 backdrop-blur-md rounded-2xl border border-white/5 p-6 shadow-xl">
      <h2 className="text-2xl font-bold flex items-center gap-2 text-primary mb-6">
        <BarChart2 className="text-primary w-7 h-7" />
        Statistics
      </h2>

      {stats.gamesPlayed === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p className="text-sm">No statistics recorded yet. Play a game to see your profile metrics!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {statCards.map((card, i) => (
            <div
              key={i}
              className={`bg-gradient-to-br ${card.color} border rounded-2xl p-4 flex items-center justify-between shadow-sm`}
            >
              <div>
                <span className="text-xs text-muted-foreground block font-semibold mb-1">
                  {card.label}
                </span>
                <span className="text-xl md:text-2xl font-extrabold tracking-tight">
                  {card.value}
                </span>
              </div>
              <div className="bg-white/5 p-2 rounded-xl border border-white/10">
                {card.icon}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Progress metrics visualizations */}
      {stats.gamesPlayed > 0 && (
        <div className="mt-6 border-t border-white/5 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-semibold mb-3 text-muted-foreground flex items-center gap-2">
              <Target size={16} /> Accuracy Progress
            </h3>
            <div className="w-full bg-white/5 border border-white/10 h-4 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${accuracy}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-2 font-medium">
              <span>{stats.correctAnswers} Correct</span>
              <span>{stats.totalQuestionsAnswered - stats.correctAnswers} Incorrect</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3 text-muted-foreground flex items-center gap-2">
              <Zap size={16} /> Answer Consistency
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your highest answer streak is <strong className="text-white font-bold">{stats.highestStreak} consecutive</strong> correct solutions.
              Keep solving puzzles quickly in Classic or Survival mode to trigger combo score multipliers!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
