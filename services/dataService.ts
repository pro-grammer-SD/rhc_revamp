import { supabase } from './supabaseClient';
import { Player, Team, TeamPlayer } from '../types';

// --- Utils ---
export const getRank = (elo: number): string => {
  if (elo < 1000) return "😵 Get Lost";
  if (elo < 3000) return "🟢 Newbie";
  if (elo < 5000) return "🔵 Pro";
  if (elo < 7000) return "🟣 Hacker";
  if (elo < 9000) return "🏅 God";
  return "👑 Legend";
};

// --- Players ---
export const fetchPlayers = async (): Promise<Player[]> => {
  const { data, error } = await supabase.from('players').select('*').order('elo', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const updatePlayer = async (oldAbv: string, newAbv: string, elo: number) => {
  // Update player record
  const { error } = await supabase.from('players').update({ abv: newAbv, elo }).eq('abv', oldAbv);
  if (error) throw error;

  // If ABV changed, we need to handle FK constraints manually if cascade isn't set up,
  // but usually Supabase/Postgres handles cascade updates if configured.
  // Assuming standard setup, we trigger a recalc of all teams this player belongs to.
  await recalcAllTeams();
};

export const createPlayer = async (abv: string, elo: number) => {
    const { error } = await supabase.from('players').insert([{ abv, elo }]);
    if (error) throw error;
};

export const deletePlayer = async (abv: string) => {
  const { error } = await supabase.from('players').delete().eq('abv', abv);
  if (error) throw error;
  await recalcAllTeams();
};

// --- Teams ---
export const fetchTeams = async (): Promise<Team[]> => {
  const { data, error } = await supabase.from('teams').select('*').order('elo', { ascending: false });
  if (error) throw error;
  return data || [];
};

export const fetchTeamPlayers = async (teamId: number): Promise<string[]> => {
  const { data, error } = await supabase
    .from('team_players')
    .select('player_abv')
    .eq('team_id', teamId);
  
  if (error) throw error;
  return data.map((d: any) => d.player_abv);
};

export const createTeam = async (name: string, players: string[]) => {
  // 1. Create Team
  const { data: teamData, error: teamError } = await supabase
    .from('teams')
    .insert([{ name, elo: 0 }])
    .select();
  
  if (teamError) throw teamError;
  const teamId = teamData[0].id;

  // 2. Add Players
  const rosterData = players.map(p => ({ team_id: teamId, player_abv: p }));
  const { error: rosterError } = await supabase.from('team_players').insert(rosterData);
  
  if (rosterError) throw rosterError;

  // 3. Recalc Elo
  await recalcTeamElo(teamId);
};

export const deleteTeam = async (teamId: number) => {
  await supabase.from('team_players').delete().eq('team_id', teamId);
  await supabase.from('teams').delete().eq('id', teamId);
};

export const updateTeamRoster = async (teamId: number, playerAbv: string, action: 'add' | 'remove') => {
  if (action === 'add') {
    await supabase.from('team_players').insert([{ team_id: teamId, player_abv: playerAbv }]);
  } else {
    await supabase.from('team_players').delete().eq('team_id', teamId).eq('player_abv', playerAbv);
  }
  await recalcTeamElo(teamId);
};

// --- Logic ---
const recalcTeamElo = async (teamId: number) => {
  // Get roster
  const roster = await fetchTeamPlayers(teamId);
  if (roster.length === 0) {
    await supabase.from('teams').update({ elo: 0 }).eq('id', teamId);
    return;
  }

  // Get player ELOs
  const { data: players } = await supabase.from('players').select('elo').in('abv', roster);
  if (!players || players.length === 0) return;

  const totalElo = players.reduce((sum, p) => sum + p.elo, 0);
  const avgElo = Math.round(totalElo / players.length);

  await supabase.from('teams').update({ elo: avgElo }).eq('id', teamId);
};

const recalcAllTeams = async () => {
  const teams = await fetchTeams();
  for (const team of teams) {
    await recalcTeamElo(team.id);
  }
};

// --- Admin ---
export const sendAdminOTP = async (email: string) => {
  if (email !== 'geniussantu1983@gmail.com') throw new Error("Unauthorized email.");
  
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 mins

  // In a real app, send email here via Edge Function. 
  // For this exercise, we simulate the DB entry.
  const { error } = await supabase.from('admin_otps').insert([{
    email,
    otp,
    expires_at: expiresAt
  }]);

  if (error) throw error;
  console.log(`DEV ONLY: OTP for ${email} is ${otp}`); // For testing since no email service
  return true;
};

export const verifyAdminOTP = async (email: string, otp: string): Promise<boolean> => {
   const { data, error } = await supabase
    .from('admin_otps')
    .select('*')
    .eq('email', email)
    .eq('otp', otp)
    .gt('expires_at', new Date().toISOString())
    .order('expires_at', { ascending: false })
    .limit(1);

    if (error || !data || data.length === 0) return false;
    
    // Clean up used OTPs
    await supabase.from('admin_otps').delete().eq('email', email);
    return true;
};
