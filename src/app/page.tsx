'use client';

import React, { useState } from 'react';
import { useGame, GameMode, Difficulty } from '@/context/GameContext';
import GameBoard from '@/components/GameBoard';
import MiniGame from '@/components/MiniGame';
import Leaderboard from '@/components/Leaderboard';
import StatsDashboard from '@/components/StatsDashboard';
import { Sun, Moon, Volume2, VolumeX, Edit2, Play, Trophy, BarChart2, Check, User, Sparkles } from 'lucide-react';

const getClassicDesc = (diff: Difficulty) => {
  switch (diff) {
    case 'easy': return '5 lives, 60s timer per question. Standard arcade score rules.';
    case 'medium': return '4 lives, 45s timer per question. Standard arcade score rules.';
    case 'hard': return '3 lives, 30s timer per question. Standard arcade score rules.';
    case 'insane': return '1 life, 15s timer per question. Standard arcade score rules.';
  }
};

const getSurvivalDesc = (diff: Difficulty) => {
  switch (diff) {
    case 'easy': return 'Start with 45s. Correct answers add +8s, incorrect deduct -5s. 5 lives.';
    case 'medium': return 'Start with 30s. Correct answers add +5s, incorrect deduct -8s. 4 lives.';
    case 'hard': return 'Start with 20s. Correct answers add +3s, incorrect deduct -10s. 3 lives.';
    case 'insane': return 'Start with 10s. Correct answers add +2s, incorrect deduct -15s. 1 life.';
  }
};

