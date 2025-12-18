import React, { useEffect, useState } from 'react';
import { Users, Plus, X, Trash2, UserPlus, Shield } from 'lucide-react';
import { fetchTeams, fetchPlayers, createTeam, deleteTeam, updateTeamRoster, fetchTeamPlayers } from '../services/dataService';
import { Player, Team } from '../types';
import { GlassCard, GlassButton, GlassInput, PageTitle, Skeleton, ChartSkeleton } from './ui/GlassComponents';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ExpandedTeam extends Team {
  roster: string[];
}

const Teams = () => {
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'create'>('leaderboard');
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Create Team State
  const [newTeamName, setNewTeamName] = useState('');
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Manage Team State
  const [expandedTeamId, setExpandedTeamId] = useState<number | null>(null);
  const [teamRosters, setTeamRosters] = useState<Record<number, string[]>>({});
  const [editingTeam, setEditingTeam] = useState<number | null>(null);
  const [addPlayerSelect, setAddPlayerSelect] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tData, pData] = await Promise.all([fetchTeams(), fetchPlayers()]);
      setTeams(tData);
      setPlayers(pData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async () => {
    if (!newTeamName || selectedPlayers.length === 0) return;
    setIsSubmitting(true);
    try {
      await createTeam(newTeamName, selectedPlayers);
      await loadData();
      setActiveTab('leaderboard');
      setNewTeamName('');
      setSelectedPlayers([]);
    } catch (err) {
      alert("Error creating team");
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePlayerSelection = (abv: string) => {
    if (selectedPlayers.includes(abv)) {
      setSelectedPlayers(selectedPlayers.filter(p => p !== abv));
    } else {
      setSelectedPlayers([...selectedPlayers, abv]);
    }
  };

  const handleExpandTeam = async (teamId: number) => {
    if (expandedTeamId === teamId) {
      setExpandedTeamId(null);
      return;
    }
    setExpandedTeamId(teamId);
    if (!teamRosters[teamId]) {
      const roster = await fetchTeamPlayers(teamId);
      setTeamRosters(prev => ({ ...prev, [teamId]: roster }));
    }
  };

  const handleDeleteTeam = async (id: number) => {
    if (!confirm("Delete this team?")) return;
    await deleteTeam(id);
    loadData();
  };

  const handleKickPlayer = async (teamId: number, playerAbv: string) => {
    await updateTeamRoster(teamId, playerAbv, 'remove');
    // Refresh roster and team data (ELO might change)
    const roster = await fetchTeamPlayers(teamId);
    setTeamRosters(prev => ({ ...prev, [teamId]: roster }));
    loadData(); // To update main list ELO
  };

  const handleAddPlayer = async (teamId: number) => {
    if (!addPlayerSelect) return;
    await updateTeamRoster(teamId, addPlayerSelect, 'add');
    const roster = await fetchTeamPlayers(teamId);
    setTeamRosters(prev => ({ ...prev, [teamId]: roster }));
    setAddPlayerSelect('');
    setEditingTeam(null);
    loadData();
  };

  // Bar Chart Data for active team
  const getContributionData = (teamId: number) => {
    const roster = teamRosters[teamId] || [];
    const teamPlayers = players.filter(p => roster.includes(p.abv));
    return teamPlayers.map(p => ({ name: p.abv, value: p.elo })).sort((a,b) => b.value - a.value);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
         <div className="flex items-center gap-3 mb-6">
          <Skeleton className="w-10 h-10" />
          <Skeleton className="w-32 h-8" />
        </div>
        <div className="flex gap-4 mb-6">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="space-y-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageTitle title="Teams" icon={Users} />

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/10 pb-2 mb-6">
        <button 
          onClick={() => setActiveTab('leaderboard')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === 'leaderboard' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'}`}
        >
          Leaderboard
        </button>
        <button 
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === 'create' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white'}`}
        >
          Create New Team
        </button>
      </div>

      {activeTab === 'leaderboard' ? (
        <div className="space-y-4">
          {teams.map((team, idx) => (
            <GlassCard key={team.id} className="overflow-hidden p-0">
              <div 
                className="p-6 cursor-pointer hover:bg-white/5 transition-colors flex items-center justify-between"
                onClick={() => handleExpandTeam(team.id)}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-8 h-8 rounded flex items-center justify-center font-bold ${idx < 3 ? 'bg-gradient-to-br from-indigo-500 to-purple-500' : 'bg-white/10'}`}>
                    {idx + 1}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{team.name}</h3>
                    <div className="text-sm text-white/50">Avg ELO: <span className="text-white font-mono">{team.elo}</span></div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                    <Trash2 
                        size={18} 
                        className="text-white/30 hover:text-red-400 z-10" 
                        onClick={(e) => { e.stopPropagation(); handleDeleteTeam(team.id); }} 
                    />
                </div>
              </div>

              {expandedTeamId === team.id && (
                <div className="bg-black/20 p-6 border-t border-white/10 animate-in slide-in-from-top-2 duration-200">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Roster */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-4">
                         <h4 className="font-semibold text-white/80">Roster</h4>
                         <GlassButton variant="ghost" className="h-8 text-xs" onClick={() => setEditingTeam(editingTeam === team.id ? null : team.id)}>
                            {editingTeam === team.id ? 'Done' : <UserPlus size={16} />}
                         </GlassButton>
                      </div>

                      {editingTeam === team.id && (
                         <div className="flex gap-2 mb-4">
                            <select 
                                className="bg-black/40 border border-white/20 rounded p-1 text-sm text-white flex-1"
                                value={addPlayerSelect}
                                onChange={(e) => setAddPlayerSelect(e.target.value)}
                            >
                                <option value="">Select player to add...</option>
                                {players.filter(p => !teamRosters[team.id]?.includes(p.abv)).map(p => (
                                    <option key={p.abv} value={p.abv}>{p.abv} ({p.elo})</option>
                                ))}
                            </select>
                            <GlassButton className="h-8 text-xs" onClick={() => handleAddPlayer(team.id)}>Add</GlassButton>
                         </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        {teamRosters[team.id]?.map(memberAbv => (
                          <div key={memberAbv} className="bg-white/5 rounded px-3 py-2 flex items-center justify-between group">
                            <span className="text-sm">{memberAbv}</span>
                            <button 
                                onClick={() => handleKickPlayer(team.id, memberAbv)}
                                className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                            >
                                <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Contribution Chart */}
                    <div className="flex-1 h-48 md:h-auto min-h-[250px]">
                      <h4 className="font-semibold text-white/80 mb-2 text-center text-sm">Player Contributions</h4>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getContributionData(team.id)} layout="vertical" margin={{ left: 20 }}>
                          <defs>
                            <linearGradient id="teamBarGradient" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#818cf8" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.4}/>
                            </linearGradient>
                          </defs>
                          <XAxis type="number" hide />
                          <Tooltip 
                            cursor={{fill: 'rgba(255,255,255,0.05)'}}
                            contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '8px' }} 
                          />
                          <Bar dataKey="value" fill="url(#teamBarGradient)" radius={[0, 4, 4, 0]} barSize={20} animationDuration={1000} label={{ position: 'right', fill: '#fff', fontSize: 10 }}>
                             {getContributionData(team.id).map((entry, index) => (
                                <Cell key={`cell-${index}`} />
                              ))}
                          </Bar>
                          <YAxis dataKey="name" type="category" width={50} tick={{fill: '#ccc', fontSize: 10}} axisLine={false} tickLine={false} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </GlassCard>
          ))}
          {teams.length === 0 && <div className="text-center text-white/50 py-10">No teams formed yet.</div>}
        </div>
      ) : (
        <GlassCard className="max-w-2xl mx-auto">
          <h3 className="text-xl font-bold mb-6">Assemble Your Squad</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">Team Name</label>
              <GlassInput 
                value={newTeamName} 
                onChange={(e) => setNewTeamName(e.target.value)} 
                placeholder="e.g. The Avengers"
              />
            </div>
            
            <div>
              <label className="block text-sm text-white/60 mb-2">Select Players</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {players.map(p => (
                  <div 
                    key={p.abv}
                    onClick={() => togglePlayerSelection(p.abv)}
                    className={`cursor-pointer px-3 py-2 rounded-lg border transition-all ${
                      selectedPlayers.includes(p.abv) 
                        ? 'bg-indigo-600/40 border-indigo-400 text-white shadow-[0_0_10px_rgba(99,102,241,0.3)]' 
                        : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    <div className="font-medium text-sm">{p.abv}</div>
                    <div className="text-xs opacity-70">{p.elo}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <GlassButton onClick={handleCreateTeam} disabled={isSubmitting || !newTeamName || selectedPlayers.length === 0} className="w-full">
                {isSubmitting ? 'Creating...' : 'Create Team'}
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};

export default Teams;