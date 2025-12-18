'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, Users, GitCompare, Shield, BookOpen } from 'lucide-react';
import Stats from './components/Stats';
import Teams from './components/Teams';
import Comparison from './components/Comparison';
import Admin from './components/Admin';
import Rules from './components/Rules';
import { ViewState } from './types';
import { Loader } from './components/ui/GlassComponents';

const App = () => {
  const [view, setView] = useState<ViewState>('STATS');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="min-h-screen flex items-center justify-center"><Loader /></div>;

  const navItems = [
    { id: 'STATS', label: 'Stats', icon: BarChart3 },
    { id: 'TEAMS', label: 'Teams', icon: Users },
    { id: 'COMPARISON', label: 'VS', icon: GitCompare },
    { id: 'ADMIN', label: 'Admin', icon: Shield },
    { id: 'RULES', label: 'Rules', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen text-slate-100 selection:bg-indigo-500 selection:text-white pb-24 md:pb-10">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        {/* Mobile View Title (When Navbar is at bottom) */}
        <header className="mb-8 md:mb-12 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-tr from-orange-400 to-amber-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
                    <BarChart3 className="text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">HC Stats</h1>
                    <p className="text-xs text-white/40 tracking-wider uppercase">Official 2026 Season</p>
                </div>
            </div>
            {/* Desktop Nav */}
            <nav className="hidden md:flex bg-white/5 backdrop-blur-md border border-white/10 rounded-full p-1 shadow-2xl">
              {navItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => setView(item.id as ViewState)}
                  className={`flex items-center gap-2 px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    view === item.id 
                      ? 'bg-white text-black shadow-lg' 
                      : 'text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <item.icon size={16} />
                  {item.label}
                </button>
              ))}
            </nav>
        </header>

        {/* Content Area */}
        <main className="min-h-[600px]">
          {view === 'STATS' && <Stats />}
          {view === 'TEAMS' && <Teams />}
          {view === 'COMPARISON' && <Comparison />}
          {view === 'ADMIN' && <Admin />}
          {view === 'RULES' && <Rules />}
        </main>
        
        <footer className="mt-20 text-center text-white/20 text-sm">
            &copy; 2026 HC Stats. All rights reserved.
        </footer>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl z-50 flex justify-between items-center">
        {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewState)}
              className={`flex flex-col items-center justify-center w-full py-2 rounded-xl transition-all duration-200 ${
                view === item.id ? 'bg-white/10 text-white' : 'text-white/40'
              }`}
            >
              <item.icon size={20} className="mb-1" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
        ))}
      </div>
    </div>
  );
};

export default App;