export default function Home() {
  const {
    theme,
    soundEnabled,
    playerName,
    toggleTheme,
    toggleSound,
    setPlayerName,
  } = useGame();

  const [activeMode, setActiveMode] = useState<GameMode | null>(null);
  const [activeDifficulty, setActiveDifficulty] = useState<Difficulty>('easy');
  const [nameInput, setNameInput] = useState(playerName);
  const [isEditingName, setIsEditingName] = useState(false);
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'stats'>('leaderboard');
  const [showMiniGame, setShowMiniGame] = useState<boolean>(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(true);

  const handleStartGame = (mode: GameMode) => {
    setActiveMode(mode);
  };

  const saveName = () => {
    setPlayerName(nameInput);
    setIsEditingName(false);
  };

  if (showWelcome) {
    return (
      <main className="flex-1 flex flex-col justify-center items-center p-4 md:p-8 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white min-h-screen">
        <div className="max-w-2xl w-full mx-auto bg-card/30 backdrop-blur-md rounded-3xl border border-white/5 p-6 md:p-8 shadow-2xl flex flex-col items-center gap-6 text-center">
          {/* Logo Title */}
          <div className="flex items-center gap-2.5 animate-pulse">
            <span className="text-4xl">🍌</span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-yellow-400 via-amber-300 to-orange-400 bg-clip-text text-transparent">
              Banana Math Quiz
            </h1>
          </div>
          
          <p className="text-muted-foreground text-sm max-w-md">
            Test your visual thinking, fast math calculation, and fruit algebraic skills.
          </p>

          {/* Splash Image Container */}
          <div className="relative group w-full max-w-sm aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 shadow-lg shadow-yellow-500/5 bg-white/5 flex items-center justify-center">
            {/* Ambient glow in bg */}
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 via-purple-500/10 to-indigo-500/10 opacity-60 group-hover:opacity-85 transition-opacity" />
            
            {/* The Image */}
            <img
              src="/welcome_banana.png"
              alt="Banana Math Splash Art"
              className="w-full h-full object-cover rounded-2xl transform group-hover:scale-105 transition-transform duration-700"
            />
          </div>

          {/* Modes Summary Preview list */}
          <div className="w-full grid grid-cols-2 gap-3 text-left mt-2">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <span className="font-extrabold text-xs text-yellow-400 block mb-0.5">🏆 Classic Mode</span>
              <p className="text-[10px] text-muted-foreground">Standard timed levels and high scores.</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <span className="font-extrabold text-xs text-rose-400 block mb-0.5">⚡ Survival Mode</span>
              <p className="text-[10px] text-muted-foreground">Speed up! Add seconds on correct solver answers.</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <span className="font-extrabold text-xs text-emerald-400 block mb-0.5">🧘 Zen Practice</span>
              <p className="text-[10px] text-muted-foreground">No timers, no stakes. Relax and solve math.</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
              <span className="font-extrabold text-xs text-purple-400 block mb-0.5">🎮 Offline Mini-Game</span>
              <p className="text-[10px] text-muted-foreground">Solve offline fruit equation combinations.</p>
            </div>
          </div>

          {/* Start Playing Button */}
          <button
            onClick={() => setShowWelcome(false)}
            className="w-full max-w-xs py-4 bg-gradient-to-r from-yellow-400 via-amber-400 to-orange-400 text-black font-extrabold text-lg rounded-2xl transition-all shadow-lg shadow-yellow-500/25 hover:shadow-yellow-500/40 hover:scale-[1.02] active:scale-[0.98] mt-4 flex items-center justify-center gap-2 group"
          >
            <Play size={18} className="fill-current group-hover:translate-x-0.5 transition-transform" />
            Start Playing
          </button>
        </div>
      </main>
    );
  }

  if (showMiniGame) {
    return (
      <main className="flex-1 flex flex-col justify-center items-center p-4 md:p-8 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white min-h-screen">
        <MiniGame onExit={() => setShowMiniGame(false)} />
      </main>
    );
  }

  if (activeMode) {
    return (
      <main className="flex-1 flex flex-col justify-center items-center p-4 md:p-8 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white min-h-screen">
        <GameBoard
          mode={activeMode}
          difficulty={activeDifficulty}
          onExit={() => setActiveMode(null)}
        />
      </main>
    );
  }

  return (
    <main className="flex-1 p-4 md:p-8 bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white min-h-screen flex flex-col items-center">
      {/* Container wrapper */}
      <div className="max-w-4xl w-full flex flex-col gap-8">
        
        {/* Navigation & Controls */}
        <header className="flex justify-between items-center bg-white/5 border border-white/5 px-6 py-4 rounded-2xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="text-3xl animate-pulse">🍌</span>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-yellow-400 via-amber-300 to-orange-400 bg-clip-text text-transparent">
              Banana Math Quiz
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleSound}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all"
              title={soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all"
              title="Toggle Theme Color Scheme"
            >
              {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        {/* Home main setup */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* Setup controls */}
          <div className="md:col-span-3 bg-card/40 backdrop-blur-md rounded-3xl border border-white/5 p-6 shadow-xl flex flex-col gap-6">
            
            {/* Player Details Customizer */}
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Player Identifier</span>
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                <User size={18} className="text-muted-foreground" />
                {isEditingName ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveName()}
                      maxLength={16}
                      className="bg-transparent border-b border-primary focus:outline-none flex-1 text-sm font-semibold"
                      autoFocus
                    />
                    <button
                      onClick={saveName}
                      className="p-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      <Check size={18} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between flex-1">
                    <span className="text-sm font-semibold text-white">{playerName}</span>
                    <button
                      onClick={() => setIsEditingName(true)}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Difficulty selection */}
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Select Difficulty</span>
              <div className="grid grid-cols-4 gap-2">
                {(['easy', 'medium', 'hard', 'insane'] as const).map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setActiveDifficulty(diff)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all capitalize ${
                      activeDifficulty === diff
                        ? 'bg-primary text-black border-transparent shadow-lg shadow-primary/10'
                        : 'bg-white/5 text-muted-foreground border-white/10 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Game mode selector */}
            <div className="flex flex-col gap-3">
              <span className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Select Game Mode</span>
              
              <div className="flex flex-col gap-3">
                {/* Classic */}
                <button
                  onClick={() => handleStartGame('classic')}
                  className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-yellow-500/10 to-amber-500/5 hover:from-yellow-500/20 hover:to-amber-500/10 border border-yellow-500/20 hover:border-yellow-500/35 transition-all text-left group"
                >
                  <div>
                    <span className="font-extrabold text-sm text-yellow-400 flex items-center gap-1.5 mb-0.5">
                      🏆 Classic Mode
                    </span>
                    <p className="text-xs text-muted-foreground max-w-xs">
                      {getClassicDesc(activeDifficulty)}
                    </p>
                  </div>
                  <Play size={20} className="text-yellow-400 opacity-50 group-hover:opacity-100 transition-opacity transform group-hover:scale-110 duration-200" />
                </button>

                {/* Survival */}
                <button
                  onClick={() => handleStartGame('survival')}
                  className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-rose-500/10 to-orange-500/5 hover:from-rose-500/20 hover:to-orange-500/10 border border-rose-500/20 hover:border-rose-500/35 transition-all text-left group"
                >
                  <div>
                    <span className="font-extrabold text-sm text-rose-400 flex items-center gap-1.5 mb-0.5">
                      ⚡ Survival Mode
                    </span>
                    <p className="text-xs text-muted-foreground max-w-xs">
                      {getSurvivalDesc(activeDifficulty)}
                    </p>
                  </div>
                  <Play size={20} className="text-rose-400 opacity-50 group-hover:opacity-100 transition-opacity transform group-hover:scale-110 duration-200" />
                </button>

                {/* Zen */}
                <button
                  onClick={() => handleStartGame('zen')}
                  className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-teal-500/5 hover:from-emerald-500/20 hover:to-teal-500/10 border border-emerald-500/20 hover:border-emerald-500/35 transition-all text-left group"
                >
                  <div>
                    <span className="font-extrabold text-sm text-emerald-400 flex items-center gap-1.5 mb-0.5">
                      🧘 Zen Mode
                    </span>
                    <p className="text-xs text-muted-foreground max-w-xs">
                      No timers, no lives. Play at your own pace and practice math formulas.
                    </p>
                  </div>
                  <Play size={20} className="text-emerald-400 opacity-50 group-hover:opacity-100 transition-opacity transform group-hover:scale-110 duration-200" />
                </button>

                {/* Mini Game */}
                <button
                  onClick={() => setShowMiniGame(true)}
                  className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 to-indigo-500/5 hover:from-purple-500/20 hover:to-indigo-500/10 border border-purple-500/20 hover:border-purple-500/35 transition-all text-left group animate-pulse-subtle"
                >
                  <div>
                    <span className="font-extrabold text-sm text-purple-400 flex items-center gap-1.5 mb-0.5">
                      🎮 Play Mini Game
                    </span>
                    <p className="text-xs text-muted-foreground max-w-xs">
                      Solve client-side generated fruit equations. Fast-paced, offline-friendly math!
                    </p>
                  </div>
                  <Play size={20} className="text-purple-400 opacity-50 group-hover:opacity-100 transition-opacity transform group-hover:scale-110 duration-200" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick instructions & banner */}
          <div className="md:col-span-2 bg-gradient-to-br from-indigo-650 to-purple-800 rounded-3xl p-6 shadow-xl border border-white/10 flex flex-col justify-between text-white relative overflow-hidden min-h-[300px]">
            {/* Ambient glows */}
            <div className="absolute -right-20 -bottom-20 w-44 h-44 rounded-full bg-yellow-400/20 blur-3xl"></div>
            
            <div className="flex flex-col gap-4 z-10">
              <span className="flex items-center gap-1 bg-white/15 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase w-fit">
                <Sparkles size={12} className="text-yellow-300" /> How to Play
              </span>
              <h2 className="text-xl font-bold tracking-tight">Solve the Fruit Equations</h2>
              <ul className="text-xs text-indigo-100 flex flex-col gap-2.5">
                <li className="flex items-start gap-2">
                  <span className="bg-white/15 text-white w-4 h-4 rounded-full flex items-center justify-center font-bold text-[9px] mt-0.5">1</span>
                  <span>Analyze the fruit visual math puzzle image in the viewport.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-white/15 text-white w-4 h-4 rounded-full flex items-center justify-center font-bold text-[9px] mt-0.5">2</span>
                  <span>Determine the numeric value represented by the missing fruit.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-white/15 text-white w-4 h-4 rounded-full flex items-center justify-center font-bold text-[9px] mt-0.5">3</span>
                  <span>Solve and submit the answer using keys or the keypad (values are 0 to 9).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-white/15 text-white w-4 h-4 rounded-full flex items-center justify-center font-bold text-[9px] mt-0.5">4</span>
                  <span>Streak combos award higher score multipliers. Speed is rewarded!</span>
                </li>
              </ul>
            </div>
            
            <div className="z-10 mt-6 border-t border-white/10 pt-4 text-[10px] text-indigo-200">
              💡 Powered by Marc Conrad's Banana Math Puzzle API
            </div>
          </div>
        </div>

        {/* Leaderboard and Stats Section */}
        <div className="flex flex-col gap-4">
          <div className="flex gap-2 border-b border-white/5 pb-2">
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`pb-2 px-4 text-sm font-bold flex items-center gap-1.5 transition-all relative ${
                activeTab === 'leaderboard' ? 'text-primary' : 'text-muted-foreground hover:text-white'
              }`}
            >
              <Trophy size={16} /> Leaderboards
              {activeTab === 'leaderboard' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={`pb-2 px-4 text-sm font-bold flex items-center gap-1.5 transition-all relative ${
                activeTab === 'stats' ? 'text-primary' : 'text-muted-foreground hover:text-white'
              }`}
            >
              <BarChart2 size={16} /> Performance Metrics
              {activeTab === 'stats' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
              )}
            </button>
          </div>

          <div className="transition-all duration-300">
            {activeTab === 'leaderboard' ? <Leaderboard /> : <StatsDashboard />}
          </div>
        </div>

      </div>
    </main>
  );
}
