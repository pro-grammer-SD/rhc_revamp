import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Search, Trophy, TrendingUp, Filter } from 'lucide-react';
import { fetchPlayers, getRank } from '../services/dataService';
import { Player, Rank } from '../types';
import { GlassCard, GlassInput, PageTitle, GlassSelect, Skeleton, ChartSkeleton, CardSkeleton } from './ui/GlassComponents';

const Stats = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [rankFilter, setRankFilter] = useState('All');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchPlayers();
      setPlayers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPlayers = players.filter(p => {
    const matchesSearch = p.abv.toLowerCase().includes(search.toLowerCase());
    const matchesRank = rankFilter === 'All' || getRank(p.elo) === rankFilter;
    return matchesSearch && matchesRank;
  });

  const top10 = players.slice(0, 10);

  // Custom Gradient for Bars
  const getBarColor = (index: number) => {
    const colors = ['#f59e0b', '#94a3b8', '#b45309', '#6366f1'];
    return index < 3 ? colors[index] : '#6366f1';
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-3 mb-6">
          <Skeleton className="w-10 h-10" />
          <Skeleton className="w-48 h-8" />
        </div>
        <GlassCard className="h-[300px]">
          <ChartSkeleton />
        </GlassCard>
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageTitle title="Player Statistics" icon={TrendingUp} />

      {/* Top 10 Chart */}
      <GlassCard className="h-[300px] flex flex-col">
        <h3 className="text-lg font-semibold mb-4 text-white/90">Top 10 ELO</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={top10}>
            <XAxis dataKey="abv" stroke="#ffffff60" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip 
              cursor={{fill: 'rgba(255,255,255,0.05)'}}
              contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
            />
            <Bar dataKey="elo" radius={[4, 4, 0, 0]} animationDuration={1000}>
              {top10.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(index)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* Filter & Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 text-white/40 h-5 w-5" />
          <GlassInput 
            placeholder="Search player..." 
            value={search} 
            onChange={e => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="relative w-full md:w-64">
           <Filter className="absolute left-3 top-2.5 text-white/40 h-5 w-5" />
            <select 
              value={rankFilter}
              onChange={(e) => setRankFilter(e.target.value)}
              className="w-full pl-10 bg-black/20 border border-white/10 rounded-lg py-2 text-white focus:outline-none focus:ring-2 focus:ring-white/20 appearance-none cursor-pointer"
            >
              <option value="All" className="bg-slate-900">All Ranks</option>
              {Object.values(Rank).map(r => (
                <option key={r} value={r} className="bg-slate-900">{r}</option>
              ))}
            </select>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlayers.map((player, idx) => (
          <GlassCard key={player.abv} className="flex items-center justify-between group hover:bg-white/15 cursor-default">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                ${idx === 0 ? 'bg-yellow-500 text-black' : 
                  idx === 1 ? 'bg-slate-300 text-black' : 
                  idx === 2 ? 'bg-amber-700 text-white' : 'bg-white/10 text-white/70'}`}>
                {idx + 1}
              </div>
              <div>
                <div className="font-bold text-lg">{player.abv}</div>
                <div className="text-xs text-white/60">{getRank(player.elo)}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500/80" />
              <span className="font-mono text-xl font-bold text-emerald-400">{player.elo}</span>
            </div>
          </GlassCard>
        ))}
        {filteredPlayers.length === 0 && (
          <div className="col-span-full text-center py-10 text-white/50">
            No players found.
          </div>
        )}
      </div>
    </div>
  );
};

export default Stats;
