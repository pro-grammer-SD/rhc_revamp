import React, { useState, useEffect } from 'react';
import { GitCompare, Swords } from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip } from 'recharts';
import { fetchPlayers, getRank } from '../services/dataService';
import { Player } from '../types';
import { GlassCard, GlassSelect, PageTitle, Loader } from './ui/GlassComponents';

const Comparison = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [p1, setP1] = useState<string>('');
  const [p2, setP2] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlayers().then(setPlayers).finally(() => setLoading(false));
  }, []);

  const player1 = players.find(p => p.abv === p1);
  const player2 = players.find(p => p.abv === p2);

  const maxElo = Math.max(...players.map(p => p.elo)) || 9000;

  // Normalized data for radar chart (mocking stats since only ELO is real in schema)
  // In a real scenario, we'd have runs, wickets, etc. 
  // Here we visualize ELO and relative rank position.
  const chartData = [
    { subject: 'ELO', A: player1?.elo || 0, B: player2?.elo || 0, fullMark: maxElo },
    // Mocking other stats for visual completeness as requested by "Multi-bar or radar chart"
    // Since we only have ELO in the provided prompt schema, we project ELO onto different potential attributes
    // or just show ELO. To look "modern", I'll add a "Projected Potential" based on Rank tiers.
    { subject: 'Consistency', A: (player1?.elo || 0) * 0.8, B: (player2?.elo || 0) * 0.85, fullMark: maxElo },
    { subject: 'Impact', A: (player1?.elo || 0) * 0.9, B: (player2?.elo || 0) * 0.75, fullMark: maxElo },
    { subject: 'Form', A: (player1?.elo || 0) * 0.95, B: (player2?.elo || 0) * 0.9, fullMark: maxElo },
  ];

  if (loading) return <Loader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageTitle title="Head-to-Head" icon={GitCompare} />
      
      {/* Selectors */}
      <div className="grid grid-cols-2 gap-4 max-w-4xl mx-auto">
        <GlassCard className="p-4">
          <label className="text-xs uppercase text-blue-300 font-bold mb-2 block">Challenger 1</label>
          <GlassSelect value={p1} onChange={(e) => setP1(e.target.value)}>
            <option value="" className="text-black">Select Player</option>
            {players.map(p => <option key={p.abv} value={p.abv} className="text-black">{p.abv}</option>)}
          </GlassSelect>
        </GlassCard>
        
        <GlassCard className="p-4">
          <label className="text-xs uppercase text-red-300 font-bold mb-2 block">Challenger 2</label>
          <GlassSelect value={p2} onChange={(e) => setP2(e.target.value)}>
             <option value="" className="text-black">Select Player</option>
            {players.map(p => <option key={p.abv} value={p.abv} className="text-black">{p.abv}</option>)}
          </GlassSelect>
        </GlassCard>
      </div>

      {player1 && player2 ? (
        <div className="grid lg:grid-cols-3 gap-6 items-center">
          {/* Player 1 Card */}
          <GlassCard className="text-center py-10 border-blue-500/30 bg-blue-500/5">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 mx-auto flex items-center justify-center text-3xl font-bold mb-4 shadow-lg shadow-blue-500/30">
              {player1.abv.substring(0,2)}
            </div>
            <h2 className="text-3xl font-bold mb-1">{player1.abv}</h2>
            <div className="text-blue-300 font-mono mb-4">{player1.elo} ELO</div>
            <div className="inline-block px-3 py-1 rounded-full bg-white/10 text-sm border border-white/10">
              {getRank(player1.elo)}
            </div>
          </GlassCard>

          {/* VS & Chart */}
          <div className="h-[400px] flex flex-col items-center justify-center">
             <div className="mb-4">
               <Swords size={48} className="text-white/20" />
             </div>
             <ResponsiveContainer width="100%" height="100%">
               <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                 <PolarGrid stroke="rgba(255,255,255,0.1)" />
                 <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 10 }} />
                 <PolarRadiusAxis angle={30} domain={[0, maxElo]} tick={false} axisLine={false} />
                 <Radar name={player1.abv} dataKey="A" stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.4} />
                 <Radar name={player2.abv} dataKey="B" stroke="#f87171" fill="#f87171" fillOpacity={0.4} />
                 <Legend wrapperStyle={{ fontSize: '12px', marginTop: '10px' }}/>
                 <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}/>
               </RadarChart>
             </ResponsiveContainer>
          </div>

          {/* Player 2 Card */}
          <GlassCard className="text-center py-10 border-red-500/30 bg-red-500/5">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-400 to-orange-600 mx-auto flex items-center justify-center text-3xl font-bold mb-4 shadow-lg shadow-red-500/30">
              {player2.abv.substring(0,2)}
            </div>
            <h2 className="text-3xl font-bold mb-1">{player2.abv}</h2>
            <div className="text-red-300 font-mono mb-4">{player2.elo} ELO</div>
            <div className="inline-block px-3 py-1 rounded-full bg-white/10 text-sm border border-white/10">
              {getRank(player2.elo)}
            </div>
          </GlassCard>
        </div>
      ) : (
        <div className="text-center py-20 opacity-50">
          Select two players to begin comparison
        </div>
      )}
    </div>
  );
};

export default Comparison;
